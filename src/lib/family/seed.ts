import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { Sql } from "@/lib/db";
import { DEMO_HOUSE_CODE, accountToEmail, decodeEmailKey, emailToCode, nameToEmail } from "./names";

export const HOUSE_ADMIN_NAME = "Admin";
export const HOUSE_ADMIN_PASSWORD = "12345678";
export const DEMO_HOUSE_NAME = "Nhóm mẫu";

const DEFAULT_CATEGORIES: Array<[string, string]> = [
  ["Việc chung", "#3f6f58"],
  ["Mua sắm", "#c56a45"],
  ["Sức khỏe", "#3d6a86"],
  ["Học tập", "#8a6244"],
  ["Nhắc nhở", "#6d5b7b"],
];

let seeded = false;

export async function seedChosenCategories(sql: Sql, houseId: number, names: string[]) {
  const picked = names.map((name) => name.trim()).filter(Boolean).slice(0, 8);
  if (picked.length === 0) {
    await seedHouseCategories(sql, houseId);
    return;
  }
  const colors = ["#3f6f58", "#c56a45", "#3d6a86", "#8a6244", "#6d5b7b", "#4e7a62", "#a15d4a", "#5c6b4a"];
  for (let i = 0; i < picked.length; i += 1) {
    await sql`
      insert into categories (name, color, created_by, house_id)
      values (${picked[i]}, ${colors[i % colors.length]}, 'system', ${houseId})
    `;
  }
}

export async function seedHouseCategories(sql: Sql, houseId: number) {
  await sql`
    update categories
    set name = 'Việc chung'
    where house_id = ${houseId} and name = 'Việc nhà' and created_by = 'system'
  `;
  const existing = await sql<{ id: number | string }>`
    select id from categories where house_id = ${houseId} limit 1
  `;
  if (existing[0]) return;
  for (const [name, color] of DEFAULT_CATEGORIES) {
    await sql`
      insert into categories (name, color, created_by, house_id)
      values (${name}, ${color}, 'system', ${houseId})
    `;
  }
}

async function ensureDemoHouse(sql: Sql): Promise<number> {
  const found = await sql<{ id: number | string }>`
    select id from houses where code = ${DEMO_HOUSE_CODE}
  `;
  if (found[0]) {
    const id = Number(found[0].id);
    await sql`update houses set name = ${DEMO_HOUSE_NAME} where id = ${id} and name = 'Nhà mình'`;
    await seedHouseCategories(sql, id);
    return id;
  }
  const inserted = await sql<{ id: number | string }>`
    insert into houses (name, code)
    values (${DEMO_HOUSE_NAME}, ${DEMO_HOUSE_CODE})
    returning id
  `;
  const id = Number(inserted[0]?.id);
  await seedHouseCategories(sql, id);
  return id;
}

/** Keep the demo house and its admin so the owner can always sign in. */
export async function ensureHouseAdmin(sql: Sql): Promise<void> {
  if (seeded) return;
  const houseId = await ensureDemoHouse(sql);
  const now = new Date().toISOString();
  const users = await sql<{ id: string; email: string }>`select id, email from "user"`;
  for (const user of users) {
    const decoded = decodeEmailKey(user.email);
    if (!decoded || decoded.includes("\n")) continue;
    const next = nameToEmail(decoded, DEMO_HOUSE_CODE);
    const clash = await sql<{ id: string }>`
      select id from "user" where lower(email) = lower(${next}) and id <> ${user.id}
    `;
    if (clash[0]) continue;
    await sql`
      update "user" set email = ${next}, "updatedAt" = ${now}
      where id = ${user.id}
    `;
  }
  const loose = await sql<{ user_id: string; email: string }>`
    select p.user_id, u.email
    from profiles p
    join "user" u on u.id = p.user_id
    where p.house_id is null
  `;
  for (const row of loose) {
    const code = emailToCode(row.email);
    if (!code) continue;
    const found = await sql<{ id: number | string }>`select id from houses where code = ${code}`;
    if (!found[0]) continue;
    await sql`update profiles set house_id = ${Number(found[0].id)} where user_id = ${row.user_id} and house_id is null`;
  }

  const houseEmail = nameToEmail(HOUSE_ADMIN_NAME, DEMO_HOUSE_CODE);
  const accountEmail = accountToEmail(HOUSE_ADMIN_NAME);
  const byHouse = await sql<{ id: string }>`select id from "user" where lower(email) = lower(${houseEmail})`;
  const byAccount = await sql<{ id: string }>`select id from "user" where lower(email) = lower(${accountEmail})`;
  let userId = byAccount[0]?.id ?? byHouse[0]?.id;
  if (!userId) {
    userId = randomUUID();
    const hash = await hashPassword(HOUSE_ADMIN_PASSWORD);
    const accountId = randomUUID();
    await sql`
      insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
      values (${userId}, ${HOUSE_ADMIN_NAME}, ${accountEmail}, true, ${now}, ${now})
    `;
    await sql`
      insert into "account" (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${accountId}, ${userId}, 'credential', ${userId}, ${hash}, ${now}, ${now})
    `;
  } else if (byHouse[0] && !byAccount[0]) {
    await sql`
      update "user" set email = ${accountEmail}, name = ${HOUSE_ADMIN_NAME}, "updatedAt" = ${now}
      where id = ${userId}
    `;
  }
  await sql`
    insert into profiles (user_id, display_name, account_name, role, house_id, active_house_id)
    values (${userId}, ${HOUSE_ADMIN_NAME}, ${HOUSE_ADMIN_NAME}, 'leader', ${houseId}, ${houseId})
    on conflict (user_id) do update
      set account_name = coalesce(profiles.account_name, excluded.account_name),
          active_house_id = coalesce(profiles.active_house_id, excluded.active_house_id),
          house_id = coalesce(profiles.house_id, excluded.house_id),
          disabled = false
  `;
  await sql`
    insert into memberships (user_id, house_id, display_name, role)
    values (${userId}, ${houseId}, ${HOUSE_ADMIN_NAME}, 'leader')
    on conflict (user_id, house_id) do update
      set role = 'leader', disabled = false
  `;
  const known = await sql<{ user_id: string }>`select user_id from member_passwords where user_id = ${userId}`;
  if (!known[0]) {
    const hash = await hashPassword(HOUSE_ADMIN_PASSWORD);
    await sql`
      update "account"
      set password = ${hash}, "updatedAt" = ${now}
      where "userId" = ${userId} and "providerId" = 'credential'
    `;
    await sql`
      insert into member_passwords (user_id, password)
      values (${userId}, ${HOUSE_ADMIN_PASSWORD})
      on conflict (user_id) do update set password = excluded.password, updated_at = now()
    `;
  }
  seeded = true;
}
