import { hashPassword, verifyPassword } from "better-auth/crypto";
import { createServerFn } from "@tanstack/react-start";
import { getSql, type Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { accountToEmail, cleanHouseName, cleanName, emailToName, makeHouseCode, normalizeCode } from "./names";
import { ensureVapid, pushToUsers } from "./push";
import { allowed, managesGroup, normalizeRole, parsePerms, parseSettings, DEFAULT_DEPUTY_PERMS } from "./access";
import type { Category, Comment, DeputyPerms, GroupSettings, HistoryVisibility, HomeData, JoinPolicy, JoinRequest, MemberFile, Notice, Profile, Reaction, Role, Todo, TodoDraft, Visibility, GroupCard } from "./types";
import { REACTIONS } from "./types";
import { parseCategoryName, parseColor, parseComment, parseDraft, parseEmoji } from "./validate";
import { seedChosenCategories } from "./seed";
import { isThemeId } from "./theme";

type ProfileRow = {
  user_id: string;
  display_name: string;
  account_name?: string | null;
  role: string;
  disabled: boolean | string | number;
  house_id: number | string | null;
  perms: unknown;
  avatar: string | null;
  notify_joins: boolean | string | number | null;
  history_visibility?: string | null;
  history_viewer_ids?: unknown;
  created_at: string | Date;
};

type TodoRow = {
  id: number | string;
  user_id: string;
  author_name: string;
  title: string;
  body: string | null;
  category_id: number | string | null;
  category_name: string | null;
  category_color: string | null;
  visibility: string;
  done: boolean | string | number;
  due_at: string | null;
  due_time: string | null;
  image: string | null;
  comment_count: number | string | null;
  assign_all: boolean | string | number | null;
  assignee_ids: unknown;
  audience_ids: unknown;
  completed_at: string | Date | null;
  created_at: string | Date;
  reactions: unknown;
};

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
    return value;
  }
  return "";
}

function asBool(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

function asNum(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function asNumOrNull(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = asNum(value);
  return n > 0 ? n : null;
}

function mapProfile(row: ProfileRow): Profile {
  const history = row.history_visibility === "limited" || row.history_visibility === "hidden" ? row.history_visibility : "everyone";
  return {
    userId: row.user_id,
    displayName: row.display_name,
    accountName: row.account_name || row.display_name,
    role: normalizeRole(row.role),
    disabled: asBool(row.disabled),
    houseId: asNum(row.house_id),
    perms: parsePerms(row.perms),
    avatar: row.avatar || null,
    notifyJoins: row.notify_joins == null ? true : asBool(row.notify_joins),
    historyVisibility: history,
    historyViewerIds: mapIds(row.history_viewer_ids),
    createdAt: asIso(row.created_at),
  };
}

function mapIds(value: unknown): string[] {
  let raw = value;
  if (typeof value === "string") {
    try {
      raw = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item)).filter((id) => id.length > 0);
}

function mapReactions(value: unknown): Reaction[] {
  let raw = value;
  if (typeof value === "string") {
    try {
      raw = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(raw)) return [];
  const out: Reaction[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const emoji = "emoji" in item ? String(item.emoji) : "";
    const userId = "userId" in item ? String(item.userId) : "";
    if (!emoji || !userId) continue;
    out.push({ emoji, userId });
  }
  return out;
}

function mapTodo(row: TodoRow): Todo {
  const visibility: Visibility =
    row.visibility === "private" || row.visibility === "limited" ? row.visibility : "public";
  return {
    id: asNum(row.id),
    userId: row.user_id,
    authorName: row.author_name,
    title: row.title,
    body: row.body ?? "",
    categoryId: asNumOrNull(row.category_id),
    categoryName: row.category_name,
    categoryColor: row.category_color,
    visibility,
    done: asBool(row.done),
    dueAt: row.due_at ? String(row.due_at).slice(0, 10) : null,
    dueTime: row.due_time ? String(row.due_time).slice(0, 5) : null,
    image: row.image || null,
    commentCount: asNum(row.comment_count),
    assignAll: asBool(row.assign_all),
    assigneeIds: mapIds(row.assignee_ids),
    audienceIds: mapIds(row.audience_ids),
    completedAt: row.completed_at ? asIso(row.completed_at) : null,
    createdAt: asIso(row.created_at),
    reactions: mapReactions(row.reactions),
  };
}

async function requireProfile(sql: Sql, userId: string): Promise<Profile> {
  const rows = await sql<ProfileRow>`
    select m.user_id, m.display_name, p.account_name, m.role, m.disabled, m.house_id, m.perms,
           p.avatar, m.notify_joins, m.history_visibility, m.created_at,
           coalesce((select json_agg(v.viewer_id) from history_viewers v where v.house_id = m.house_id and v.user_id = m.user_id), '[]'::json) as history_viewer_ids
    from profiles p
    join memberships m on m.user_id = p.user_id and m.house_id = p.active_house_id
    where p.user_id = ${userId}
  `;
  const profile = rows[0] ? mapProfile(rows[0]) : null;
  if (!profile) throw new Error("Chưa có hồ sơ trong nhóm");
  if (profile.disabled) throw new Error("Tài khoản đã bị khóa");
  return profile;
}

async function accountShell(sql: Sql, userId: string): Promise<Profile | null> {
  const rows = await sql<{ account_name: string | null; display_name: string; avatar: string | null; created_at: string | Date }>`
    select account_name, display_name, avatar, created_at from profiles where user_id = ${userId}
  `;
  const row = rows[0];
  if (!row) return null;
  return {
    userId,
    displayName: row.account_name || row.display_name,
    accountName: row.account_name || row.display_name,
    role: "member",
    disabled: false,
    houseId: 0,
    perms: parsePerms(null),
    avatar: row.avatar || null,
    notifyJoins: true,
    historyVisibility: "everyone",
    historyViewerIds: [],
    createdAt: asIso(row.created_at),
  };
}

async function ensureProfile(sql: Sql, userId: string): Promise<Profile> {
  const active = await sql<ProfileRow>`
    select m.user_id, m.display_name, p.account_name, m.role, m.disabled, m.house_id, m.perms,
           p.avatar, m.notify_joins, m.history_visibility, m.created_at,
           coalesce((select json_agg(v.viewer_id) from history_viewers v where v.house_id = m.house_id and v.user_id = m.user_id), '[]'::json) as history_viewer_ids
    from profiles p
    join memberships m on m.user_id = p.user_id and m.house_id = p.active_house_id
    where p.user_id = ${userId}
  `;
  if (active[0]) {
    const profile = mapProfile(active[0]);
    if (profile.disabled) throw new Error("Tài khoản đã bị khóa trong nhóm này");
    return profile;
  }
  const shell = await accountShell(sql, userId);
  if (shell) return shell;

  const users = await sql<{ name: string; email: string }>`select name, email from "user" where id = ${userId}`;
  const decoded = emailToName(users[0]?.email);
  const given = users[0]?.name?.trim().replace(/\s+/g, " ") || "";
  const displayName = (given || decoded || "Thành viên").slice(0, 40);
  await sql`
    insert into profiles (user_id, display_name, account_name, role, house_id)
    values (${userId}, ${displayName}, ${displayName}, 'member', null)
  `;
  const created = await accountShell(sql, userId);
  if (!created) throw new Error("Không tạo được tài khoản");
  return created;
}

async function listProfiles(sql: Sql, houseId: number): Promise<Profile[]> {
  const rows = await sql<ProfileRow>`
    select m.user_id, m.display_name, p.account_name, m.role, m.disabled, m.house_id, m.perms,
           p.avatar, m.notify_joins, m.history_visibility, m.created_at,
           '[]'::json as history_viewer_ids
    from memberships m
    join profiles p on p.user_id = m.user_id
    where m.house_id = ${houseId}
    order by m.created_at asc
  `;
  return rows.map(mapProfile);
}

async function listCategories(sql: Sql, houseId: number): Promise<Category[]> {
  const rows = await sql<{
    id: number | string;
    name: string;
    color: string;
    created_by: string;
  }>`
    select id, name, color, created_by from categories
    where house_id = ${houseId}
    order by id asc
  `;
  return rows.map((row) => ({
    id: asNum(row.id),
    name: row.name,
    color: row.color,
    createdBy: row.created_by,
  }));
}

async function houseSettings(sql: Sql, houseId: number): Promise<GroupSettings> {
  const rows = await sql<{ settings: unknown }>`select settings from houses where id = ${houseId}`;
  return parseSettings(rows[0]?.settings);
}

function canSeeTodo(me: Profile, settings: GroupSettings) {
  return {
    leader: me.role === "leader",
    seePublicOthers: allowed(me, settings, "seeOthers"),
    seeLimitedAll: me.role === "leader" || allowed(me, settings, "seeLimited"),
  };
}

async function listVisible(sql: Sql, me: Profile): Promise<Todo[]> {
  const settings = await houseSettings(sql, me.houseId);
  const see = canSeeTodo(me, settings);
  const userId = me.userId;
  const rows = await sql<TodoRow>`
    select
      t.id,
      t.user_id,
      p.display_name as author_name,
      t.title,
      t.body,
      t.category_id,
      c.name as category_name,
      c.color as category_color,
      t.visibility,
      t.done,
      t.due_at::text as due_at,
      t.due_time,
      t.image,
      (select count(*) from comments cm where cm.todo_id = t.id) as comment_count,
      t.assign_all,
      coalesce((
        select json_agg(a.user_id order by a.user_id)
        from todo_assignees a
        where a.todo_id = t.id
      ), '[]'::json) as assignee_ids,
      coalesce((select json_agg(au.user_id order by au.user_id) from todo_audience au where au.todo_id = t.id), '[]'::json) as audience_ids,
      t.completed_at,
      t.created_at,
      coalesce((
        select json_agg(json_build_object('emoji', r.emoji, 'userId', r.user_id) order by r.emoji)
        from reactions r
        where r.todo_id = t.id
      ), '[]'::json) as reactions
    from todos t
    join memberships p on p.user_id = t.user_id and p.house_id = t.house_id
    left join categories c on c.id = t.category_id
    where t.house_id = ${me.houseId}
      and (
        t.user_id = ${userId}
        or (t.visibility = 'public' and (${see.leader} or ${see.seePublicOthers}))
        or (t.visibility = 'private' and (
          t.assign_all or exists (select 1 from todo_assignees a where a.todo_id = t.id and a.user_id = ${userId})
        ))
        or (t.visibility = 'limited' and (
          ${see.seeLimitedAll}
          or t.assign_all
          or exists (select 1 from todo_assignees a where a.todo_id = t.id and a.user_id = ${userId})
          or exists (select 1 from todo_audience au where au.todo_id = t.id and au.user_id = ${userId})
        ))
      )
    order by t.created_at desc
    limit 300
  `;
  return rows.map(mapTodo);
}

async function oneVisible(sql: Sql, me: Profile, todoId: number): Promise<Todo | null> {
  const settings = await houseSettings(sql, me.houseId);
  const see = canSeeTodo(me, settings);
  const userId = me.userId;
  const rows = await sql<TodoRow>`
    select
      t.id,
      t.user_id,
      p.display_name as author_name,
      t.title,
      t.body,
      t.category_id,
      c.name as category_name,
      c.color as category_color,
      t.visibility,
      t.done,
      t.due_at::text as due_at,
      t.due_time,
      t.image,
      (select count(*) from comments cm where cm.todo_id = t.id) as comment_count,
      t.assign_all,
      coalesce((
        select json_agg(a.user_id order by a.user_id)
        from todo_assignees a
        where a.todo_id = t.id
      ), '[]'::json) as assignee_ids,
      coalesce((select json_agg(au.user_id order by au.user_id) from todo_audience au where au.todo_id = t.id), '[]'::json) as audience_ids,
      t.completed_at,
      t.created_at,
      coalesce((
        select json_agg(json_build_object('emoji', r.emoji, 'userId', r.user_id) order by r.emoji)
        from reactions r
        where r.todo_id = t.id
      ), '[]'::json) as reactions
    from todos t
    join memberships p on p.user_id = t.user_id and p.house_id = t.house_id
    left join categories c on c.id = t.category_id
    where t.id = ${todoId}
      and t.house_id = ${me.houseId}
      and (
        t.user_id = ${userId}
        or (t.visibility = 'public' and (${see.leader} or ${see.seePublicOthers}))
        or (t.visibility = 'private' and (
          t.assign_all or exists (select 1 from todo_assignees a where a.todo_id = t.id and a.user_id = ${userId})
        ))
        or (t.visibility = 'limited' and (
          ${see.seeLimitedAll}
          or t.assign_all
          or exists (select 1 from todo_assignees a where a.todo_id = t.id and a.user_id = ${userId})
          or exists (select 1 from todo_audience au where au.todo_id = t.id and au.user_id = ${userId})
        ))
      )
  `;
  return rows[0] ? mapTodo(rows[0]) : null;
}

async function syncSystemNotices(sql: Sql, userId: string) {
  try {
    await sql`
      insert into notifications (user_id, kind, title, body, house_id)
      select ${userId}, s.kind, s.title, s.body, null
      from system_notices s
      where not exists (
        select 1 from notifications n
        where n.user_id = ${userId} and n.kind = 'dev' and n.title = s.title
      )
    `;
  } catch {
    /* system_notices may not exist yet */
  }
}

async function listNotices(sql: Sql, userId: string, _houseId: number): Promise<Notice[]> {
  try {
    await syncSystemNotices(sql, userId);
  } catch {
    /* ignore */
  }
  try {
  const rows = await sql<{
    id: number | string;
    kind: string;
    title: string;
    body: string;
    todo_id: number | string | null;
    read: boolean | string | number;
    created_at: string | Date;
    cleared: boolean | string | number;
    image: string | null;
    house_id: number | string | null;
  }>`
    select id, kind, title, body, todo_id, read, created_at, coalesce(cleared, false) as cleared, image, house_id
    from notifications
    where user_id = ${userId} and coalesce(cleared, false) = false and kind <> 'dev'
    order by created_at desc
    limit 80
  `;
  return rows.map((row) => ({
    id: asNum(row.id),
    kind: row.kind,
    title: row.title,
    body: row.body,
    todoId: asNumOrNull(row.todo_id),
    read: asBool(row.read),
    createdAt: asIso(row.created_at),
    cleared: asBool(row.cleared),
    image: row.image || null,
    houseId: asNumOrNull(row.house_id),
  }));
  } catch {
    return [];
  }
}

async function listNoticeHistory(sql: Sql, userId: string): Promise<Notice[]> {
  const rows = await sql<{
    id: number | string;
    kind: string;
    title: string;
    body: string;
    todo_id: number | string | null;
    read: boolean | string | number;
    created_at: string | Date;
    cleared: boolean | string | number;
    image: string | null;
    house_id: number | string | null;
  }>`
    select id, kind, title, body, todo_id, read, created_at, coalesce(cleared, false) as cleared, image, house_id
    from notifications
    where user_id = ${userId} and coalesce(cleared, false) = true and kind <> 'dev'
    order by created_at desc
    limit 100
  `;
  return rows.map((row) => ({
    id: asNum(row.id),
    kind: row.kind,
    title: row.title,
    body: row.body,
    todoId: asNumOrNull(row.todo_id),
    read: asBool(row.read),
    createdAt: asIso(row.created_at),
    cleared: asBool(row.cleared),
    image: row.image || null,
    houseId: asNumOrNull(row.house_id),
  }));
}

async function touchHouse(sql: Sql, houseId: number) {
  if (!houseId) return;
  await sql`update houses set revision = revision + 1 where id = ${houseId}`;
}

async function notifyOthers(
  sql: Sql,
  actorId: string,
  houseId: number,
  kind: string,
  title: string,
  body: string,
  todoId: number,
) {
  const members = await sql<{ user_id: string }>`
    select user_id from memberships
    where user_id <> ${actorId} and disabled = false and house_id = ${houseId}
  `;
  await notifyIds(
    sql,
    members.map((member) => member.user_id),
    kind,
    title,
    body,
    todoId,
    houseId,
  );
}

async function assertCategory(sql: Sql, categoryId: number | null, houseId: number) {
  if (categoryId == null) return;
  const rows = await sql<{ id: number }>`
    select id from categories where id = ${categoryId} and house_id = ${houseId}
  `;
  if (!rows[0]) throw new Error("Danh mục không còn tồn tại");
}

async function assigneeTargets(
  sql: Sql,
  actorId: string,
  houseId: number,
  assignAll: boolean,
  ids: string[],
): Promise<string[]> {
  if (assignAll) {
    const members = await sql<{ user_id: string }>`
      select user_id from memberships
      where disabled = false and user_id <> ${actorId} and house_id = ${houseId}
    `;
    return members.map((member) => member.user_id);
  }
  const unique = [...new Set(ids)].filter((id) => id && id !== actorId);
  const kept: string[] = [];
  for (const id of unique) {
    const rows = await sql<{ user_id: string }>`
      select user_id from memberships
      where user_id = ${id} and disabled = false and house_id = ${houseId}
    `;
    if (rows[0]) kept.push(id);
  }
  return kept;
}

async function writeAssignees(
  sql: Sql,
  todoId: number,
  actorId: string,
  houseId: number,
  assignAll: boolean,
  ids: string[],
) {
  const targets = await assigneeTargets(sql, actorId, houseId, assignAll, ids);
  await sql`update todos set assign_all = ${assignAll} where id = ${todoId}`;
  await sql`delete from todo_assignees where todo_id = ${todoId}`;
  if (!assignAll) {
    for (const id of targets) {
      await sql`
        insert into todo_assignees (todo_id, user_id)
        values (${todoId}, ${id})
        on conflict (todo_id, user_id) do nothing
      `;
    }
  }
  return targets;
}

async function writeAudience(sql: Sql, todoId: number, houseId: number, visibility: Visibility, ids: string[]) {
  await sql`delete from todo_audience where todo_id = ${todoId}`;
  if (visibility !== "limited") return;
  const members = await sql<{ user_id: string }>`select user_id from memberships where house_id = ${houseId}`;
  const known = new Set(members.map((member) => member.user_id));
  for (const id of ids) {
    if (!known.has(id)) continue;
    await sql`
      insert into todo_audience (todo_id, user_id)
      values (${todoId}, ${id})
      on conflict (todo_id, user_id) do nothing
    `;
  }
}

async function notifyIds(sql: Sql, ids: string[], kind: string, title: string, body: string, todoId: number | null, houseId: number | null = null) {
  for (const id of ids) {
    await sql`
      insert into notifications (user_id, kind, title, body, todo_id, house_id)
      values (${id}, ${kind}, ${title}, ${body}, ${todoId}, ${houseId})
    `;
  }
  await pushToUsers(sql, ids, title, body);
}

async function listMyGroups(sql: Sql, userId: string): Promise<GroupCard[]> {
  try {
  const joined = await sql<{
    id: number | string;
    name: string;
    code: string;
    avatar: string | null;
    role: string;
    unread: number | string;
    created_at: string | Date;
  }>`
    select h.id, h.name, h.code, h.avatar, m.role,
      (select count(*) from notifications n
        where n.user_id = ${userId} and n.house_id = h.id and n.read = false and coalesce(n.cleared, false) = false and n.kind <> 'dev') as unread,
      m.created_at
    from memberships m
    join houses h on h.id = m.house_id
    where m.user_id = ${userId} and m.disabled = false
    order by m.created_at desc
  `;
  const waiting = await sql<{
    id: number | string;
    name: string;
    code: string;
    avatar: string | null;
    created_at: string | Date;
  }>`
    select h.id, h.name, h.code, h.avatar, j.created_at
    from join_requests j
    join houses h on h.id = j.house_id
    where j.user_id = ${userId} and j.status = 'pending'
      and not exists (select 1 from memberships m where m.user_id = ${userId} and m.house_id = j.house_id)
    order by j.created_at desc
  `;
  const groups: GroupCard[] = joined.map((row) => ({
    id: asNum(row.id),
    name: row.name,
    code: row.code,
    avatar: row.avatar || null,
    role: normalizeRole(row.role),
    unread: asNum(row.unread),
    joinedAt: asIso(row.created_at),
    pending: false,
  }));
  for (const row of waiting) {
    groups.unshift({
      id: asNum(row.id),
      name: row.name,
      code: row.code,
      avatar: row.avatar || null,
      role: "member",
      unread: 0,
      joinedAt: asIso(row.created_at),
      pending: true,
    });
  }
  return groups;
  } catch {
    return [];
  }
}

function emptyHouse() {
  return {
    name: "",
    code: "",
    revision: 0,
    settings: parseSettings(null),
    joinPolicy: "open" as JoinPolicy,
    theme: null,
    avatar: null,
  };
}

async function pendingJoinFor(sql: Sql, userId: string) {
  const rows = await sql<{ id: number | string; name: string; code: string; message: string }>`
    select j.id, h.name, h.code, j.message
    from join_requests j
    join houses h on h.id = j.house_id
    where j.user_id = ${userId} and j.status = 'pending'
    order by j.created_at desc
    limit 1
  `;
  return rows[0] ? { id: asNum(rows[0].id), name: rows[0].name, code: rows[0].code, message: rows[0].message || "" } : null;
}

async function listJoinRequests(sql: Sql, houseId: number): Promise<JoinRequest[]> {
  const rows = await sql<{ id: number | string; user_id: string; display_name: string; created_at: string | Date; message: string; image: string | null }>`
    select id, user_id, display_name, created_at, message, image
    from join_requests
    where house_id = ${houseId} and status = 'pending'
    order by created_at asc
  `;
  return rows.map((row) => ({
    id: asNum(row.id),
    userId: row.user_id,
    displayName: row.display_name,
    createdAt: asIso(row.created_at),
    message: row.message || "",
    image: row.image || null,
  }));
}

async function announceMember(sql: Sql, houseId: number, joinerId: string, name: string) {
  const settings = await houseSettings(sql, houseId);
  if (!settings.announceJoins) return;
  const rows = await sql<{ user_id: string }>`
    select user_id from memberships
    where house_id = ${houseId} and user_id <> ${joinerId} and disabled = false and notify_joins = true
  `;
  await notifyIds(
    sql,
    rows.map((row) => row.user_id),
    "member_joined",
    "Có thành viên mới",
    `${name} vừa vào nhóm`,
    null,
    houseId,
  );
}

async function notifyApprovers(sql: Sql, houseId: number, name: string, message = "") {
  const settings = await houseSettings(sql, houseId);
  const members = await listProfiles(sql, houseId);
  const ids = members
    .filter((member) => !member.disabled && (member.role === "leader" || member.role === "deputy") && allowed(member, settings, "approveMembers"))
    .map((member) => member.userId);
  const body = message.trim() ? `${name}: ${message.trim().slice(0, 180)}` : `${name} đang chờ bạn duyệt`;
  await notifyIds(sql, ids, "join_request", "Có người xin vào nhóm", body, null, houseId);
}

export const loadHome = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<HomeData> => {
    const sql = await getSql();
    const me = await ensureProfile(sql, context.userId);
    let vapidPublicKey: string | null = null;
    try {
      vapidPublicKey = await ensureVapid(sql);
    } catch {
      vapidPublicKey = null;
    }
    if (!me.houseId) {
      const notices = await listNotices(sql, context.userId, 0);
      return {
        locked: false,
        needsGroup: true,
        pendingJoin: await pendingJoinFor(sql, context.userId),
        joinRequests: [],
        groups: await listMyGroups(sql, context.userId),
        me,
        house: emptyHouse(),
        vapidPublicKey,
        members: [me],
        categories: [],
        todos: [],
        notices,
      };
    }
    const houseRows = await sql<{
      name: string;
      code: string;
      revision: number | string;
      settings: unknown;
      join_policy: string;
      theme: string | null;
      avatar: string | null;
    }>`
      select name, code, revision, settings, join_policy, theme, avatar from houses where id = ${me.houseId}
    `;
    const houseRow = houseRows[0];
    const house = {
      name: houseRow?.name ?? "",
      code: houseRow?.code ?? "",
      revision: asNum(houseRow?.revision),
      settings: parseSettings(houseRow?.settings),
      joinPolicy: houseRow?.join_policy === "approval" ? ("approval" as JoinPolicy) : ("open" as JoinPolicy),
      theme: houseRow?.theme ?? null,
      avatar: houseRow?.avatar || null,
    };
    if (me.disabled) {
      return {
        locked: true,
        needsGroup: false,
        pendingJoin: null,
        joinRequests: [],
        groups: await listMyGroups(sql, context.userId),
        me,
        house,
        vapidPublicKey,
        members: [],
        categories: [],
        todos: [],
        notices: [],
      };
    }
    const canReview = me.role === "leader" || (me.role === "deputy" && allowed(me, house.settings, "approveMembers"));
    const [members, categories, todos, notices, joinRequests] = await Promise.all([
      listProfiles(sql, me.houseId),
      listCategories(sql, me.houseId),
      listVisible(sql, me),
      listNotices(sql, context.userId, me.houseId),
      canReview ? listJoinRequests(sql, me.houseId) : Promise.resolve([] as JoinRequest[]),
    ]);
    const groups = await listMyGroups(sql, context.userId);
    return { locked: false, needsGroup: false, pendingJoin: null, joinRequests, groups, me, house, vapidPublicKey, members, categories, todos, notices };
  });

export const loadPulse = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ revision: number }> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    if (!me.houseId) return { revision: 0 };
    const rows = await sql<{ revision: number | string }>`
      select revision from houses where id = ${me.houseId}
    `;
    return { revision: asNum(rows[0]?.revision) };
  });

export const createTodo = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: TodoDraft) => parseDraft(input))
  .handler(async ({ context, data }): Promise<Todo> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const settings = await houseSettings(sql, me.houseId);
    if ((data.assignAll || data.assigneeIds.length > 0) && !allowed(me, settings, "canAssign")) {
      throw new Error("Nhóm này chưa cho phép bạn giao việc.");
    }
    await assertCategory(sql, data.categoryId, me.houseId);
    const inserted = await sql<{ id: number | string }>`
      insert into todos (user_id, title, body, category_id, visibility, due_at, due_time, image, assign_all, house_id)
      values (${context.userId}, ${data.title}, ${data.body}, ${data.categoryId}, ${data.visibility}, ${data.dueAt}, ${data.dueTime}, ${data.image}, ${data.assignAll}, ${me.houseId})
      returning id
    `;
    const id = asNum(inserted[0]?.id);
    const targets = await writeAssignees(sql, id, context.userId, me.houseId, data.assignAll, data.assigneeIds);
    await writeAudience(sql, id, me.houseId, data.visibility, data.audienceIds);
    const assigned = new Set(targets);
    if (data.visibility === "public") {
      const members = await sql<{ user_id: string }>`
        select user_id from memberships
        where user_id <> ${context.userId} and disabled = false and house_id = ${me.houseId}
      `;
      const watchers = members.map((member) => member.user_id).filter((userId) => !assigned.has(userId));
      await notifyIds(sql, watchers, "todo_created", "Việc mới trong nhóm", `${me.displayName}: ${data.title}`, id, me.houseId);
    }
    if (data.visibility === "limited") {
      const watchers = data.audienceIds.filter((userId) => userId !== context.userId && !assigned.has(userId));
      await notifyIds(sql, watchers, "todo_created", "Bạn được xem một việc", `${me.displayName}: ${data.title}`, id, me.houseId);
    }
    await notifyIds(sql, targets, "assigned", "Bạn được giao việc", `${me.displayName}: ${data.title}`, id, me.houseId);
    await touchHouse(sql, me.houseId);
    const todo = await oneVisible(sql, me, id);
    if (!todo) throw new Error("Không tạo được việc");
    return todo;
  });

export const updateTodo = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: TodoDraft & { id: number }) => {
    const id = asNum(input.id);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
    return { id, ...parseDraft(input) };
  })
  .handler(async ({ context, data }): Promise<Todo> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const rows = await sql<{ user_id: string; visibility: string; assign_all: boolean | string | number; house_id: number | string | null }>`
      select user_id, visibility, assign_all, house_id from todos where id = ${data.id}
    `;
    const current = rows[0];
    if (!current || asNum(current.house_id) !== me.houseId) throw new Error("Không tìm thấy việc");
    if (current.user_id !== context.userId) throw new Error("Chỉ người tạo mới sửa được việc này");
    const settings = await houseSettings(sql, me.houseId);
    if ((data.assignAll || data.assigneeIds.length > 0) && !allowed(me, settings, "canAssign")) {
      throw new Error("Nhóm này chưa cho phép bạn giao việc.");
    }
    const previousIds = await sql<{ user_id: string }>`select user_id from todo_assignees where todo_id = ${data.id}`;
    const previous = new Set(
      await assigneeTargets(
        sql,
        context.userId,
        me.houseId,
        asBool(current.assign_all),
        previousIds.map((row) => row.user_id),
      ),
    );
    await assertCategory(sql, data.categoryId, me.houseId);
    await sql`
      update todos
      set title = ${data.title},
          body = ${data.body},
          category_id = ${data.categoryId},
          visibility = ${data.visibility},
          due_at = ${data.dueAt},
          due_time = ${data.dueTime},
          image = ${data.image},
          assign_all = ${data.assignAll},
          updated_at = now()
      where id = ${data.id}
    `;
    const targets = await writeAssignees(sql, data.id, context.userId, me.houseId, data.assignAll, data.assigneeIds);
    await writeAudience(sql, data.id, me.houseId, data.visibility, data.audienceIds);
    const fresh = targets.filter((id) => !previous.has(id));
    await notifyIds(sql, fresh, "assigned", "Bạn được giao việc", `${me.displayName}: ${data.title}`, data.id, me.houseId);
    const watching = targets.filter((id) => id !== context.userId && !fresh.includes(id));
    await notifyIds(sql, watching, "assigned_edit", "Việc được giao vừa được sửa", `${me.displayName}: ${data.title}`, data.id, me.houseId);
    if (current.visibility === "private" && data.visibility === "public") {
      await notifyOthers(sql, context.userId, me.houseId, "todo_created", "Việc được chia sẻ", `${me.displayName}: ${data.title}`, data.id);
    }
    await touchHouse(sql, me.houseId);
    const todo = await oneVisible(sql, me, data.id);
    if (!todo) throw new Error("Không cập nhật được việc");
    return todo;
  });

export const toggleTodo = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => {
    const id = asNum(input.id);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
    return { id };
  })
  .handler(async ({ context, data }): Promise<Todo> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const rows = await sql<{
      user_id: string;
      visibility: string;
      done: boolean | string;
      title: string;
      assign_all: boolean | string | number;
      assigned: boolean | string | number;
    }>`
      select
        t.user_id,
        t.visibility,
        t.done,
        t.title,
        t.assign_all,
        exists(select 1 from todo_assignees a where a.todo_id = t.id and a.user_id = ${context.userId}) as assigned
      from todos t
      join memberships author on author.user_id = t.user_id and author.house_id = t.house_id
      where t.id = ${data.id} and author.house_id = ${me.houseId}
    `;
    const current = rows[0];
    if (!current) throw new Error("Không tìm thấy việc");
    const allowed =
      current.user_id === context.userId ||
      me.role === "leader" ||
      asBool(current.assign_all) ||
      asBool(current.assigned);
    if (!allowed) throw new Error("Chỉ người tạo, người được giao hoặc nhóm trưởng mới đánh dấu xong được");
    const next = !asBool(current.done);
    await sql`
      update todos
      set done = ${next},
          completed_at = ${next ? new Date().toISOString() : null},
          updated_at = now()
      where id = ${data.id}
    `;
    if (next && current.visibility === "public") {
      await notifyOthers(sql, context.userId, me.houseId, "todo_done", "Đã xong một việc", `${me.displayName} hoàn thành: ${current.title}`, data.id);
    }
    await touchHouse(sql, me.houseId);
    const todo = await oneVisible(sql, me, data.id);
    if (!todo) throw new Error("Không cập nhật được việc");
    return todo;
  });

export const deleteTodo = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => {
    const id = asNum(input.id);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
    return { id };
  })
  .handler(async ({ context, data }): Promise<{ id: number }> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const rows = await sql<{ user_id: string; done: boolean | string | number; house_id: number | string | null }>`
      select t.user_id, t.done, author.house_id
      from todos t
      join memberships author on author.user_id = t.user_id and author.house_id = t.house_id
      where t.id = ${data.id}
    `;
    const current = rows[0];
    if (!current || asNum(current.house_id) !== me.houseId) return { id: data.id };
    const settings = await houseSettings(sql, me.houseId);
    if (asBool(current.done) && current.user_id === context.userId && settings.membersCanDeleteOwnHistory) {
      await sql`delete from todos where id = ${data.id}`;
      await touchHouse(sql, me.houseId);
      return { id: data.id };
    }
    if (asBool(current.done) && !allowed(me, settings, "deleteHistory")) {
      throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa lịch sử");
    }
    if (!asBool(current.done) && current.user_id !== context.userId && !allowed(me, settings, "deleteOthers")) {
      throw new Error("Chỉ người tạo, nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa được");
    }
    await sql`delete from todos where id = ${data.id}`;
    await touchHouse(sql, me.houseId);
    return { id: data.id };
  });

function mapComment(row: {
  id: number | string;
  todo_id: number | string;
  user_id: string;
  author_name: string;
  body: string | null;
  image: string | null;
  created_at: string | Date;
}): Comment {
  return {
    id: asNum(row.id),
    todoId: asNum(row.todo_id),
    userId: row.user_id,
    authorName: row.author_name,
    body: row.body ?? "",
    image: row.image || null,
    createdAt: asIso(row.created_at),
  };
}

export const listComments = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { todoId: number }) => {
    const todoId = asNum(input.todoId);
    if (!Number.isInteger(todoId) || todoId <= 0) throw new Error("Việc không hợp lệ");
    return { todoId };
  })
  .handler(async ({ context, data }): Promise<Comment[]> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const visible = await oneVisible(sql, me, data.todoId);
    if (!visible) throw new Error("Không tìm thấy việc");
    const rows = await sql<{
      id: number | string;
      todo_id: number | string;
      user_id: string;
      author_name: string;
      body: string | null;
      image: string | null;
      created_at: string | Date;
    }>`
      select c.id, c.todo_id, c.user_id, p.display_name as author_name, c.body, c.image, c.created_at
      from comments c
      join todos td on td.id = c.todo_id
      join memberships p on p.user_id = c.user_id and p.house_id = td.house_id
      where c.todo_id = ${data.todoId}
      order by c.created_at asc
    `;
    return rows.map(mapComment);
  });

export const addComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { todoId: number; body?: string; image?: string | null }) => parseComment(input))
  .handler(async ({ context, data }): Promise<Comment> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const visible = await oneVisible(sql, me, data.todoId);
    if (!visible) throw new Error("Không tìm thấy việc");
    const inserted = await sql<{ id: number | string }>`
      insert into comments (todo_id, user_id, body, image)
      values (${data.todoId}, ${context.userId}, ${data.body}, ${data.image})
      returning id
    `;
    const id = asNum(inserted[0]?.id);
    if (visible.visibility === "public") {
      const snippet = data.body ? data.body.slice(0, 80) : "Đã gửi một ảnh";
      await notifyOthers(sql, context.userId, me.houseId, "comment", "Có lời nhắn mới", `${me.displayName}: ${snippet}`, data.todoId);
    }
    await touchHouse(sql, me.houseId);
    return {
      id,
      todoId: data.todoId,
      userId: context.userId,
      authorName: me.displayName,
      body: data.body,
      image: data.image,
      createdAt: new Date().toISOString(),
    };
  });

export const deleteComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => {
    const id = asNum(input.id);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Bình luận không hợp lệ");
    return { id };
  })
  .handler(async ({ context, data }): Promise<{ id: number }> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const rows = await sql<{ user_id: string; todo_id: number | string }>`
      select user_id, todo_id from comments where id = ${data.id}
    `;
    const current = rows[0];
    if (!current) return { id: data.id };
    if (current.user_id !== context.userId && !allowed(me, await houseSettings(sql, me.houseId), "deleteOthers")) {
      throw new Error("Chỉ người viết, nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa được");
    }
    const visible = await oneVisible(sql, me, asNum(current.todo_id));
    if (!visible) throw new Error("Không tìm thấy việc");
    await sql`delete from comments where id = ${data.id}`;
    await touchHouse(sql, me.houseId);
    return { id: data.id };
  });

export const toggleReaction = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number; emoji: string }) => {
    const id = asNum(input.id);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
    return { id, emoji: parseEmoji(input.emoji) };
  })
  .handler(async ({ context, data }): Promise<Todo> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const visible = await oneVisible(sql, me, data.id);
    if (!visible) throw new Error("Không tìm thấy việc");
    if (!REACTIONS.includes(data.emoji as (typeof REACTIONS)[number])) {
      throw new Error("Cảm xúc không hợp lệ");
    }
    const existing = await sql<{ emoji: string }>`
      select emoji from reactions
      where todo_id = ${data.id} and user_id = ${context.userId} and emoji = ${data.emoji}
    `;
    if (existing[0]) {
      await sql`
        delete from reactions
        where todo_id = ${data.id} and user_id = ${context.userId} and emoji = ${data.emoji}
      `;
    } else {
      await sql`
        insert into reactions (todo_id, user_id, emoji)
        values (${data.id}, ${context.userId}, ${data.emoji})
      `;
    }
    await touchHouse(sql, me.houseId);
    const todo = await oneVisible(sql, me, data.id);
    if (!todo) throw new Error("Không cập nhật được cảm xúc");
    return todo;
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number | null; name: string; color: string }) => {
    const name = parseCategoryName(input.name);
    const color = parseColor(input.color);
    if (input.id == null) return { id: null, name, color };
    const id = asNum(input.id);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Danh mục không hợp lệ");
    return { id, name, color };
  })
  .handler(async ({ context, data }): Promise<Category> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    if (!allowed(me, await houseSettings(sql, me.houseId), "manageCategories")) {
      throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới sửa mục.");
    }
    if (data.id == null) {
      const rows = await sql<{ id: number | string; name: string; color: string; created_by: string }>`
        insert into categories (name, color, created_by, house_id)
        values (${data.name}, ${data.color}, ${context.userId}, ${me.houseId})
        returning id, name, color, created_by
      `;
      await touchHouse(sql, me.houseId);
      const row = rows[0];
      return { id: asNum(row.id), name: row.name, color: row.color, createdBy: row.created_by };
    }
    const rows = await sql<{ id: number | string; name: string; color: string; created_by: string }>`
      update categories
      set name = ${data.name}, color = ${data.color}
      where id = ${data.id} and house_id = ${me.houseId}
      returning id, name, color, created_by
    `;
    if (!rows[0]) throw new Error("Không tìm thấy danh mục");
    await touchHouse(sql, me.houseId);
    return { id: asNum(rows[0].id), name: rows[0].name, color: rows[0].color, createdBy: rows[0].created_by };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => {
    const id = asNum(input.id);
    if (!Number.isInteger(id) || id <= 0) throw new Error("Danh mục không hợp lệ");
    return { id };
  })
  .handler(async ({ context, data }): Promise<{ id: number }> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    if (!allowed(me, await houseSettings(sql, me.houseId), "manageCategories")) {
      throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa mục.");
    }
    await sql`delete from categories where id = ${data.id} and house_id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return { id: data.id };
  });

async function requireLeader(sql: Sql, userId: string): Promise<Profile> {
  const me = await requireProfile(sql, userId);
  if (me.role !== "leader") throw new Error("Chỉ nhóm trưởng mới làm được việc này");
  return me;
}

async function requireManager(sql: Sql, userId: string): Promise<Profile> {
  const me = await requireProfile(sql, userId);
  if (!managesGroup(me)) throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới sửa cài đặt nhóm.");
  return me;
}

async function leaderCount(sql: Sql, houseId: number, exceptUserId?: string): Promise<number> {
  const rows = await sql<{ user_id: string }>`
    select user_id from memberships where role = 'leader' and house_id = ${houseId}
  `;
  return rows.filter((row) => row.user_id !== exceptUserId).length;
}

export const setMemberRole = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string; role: Role }) => {
    if (input.role !== "leader" && input.role !== "deputy" && input.role !== "member") {
      throw new Error("Vai trò không hợp lệ");
    }
    if (!input.userId) throw new Error("Thiếu thành viên");
    return input;
  })
  .handler(async ({ context, data }): Promise<Profile[]> => {
    const sql = await getSql();
    const me = await requireLeader(sql, context.userId);
    const targets = await sql<{ role: string }>`
      select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
    `;
    const current = normalizeRole(targets[0]?.role);
    if (!targets[0]) throw new Error("Không tìm thấy thành viên");
    if (current === "leader" && data.userId !== me.userId) {
      throw new Error("Không thể tước quyền nhóm trưởng. Họ chỉ mất quyền khi tự từ chức.");
    }
    if (data.role === "leader" && current !== "leader") {
      const count = await leaderCount(sql, me.houseId);
      if (count >= 5) throw new Error("Một nhóm chỉ có tối đa 5 nhóm trưởng.");
    }
    if (data.userId === me.userId && data.role !== "leader") {
      const others = await leaderCount(sql, me.houseId, me.userId);
      if (others < 1) {
        throw new Error("Nhóm chỉ còn một nhóm trưởng. Hãy trao quyền cho người khác trước khi từ chức.");
      }
    }
    const freshPerms = data.role === "deputy" && current !== "deputy" ? JSON.stringify(DEFAULT_DEPUTY_PERMS) : null;
    const updated = freshPerms
      ? await sql<{ user_id: string }>`
          update memberships
          set role = ${data.role}, perms = ${freshPerms}::jsonb
          where user_id = ${data.userId} and house_id = ${me.houseId}
          returning user_id
        `
      : await sql<{ user_id: string }>`
          update memberships
          set role = ${data.role}
          where user_id = ${data.userId} and house_id = ${me.houseId}
          returning user_id
        `;
    if (!updated[0]) throw new Error("Không tìm thấy thành viên");
    await touchHouse(sql, me.houseId);
    return listProfiles(sql, me.houseId);
  });

export const setDeputyPerms = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string; perms: DeputyPerms }) => {
    if (!input.userId) throw new Error("Thiếu thành viên");
    return { userId: input.userId, perms: parsePerms(input.perms) };
  })
  .handler(async ({ context, data }): Promise<Profile[]> => {
    const sql = await getSql();
    const me = await requireLeader(sql, context.userId);
    const targets = await sql<{ role: string }>`
      select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
    `;
    if (normalizeRole(targets[0]?.role) !== "deputy") throw new Error("Chỉ chỉnh quyền của nhóm phó.");
    const updated = await sql<{ user_id: string }>`
      update memberships set perms = ${JSON.stringify(data.perms)}::jsonb
      where user_id = ${data.userId} and house_id = ${me.houseId}
      returning user_id
    `;
    if (!updated[0]) throw new Error("Không tìm thấy thành viên");
    await touchHouse(sql, me.houseId);
    return listProfiles(sql, me.houseId);
  });

export const setGroupSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: GroupSettings) => parseSettings(input))
  .handler(async ({ context, data }): Promise<GroupSettings> => {
    const sql = await getSql();
    const me = await requireManager(sql, context.userId);
    await sql`update houses set settings = ${JSON.stringify(data)}::jsonb where id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return data;
  });

export const setMemberDisabled = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string; disabled: boolean }) => {
    if (!input.userId) throw new Error("Thiếu thành viên");
    return { userId: input.userId, disabled: Boolean(input.disabled) };
  })
  .handler(async ({ context, data }): Promise<Profile[]> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const settings = await houseSettings(sql, me.houseId);
    if (!allowed(me, settings, "lockMembers")) throw new Error("Bạn không được khóa thành viên.");
    if (data.userId === context.userId) throw new Error("Không thể khóa chính mình");
    if (data.disabled) {
      const target = await sql<{ role: string }>`
        select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
      `;
      if (!target[0]) throw new Error("Không tìm thấy thành viên");
      const role = normalizeRole(target[0].role);
      if (role === "leader") throw new Error("Không khóa nhóm trưởng.");
      if (role === "deputy" && me.role !== "leader") throw new Error("Chỉ nhóm trưởng mới khóa nhóm phó.");
    }
    const updated = await sql<{ user_id: string }>`
      update memberships set disabled = ${data.disabled}
      where user_id = ${data.userId} and house_id = ${me.houseId}
      returning user_id
    `;
    if (!updated[0]) throw new Error("Không tìm thấy thành viên");
    await touchHouse(sql, me.houseId);
    return listProfiles(sql, me.houseId);
  });

export const markNoticesRead = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ ok: true }> => {
    const sql = await getSql();
    const me = await ensureProfile(sql, context.userId);
    if (me.houseId) {
      await sql`update notifications set read = true where user_id = ${context.userId} and house_id = ${me.houseId} and read = false`;
    }
    await sql`update notifications set read = true where user_id = ${context.userId} and house_id is null and read = false`;
    return { ok: true };
  });

export const renameMe = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { displayName: string }) => {
    const displayName = cleanName(input.displayName);
    if (!displayName) throw new Error("Tên từ 2 đến 24 ký tự, gồm chữ, số và khoảng trắng.");
    return { displayName };
  })
  .handler(async ({ context, data }): Promise<Profile> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const clash = await sql<{ user_id: string }>`
      select user_id from memberships
      where lower(display_name) = lower(${data.displayName})
        and user_id <> ${context.userId}
        and house_id = ${me.houseId}
    `;
    if (clash[0]) throw new Error("Tên này đã có người dùng.");
    const rows = await sql<{ user_id: string }>`
      update memberships
      set display_name = ${data.displayName}
      where user_id = ${context.userId} and house_id = ${me.houseId}
      returning user_id
    `;
    if (!rows[0]) throw new Error("Không cập nhật được tên");
    await touchHouse(sql, me.houseId);
    return { ...me, displayName: data.displayName };
  });

export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { password: string }) => {
    const password = typeof input.password === "string" ? input.password : "";
    if (password.length < 8 || password.length > 128) throw new Error("Sai mật khẩu.");
    return { password };
  })
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const sql = await getSql();
    const me = await ensureProfile(sql, context.userId);
    const accounts = await sql<{ password: string | null }>`
      select password from "account"
      where "userId" = ${context.userId} and "providerId" = 'credential'
    `;
    const hash = accounts[0]?.password;
    if (!hash) throw new Error("Không tìm thấy mật khẩu của tài khoản này.");
    const ok = await verifyPassword({ hash, password: data.password });
    if (!ok) throw new Error("Sai mật khẩu.");
    const led = await sql<{ house_id: number | string }>`
      select house_id from memberships where user_id = ${context.userId} and role = 'leader'
    `;
    for (const row of led) {
      const houseId = asNum(row.house_id);
      const others = await sql<{ n: number | string }>`
        select count(*) as n from memberships where house_id = ${houseId} and user_id <> ${context.userId}
      `;
      const leaders = await leaderCount(sql, houseId, context.userId);
      if (asNum(others[0]?.n) > 0 && leaders < 1) {
        throw new Error("Hãy trao quyền nhóm trưởng cho người khác trước khi xóa tài khoản.");
      }
    }
    if (me.houseId) await touchHouse(sql, me.houseId);
    await wipeUser(sql, context.userId);
    return { ok: true };
  });

async function wipeUser(sql: Sql, userId: string) {
  await sql`
    delete from notifications
    where user_id = ${userId} or todo_id in (select id from todos where user_id = ${userId})
  `;
  await sql`delete from comments where user_id = ${userId}`;
  await sql`delete from reactions where user_id = ${userId}`;
  await sql`delete from todos where user_id = ${userId}`;
  await sql`delete from member_passwords where user_id = ${userId}`;
  await sql`delete from push_subscriptions where user_id = ${userId}`;
  await sql`delete from memberships where user_id = ${userId}`;
  await sql`delete from profiles where user_id = ${userId}`;
  await sql`delete from "session" where "userId" = ${userId}`;
  await sql`delete from "account" where "userId" = ${userId}`;
  await sql`delete from "user" where id = ${userId}`;
}


export const setRecovery = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { word: string }) => {
    const word = typeof input?.word === "string" ? input.word.trim() : "";
    if (word.length < 4 || word.length > 40) throw new Error("Từ khôi phục từ 4 đến 40 ký tự.");
    return { word };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const hash = await hashPassword(data.word.toLowerCase());
    await sql`update profiles set recovery_hash = ${hash} where user_id = ${context.userId}`;
    return { ok: true as const };
  });

export const resetPassword = createServerFn({ method: "POST" })
  .validator((input: { login: string; word: string; password: string }) => {
    const login = cleanName(input?.login ?? "");
    const word = typeof input?.word === "string" ? input.word.trim() : "";
    const password = typeof input?.password === "string" ? input.password : "";
    if (!login) throw new Error("Nhập tên đăng nhập.");
    if (word.length < 4) throw new Error("Nhập từ khôi phục.");
    if (password.length < 8 || password.length > 128) throw new Error("Mật khẩu mới cần từ 8 đến 128 ký tự.");
    return { login, word, password };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const email = accountToEmail(data.login);
    const users = await sql<{ id: string }>`select id from "user" where lower(email) = lower(${email})`;
    const userId = users[0]?.id;
    if (!userId) throw new Error("Không có tài khoản với tên này.");
    const rows = await sql<{ recovery_hash: string | null }>`select recovery_hash from profiles where user_id = ${userId}`;
    const hash = rows[0]?.recovery_hash;
    if (!hash) throw new Error("Tài khoản này chưa đặt từ khôi phục. Hãy nhờ nhóm trưởng đặt lại mật khẩu.");
    const ok = await verifyPassword({ hash, password: data.word.toLowerCase() });
    if (!ok) throw new Error("Từ khôi phục không đúng.");
    const next = await hashPassword(data.password);
    await sql`update "account" set password = ${next}, "updatedAt" = ${new Date().toISOString()} where "userId" = ${userId} and "providerId" = 'credential'`;
    return { ok: true as const };
  });

export const saveKnownPassword = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { password: string }) => {
    const password = typeof input.password === "string" ? input.password : "";
    if (password.length < 8 || password.length > 128) throw new Error("Mật khẩu không hợp lệ.");
    return { password };
  })
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const sql = await getSql();
    await ensureProfile(sql, context.userId);
    await sql`delete from member_passwords where user_id = ${context.userId}`;
    return { ok: true };
  });

export const loadMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string }) => {
    if (!input.userId) throw new Error("Thiếu thành viên");
    return { userId: input.userId };
  })
  .handler(async ({ context, data }): Promise<MemberFile> => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const profiles = await sql<ProfileRow>`
      select m.user_id, m.display_name, p.account_name, m.role, m.disabled, m.house_id, m.perms,
             p.avatar, m.notify_joins, m.history_visibility, m.created_at,
             coalesce((select json_agg(v.viewer_id) from history_viewers v where v.house_id = m.house_id and v.user_id = m.user_id), '[]'::json) as history_viewer_ids
      from memberships m
      join profiles p on p.user_id = m.user_id
      where m.user_id = ${data.userId} and m.house_id = ${me.houseId}
    `;
    const profile = profiles[0] ? mapProfile(profiles[0]) : null;
    if (!profile) throw new Error("Không tìm thấy thành viên");
    const settings = await houseSettings(sql, me.houseId);
    const seeAll = me.role === "leader" || data.userId === context.userId;
    const seePosts = seeAll || allowed(me, settings, "seeOthers");
    const rows = seeAll
      ? await sql<TodoRow>`
          select
            t.id, t.user_id, p.display_name as author_name, t.title, t.body,
            t.category_id, c.name as category_name, c.color as category_color,
            t.visibility, t.done, t.due_at::text as due_at, t.due_time, t.image,
            (select count(*) from comments cm where cm.todo_id = t.id) as comment_count,
            t.assign_all,
            coalesce((
              select json_agg(a.user_id order by a.user_id)
              from todo_assignees a
              where a.todo_id = t.id
            ), '[]'::json) as assignee_ids,
      coalesce((select json_agg(au.user_id order by au.user_id) from todo_audience au where au.todo_id = t.id), '[]'::json) as audience_ids,
            t.completed_at, t.created_at,
            coalesce((
              select json_agg(json_build_object('emoji', r.emoji, 'userId', r.user_id) order by r.emoji)
              from reactions r where r.todo_id = t.id
            ), '[]'::json) as reactions
          from todos t
          join memberships p on p.user_id = t.user_id and p.house_id = t.house_id
          left join categories c on c.id = t.category_id
          where (t.user_id = ${data.userId}
            or t.assign_all
            or exists (select 1 from todo_assignees a where a.todo_id = t.id and a.user_id = ${data.userId}))
            and t.house_id = ${me.houseId}
          order by t.created_at desc
        `
      : await sql<TodoRow>`
          select
            t.id, t.user_id, p.display_name as author_name, t.title, t.body,
            t.category_id, c.name as category_name, c.color as category_color,
            t.visibility, t.done, t.due_at::text as due_at, t.due_time, t.image,
            (select count(*) from comments cm where cm.todo_id = t.id) as comment_count,
            t.assign_all,
            coalesce((
              select json_agg(a.user_id order by a.user_id)
              from todo_assignees a
              where a.todo_id = t.id
            ), '[]'::json) as assignee_ids,
      coalesce((select json_agg(au.user_id order by au.user_id) from todo_audience au where au.todo_id = t.id), '[]'::json) as audience_ids,
            t.completed_at, t.created_at,
            coalesce((
              select json_agg(json_build_object('emoji', r.emoji, 'userId', r.user_id) order by r.emoji)
              from reactions r where r.todo_id = t.id
            ), '[]'::json) as reactions
          from todos t
          join memberships p on p.user_id = t.user_id and p.house_id = t.house_id
          left join categories c on c.id = t.category_id
          where t.user_id = ${data.userId} and t.visibility = 'public' and ${seePosts} and t.house_id = ${me.houseId}
          order by t.created_at desc
        `;
    const mapped = rows.map(mapTodo);
    const historyAllowed =
      me.userId === profile.userId ||
      me.role === "leader" ||
      (me.role === "deputy" && allowed(me, settings, "seeHistory")) ||
      profile.historyVisibility === "everyone" ||
      (profile.historyVisibility === "limited" && profile.historyViewerIds.includes(me.userId));
    const doneCount = mapped.filter((todo) => todo.done).length;
    return {
      userId: profile.userId,
      displayName: profile.displayName,
      role: profile.role,
      disabled: profile.disabled,
      accountName: profile.accountName,
      historyAllowed,
      doneCount,
      todos: historyAllowed ? mapped : mapped.filter((todo) => !todo.done),
    };
  });

export const deleteMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string }) => {
    if (!input.userId) throw new Error("Thiếu thành viên");
    return { userId: input.userId };
  })
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const sql = await getSql();
    const me = await requireLeader(sql, context.userId);
    if (data.userId === me.userId) throw new Error("Không xóa chính mình ở đây. Dùng xóa tài khoản.");
    const target = await sql<{ role: string }>`
      select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
    `;
    if (!target[0]) throw new Error("Không tìm thấy thành viên");
    if (normalizeRole(target[0].role) === "leader") {
      throw new Error("Không xóa nhóm trưởng. Họ phải tự từ chức hoặc tự xóa tài khoản.");
    }
    await sql`delete from todos where user_id = ${data.userId} and house_id = ${me.houseId}`;
    await sql`delete from memberships where user_id = ${data.userId} and house_id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return { ok: true };
  });

export const savePushSubscription = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { endpoint: string; p256dh: string; auth: string }) => {
    const endpoint = typeof input.endpoint === "string" ? input.endpoint : "";
    const p256dh = typeof input.p256dh === "string" ? input.p256dh : "";
    const auth = typeof input.auth === "string" ? input.auth : "";
    if (!endpoint.startsWith("https://") || endpoint.length > 2000 || !p256dh || !auth || p256dh.length > 300 || auth.length > 300) {
      throw new Error("Không đăng ký được thông báo trên máy này.");
    }
    return { endpoint, p256dh, auth };
  })
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const sql = await getSql();
    await requireProfile(sql, context.userId);
    await sql`
      insert into push_subscriptions (user_id, endpoint, p256dh, auth)
      values (${context.userId}, ${data.endpoint}, ${data.p256dh}, ${data.auth})
      on conflict (endpoint) do update
        set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth
    `;
    return { ok: true };
  });

function parseAvatar(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !value.startsWith("data:image/jpeg") || value.length > 180_000) {
    throw new Error("Ảnh đại diện chưa hợp lệ. Chọn ảnh nhỏ hơn.");
  }
  return value;
}

async function claimHouse(sql: Sql, userId: string, houseId: number, displayName: string, role: Role, activate = false) {
  const already = await sql<{ user_id: string }>`
    select user_id from memberships where user_id = ${userId} and house_id = ${houseId}
  `;
  if (already[0]) throw new Error("Bạn đã ở trong nhóm này.");
  const clash = await sql<{ user_id: string }>`
    select user_id from memberships
    where house_id = ${houseId} and lower(display_name) = lower(${displayName}) and user_id <> ${userId}
  `;
  if (clash[0]) throw new Error("Tên hiển thị này đã có trong nhóm. Hãy đổi tên rồi thử lại.");
  await sql`
    insert into memberships (user_id, house_id, display_name, role)
    values (${userId}, ${houseId}, ${displayName}, ${role})
  `;
  if (activate) await sql`update profiles set active_house_id = ${houseId} where user_id = ${userId}`;
  else await sql`update profiles set active_house_id = ${houseId} where user_id = ${userId} and active_house_id is null`;
}

export const createMyGroup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; policy: JoinPolicy; theme: string; categories: string[] }) => {
    const name = cleanHouseName(input?.name ?? "");
    if (!name) throw new Error("Tên nhóm từ 2 đến 40 ký tự.");
    const policy: JoinPolicy = input?.policy === "approval" ? "approval" : "open";
    const theme = isThemeId(input?.theme) ? input.theme : "sage";
    const categories = Array.isArray(input?.categories)
      ? input.categories.map((item) => parseCategoryName(String(item))).slice(0, 8)
      : [];
    return { name, policy, theme, categories };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await ensureProfile(sql, context.userId);
    let code = "";
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const next = makeHouseCode();
      const clash = await sql<{ id: number | string }>`select id from houses where code = ${next}`;
      if (!clash[0]) {
        code = next;
        break;
      }
    }
    if (!code) throw new Error("Chưa tạo được mã nhóm. Thử lại.");
    const inserted = await sql<{ id: number | string }>`
      insert into houses (name, code, join_policy, theme)
      values (${data.name}, ${code}, ${data.policy}, ${data.theme})
      returning id
    `;
    const houseId = asNum(inserted[0]?.id);
    await seedChosenCategories(sql, houseId, data.categories);
    await claimHouse(sql, context.userId, houseId, me.accountName || me.displayName, "leader", true);
    await sql`delete from join_requests where user_id = ${context.userId} and status = 'pending'`;
    return { code, name: data.name };
  });

export const requestJoin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { code: string; message?: string; image?: string | null }) => {
    const code = normalizeCode(input?.code ?? "");
    if (!code) throw new Error("Mã nhóm gồm 4 đến 8 chữ hoặc số.");
    const message = typeof input?.message === "string" ? input.message.trim().slice(0, 280) : "";
    let image: string | null = null;
    if (input?.image) image = parseAvatar(input.image);
    return { code, message, image };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await ensureProfile(sql, context.userId);
    const houses = await sql<{ id: number | string; name: string; join_policy: string }>`
      select id, name, join_policy from houses where code = ${data.code}
    `;
    const house = houses[0];
    if (!house) throw new Error("Không có nhóm với mã này.");
    const houseId = asNum(house.id);
    if (house.join_policy !== "approval") {
      await claimHouse(sql, context.userId, houseId, me.accountName || me.displayName, "member", true);
      await sql`delete from join_requests where user_id = ${context.userId} and house_id = ${houseId}`;
      await announceMember(sql, houseId, context.userId, me.displayName);
      await touchHouse(sql, houseId);
      return { status: "joined" as const, name: house.name };
    }
    await sql`
      insert into join_requests (house_id, user_id, display_name, status, message, image)
      values (${houseId}, ${context.userId}, ${me.displayName}, 'pending', ${data.message}, ${data.image})
      on conflict (house_id, user_id) do update
        set display_name = excluded.display_name, status = 'pending', message = excluded.message, image = excluded.image, created_at = now()
    `;
    await notifyApprovers(sql, houseId, me.displayName, data.message);
    await touchHouse(sql, houseId);
    return { status: "pending" as const, name: house.name };
  });

export const cancelJoin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await sql`delete from join_requests where user_id = ${context.userId} and status = 'pending'`;
    return { ok: true as const };
  });

export const decideJoin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number; accept: boolean }) => {
    const id = asNum(input?.id);
    if (!id) throw new Error("Thiếu yêu cầu.");
    return { id, accept: Boolean(input?.accept) };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    if (!me.houseId) throw new Error("Bạn chưa ở trong nhóm.");
    const settings = await houseSettings(sql, me.houseId);
    if (me.role !== "leader" && !(me.role === "deputy" && allowed(me, settings, "approveMembers"))) {
      throw new Error("Bạn không được duyệt người vào nhóm.");
    }
    const rows = await sql<{ user_id: string; display_name: string; house_id: number | string }>`
      select user_id, display_name, house_id from join_requests where id = ${data.id} and status = 'pending'
    `;
    const request = rows[0];
    if (!request || asNum(request.house_id) !== me.houseId) throw new Error("Không còn yêu cầu này.");
    if (!data.accept) {
      await sql`update join_requests set status = 'rejected' where id = ${data.id}`;
      await notifyIds(sql, [request.user_id], "join_rejected", "Chưa vào được nhóm", "Nhóm đã từ chối lời xin của bạn.", null, me.houseId);
      await touchHouse(sql, me.houseId);
      return { ok: true as const };
    }
    await claimHouse(sql, request.user_id, me.houseId, request.display_name, "member");
    await sql`update join_requests set status = 'approved' where id = ${data.id}`;
    await notifyIds(sql, [request.user_id], "join_approved", "Đã vào nhóm", "Bạn đã được nhận. Mở danh sách nhóm để chuyển sang.", null, me.houseId);
    await announceMember(sql, me.houseId, request.user_id, request.display_name);
    await touchHouse(sql, me.houseId);
    return { ok: true as const };
  });

export const clearNotices = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { scope?: "group" | "dev" } | undefined) => ({ scope: input?.scope === "dev" ? "dev" as const : "group" as const }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    if (data.scope === "dev") {
      await sql`update notifications set cleared = true, read = true where user_id = ${context.userId} and coalesce(cleared, false) = false and kind = 'dev'`;
    } else {
      await sql`update notifications set cleared = true, read = true where user_id = ${context.userId} and coalesce(cleared, false) = false and kind <> 'dev'`;
    }
    return { ok: true as const };
  });

export const deleteNotice = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => {
    const id = asNum(input?.id);
    if (!id) throw new Error("Thiếu thông báo.");
    return { id };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`delete from notifications where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true as const };
  });

export const loadNoticeHistory = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { scope?: "group" | "dev" } | undefined) => ({ scope: input?.scope === "dev" ? "dev" as const : "group" as const }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = data.scope === "dev"
      ? await sql<{
          id: number | string;
          kind: string;
          title: string;
          body: string;
          todo_id: number | string | null;
          read: boolean | string | number;
          created_at: string | Date;
          cleared: boolean | string | number;
          image: string | null;
          house_id: number | string | null;
        }>`
          select id, kind, title, body, todo_id, read, created_at, coalesce(cleared, false) as cleared, image, house_id
          from notifications
          where user_id = ${context.userId} and coalesce(cleared, false) = true and kind = 'dev'
          order by created_at desc
          limit 100
        `
      : await sql<{
          id: number | string;
          kind: string;
          title: string;
          body: string;
          todo_id: number | string | null;
          read: boolean | string | number;
          created_at: string | Date;
          cleared: boolean | string | number;
          image: string | null;
          house_id: number | string | null;
        }>`
          select id, kind, title, body, todo_id, read, created_at, coalesce(cleared, false) as cleared, image, house_id
          from notifications
          where user_id = ${context.userId} and coalesce(cleared, false) = true and kind <> 'dev'
          order by created_at desc
          limit 100
        `;
    return rows.map((row) => ({
      id: asNum(row.id),
      kind: row.kind,
      title: row.title,
      body: row.body,
      todoId: asNumOrNull(row.todo_id),
      read: asBool(row.read),
      createdAt: asIso(row.created_at),
      cleared: asBool(row.cleared),
      image: row.image || null,
      houseId: asNumOrNull(row.house_id),
    }));
  });

export const setAvatar = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { image: string | null }) => ({ image: parseAvatar(input?.image) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`update profiles set avatar = ${data.image} where user_id = ${context.userId}`;
    return { image: data.image };
  });

export const setNotifyJoins = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { on: boolean }) => ({ on: Boolean(input?.on) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    await sql`update memberships set notify_joins = ${data.on} where user_id = ${context.userId} and house_id = ${me.houseId}`;
    if (me.houseId) await touchHouse(sql, me.houseId);
    return { on: data.on };
  });

export const setJoinPolicy = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { policy: JoinPolicy }) => ({ policy: input?.policy === "approval" ? ("approval" as const) : ("open" as const) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireManager(sql, context.userId);
    await sql`update houses set join_policy = ${data.policy} where id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return { policy: data.policy };
  });

export const setHouseTheme = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { theme: string }) => {
    if (!isThemeId(input?.theme)) throw new Error("Màu không hợp lệ.");
    return { theme: input.theme };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireLeader(sql, context.userId);
    await sql`update houses set theme = ${data.theme} where id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return { theme: data.theme };
  });

export const switchGroup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { houseId: number }) => {
    const houseId = asNum(input?.houseId);
    if (!houseId) throw new Error("Thiếu nhóm.");
    return { houseId };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ disabled: boolean | string | number }>`
      select disabled from memberships where user_id = ${context.userId} and house_id = ${data.houseId}
    `;
    if (!rows[0]) throw new Error("Bạn không ở trong nhóm này.");
    if (asBool(rows[0].disabled)) throw new Error("Bạn đã bị khóa trong nhóm này.");
    await sql`update profiles set active_house_id = ${data.houseId} where user_id = ${context.userId}`;
    return { ok: true as const };
  });

export const leaveGroup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    if (me.role === "leader") {
      const others = await sql<{ n: number | string }>`
        select count(*) as n from memberships where house_id = ${me.houseId} and user_id <> ${context.userId}
      `;
      const leaders = await leaderCount(sql, me.houseId, context.userId);
      if (asNum(others[0]?.n) > 0 && leaders < 1) {
        throw new Error("Bạn là nhóm trưởng duy nhất. Hãy trao quyền cho người khác trước khi rời nhóm.");
      }
    }
    await sql`delete from history_viewers where house_id = ${me.houseId} and (user_id = ${context.userId} or viewer_id = ${context.userId})`;
    await sql`delete from memberships where user_id = ${context.userId} and house_id = ${me.houseId}`;
    const next = await sql<{ house_id: number | string }>`
      select house_id from memberships where user_id = ${context.userId} and disabled = false order by created_at asc limit 1
    `;
    const nextId = next[0] ? asNum(next[0].house_id) : null;
    await sql`update profiles set active_house_id = ${nextId} where user_id = ${context.userId}`;
    await touchHouse(sql, me.houseId);
    return { ok: true as const };
  });

export const setHouseName = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string }) => {
    const name = cleanHouseName(input?.name ?? "");
    if (!name) throw new Error("Tên nhóm từ 2 đến 40 ký tự.");
    return { name };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireManager(sql, context.userId);
    await sql`update houses set name = ${data.name} where id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return { name: data.name };
  });

export const setHouseCode = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { code: string }) => {
    const code = normalizeCode(input?.code ?? "");
    if (!code) throw new Error("Mã nhóm gồm 4 đến 8 chữ hoặc số.");
    return { code };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireManager(sql, context.userId);
    const clash = await sql<{ id: number | string }>`
      select id from houses where code = ${data.code} and id <> ${me.houseId}
    `;
    if (clash[0]) throw new Error("Mã này đã có nhóm khác dùng.");
    await sql`update houses set code = ${data.code} where id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return { code: data.code };
  });

export const setHouseAvatar = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { image: string | null }) => ({ image: parseAvatar(input?.image) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireManager(sql, context.userId);
    await sql`update houses set avatar = ${data.image} where id = ${me.houseId}`;
    await touchHouse(sql, me.houseId);
    return { image: data.image };
  });

export const setHistoryVisibility = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { visibility: HistoryVisibility; viewerIds?: string[] }) => {
    const visibility: HistoryVisibility =
      input?.visibility === "hidden" || input?.visibility === "limited" ? input.visibility : "everyone";
    const viewerIds = Array.isArray(input?.viewerIds)
      ? [...new Set(input.viewerIds.filter((id) => typeof id === "string" && id.length > 0 && id.length < 80))].slice(0, 40)
      : [];
    return { visibility, viewerIds };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const me = await requireProfile(sql, context.userId);
    const members = await sql<{ user_id: string }>`
      select user_id from memberships where house_id = ${me.houseId} and user_id <> ${context.userId}
    `;
    const known = new Set(members.map((row) => row.user_id));
    const viewerIds = data.visibility === "limited" ? data.viewerIds.filter((id) => known.has(id)) : [];
    await sql`
      update memberships set history_visibility = ${data.visibility}
      where user_id = ${context.userId} and house_id = ${me.houseId}
    `;
    await sql`delete from history_viewers where house_id = ${me.houseId} and user_id = ${context.userId}`;
    for (const viewerId of viewerIds) {
      await sql`
        insert into history_viewers (house_id, user_id, viewer_id)
        values (${me.houseId}, ${context.userId}, ${viewerId})
        on conflict do nothing
      `;
    }
    await touchHouse(sql, me.houseId);
    return { visibility: data.visibility, viewerIds };
  });

export const renameAccount = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { accountName: string }) => {
    const accountName = cleanName(input?.accountName ?? "");
    if (!accountName) throw new Error("Họ tên từ 2 đến 24 ký tự, gồm chữ, số và khoảng trắng.");
    return { accountName };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await ensureProfile(sql, context.userId);
    await sql`update profiles set account_name = ${data.accountName} where user_id = ${context.userId}`;
    await sql`update "user" set name = ${data.accountName}, "updatedAt" = now() where id = ${context.userId}`;
    return { accountName: data.accountName };
  });

