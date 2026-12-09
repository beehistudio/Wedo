import { useCallback, useEffect, useRef, useState } from "react";
import {
  addComment,
  createTodo,
  cancelJoin,
  clearNotices,
  createMyGroup,
  deleteNotice,
  decideJoin,
  deleteCategory,
  deleteComment,
  deleteTodo,
  deleteMyAccount,
  deleteMember,
  loadHome,
  loadMember,
  loadNoticeHistory,
  loadPulse,
  leaveGroup,
  markNoticesRead,
  renameAccount,
  renameMe,
  requestJoin,
  saveCategory,
  saveKnownPassword,
  setAvatar,
  setDeputyPerms,
  setGroupSettings,
  setHistoryVisibility,
  setHouseAvatar,
  setHouseCode,
  setHouseName,
  setHouseTheme,
  setJoinPolicy,
  setMemberDisabled,
  setMemberRole,
  setNotifyJoins,
  switchGroup,
  toggleReaction,
  toggleTodo,
  updateTodo,
} from "@/lib/family/server";
import { normalizeRole, parsePerms, parseSettings } from "@/lib/family/access";
import type { Comment, DeputyPerms, GroupSettings, HistoryVisibility, HomeData, MemberFile, OutboxOp, Profile, Role, Todo, TodoDraft } from "@/lib/family/types";
import { REACTIONS } from "@/lib/family/types";

type CacheBlob = {
  userId: string;
  data: HomeData;
  outbox: OutboxOp[];
};

function cacheKey(userId: string) {
  return `nhaminh.cache.${userId}`;
}

function readCache(userId: string): CacheBlob | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(cacheKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheBlob;
    if (!parsed || parsed.userId !== userId || !parsed.data) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(blob: CacheBlob) {
  try {
    const slim: CacheBlob = {
      ...blob,
      data: {
        ...blob.data,
        me: { ...blob.data.me, avatar: null },
        members: blob.data.members.map((member) => ({ ...member, avatar: null })),
        todos: blob.data.todos.map((todo) => ({ ...todo, image: null })),
      },
    };
    localStorage.setItem(cacheKey(blob.userId), JSON.stringify(slim));
  } catch {
    /* private mode or full storage */
  }
}

function sameTodo(a: Todo, b: Todo): boolean {
  if (a === b) return true;
  if (
    a.id !== b.id ||
    a.userId !== b.userId ||
    a.authorName !== b.authorName ||
    a.title !== b.title ||
    a.body !== b.body ||
    a.categoryId !== b.categoryId ||
    a.categoryName !== b.categoryName ||
    a.categoryColor !== b.categoryColor ||
    a.visibility !== b.visibility ||
    a.done !== b.done ||
    a.dueAt !== b.dueAt ||
    a.dueTime !== b.dueTime ||
    a.image !== b.image ||
    a.commentCount !== b.commentCount ||
    a.assignAll !== b.assignAll ||
    a.completedAt !== b.completedAt ||
    a.createdAt !== b.createdAt
  ) {
    return false;
  }
  if (
    a.assigneeIds.length !== b.assigneeIds.length ||
    a.audienceIds.length !== b.audienceIds.length ||
    a.reactions.length !== b.reactions.length
  ) {
    return false;
  }
  for (let i = 0; i < a.assigneeIds.length; i += 1) {
    if (a.assigneeIds[i] !== b.assigneeIds[i]) return false;
  }
  for (let i = 0; i < a.audienceIds.length; i += 1) {
    if (a.audienceIds[i] !== b.audienceIds[i]) return false;
  }
  for (let i = 0; i < a.reactions.length; i += 1) {
    if (a.reactions[i].userId !== b.reactions[i].userId || a.reactions[i].emoji !== b.reactions[i].emoji) return false;
  }
  return true;
}

function mergeTodos(prev: Todo[], next: Todo[]): Todo[] {
  if (prev.length === next.length && prev.every((todo, index) => todo === next[index])) return prev;
  const byId = new Map(prev.map((todo) => [todo.id, todo]));
  let identical = prev.length === next.length;
  const merged = next.map((todo, index) => {
    if (identical && prev[index]?.id !== todo.id) identical = false;
    const old = byId.get(todo.id);
    if (old && sameTodo(old, todo)) return old;
    identical = false;
    return todo;
  });
  return identical ? prev : merged;
}

export function errMsg(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === "string" && message) return message;
  }
  return "Không thực hiện được. Thử lại nhé.";
}

function isNetwork(error: unknown): boolean {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  const message = errMsg(error).toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("network") ||
    message.includes("load failed") ||
    message.includes("offline") ||
    message.includes("failed to load")
  );
}

function remapId(id: number, map: Map<number, number>) {
  return id < 0 ? (map.get(id) ?? id) : id;
}

function blankHome(displayName: string, userId: string): HomeData {
  const me: Profile = {
    userId,
    displayName: displayName || "Tôi",
    accountName: displayName || "Tôi",
    role: "member",
    disabled: false,
    houseId: 0,
    perms: parsePerms(null),
    avatar: null,
    notifyJoins: true,
    historyVisibility: "everyone",
    historyViewerIds: [],
    createdAt: new Date().toISOString(),
  };
  return {
    locked: false,
    needsGroup: false,
    pendingJoin: null,
    joinRequests: [],
    groups: [],
    me,
    house: { name: "", code: "", revision: 0, settings: parseSettings(null), joinPolicy: "open", theme: null, avatar: null },
    vapidPublicKey: null,
    members: [me],
    categories: [],
    todos: [],
    notices: [],
  };
}

function hydrate(data: HomeData): HomeData {
  return {
    ...blankHome(data.me?.displayName ?? "Tôi", data.me?.userId ?? ""),
    ...data,
    needsGroup: Boolean(data.needsGroup),
    pendingJoin: data.pendingJoin ?? null,
    joinRequests: data.joinRequests ?? [],
    groups: (data.groups ?? []).map((group) => ({
      ...group,
      joinedAt: group.joinedAt ?? "",
      pending: Boolean(group.pending),
    })),
    house: {
      name: data.house?.name ?? "",
      code: data.house?.code ?? "",
      revision: data.house?.revision ?? 0,
      settings: parseSettings(data.house?.settings),
      joinPolicy: data.house?.joinPolicy === "approval" ? "approval" : "open",
      theme: data.house?.theme ?? null,
      avatar: data.house?.avatar ?? null,
    },
    vapidPublicKey: data.vapidPublicKey ?? null,
    me: {
      ...data.me,
      accountName: data.me?.accountName || data.me?.displayName || "Tôi",
      houseId: data.me?.houseId ?? 0,
      role: normalizeRole(data.me?.role),
      perms: parsePerms(data.me?.perms),
      avatar: data.me?.avatar ?? null,
      notifyJoins: data.me?.notifyJoins !== false,
      historyVisibility: data.me?.historyVisibility === "hidden" || data.me?.historyVisibility === "limited" ? data.me.historyVisibility : "everyone",
      historyViewerIds: data.me?.historyViewerIds ?? [],
    },
    members: (data.members ?? []).map((member) => ({
      ...member,
      accountName: member.accountName || member.displayName,
      role: normalizeRole(member.role),
      perms: parsePerms(member.perms),
      avatar: member.avatar ?? null,
      notifyJoins: member.notifyJoins !== false,
      historyVisibility: member.historyVisibility === "hidden" || member.historyVisibility === "limited" ? member.historyVisibility : "everyone",
      historyViewerIds: member.historyViewerIds ?? [],
    })),
  };
}

export function useFamily(userId: string, displayName: string | null) {
  const cached = useRef(readCache(userId));
  const [data, setData] = useState<HomeData>(cached.current?.data ? hydrate(cached.current.data) : blankHome(displayName ?? "Tôi", userId));
  const [outbox, setOutbox] = useState<OutboxOp[]>(cached.current?.outbox ?? []);
  const [loading, setLoading] = useState(!cached.current);
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const outboxRef = useRef(outbox);
  const dataRef = useRef(data);
  const flushing = useRef(false);
  const pendingCache = useRef<CacheBlob | null>(null);
  const cacheTimer = useRef<number | null>(null);
  outboxRef.current = outbox;
  dataRef.current = data;

  const flushCache = useCallback(() => {
    if (typeof window === "undefined") return;
    if (cacheTimer.current != null) {
      window.clearTimeout(cacheTimer.current);
      cacheTimer.current = null;
    }
    const blob = pendingCache.current;
    pendingCache.current = null;
    if (blob) writeCache(blob);
  }, []);

  const persist = useCallback(
    (nextData: HomeData, nextOps: OutboxOp[]) => {
      pendingCache.current = { userId, data: nextData, outbox: nextOps };
      if (typeof window === "undefined" || cacheTimer.current != null) return;
      cacheTimer.current = window.setTimeout(() => {
        cacheTimer.current = null;
        const blob = pendingCache.current;
        pendingCache.current = null;
        if (blob) writeCache(blob);
      }, 350);
    },
    [userId],
  );

  useEffect(() => {
    const onHide = () => flushCache();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      flushCache();
    };
  }, [flushCache]);

  const setOps = useCallback(
    (next: OutboxOp[]) => {
      outboxRef.current = next;
      setOutbox(next);
      persist(dataRef.current, next);
    },
    [persist],
  );

  const replaceData = useCallback(
    (next: HomeData) => {
      dataRef.current = next;
      setData(next);
      persist(next, outboxRef.current);
    },
    [persist],
  );

  const patchTodos = useCallback(
    (todos: Todo[]) => {
      const next = { ...dataRef.current, todos };
      replaceData(next);
    },
    [replaceData],
  );

  const exec = useCallback(async (op: OutboxOp, map: Map<number, number>) => {
    if (op.kind === "create") {
      const created = await createTodo({ data: op.payload });
      map.set(op.tempId, created.id);
      return;
    }
    if (op.kind === "update") {
      const id = remapId(op.id, map);
      if (id < 0) throw new Error("Chưa đồng bộ được việc cần sửa");
      await updateTodo({ data: { id, ...op.payload } });
      return;
    }
    if (op.kind === "toggle") {
      const id = remapId(op.id, map);
      if (id < 0) throw new Error("Chưa đồng bộ được việc cần đánh dấu");
      await toggleTodo({ data: { id } });
      return;
    }
    if (op.kind === "delete") {
      const id = remapId(op.id, map);
      if (id < 0) return;
      await deleteTodo({ data: { id } });
      return;
    }
    if (op.kind === "react") {
      const id = remapId(op.id, map);
      if (id < 0) throw new Error("Chưa đồng bộ được cảm xúc");
      await toggleReaction({ data: { id, emoji: op.emoji } });
      return;
    }
    await markNoticesRead();
  }, []);

  const flush = useCallback(async () => {
    if (flushing.current || outboxRef.current.length === 0) return;
    flushing.current = true;
    setSyncing(true);
    const pending = [...outboxRef.current];
    const map = new Map<number, number>();
    let index = 0;
    try {
      for (; index < pending.length; index += 1) {
        const op = pending[index];
        try {
          await exec(op, map);
        } catch (error) {
          if (isNetwork(error)) throw error;
          setError(errMsg(error));
        }
      }
      setOps([]);
      setOffline(false);
    } catch (error) {
      if (isNetwork(error)) {
        const rest = pending.slice(index).map((op) => {
          if (op.kind === "create" || op.kind === "mark-read") return op;
          return { ...op, id: remapId(op.id, map) };
        });
        setOps(rest);
        setOffline(true);
      }
    } finally {
      flushing.current = false;
      setSyncing(false);
    }
  }, [exec, setOps]);

  const refresh = useCallback(async () => {
    try {
      await flush();
      const home = await loadHome();
      const temps = dataRef.current.todos.filter(
        (todo) => todo.id < 0 && outboxRef.current.some((op) => op.kind === "create" && op.tempId === todo.id),
      );
      replaceData({ ...home, todos: mergeTodos(dataRef.current.todos, [...temps, ...home.todos]) });
      setOffline(false);
      setError(null);
    } catch (error) {
      if (isNetwork(error)) setOffline(true);
      else if (!dataRef.current.todos.length && dataRef.current.me.displayName === (displayName ?? "Tôi") && !cached.current) {
        setError(errMsg(error));
      } else if (!isNetwork(error)) {
        setError(errMsg(error));
      }
    } finally {
      setLoading(false);
    }
  }, [displayName, flush, replaceData]);

  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    void refreshRef.current();
    let stopped = false;
    const tick = async () => {
      if (stopped || document.visibilityState === "hidden") return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      try {
        if (dataRef.current.needsGroup) {
        await refreshRef.current();
        return;
      }
      const pulse = await loadPulse();
        if (pulse.revision !== dataRef.current.house.revision) await refreshRef.current();
      } catch {
        /* keep the board already on screen */
      }
    };
    const timer = window.setInterval(() => void tick(), 4000);
    const onOnline = () => void refreshRef.current();
    const onOffline = () => setOffline(true);
    const onVisible = () => {
      if (document.visibilityState === "visible") void tick();
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId]);

  const authorName = data.me.displayName || displayName || "Tôi";

  function draftTodo(tempId: number, payload: TodoDraft): Todo {
    const category = dataRef.current.categories.find((item) => item.id === payload.categoryId) ?? null;
    return {
      id: tempId,
      userId,
      authorName,
      title: payload.title,
      body: payload.body,
      categoryId: payload.categoryId,
      categoryName: category?.name ?? null,
      categoryColor: category?.color ?? null,
      visibility: payload.visibility,
      done: false,
      dueAt: payload.dueAt,
      dueTime: payload.dueTime ?? null,
      image: payload.image ?? null,
      commentCount: 0,
      assignAll: Boolean(payload.assignAll),
      assigneeIds: payload.assigneeIds ?? [],
      audienceIds: payload.audienceIds ?? [],
      completedAt: null,
      createdAt: new Date().toISOString(),
      reactions: [],
    };
  }

  async function submitCreate(payload: TodoDraft) {
    const tempId = -Date.now();
    const optimistic = draftTodo(tempId, payload);
    const prev = dataRef.current.todos;
    patchTodos([optimistic, ...prev]);
    const op: OutboxOp = { kind: "create", tempId, payload };
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setOps([...outboxRef.current, op]);
      setOffline(true);
      return;
    }
    try {
      const created = await createTodo({ data: payload });
      patchTodos([created, ...prev]);
      void refresh();
    } catch (error) {
      if (isNetwork(error)) {
        setOps([...outboxRef.current, op]);
        setOffline(true);
        return;
      }
      patchTodos(prev);
      throw error;
    }
  }

  async function submitUpdate(id: number, payload: TodoDraft) {
    if (id < 0) {
      setOps(
        outboxRef.current.map((op) => (op.kind === "create" && op.tempId === id ? { ...op, payload } : op)),
      );
      patchTodos(
        dataRef.current.todos.map((todo) =>
          todo.id === id
            ? {
                ...draftTodo(id, payload),
                done: todo.done,
                reactions: todo.reactions,
                createdAt: todo.createdAt,
                completedAt: todo.completedAt,
              }
            : todo,
        ),
      );
      return;
    }
    const prev = dataRef.current.todos;
    patchTodos(
      prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              ...payload,
              categoryName: dataRef.current.categories.find((item) => item.id === payload.categoryId)?.name ?? null,
              categoryColor: dataRef.current.categories.find((item) => item.id === payload.categoryId)?.color ?? null,
            }
          : todo,
      ),
    );
    try {
      const updated = await updateTodo({ data: { id, ...payload } });
      patchTodos(dataRef.current.todos.map((todo) => (todo.id === id ? updated : todo)));
      void refresh();
    } catch (error) {
      if (isNetwork(error)) {
        setOps([...outboxRef.current, { kind: "update", id, payload }]);
        setOffline(true);
        return;
      }
      patchTodos(prev);
      throw error;
    }
  }

  async function submitToggle(id: number) {
    const prev = dataRef.current.todos;
    patchTodos(
      prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              done: !todo.done,
              completedAt: todo.done ? null : new Date().toISOString(),
            }
          : todo,
      ),
    );
    if (id < 0 || (typeof navigator !== "undefined" && navigator.onLine === false)) {
      setOps([...outboxRef.current, { kind: "toggle", id }]);
      setOffline(id > 0 && typeof navigator !== "undefined" && navigator.onLine === false);
      return;
    }
    try {
      const updated = await toggleTodo({ data: { id } });
      patchTodos(dataRef.current.todos.map((todo) => (todo.id === id ? updated : todo)));
    } catch (error) {
      if (isNetwork(error)) {
        setOps([...outboxRef.current, { kind: "toggle", id }]);
        setOffline(true);
        return;
      }
      patchTodos(prev);
      throw error;
    }
  }

  async function submitDelete(id: number) {
    const prev = dataRef.current.todos;
    patchTodos(prev.filter((todo) => todo.id !== id));
    if (id < 0) {
      setOps(
        outboxRef.current.filter(
          (op) =>
            !(op.kind === "create" && op.tempId === id) &&
            !(op.kind !== "create" && op.kind !== "mark-read" && op.id === id),
        ),
      );
      return;
    }
    try {
      await deleteTodo({ data: { id } });
    } catch (error) {
      if (isNetwork(error)) {
        setOps([...outboxRef.current, { kind: "delete", id }]);
        setOffline(true);
        return;
      }
      patchTodos(prev);
      throw error;
    }
  }

  async function submitReact(id: number, emoji: string) {
    if (!REACTIONS.includes(emoji as (typeof REACTIONS)[number])) return;
    const prev = dataRef.current.todos;
    patchTodos(
      prev.map((todo) => {
        if (todo.id !== id) return todo;
        const mine = todo.reactions.some((reaction) => reaction.userId === userId && reaction.emoji === emoji);
        const reactions = mine
          ? todo.reactions.filter((reaction) => !(reaction.userId === userId && reaction.emoji === emoji))
          : [...todo.reactions, { userId, emoji }];
        return { ...todo, reactions };
      }),
    );
    if (id < 0 || (typeof navigator !== "undefined" && navigator.onLine === false)) {
      setOps([...outboxRef.current, { kind: "react", id, emoji }]);
      if (typeof navigator !== "undefined" && navigator.onLine === false) setOffline(true);
      return;
    }
    try {
      const updated = await toggleReaction({ data: { id, emoji } });
      patchTodos(dataRef.current.todos.map((todo) => (todo.id === id ? updated : todo)));
    } catch (error) {
      if (isNetwork(error)) {
        setOps([...outboxRef.current, { kind: "react", id, emoji }]);
        setOffline(true);
        return;
      }
      patchTodos(prev);
      throw error;
    }
  }

  async function submitCategory(input: { id: number | null; name: string; color: string }) {
    const saved = await saveCategory({ data: input });
    const categories = dataRef.current.categories.some((item) => item.id === saved.id)
      ? dataRef.current.categories.map((item) => (item.id === saved.id ? saved : item))
      : [...dataRef.current.categories, saved];
    const todos = dataRef.current.todos.map((todo) =>
      todo.categoryId === saved.id ? { ...todo, categoryName: saved.name, categoryColor: saved.color } : todo,
    );
    replaceData({ ...dataRef.current, categories, todos });
  }

  async function removeCategory(id: number) {
    await deleteCategory({ data: { id } });
    replaceData({
      ...dataRef.current,
      categories: dataRef.current.categories.filter((item) => item.id !== id),
      todos: dataRef.current.todos.map((todo) =>
        todo.categoryId === id ? { ...todo, categoryId: null, categoryName: null, categoryColor: null } : todo,
      ),
    });
  }

  async function changeRole(targetId: string, role: Role) {
    const members = await setMemberRole({ data: { userId: targetId, role } });
    const me = members.find((member) => member.userId === userId) ?? dataRef.current.me;
    replaceData({ ...dataRef.current, members, me });
  }

  async function changePerms(targetId: string, perms: DeputyPerms) {
    const members = await setDeputyPerms({ data: { userId: targetId, perms } });
    replaceData({ ...dataRef.current, members });
  }

  async function saveSettings(settings: GroupSettings) {
    const next = await setGroupSettings({ data: settings });
    replaceData({ ...dataRef.current, house: { ...dataRef.current.house, settings: next } });
  }

  async function changeDisabled(targetId: string, disabled: boolean) {
    const members = await setMemberDisabled({ data: { userId: targetId, disabled } });
    replaceData({ ...dataRef.current, members });
  }

  async function markRead() {
    const notices = dataRef.current.notices.map((notice) => ({ ...notice, read: true }));
    replaceData({ ...dataRef.current, notices });
    try {
      await markNoticesRead();
    } catch (error) {
      if (isNetwork(error)) {
        setOps([...outboxRef.current, { kind: "mark-read" }]);
        setOffline(true);
      }
    }
  }

  async function submitRename(displayName: string) {
    const me = await renameMe({ data: { displayName } });
    replaceData({
      ...dataRef.current,
      me,
      members: dataRef.current.members.map((member) => (member.userId === me.userId ? me : member)),
      todos: dataRef.current.todos.map((todo) =>
        todo.userId === me.userId ? { ...todo, authorName: me.displayName } : todo,
      ),
    });
  }

  async function submitComment(todoId: number, body: string, image: string | null): Promise<Comment> {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      throw new Error("Cần có mạng để gửi lời nhắn.");
    }
    const created = await addComment({ data: { todoId, body, image } });
    patchTodos(
      dataRef.current.todos.map((todo) =>
        todo.id === todoId ? { ...todo, commentCount: (todo.commentCount ?? 0) + 1 } : todo,
      ),
    );
    return created;
  }

  async function submitDeleteComment(todoId: number, id: number) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      throw new Error("Cần có mạng để xóa lời nhắn.");
    }
    await deleteComment({ data: { id } });
    patchTodos(
      dataRef.current.todos.map((todo) =>
        todo.id === todoId ? { ...todo, commentCount: Math.max(0, (todo.commentCount ?? 1) - 1) } : todo,
      ),
    );
  }

  async function submitDeleteAccount(password: string) {
    await deleteMyAccount({ data: { password } });
    pendingCache.current = null;
    if (cacheTimer.current != null) {
      window.clearTimeout(cacheTimer.current);
      cacheTimer.current = null;
    }
    try {
      localStorage.removeItem(cacheKey(userId));
    } catch {
      /* ignore */
    }
  }

  async function submitSavePassword(password: string) {
    await saveKnownPassword({ data: { password } });
  }

  async function submitLoadMember(targetId: string) {
    return loadMember({ data: { userId: targetId } }) as Promise<MemberFile>;
  }

  async function submitDeleteMember(targetId: string) {
    await deleteMember({ data: { userId: targetId } });
    await refresh();
  }

  async function createGroup(input: { name: string; policy: "open" | "approval"; theme: string; categories: string[] }) {
    await createMyGroup({ data: input });
    await refresh();
  }

  async function askJoin(code: string, message = "", image: string | null = null) {
    const result = await requestJoin({ data: { code, message, image } });
    await refresh();
    return result;
  }

  async function clearAllNotices(scope: "group" | "dev" = "group") {
    await clearNotices({ data: { scope } });
    await refresh();
  }

  async function removeNotice(id: number) {
    await deleteNotice({ data: { id } });
    await refresh();
  }

  async function fetchNoticeHistory(scope: "group" | "dev" = "group") {
    return loadNoticeHistory({ data: { scope } });
  }

  async function stopJoin() {
    await cancelJoin();
    await refresh();
  }

  async function reviewJoin(id: number, accept: boolean) {
    await decideJoin({ data: { id, accept } });
    await refresh();
  }

  async function saveAvatar(image: string | null) {
    const saved = await setAvatar({ data: { image } });
    replaceData({ ...dataRef.current, me: { ...dataRef.current.me, avatar: saved.image } });
  }

  async function saveNotifyJoins(on: boolean) {
    await setNotifyJoins({ data: { on } });
    replaceData({ ...dataRef.current, me: { ...dataRef.current.me, notifyJoins: on } });
  }

  async function savePolicy(policy: "open" | "approval") {
    await setJoinPolicy({ data: { policy } });
    replaceData({ ...dataRef.current, house: { ...dataRef.current.house, joinPolicy: policy } });
  }

  async function saveTheme(theme: string) {
    await setHouseTheme({ data: { theme } });
    replaceData({ ...dataRef.current, house: { ...dataRef.current.house, theme } });
  }

  async function openGroup(houseId: number) {
    await switchGroup({ data: { houseId } });
    await refresh();
  }

  async function submitLeaveGroup() {
    await leaveGroup();
    await refresh();
  }

  async function saveHouseName(name: string) {
    const saved = await setHouseName({ data: { name } });
    replaceData({ ...dataRef.current, house: { ...dataRef.current.house, name: saved.name } });
  }

  async function saveHouseCode(code: string) {
    const saved = await setHouseCode({ data: { code } });
    replaceData({ ...dataRef.current, house: { ...dataRef.current.house, code: saved.code } });
  }

  async function saveHouseAvatar(image: string | null) {
    const saved = await setHouseAvatar({ data: { image } });
    replaceData({ ...dataRef.current, house: { ...dataRef.current.house, avatar: saved.image } });
  }

  async function saveHistory(visibility: HistoryVisibility, viewerIds: string[]) {
    const saved = await setHistoryVisibility({ data: { visibility, viewerIds } });
    replaceData({
      ...dataRef.current,
      me: { ...dataRef.current.me, historyVisibility: saved.visibility, historyViewerIds: saved.viewerIds },
    });
  }

  async function submitRenameAccount(accountName: string) {
    const saved = await renameAccount({ data: { accountName } });
    replaceData({ ...dataRef.current, me: { ...dataRef.current.me, accountName: saved.accountName } });
  }

  return {
    loading,
    offline,
    syncing,
    error,
    setError,
    me: data.me,
    members: data.members,
    categories: data.categories,
    todos: data.todos,
    notices: data.notices,
    house: data.house,
    vapidPublicKey: data.vapidPublicKey,
    locked: data.locked,
    needsGroup: data.needsGroup,
    pendingJoin: data.pendingJoin,
    joinRequests: data.joinRequests,
    groups: data.groups,
    pending: outbox.length,
    refresh,
    submitCreate,
    submitUpdate,
    submitToggle,
    submitDelete,
    submitReact,
    submitComment,
    submitDeleteComment,
    submitCategory,
    removeCategory,
    changeRole,
    changePerms,
    saveSettings,
    changeDisabled,
    markRead,
    submitRename,
    submitDeleteAccount,
    submitSavePassword,
    submitLoadMember,
    submitDeleteMember,
    createGroup,
    askJoin,
    clearAllNotices,
    removeNotice,
    fetchNoticeHistory,
    stopJoin,
    reviewJoin,
    saveAvatar,
    saveNotifyJoins,
    savePolicy,
    saveTheme,
    openGroup,
    submitLeaveGroup,
    saveHouseName,
    saveHouseCode,
    saveHouseAvatar,
    saveHistory,
    submitRenameAccount,
  };
}

export type FamilyState = ReturnType<typeof useFamily>;
