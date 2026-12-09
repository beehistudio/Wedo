import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { A as parseDraft, C as managesGroup, D as parseCategoryName, E as normalizeRole, I as seedChosenCategories, M as parsePerms, N as parseSettings, O as parseColor, R as verifyPassword$1, S as makeHouseCode, T as normalizeCode, _ as getSql, c as allowed, d as cleanHouseName, f as cleanName, i as REACTIONS, j as parseEmoji, k as parseComment, m as emailToName, n as DEFAULT_DEPUTY_PERMS, u as authMiddleware, x as isThemeId } from "./theme-BZpXkj5s.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/server-B7SjYawe.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
async function pushLib() {
	return await import("../_libs/web-push.mjs").then((n) => n.t);
}
async function ensureVapid(sql) {
	const rows = await sql`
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
		const again = await sql`
      select key, value from app_secrets where key in ('vapid_public', 'vapid_private')
    `;
		publicKey = again.find((row) => row.key === "vapid_public")?.value ?? keys.publicKey;
		privateKey = again.find((row) => row.key === "vapid_private")?.value ?? keys.privateKey;
	}
	webpush.setVapidDetails("mailto:hello@nhaminh.family", publicKey, privateKey);
	return publicKey;
}
async function pushToUsers(sql, userIds, title, body) {
	if (userIds.length === 0) return;
	try {
		await ensureVapid(sql);
		const webpush = await pushLib();
		const payload = JSON.stringify({
			title,
			body
		});
		for (const userId of userIds) {
			const subs = await sql`
        select endpoint, p256dh, auth from push_subscriptions where user_id = ${userId}
      `;
			for (const sub of subs) try {
				await webpush.sendNotification({
					endpoint: sub.endpoint,
					keys: {
						p256dh: sub.p256dh,
						auth: sub.auth
					}
				}, payload);
			} catch (error) {
				const status = typeof error === "object" && error && "statusCode" in error ? Number(error.statusCode) : 0;
				if (status === 404 || status === 410) await sql`delete from push_subscriptions where endpoint = ${sub.endpoint}`;
			}
		}
	} catch (error) {
		console.error("[push] failed", error);
	}
}
function asIso(value) {
	if (value instanceof Date) return value.toISOString();
	if (typeof value === "string" && value) {
		const parsed = new Date(value);
		if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
		return value;
	}
	return "";
}
function asBool(value) {
	return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}
function asNum(value) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : 0;
}
function asNumOrNull(value) {
	if (value == null || value === "") return null;
	const n = asNum(value);
	return n > 0 ? n : null;
}
function mapProfile(row) {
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
		createdAt: asIso(row.created_at)
	};
}
function mapIds(value) {
	let raw = value;
	if (typeof value === "string") try {
		raw = JSON.parse(value);
	} catch {
		return [];
	}
	if (!Array.isArray(raw)) return [];
	return raw.map((item) => String(item)).filter((id) => id.length > 0);
}
function mapReactions(value) {
	let raw = value;
	if (typeof value === "string") try {
		raw = JSON.parse(value);
	} catch {
		return [];
	}
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const emoji = "emoji" in item ? String(item.emoji) : "";
		const userId = "userId" in item ? String(item.userId) : "";
		if (!emoji || !userId) continue;
		out.push({
			emoji,
			userId
		});
	}
	return out;
}
function mapTodo(row) {
	const visibility = row.visibility === "private" || row.visibility === "limited" ? row.visibility : "public";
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
		reactions: mapReactions(row.reactions)
	};
}
async function requireProfile(sql, userId) {
	const rows = await sql`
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
async function accountShell(sql, userId) {
	const row = (await sql`
    select account_name, display_name, avatar, created_at from profiles where user_id = ${userId}
  `)[0];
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
		createdAt: asIso(row.created_at)
	};
}
async function ensureProfile(sql, userId) {
	const active = await sql`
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
	const users = await sql`select name, email from "user" where id = ${userId}`;
	const decoded = emailToName(users[0]?.email);
	const displayName = (users[0]?.name?.trim().replace(/\s+/g, " ") || decoded || "Thành viên").slice(0, 40);
	await sql`
    insert into profiles (user_id, display_name, account_name, role, house_id)
    values (${userId}, ${displayName}, ${displayName}, 'member', null)
  `;
	const created = await accountShell(sql, userId);
	if (!created) throw new Error("Không tạo được tài khoản");
	return created;
}
async function listProfiles(sql, houseId) {
	return (await sql`
    select m.user_id, m.display_name, p.account_name, m.role, m.disabled, m.house_id, m.perms,
           p.avatar, m.notify_joins, m.history_visibility, m.created_at,
           '[]'::json as history_viewer_ids
    from memberships m
    join profiles p on p.user_id = m.user_id
    where m.house_id = ${houseId}
    order by m.created_at asc
  `).map(mapProfile);
}
async function listCategories(sql, houseId) {
	return (await sql`
    select id, name, color, created_by from categories
    where house_id = ${houseId}
    order by id asc
  `).map((row) => ({
		id: asNum(row.id),
		name: row.name,
		color: row.color,
		createdBy: row.created_by
	}));
}
async function houseSettings(sql, houseId) {
	const rows = await sql`select settings from houses where id = ${houseId}`;
	return parseSettings(rows[0]?.settings);
}
function canSeeTodo(me, settings) {
	return {
		leader: me.role === "leader",
		seePublicOthers: allowed(me, settings, "seeOthers"),
		seeLimitedAll: me.role === "leader" || allowed(me, settings, "seeLimited")
	};
}
async function listVisible(sql, me) {
	const see = canSeeTodo(me, await houseSettings(sql, me.houseId));
	const userId = me.userId;
	return (await sql`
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
  `).map(mapTodo);
}
async function oneVisible(sql, me, todoId) {
	const see = canSeeTodo(me, await houseSettings(sql, me.houseId));
	const userId = me.userId;
	const rows = await sql`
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
async function listNotices(sql, userId, houseId) {
	return (await sql`
    select id, kind, title, body, todo_id, read, created_at
    from notifications
    where user_id = ${userId} and house_id = ${houseId}
    order by created_at desc
    limit 40
  `).map((row) => ({
		id: asNum(row.id),
		kind: row.kind,
		title: row.title,
		body: row.body,
		todoId: asNumOrNull(row.todo_id),
		read: asBool(row.read),
		createdAt: asIso(row.created_at)
	}));
}
async function touchHouse(sql, houseId) {
	if (!houseId) return;
	await sql`update houses set revision = revision + 1 where id = ${houseId}`;
}
async function notifyOthers(sql, actorId, houseId, kind, title, body, todoId) {
	await notifyIds(sql, (await sql`
    select user_id from memberships
    where user_id <> ${actorId} and disabled = false and house_id = ${houseId}
  `).map((member) => member.user_id), kind, title, body, todoId, houseId);
}
async function assertCategory(sql, categoryId, houseId) {
	if (categoryId == null) return;
	if (!(await sql`
    select id from categories where id = ${categoryId} and house_id = ${houseId}
  `)[0]) throw new Error("Danh mục không còn tồn tại");
}
async function assigneeTargets(sql, actorId, houseId, assignAll, ids) {
	if (assignAll) return (await sql`
      select user_id from memberships
      where disabled = false and user_id <> ${actorId} and house_id = ${houseId}
    `).map((member) => member.user_id);
	const unique = [...new Set(ids)].filter((id) => id && id !== actorId);
	const kept = [];
	for (const id of unique) if ((await sql`
      select user_id from memberships
      where user_id = ${id} and disabled = false and house_id = ${houseId}
    `)[0]) kept.push(id);
	return kept;
}
async function writeAssignees(sql, todoId, actorId, houseId, assignAll, ids) {
	const targets = await assigneeTargets(sql, actorId, houseId, assignAll, ids);
	await sql`update todos set assign_all = ${assignAll} where id = ${todoId}`;
	await sql`delete from todo_assignees where todo_id = ${todoId}`;
	if (!assignAll) for (const id of targets) await sql`
        insert into todo_assignees (todo_id, user_id)
        values (${todoId}, ${id})
        on conflict (todo_id, user_id) do nothing
      `;
	return targets;
}
async function writeAudience(sql, todoId, houseId, visibility, ids) {
	await sql`delete from todo_audience where todo_id = ${todoId}`;
	if (visibility !== "limited") return;
	const members = await sql`select user_id from memberships where house_id = ${houseId}`;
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
async function notifyIds(sql, ids, kind, title, body, todoId, houseId = null) {
	for (const id of ids) await sql`
      insert into notifications (user_id, kind, title, body, todo_id, house_id)
      values (${id}, ${kind}, ${title}, ${body}, ${todoId}, ${houseId})
    `;
	await pushToUsers(sql, ids, title, body);
}
async function listMyGroups(sql, userId) {
	return (await sql`
    select h.id, h.name, h.code, h.avatar, m.role,
      (select count(*) from notifications n where n.user_id = ${userId} and n.house_id = h.id and n.read = false) as unread
    from memberships m
    join houses h on h.id = m.house_id
    where m.user_id = ${userId} and m.disabled = false
    order by h.name asc
  `).map((row) => ({
		id: asNum(row.id),
		name: row.name,
		code: row.code,
		avatar: row.avatar || null,
		role: normalizeRole(row.role),
		unread: asNum(row.unread)
	}));
}
function emptyHouse() {
	return {
		name: "",
		code: "",
		revision: 0,
		settings: parseSettings(null),
		joinPolicy: "open",
		theme: null,
		avatar: null
	};
}
async function pendingJoinFor(sql, userId) {
	const rows = await sql`
    select h.name, h.code
    from join_requests j
    join houses h on h.id = j.house_id
    where j.user_id = ${userId} and j.status = 'pending'
    order by j.created_at desc
    limit 1
  `;
	return rows[0] ? {
		name: rows[0].name,
		code: rows[0].code
	} : null;
}
async function listJoinRequests(sql, houseId) {
	return (await sql`
    select id, user_id, display_name, created_at
    from join_requests
    where house_id = ${houseId} and status = 'pending'
    order by created_at asc
  `).map((row) => ({
		id: asNum(row.id),
		userId: row.user_id,
		displayName: row.display_name,
		createdAt: asIso(row.created_at)
	}));
}
async function announceMember(sql, houseId, joinerId, name) {
	if (!(await houseSettings(sql, houseId)).announceJoins) return;
	await notifyIds(sql, (await sql`
    select user_id from memberships
    where house_id = ${houseId} and user_id <> ${joinerId} and disabled = false and notify_joins = true
  `).map((row) => row.user_id), "member_joined", "Có thành viên mới", `${name} vừa vào nhóm`, null, houseId);
}
async function notifyApprovers(sql, houseId, name) {
	const settings = await houseSettings(sql, houseId);
	await notifyIds(sql, (await listProfiles(sql, houseId)).filter((member) => !member.disabled && (member.role === "leader" || member.role === "deputy") && allowed(member, settings, "approveMembers")).map((member) => member.userId), "join_request", "Có người xin vào nhóm", `${name} đang chờ bạn duyệt`, null, houseId);
}
var loadHome_createServerFn_handler = createServerRpc({
	id: "f17012b2a758b86f4e73c7c05119106b1b798b772e034f1ba13c95d2ed30ff11",
	name: "loadHome",
	filename: "src/lib/family/server.ts"
}, (opts) => loadHome.__executeServer(opts));
var loadHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadHome_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const me = await ensureProfile(sql, context.userId);
	let vapidPublicKey = null;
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
			notices
		};
	}
	const houseRow = (await sql`
      select name, code, revision, settings, join_policy, theme, avatar from houses where id = ${me.houseId}
    `)[0];
	const house = {
		name: houseRow?.name ?? "",
		code: houseRow?.code ?? "",
		revision: asNum(houseRow?.revision),
		settings: parseSettings(houseRow?.settings),
		joinPolicy: houseRow?.join_policy === "approval" ? "approval" : "open",
		theme: houseRow?.theme ?? null,
		avatar: houseRow?.avatar || null
	};
	if (me.disabled) return {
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
		notices: []
	};
	const canReview = me.role === "leader" || me.role === "deputy" && allowed(me, house.settings, "approveMembers");
	const [members, categories, todos, notices, joinRequests] = await Promise.all([
		listProfiles(sql, me.houseId),
		listCategories(sql, me.houseId),
		listVisible(sql, me),
		listNotices(sql, context.userId, me.houseId),
		canReview ? listJoinRequests(sql, me.houseId) : Promise.resolve([])
	]);
	return {
		locked: false,
		needsGroup: false,
		pendingJoin: null,
		joinRequests,
		groups: await listMyGroups(sql, context.userId),
		me,
		house,
		vapidPublicKey,
		members,
		categories,
		todos,
		notices
	};
});
var loadPulse_createServerFn_handler = createServerRpc({
	id: "cd3b849316234234a310e44f2010d7c291faa0f5bb4665c4c9e966e0003ea970",
	name: "loadPulse",
	filename: "src/lib/family/server.ts"
}, (opts) => loadPulse.__executeServer(opts));
var loadPulse = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadPulse_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	if (!me.houseId) return { revision: 0 };
	return { revision: asNum((await sql`
      select revision from houses where id = ${me.houseId}
    `)[0]?.revision) };
});
var createTodo_createServerFn_handler = createServerRpc({
	id: "1dadd4bb3fdccca2817afd334c419a05348ad2332ed54bb4a876d2a4310fa63d",
	name: "createTodo",
	filename: "src/lib/family/server.ts"
}, (opts) => createTodo.__executeServer(opts));
var createTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => parseDraft(input)).handler(createTodo_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const settings = await houseSettings(sql, me.houseId);
	if ((data.assignAll || data.assigneeIds.length > 0) && !allowed(me, settings, "canAssign")) throw new Error("Nhóm này chưa cho phép bạn giao việc.");
	await assertCategory(sql, data.categoryId, me.houseId);
	const id = asNum((await sql`
      insert into todos (user_id, title, body, category_id, visibility, due_at, due_time, image, assign_all, house_id)
      values (${context.userId}, ${data.title}, ${data.body}, ${data.categoryId}, ${data.visibility}, ${data.dueAt}, ${data.dueTime}, ${data.image}, ${data.assignAll}, ${me.houseId})
      returning id
    `)[0]?.id);
	const targets = await writeAssignees(sql, id, context.userId, me.houseId, data.assignAll, data.assigneeIds);
	await writeAudience(sql, id, me.houseId, data.visibility, data.audienceIds);
	const assigned = new Set(targets);
	if (data.visibility === "public") await notifyIds(sql, (await sql`
        select user_id from memberships
        where user_id <> ${context.userId} and disabled = false and house_id = ${me.houseId}
      `).map((member) => member.user_id).filter((userId) => !assigned.has(userId)), "todo_created", "Việc mới trong nhóm", `${me.displayName}: ${data.title}`, id, me.houseId);
	if (data.visibility === "limited") await notifyIds(sql, data.audienceIds.filter((userId) => userId !== context.userId && !assigned.has(userId)), "todo_created", "Bạn được xem một việc", `${me.displayName}: ${data.title}`, id, me.houseId);
	await notifyIds(sql, targets, "assigned", "Bạn được giao việc", `${me.displayName}: ${data.title}`, id, me.houseId);
	await touchHouse(sql, me.houseId);
	const todo = await oneVisible(sql, me, id);
	if (!todo) throw new Error("Không tạo được việc");
	return todo;
});
var updateTodo_createServerFn_handler = createServerRpc({
	id: "bbbc4a07ea7ac8f38ef256011dc6f65130c2769444ffe8578d66a8617cab048e",
	name: "updateTodo",
	filename: "src/lib/family/server.ts"
}, (opts) => updateTodo.__executeServer(opts));
var updateTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return {
		id,
		...parseDraft(input)
	};
}).handler(updateTodo_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const current = (await sql`
      select user_id, visibility, assign_all, house_id from todos where id = ${data.id}
    `)[0];
	if (!current || asNum(current.house_id) !== me.houseId) throw new Error("Không tìm thấy việc");
	if (current.user_id !== context.userId) throw new Error("Chỉ người tạo mới sửa được việc này");
	const settings = await houseSettings(sql, me.houseId);
	if ((data.assignAll || data.assigneeIds.length > 0) && !allowed(me, settings, "canAssign")) throw new Error("Nhóm này chưa cho phép bạn giao việc.");
	const previousIds = await sql`select user_id from todo_assignees where todo_id = ${data.id}`;
	const previous = new Set(await assigneeTargets(sql, context.userId, me.houseId, asBool(current.assign_all), previousIds.map((row) => row.user_id)));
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
	await notifyIds(sql, targets.filter((id) => id !== context.userId && !fresh.includes(id)), "assigned_edit", "Việc được giao vừa được sửa", `${me.displayName}: ${data.title}`, data.id, me.houseId);
	if (current.visibility === "private" && data.visibility === "public") await notifyOthers(sql, context.userId, me.houseId, "todo_created", "Việc được chia sẻ", `${me.displayName}: ${data.title}`, data.id);
	await touchHouse(sql, me.houseId);
	const todo = await oneVisible(sql, me, data.id);
	if (!todo) throw new Error("Không cập nhật được việc");
	return todo;
});
var toggleTodo_createServerFn_handler = createServerRpc({
	id: "1b908b5a348b7441400574e4b1fc2b28ae2bfde8a4d994e959485101a6a8b3fd",
	name: "toggleTodo",
	filename: "src/lib/family/server.ts"
}, (opts) => toggleTodo.__executeServer(opts));
var toggleTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return { id };
}).handler(toggleTodo_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const current = (await sql`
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
    `)[0];
	if (!current) throw new Error("Không tìm thấy việc");
	if (!(current.user_id === context.userId || me.role === "leader" || asBool(current.assign_all) || asBool(current.assigned))) throw new Error("Chỉ người tạo, người được giao hoặc nhóm trưởng mới đánh dấu xong được");
	const next = !asBool(current.done);
	await sql`
      update todos
      set done = ${next},
          completed_at = ${next ? (/* @__PURE__ */ new Date()).toISOString() : null},
          updated_at = now()
      where id = ${data.id}
    `;
	if (next && current.visibility === "public") await notifyOthers(sql, context.userId, me.houseId, "todo_done", "Đã xong một việc", `${me.displayName} hoàn thành: ${current.title}`, data.id);
	await touchHouse(sql, me.houseId);
	const todo = await oneVisible(sql, me, data.id);
	if (!todo) throw new Error("Không cập nhật được việc");
	return todo;
});
var deleteTodo_createServerFn_handler = createServerRpc({
	id: "01357ebc79ad1d005927d2571dfc11ec52ee84a0f80a9a3eeb8f3947e7ec573b",
	name: "deleteTodo",
	filename: "src/lib/family/server.ts"
}, (opts) => deleteTodo.__executeServer(opts));
var deleteTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return { id };
}).handler(deleteTodo_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const current = (await sql`
      select t.user_id, t.done, author.house_id
      from todos t
      join memberships author on author.user_id = t.user_id and author.house_id = t.house_id
      where t.id = ${data.id}
    `)[0];
	if (!current || asNum(current.house_id) !== me.houseId) return { id: data.id };
	const settings = await houseSettings(sql, me.houseId);
	if (asBool(current.done) && current.user_id === context.userId && settings.membersCanDeleteOwnHistory) {
		await sql`delete from todos where id = ${data.id}`;
		await touchHouse(sql, me.houseId);
		return { id: data.id };
	}
	if (asBool(current.done) && !allowed(me, settings, "deleteHistory")) throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa lịch sử");
	if (!asBool(current.done) && current.user_id !== context.userId && !allowed(me, settings, "deleteOthers")) throw new Error("Chỉ người tạo, nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa được");
	await sql`delete from todos where id = ${data.id}`;
	await touchHouse(sql, me.houseId);
	return { id: data.id };
});
function mapComment(row) {
	return {
		id: asNum(row.id),
		todoId: asNum(row.todo_id),
		userId: row.user_id,
		authorName: row.author_name,
		body: row.body ?? "",
		image: row.image || null,
		createdAt: asIso(row.created_at)
	};
}
var listComments_createServerFn_handler = createServerRpc({
	id: "feb4a896f4d0e08a8b6b9e119bee6ca85424567e5f13e501f3008476f11c7432",
	name: "listComments",
	filename: "src/lib/family/server.ts"
}, (opts) => listComments.__executeServer(opts));
var listComments = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const todoId = asNum(input.todoId);
	if (!Number.isInteger(todoId) || todoId <= 0) throw new Error("Việc không hợp lệ");
	return { todoId };
}).handler(listComments_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	if (!await oneVisible(sql, await requireProfile(sql, context.userId), data.todoId)) throw new Error("Không tìm thấy việc");
	return (await sql`
      select c.id, c.todo_id, c.user_id, p.display_name as author_name, c.body, c.image, c.created_at
      from comments c
      join todos td on td.id = c.todo_id
      join memberships p on p.user_id = c.user_id and p.house_id = td.house_id
      where c.todo_id = ${data.todoId}
      order by c.created_at asc
    `).map(mapComment);
});
var addComment_createServerFn_handler = createServerRpc({
	id: "14de2593609da388bf554afd0bbf5ec9415b586deab9278ecfbd2687169887e5",
	name: "addComment",
	filename: "src/lib/family/server.ts"
}, (opts) => addComment.__executeServer(opts));
var addComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => parseComment(input)).handler(addComment_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const visible = await oneVisible(sql, me, data.todoId);
	if (!visible) throw new Error("Không tìm thấy việc");
	const id = asNum((await sql`
      insert into comments (todo_id, user_id, body, image)
      values (${data.todoId}, ${context.userId}, ${data.body}, ${data.image})
      returning id
    `)[0]?.id);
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
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
});
var deleteComment_createServerFn_handler = createServerRpc({
	id: "55a2780bb51c69b28e34ede048294395e7e15dfe89a40c6baeb0f6f0b82b3fb6",
	name: "deleteComment",
	filename: "src/lib/family/server.ts"
}, (opts) => deleteComment.__executeServer(opts));
var deleteComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Bình luận không hợp lệ");
	return { id };
}).handler(deleteComment_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const current = (await sql`
      select user_id, todo_id from comments where id = ${data.id}
    `)[0];
	if (!current) return { id: data.id };
	if (current.user_id !== context.userId && !allowed(me, await houseSettings(sql, me.houseId), "deleteOthers")) throw new Error("Chỉ người viết, nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa được");
	if (!await oneVisible(sql, me, asNum(current.todo_id))) throw new Error("Không tìm thấy việc");
	await sql`delete from comments where id = ${data.id}`;
	await touchHouse(sql, me.houseId);
	return { id: data.id };
});
var toggleReaction_createServerFn_handler = createServerRpc({
	id: "a4a371eda53535f9322004c107c923cfc45b76c7639b33efeb9cb2d392496af7",
	name: "toggleReaction",
	filename: "src/lib/family/server.ts"
}, (opts) => toggleReaction.__executeServer(opts));
var toggleReaction = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return {
		id,
		emoji: parseEmoji(input.emoji)
	};
}).handler(toggleReaction_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	if (!await oneVisible(sql, me, data.id)) throw new Error("Không tìm thấy việc");
	if (!REACTIONS.includes(data.emoji)) throw new Error("Cảm xúc không hợp lệ");
	if ((await sql`
      select emoji from reactions
      where todo_id = ${data.id} and user_id = ${context.userId} and emoji = ${data.emoji}
    `)[0]) await sql`
        delete from reactions
        where todo_id = ${data.id} and user_id = ${context.userId} and emoji = ${data.emoji}
      `;
	else await sql`
        insert into reactions (todo_id, user_id, emoji)
        values (${data.id}, ${context.userId}, ${data.emoji})
      `;
	await touchHouse(sql, me.houseId);
	const todo = await oneVisible(sql, me, data.id);
	if (!todo) throw new Error("Không cập nhật được cảm xúc");
	return todo;
});
var saveCategory_createServerFn_handler = createServerRpc({
	id: "03ae9214bf290ea1266e44d39524656ed2ae4ffd5000f979b13377451df3665b",
	name: "saveCategory",
	filename: "src/lib/family/server.ts"
}, (opts) => saveCategory.__executeServer(opts));
var saveCategory = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = parseCategoryName(input.name);
	const color = parseColor(input.color);
	if (input.id == null) return {
		id: null,
		name,
		color
	};
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Danh mục không hợp lệ");
	return {
		id,
		name,
		color
	};
}).handler(saveCategory_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	if (!allowed(me, await houseSettings(sql, me.houseId), "manageCategories")) throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới sửa mục.");
	if (data.id == null) {
		const rows = await sql`
        insert into categories (name, color, created_by, house_id)
        values (${data.name}, ${data.color}, ${context.userId}, ${me.houseId})
        returning id, name, color, created_by
      `;
		await touchHouse(sql, me.houseId);
		const row = rows[0];
		return {
			id: asNum(row.id),
			name: row.name,
			color: row.color,
			createdBy: row.created_by
		};
	}
	const rows = await sql`
      update categories
      set name = ${data.name}, color = ${data.color}
      where id = ${data.id} and house_id = ${me.houseId}
      returning id, name, color, created_by
    `;
	if (!rows[0]) throw new Error("Không tìm thấy danh mục");
	await touchHouse(sql, me.houseId);
	return {
		id: asNum(rows[0].id),
		name: rows[0].name,
		color: rows[0].color,
		createdBy: rows[0].created_by
	};
});
var deleteCategory_createServerFn_handler = createServerRpc({
	id: "b0453072d83b90846efd10f78480fe52f2fbed6cae3fa6fb46dafe1970e4d88a",
	name: "deleteCategory",
	filename: "src/lib/family/server.ts"
}, (opts) => deleteCategory.__executeServer(opts));
var deleteCategory = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Danh mục không hợp lệ");
	return { id };
}).handler(deleteCategory_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	if (!allowed(me, await houseSettings(sql, me.houseId), "manageCategories")) throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới xóa mục.");
	await sql`delete from categories where id = ${data.id} and house_id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return { id: data.id };
});
async function requireLeader(sql, userId) {
	const me = await requireProfile(sql, userId);
	if (me.role !== "leader") throw new Error("Chỉ nhóm trưởng mới làm được việc này");
	return me;
}
async function requireManager(sql, userId) {
	const me = await requireProfile(sql, userId);
	if (!managesGroup(me)) throw new Error("Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới sửa cài đặt nhóm.");
	return me;
}
async function leaderCount(sql, houseId, exceptUserId) {
	return (await sql`
    select user_id from memberships where role = 'leader' and house_id = ${houseId}
  `).filter((row) => row.user_id !== exceptUserId).length;
}
var setMemberRole_createServerFn_handler = createServerRpc({
	id: "afe762dda2699df4c0a202bb64be8ea2dcac3747321eb0e09575e503dfa28320",
	name: "setMemberRole",
	filename: "src/lib/family/server.ts"
}, (opts) => setMemberRole.__executeServer(opts));
var setMemberRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (input.role !== "leader" && input.role !== "deputy" && input.role !== "member") throw new Error("Vai trò không hợp lệ");
	if (!input.userId) throw new Error("Thiếu thành viên");
	return input;
}).handler(setMemberRole_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireLeader(sql, context.userId);
	const targets = await sql`
      select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
    `;
	const current = normalizeRole(targets[0]?.role);
	if (!targets[0]) throw new Error("Không tìm thấy thành viên");
	if (current === "leader" && data.userId !== me.userId) throw new Error("Không thể tước quyền nhóm trưởng. Họ chỉ mất quyền khi tự từ chức.");
	if (data.role === "leader" && current !== "leader") {
		if (await leaderCount(sql, me.houseId) >= 5) throw new Error("Một nhóm chỉ có tối đa 5 nhóm trưởng.");
	}
	if (data.userId === me.userId && data.role !== "leader") {
		if (await leaderCount(sql, me.houseId, me.userId) < 1) throw new Error("Nhóm chỉ còn một nhóm trưởng. Hãy trao quyền cho người khác trước khi từ chức.");
	}
	const freshPerms = data.role === "deputy" && current !== "deputy" ? JSON.stringify(DEFAULT_DEPUTY_PERMS) : null;
	if (!(freshPerms ? await sql`
          update memberships
          set role = ${data.role}, perms = ${freshPerms}::jsonb
          where user_id = ${data.userId} and house_id = ${me.houseId}
          returning user_id
        ` : await sql`
          update memberships
          set role = ${data.role}
          where user_id = ${data.userId} and house_id = ${me.houseId}
          returning user_id
        `)[0]) throw new Error("Không tìm thấy thành viên");
	await touchHouse(sql, me.houseId);
	return listProfiles(sql, me.houseId);
});
var setDeputyPerms_createServerFn_handler = createServerRpc({
	id: "0ec06f2b20364be87db0d3aba7724efb9886711a35d49d2f0f587359618721b3",
	name: "setDeputyPerms",
	filename: "src/lib/family/server.ts"
}, (opts) => setDeputyPerms.__executeServer(opts));
var setDeputyPerms = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return {
		userId: input.userId,
		perms: parsePerms(input.perms)
	};
}).handler(setDeputyPerms_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireLeader(sql, context.userId);
	const targets = await sql`
      select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
    `;
	if (normalizeRole(targets[0]?.role) !== "deputy") throw new Error("Chỉ chỉnh quyền của nhóm phó.");
	if (!(await sql`
      update memberships set perms = ${JSON.stringify(data.perms)}::jsonb
      where user_id = ${data.userId} and house_id = ${me.houseId}
      returning user_id
    `)[0]) throw new Error("Không tìm thấy thành viên");
	await touchHouse(sql, me.houseId);
	return listProfiles(sql, me.houseId);
});
var setGroupSettings_createServerFn_handler = createServerRpc({
	id: "16647b0726c61014b2cb17499d20a0eaddb09fe3189a061a20f2427fd45e88be",
	name: "setGroupSettings",
	filename: "src/lib/family/server.ts"
}, (opts) => setGroupSettings.__executeServer(opts));
var setGroupSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => parseSettings(input)).handler(setGroupSettings_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireManager(sql, context.userId);
	await sql`update houses set settings = ${JSON.stringify(data)}::jsonb where id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return data;
});
var setMemberDisabled_createServerFn_handler = createServerRpc({
	id: "915975c55effb09a6e4a0b4df6e17a91244fa86186a54af3a60ac304be6ea181",
	name: "setMemberDisabled",
	filename: "src/lib/family/server.ts"
}, (opts) => setMemberDisabled.__executeServer(opts));
var setMemberDisabled = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return {
		userId: input.userId,
		disabled: Boolean(input.disabled)
	};
}).handler(setMemberDisabled_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const settings = await houseSettings(sql, me.houseId);
	if (!allowed(me, settings, "lockMembers")) throw new Error("Bạn không được khóa thành viên.");
	if (data.userId === context.userId) throw new Error("Không thể khóa chính mình");
	if (data.disabled) {
		const target = await sql`
        select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
      `;
		if (!target[0]) throw new Error("Không tìm thấy thành viên");
		const role = normalizeRole(target[0].role);
		if (role === "leader") throw new Error("Không khóa nhóm trưởng.");
		if (role === "deputy" && me.role !== "leader") throw new Error("Chỉ nhóm trưởng mới khóa nhóm phó.");
	}
	if (!(await sql`
      update memberships set disabled = ${data.disabled}
      where user_id = ${data.userId} and house_id = ${me.houseId}
      returning user_id
    `)[0]) throw new Error("Không tìm thấy thành viên");
	await touchHouse(sql, me.houseId);
	return listProfiles(sql, me.houseId);
});
var markNoticesRead_createServerFn_handler = createServerRpc({
	id: "70a8859240d42862ff659b388d2fb9f6551f82b2cdd997924ddb09c03a0e29c4",
	name: "markNoticesRead",
	filename: "src/lib/family/server.ts"
}, (opts) => markNoticesRead.__executeServer(opts));
var markNoticesRead = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(markNoticesRead_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const me = await ensureProfile(sql, context.userId);
	if (me.houseId) await sql`update notifications set read = true where user_id = ${context.userId} and house_id = ${me.houseId} and read = false`;
	return { ok: true };
});
var renameMe_createServerFn_handler = createServerRpc({
	id: "e7b885cfae609e0c59810782c950ad4a56bb06a948373b04f0be054df48ca9b8",
	name: "renameMe",
	filename: "src/lib/family/server.ts"
}, (opts) => renameMe.__executeServer(opts));
var renameMe = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const displayName = cleanName(input.displayName);
	if (!displayName) throw new Error("Tên từ 2 đến 24 ký tự, gồm chữ, số và khoảng trắng.");
	return { displayName };
}).handler(renameMe_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	if ((await sql`
      select user_id from memberships
      where lower(display_name) = lower(${data.displayName})
        and user_id <> ${context.userId}
        and house_id = ${me.houseId}
    `)[0]) throw new Error("Tên này đã có người dùng.");
	if (!(await sql`
      update memberships
      set display_name = ${data.displayName}
      where user_id = ${context.userId} and house_id = ${me.houseId}
      returning user_id
    `)[0]) throw new Error("Không cập nhật được tên");
	await touchHouse(sql, me.houseId);
	return {
		...me,
		displayName: data.displayName
	};
});
var deleteMyAccount_createServerFn_handler = createServerRpc({
	id: "74c59361dc97e86cebb44831985c1b0fecbea4cbb30df00862e1a7d8822f0450",
	name: "deleteMyAccount",
	filename: "src/lib/family/server.ts"
}, (opts) => deleteMyAccount.__executeServer(opts));
var deleteMyAccount = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const password = typeof input.password === "string" ? input.password : "";
	if (password.length < 8 || password.length > 128) throw new Error("Sai mật khẩu.");
	return { password };
}).handler(deleteMyAccount_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await ensureProfile(sql, context.userId);
	const hash = (await sql`
      select password from "account"
      where "userId" = ${context.userId} and "providerId" = 'credential'
    `)[0]?.password;
	if (!hash) throw new Error("Không tìm thấy mật khẩu của tài khoản này.");
	if (!await verifyPassword$1({
		hash,
		password: data.password
	})) throw new Error("Sai mật khẩu.");
	const led = await sql`
      select house_id from memberships where user_id = ${context.userId} and role = 'leader'
    `;
	for (const row of led) {
		const houseId = asNum(row.house_id);
		const others = await sql`
        select count(*) as n from memberships where house_id = ${houseId} and user_id <> ${context.userId}
      `;
		const leaders = await leaderCount(sql, houseId, context.userId);
		if (asNum(others[0]?.n) > 0 && leaders < 1) throw new Error("Hãy trao quyền nhóm trưởng cho người khác trước khi xóa tài khoản.");
	}
	if (me.houseId) await touchHouse(sql, me.houseId);
	await wipeUser(sql, context.userId);
	return { ok: true };
});
async function wipeUser(sql, userId) {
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
var saveKnownPassword_createServerFn_handler = createServerRpc({
	id: "c8aabbbb2d1cddfef53565ef5874b775e290cc9c2e718b598ba4f06f80e050a2",
	name: "saveKnownPassword",
	filename: "src/lib/family/server.ts"
}, (opts) => saveKnownPassword.__executeServer(opts));
var saveKnownPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const password = typeof input.password === "string" ? input.password : "";
	if (password.length < 8 || password.length > 128) throw new Error("Mật khẩu không hợp lệ.");
	return { password };
}).handler(saveKnownPassword_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await ensureProfile(sql, context.userId);
	await sql`delete from member_passwords where user_id = ${context.userId}`;
	return { ok: true };
});
var loadMember_createServerFn_handler = createServerRpc({
	id: "f826fb2d803b0caf9501e65e0aa6ff9a774243b5f3c9a704a7ca6488f3089a2d",
	name: "loadMember",
	filename: "src/lib/family/server.ts"
}, (opts) => loadMember.__executeServer(opts));
var loadMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return { userId: input.userId };
}).handler(loadMember_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const profiles = await sql`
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
	const mapped = (seeAll ? await sql`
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
        ` : await sql`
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
        `).map(mapTodo);
	const historyAllowed = me.userId === profile.userId || me.role === "leader" || me.role === "deputy" && allowed(me, settings, "seeHistory") || profile.historyVisibility === "everyone" || profile.historyVisibility === "limited" && profile.historyViewerIds.includes(me.userId);
	const doneCount = mapped.filter((todo) => todo.done).length;
	return {
		userId: profile.userId,
		displayName: profile.displayName,
		role: profile.role,
		disabled: profile.disabled,
		accountName: profile.accountName,
		historyAllowed,
		doneCount,
		todos: historyAllowed ? mapped : mapped.filter((todo) => !todo.done)
	};
});
var deleteMember_createServerFn_handler = createServerRpc({
	id: "bd76797d9cbc9748ea65a2b63eadb69fc919b23e7a75c7aae64cf3dca4d58bd2",
	name: "deleteMember",
	filename: "src/lib/family/server.ts"
}, (opts) => deleteMember.__executeServer(opts));
var deleteMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return { userId: input.userId };
}).handler(deleteMember_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireLeader(sql, context.userId);
	if (data.userId === me.userId) throw new Error("Không xóa chính mình ở đây. Dùng xóa tài khoản.");
	const target = await sql`
      select role from memberships where user_id = ${data.userId} and house_id = ${me.houseId}
    `;
	if (!target[0]) throw new Error("Không tìm thấy thành viên");
	if (normalizeRole(target[0].role) === "leader") throw new Error("Không xóa nhóm trưởng. Họ phải tự từ chức hoặc tự xóa tài khoản.");
	await sql`delete from todos where user_id = ${data.userId} and house_id = ${me.houseId}`;
	await sql`delete from memberships where user_id = ${data.userId} and house_id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return { ok: true };
});
var savePushSubscription_createServerFn_handler = createServerRpc({
	id: "29f7fce12544ce8f86e9e979d2b09752f8af60312b13faec15655d3089baa1cc",
	name: "savePushSubscription",
	filename: "src/lib/family/server.ts"
}, (opts) => savePushSubscription.__executeServer(opts));
var savePushSubscription = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const endpoint = typeof input.endpoint === "string" ? input.endpoint : "";
	const p256dh = typeof input.p256dh === "string" ? input.p256dh : "";
	const auth = typeof input.auth === "string" ? input.auth : "";
	if (!endpoint.startsWith("https://") || endpoint.length > 2e3 || !p256dh || !auth || p256dh.length > 300 || auth.length > 300) throw new Error("Không đăng ký được thông báo trên máy này.");
	return {
		endpoint,
		p256dh,
		auth
	};
}).handler(savePushSubscription_createServerFn_handler, async ({ context, data }) => {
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
function parseAvatar(value) {
	if (value == null || value === "") return null;
	if (typeof value !== "string" || !value.startsWith("data:image/jpeg") || value.length > 18e4) throw new Error("Ảnh đại diện chưa hợp lệ. Chọn ảnh nhỏ hơn.");
	return value;
}
async function claimHouse(sql, userId, houseId, displayName, role, activate = false) {
	if ((await sql`
    select user_id from memberships where user_id = ${userId} and house_id = ${houseId}
  `)[0]) throw new Error("Bạn đã ở trong nhóm này.");
	if ((await sql`
    select user_id from memberships
    where house_id = ${houseId} and lower(display_name) = lower(${displayName}) and user_id <> ${userId}
  `)[0]) throw new Error("Tên hiển thị này đã có trong nhóm. Hãy đổi tên rồi thử lại.");
	await sql`
    insert into memberships (user_id, house_id, display_name, role)
    values (${userId}, ${houseId}, ${displayName}, ${role})
  `;
	if (activate) await sql`update profiles set active_house_id = ${houseId} where user_id = ${userId}`;
	else await sql`update profiles set active_house_id = ${houseId} where user_id = ${userId} and active_house_id is null`;
}
var createMyGroup_createServerFn_handler = createServerRpc({
	id: "eef968431b55e5e32cff59718df56bce47868f6476798a3ec13fdb4fa72167ca",
	name: "createMyGroup",
	filename: "src/lib/family/server.ts"
}, (opts) => createMyGroup.__executeServer(opts));
var createMyGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = cleanHouseName(input?.name ?? "");
	if (!name) throw new Error("Tên nhóm từ 2 đến 40 ký tự.");
	return {
		name,
		policy: input?.policy === "approval" ? "approval" : "open",
		theme: isThemeId(input?.theme) ? input.theme : "sage",
		categories: Array.isArray(input?.categories) ? input.categories.map((item) => parseCategoryName(String(item))).slice(0, 8) : []
	};
}).handler(createMyGroup_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await ensureProfile(sql, context.userId);
	let code = "";
	for (let attempt = 0; attempt < 6; attempt += 1) {
		const next = makeHouseCode();
		if (!(await sql`select id from houses where code = ${next}`)[0]) {
			code = next;
			break;
		}
	}
	if (!code) throw new Error("Chưa tạo được mã nhóm. Thử lại.");
	const houseId = asNum((await sql`
      insert into houses (name, code, join_policy, theme)
      values (${data.name}, ${code}, ${data.policy}, ${data.theme})
      returning id
    `)[0]?.id);
	await seedChosenCategories(sql, houseId, data.categories);
	await claimHouse(sql, context.userId, houseId, me.accountName || me.displayName, "leader", true);
	await sql`delete from join_requests where user_id = ${context.userId} and status = 'pending'`;
	return {
		code,
		name: data.name
	};
});
var requestJoin_createServerFn_handler = createServerRpc({
	id: "e6acd474786bc8ef915745f66cf35d1ae98f1df128fc77f9ad3f1315e77e5ff1",
	name: "requestJoin",
	filename: "src/lib/family/server.ts"
}, (opts) => requestJoin.__executeServer(opts));
var requestJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const code = normalizeCode(input?.code ?? "");
	if (!code) throw new Error("Mã nhóm gồm 4 đến 8 chữ hoặc số.");
	return { code };
}).handler(requestJoin_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await ensureProfile(sql, context.userId);
	const house = (await sql`
      select id, name, join_policy from houses where code = ${data.code}
    `)[0];
	if (!house) throw new Error("Không có nhóm với mã này.");
	const houseId = asNum(house.id);
	await sql`delete from join_requests where user_id = ${context.userId} and status = 'pending' and house_id <> ${houseId}`;
	if (house.join_policy !== "approval") {
		await claimHouse(sql, context.userId, houseId, me.accountName || me.displayName, "member", true);
		await sql`delete from join_requests where user_id = ${context.userId}`;
		await announceMember(sql, houseId, context.userId, me.displayName);
		await touchHouse(sql, houseId);
		return {
			status: "joined",
			name: house.name
		};
	}
	await sql`
      insert into join_requests (house_id, user_id, display_name, status)
      values (${houseId}, ${context.userId}, ${me.displayName}, 'pending')
      on conflict (house_id, user_id) do update
        set display_name = excluded.display_name, status = 'pending', created_at = now()
    `;
	await notifyApprovers(sql, houseId, me.displayName);
	await touchHouse(sql, houseId);
	return {
		status: "pending",
		name: house.name
	};
});
var cancelJoin_createServerFn_handler = createServerRpc({
	id: "f044b00e30406bb9e9d3e30101bf5e6c6863988c4c4a0dfa1a481f135cb86c86",
	name: "cancelJoin",
	filename: "src/lib/family/server.ts"
}, (opts) => cancelJoin.__executeServer(opts));
var cancelJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(cancelJoin_createServerFn_handler, async ({ context }) => {
	await (await getSql())`delete from join_requests where user_id = ${context.userId} and status = 'pending'`;
	return { ok: true };
});
var decideJoin_createServerFn_handler = createServerRpc({
	id: "468564b6a3d10a39eae86f1fccf356d712fbffa3a008e89756679bed8799c90a",
	name: "decideJoin",
	filename: "src/lib/family/server.ts"
}, (opts) => decideJoin.__executeServer(opts));
var decideJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input?.id);
	if (!id) throw new Error("Thiếu yêu cầu.");
	return {
		id,
		accept: Boolean(input?.accept)
	};
}).handler(decideJoin_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	if (!me.houseId) throw new Error("Bạn chưa ở trong nhóm.");
	const settings = await houseSettings(sql, me.houseId);
	if (me.role !== "leader" && !(me.role === "deputy" && allowed(me, settings, "approveMembers"))) throw new Error("Bạn không được duyệt người vào nhóm.");
	const request = (await sql`
      select user_id, display_name, house_id from join_requests where id = ${data.id} and status = 'pending'
    `)[0];
	if (!request || asNum(request.house_id) !== me.houseId) throw new Error("Không còn yêu cầu này.");
	if (!data.accept) {
		await sql`update join_requests set status = 'rejected' where id = ${data.id}`;
		await notifyIds(sql, [request.user_id], "join_rejected", "Chưa vào được nhóm", "Nhóm đã từ chối lời xin của bạn.", null, me.houseId);
		await touchHouse(sql, me.houseId);
		return { ok: true };
	}
	await claimHouse(sql, request.user_id, me.houseId, request.display_name, "member");
	await sql`update join_requests set status = 'approved' where id = ${data.id}`;
	await notifyIds(sql, [request.user_id], "join_approved", "Đã vào nhóm", "Bạn đã được nhận. Mở danh sách nhóm để chuyển sang.", null, me.houseId);
	await announceMember(sql, me.houseId, request.user_id, request.display_name);
	await touchHouse(sql, me.houseId);
	return { ok: true };
});
var setAvatar_createServerFn_handler = createServerRpc({
	id: "c3b4ef8764f6d49656475395c41b9ae2319bbd63d5f06d59ce511def648dcad9",
	name: "setAvatar",
	filename: "src/lib/family/server.ts"
}, (opts) => setAvatar.__executeServer(opts));
var setAvatar = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ image: parseAvatar(input?.image) })).handler(setAvatar_createServerFn_handler, async ({ context, data }) => {
	await (await getSql())`update profiles set avatar = ${data.image} where user_id = ${context.userId}`;
	return { image: data.image };
});
var setNotifyJoins_createServerFn_handler = createServerRpc({
	id: "1ed45b19066247fb0794c7790d4d806ecc1ace5f8ec0c54ee5b318bb79b24a98",
	name: "setNotifyJoins",
	filename: "src/lib/family/server.ts"
}, (opts) => setNotifyJoins.__executeServer(opts));
var setNotifyJoins = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ on: Boolean(input?.on) })).handler(setNotifyJoins_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	await sql`update memberships set notify_joins = ${data.on} where user_id = ${context.userId} and house_id = ${me.houseId}`;
	if (me.houseId) await touchHouse(sql, me.houseId);
	return { on: data.on };
});
var setJoinPolicy_createServerFn_handler = createServerRpc({
	id: "e4c936dc176c6b07e65b6413fd1d5e513c5277383eb62e0f220da6458a5c0e48",
	name: "setJoinPolicy",
	filename: "src/lib/family/server.ts"
}, (opts) => setJoinPolicy.__executeServer(opts));
var setJoinPolicy = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ policy: input?.policy === "approval" ? "approval" : "open" })).handler(setJoinPolicy_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireManager(sql, context.userId);
	await sql`update houses set join_policy = ${data.policy} where id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return { policy: data.policy };
});
var setHouseTheme_createServerFn_handler = createServerRpc({
	id: "a5b04532ed6e996a8018d193f30a899aa7dad0cb1b7af17f739dfdf24e619999",
	name: "setHouseTheme",
	filename: "src/lib/family/server.ts"
}, (opts) => setHouseTheme.__executeServer(opts));
var setHouseTheme = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!isThemeId(input?.theme)) throw new Error("Màu không hợp lệ.");
	return { theme: input.theme };
}).handler(setHouseTheme_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireLeader(sql, context.userId);
	await sql`update houses set theme = ${data.theme} where id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return { theme: data.theme };
});
var switchGroup_createServerFn_handler = createServerRpc({
	id: "ae0e8fe80db5343e2a8011e9eba2f5c34979864363860a645ab5e00e39f24509",
	name: "switchGroup",
	filename: "src/lib/family/server.ts"
}, (opts) => switchGroup.__executeServer(opts));
var switchGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const houseId = asNum(input?.houseId);
	if (!houseId) throw new Error("Thiếu nhóm.");
	return { houseId };
}).handler(switchGroup_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const rows = await sql`
      select disabled from memberships where user_id = ${context.userId} and house_id = ${data.houseId}
    `;
	if (!rows[0]) throw new Error("Bạn không ở trong nhóm này.");
	if (asBool(rows[0].disabled)) throw new Error("Bạn đã bị khóa trong nhóm này.");
	await sql`update profiles set active_house_id = ${data.houseId} where user_id = ${context.userId}`;
	return { ok: true };
});
var leaveGroup_createServerFn_handler = createServerRpc({
	id: "792c894142a374bca948f384085dd32ba4e1e418cf2b72eaf11dbd8cabd45bbc",
	name: "leaveGroup",
	filename: "src/lib/family/server.ts"
}, (opts) => leaveGroup.__executeServer(opts));
var leaveGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(leaveGroup_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	if (me.role === "leader") {
		const others = await sql`
        select count(*) as n from memberships where house_id = ${me.houseId} and user_id <> ${context.userId}
      `;
		const leaders = await leaderCount(sql, me.houseId, context.userId);
		if (asNum(others[0]?.n) > 0 && leaders < 1) throw new Error("Bạn là nhóm trưởng duy nhất. Hãy trao quyền cho người khác trước khi rời nhóm.");
	}
	await sql`delete from history_viewers where house_id = ${me.houseId} and (user_id = ${context.userId} or viewer_id = ${context.userId})`;
	await sql`delete from memberships where user_id = ${context.userId} and house_id = ${me.houseId}`;
	const next = await sql`
      select house_id from memberships where user_id = ${context.userId} and disabled = false order by created_at asc limit 1
    `;
	await sql`update profiles set active_house_id = ${next[0] ? asNum(next[0].house_id) : null} where user_id = ${context.userId}`;
	await touchHouse(sql, me.houseId);
	return { ok: true };
});
var setHouseName_createServerFn_handler = createServerRpc({
	id: "3787ee82a4c1214c6d1b56ea12d1a1caf4f7d3914cf54dc5d942cb4cf468679e",
	name: "setHouseName",
	filename: "src/lib/family/server.ts"
}, (opts) => setHouseName.__executeServer(opts));
var setHouseName = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = cleanHouseName(input?.name ?? "");
	if (!name) throw new Error("Tên nhóm từ 2 đến 40 ký tự.");
	return { name };
}).handler(setHouseName_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireManager(sql, context.userId);
	await sql`update houses set name = ${data.name} where id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return { name: data.name };
});
var setHouseCode_createServerFn_handler = createServerRpc({
	id: "a428c059aeb73d679abd288c6d12921b97e795c7389205ed14034fbaef02dc5b",
	name: "setHouseCode",
	filename: "src/lib/family/server.ts"
}, (opts) => setHouseCode.__executeServer(opts));
var setHouseCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const code = normalizeCode(input?.code ?? "");
	if (!code) throw new Error("Mã nhóm gồm 4 đến 8 chữ hoặc số.");
	return { code };
}).handler(setHouseCode_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireManager(sql, context.userId);
	if ((await sql`
      select id from houses where code = ${data.code} and id <> ${me.houseId}
    `)[0]) throw new Error("Mã này đã có nhóm khác dùng.");
	await sql`update houses set code = ${data.code} where id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return { code: data.code };
});
var setHouseAvatar_createServerFn_handler = createServerRpc({
	id: "bfd261b09278a36893ebad4ee61893e98e17f799a9ed93e7a2a0926b1ad67f51",
	name: "setHouseAvatar",
	filename: "src/lib/family/server.ts"
}, (opts) => setHouseAvatar.__executeServer(opts));
var setHouseAvatar = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ image: parseAvatar(input?.image) })).handler(setHouseAvatar_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireManager(sql, context.userId);
	await sql`update houses set avatar = ${data.image} where id = ${me.houseId}`;
	await touchHouse(sql, me.houseId);
	return { image: data.image };
});
var setHistoryVisibility_createServerFn_handler = createServerRpc({
	id: "bc95624c0ac050348659ba697a838b135ea6bf8cba9952795eba8578b9b85afe",
	name: "setHistoryVisibility",
	filename: "src/lib/family/server.ts"
}, (opts) => setHistoryVisibility.__executeServer(opts));
var setHistoryVisibility = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	return {
		visibility: input?.visibility === "hidden" || input?.visibility === "limited" ? input.visibility : "everyone",
		viewerIds: Array.isArray(input?.viewerIds) ? [...new Set(input.viewerIds.filter((id) => typeof id === "string" && id.length > 0 && id.length < 80))].slice(0, 40) : []
	};
}).handler(setHistoryVisibility_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const me = await requireProfile(sql, context.userId);
	const members = await sql`
      select user_id from memberships where house_id = ${me.houseId} and user_id <> ${context.userId}
    `;
	const known = new Set(members.map((row) => row.user_id));
	const viewerIds = data.visibility === "limited" ? data.viewerIds.filter((id) => known.has(id)) : [];
	await sql`
      update memberships set history_visibility = ${data.visibility}
      where user_id = ${context.userId} and house_id = ${me.houseId}
    `;
	await sql`delete from history_viewers where house_id = ${me.houseId} and user_id = ${context.userId}`;
	for (const viewerId of viewerIds) await sql`
        insert into history_viewers (house_id, user_id, viewer_id)
        values (${me.houseId}, ${context.userId}, ${viewerId})
        on conflict do nothing
      `;
	await touchHouse(sql, me.houseId);
	return {
		visibility: data.visibility,
		viewerIds
	};
});
var renameAccount_createServerFn_handler = createServerRpc({
	id: "600b36c6cbc5181af642fe1fdf65531f2439c9c204365e0fff6e655b8d4711bc",
	name: "renameAccount",
	filename: "src/lib/family/server.ts"
}, (opts) => renameAccount.__executeServer(opts));
var renameAccount = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const accountName = cleanName(input?.accountName ?? "");
	if (!accountName) throw new Error("Họ tên từ 2 đến 24 ký tự, gồm chữ, số và khoảng trắng.");
	return { accountName };
}).handler(renameAccount_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await ensureProfile(sql, context.userId);
	await sql`update profiles set account_name = ${data.accountName} where user_id = ${context.userId}`;
	await sql`update "user" set name = ${data.accountName}, "updatedAt" = now() where id = ${context.userId}`;
	return { accountName: data.accountName };
});
//#endregion
export { addComment_createServerFn_handler, cancelJoin_createServerFn_handler, createMyGroup_createServerFn_handler, createTodo_createServerFn_handler, decideJoin_createServerFn_handler, deleteCategory_createServerFn_handler, deleteComment_createServerFn_handler, deleteMember_createServerFn_handler, deleteMyAccount_createServerFn_handler, deleteTodo_createServerFn_handler, leaveGroup_createServerFn_handler, listComments_createServerFn_handler, loadHome_createServerFn_handler, loadMember_createServerFn_handler, loadPulse_createServerFn_handler, markNoticesRead_createServerFn_handler, renameAccount_createServerFn_handler, renameMe_createServerFn_handler, requestJoin_createServerFn_handler, saveCategory_createServerFn_handler, saveKnownPassword_createServerFn_handler, savePushSubscription_createServerFn_handler, setAvatar_createServerFn_handler, setDeputyPerms_createServerFn_handler, setGroupSettings_createServerFn_handler, setHistoryVisibility_createServerFn_handler, setHouseAvatar_createServerFn_handler, setHouseCode_createServerFn_handler, setHouseName_createServerFn_handler, setHouseTheme_createServerFn_handler, setJoinPolicy_createServerFn_handler, setMemberDisabled_createServerFn_handler, setMemberRole_createServerFn_handler, setNotifyJoins_createServerFn_handler, switchGroup_createServerFn_handler, toggleReaction_createServerFn_handler, toggleTodo_createServerFn_handler, updateTodo_createServerFn_handler };
