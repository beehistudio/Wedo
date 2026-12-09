import type { Sql } from "@/lib/db";

type PushModule = {
  setVapidDetails: (subject: string, publicKey: string, privateKey: string) => void;
  generateVAPIDKeys: () => { publicKey: string; privateKey: string };
  sendNotification: (
    subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
    payload: string,
  ) => Promise<unknown>;
};

async function pushLib(): Promise<PushModule> {
  return (await import("web-push")) as PushModule;
}

export async function ensureVapid(sql: Sql): Promise<string> {
  const rows = await sql<{ key: string; value: string }>`
    select key, value from app_secrets where key in ('vapid_public', 'vapid_private')
  `;
  let publicKey = rows.find((row) => row.key === "vapid_public")?.value;
  let privateKey = rows.find((row) => row.key === "vapid_private")?.value;
  const webpush = await pushLib();
  if (!publicKey || !privateKey) {
    const keys = webpush.generateVAPIDKeys();
    await sql`
      insert into app_secrets (key, value) values ('vapid_public', ${keys.publicKey})
      on conflict (key) do nothing
    `;
    await sql`
      insert into app_secrets (key, value) values ('vapid_private', ${keys.privateKey})
      on conflict (key) do nothing
    `;
    const again = await sql<{ key: string; value: string }>`
      select key, value from app_secrets where key in ('vapid_public', 'vapid_private')
    `;
    publicKey = again.find((row) => row.key === "vapid_public")?.value ?? keys.publicKey;
    privateKey = again.find((row) => row.key === "vapid_private")?.value ?? keys.privateKey;
  }
  webpush.setVapidDetails("mailto:hello@nhaminh.family", publicKey, privateKey);
  return publicKey;
}

export async function pushToUsers(sql: Sql, userIds: string[], title: string, body: string) {
  if (userIds.length === 0) return;
  try {
    await ensureVapid(sql);
    const webpush = await pushLib();
    const payload = JSON.stringify({ title, body });
    for (const userId of userIds) {
      const subs = await sql<{ endpoint: string; p256dh: string; auth: string }>`
        select endpoint, p256dh, auth from push_subscriptions where user_id = ${userId}
      `;
      for (const sub of subs) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            payload,
          );
        } catch (error) {
          const status = typeof error === "object" && error && "statusCode" in error ? Number(error.statusCode) : 0;
          if (status === 404 || status === 410) {
            await sql`delete from push_subscriptions where endpoint = ${sub.endpoint}`;
          }
        }
      }
    }
  } catch (error) {
    console.error("[push] failed", error);
  }
}
