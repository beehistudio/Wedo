import { useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, Bell, CloudOff, Home, ListTodo, Plus, RefreshCw, Search, Settings, Tags, User, Users } from "lucide-react";
import { signOut } from "@/lib/auth/client";
import { allowed, roleLabel } from "@/lib/family/access";
import { isArchivedDone, vnToday } from "@/lib/family/format";
import { lockRemember } from "@/lib/family/remember";
import type { Todo } from "@/lib/family/types";
import { Chip, Face, Mark } from "./bits";
import { Composer } from "./composer";
import { CommentSheet } from "./comments";
import { CategoriesPanel, DueStrip, NoticePanel, StatsPanel, TodoList } from "./panels";
import { AccountScreen, GroupPanel } from "./settings";
import { StartScreen } from "./start";
import { useFamily } from "./use-family";

type Tab = "home" | "mine" | "stats" | "categories" | "account";

const TABS: { id: Tab; label: string; short: string; icon: typeof Home }[] = [
  { id: "home", label: "Trang chủ", short: "Trang chủ", icon: Home },
  { id: "mine", label: "Của tôi", short: "Tôi", icon: ListTodo },
  { id: "stats", label: "Thống kê", short: "Thống kê", icon: BarChart3 },
  { id: "categories", label: "Danh mục", short: "Mục", icon: Tags },
  { id: "account", label: "Nhóm", short: "Nhóm", icon: Users },
];

export function FamilyApp({ userId, displayName }: { userId: string; displayName: string | null }) {
  const family = useFamily(userId, displayName);
  const [tab, setTab] = useState<Tab>("home");
  const [filter, setFilter] = useState<string>("open");
  const [categoryId, setCategoryId] = useState<number | "all">("all");
  const [composer, setComposer] = useState<Todo | null | "new">(null);
  const [thread, setThread] = useState<Todo | null>(null);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [focusId, setFocusId] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [startPath, setStartPath] = useState<"pick" | "create" | "join">("pick");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "due" | "priority">("newest");
  const [onboard, setOnboard] = useState(false);
  const [pull, setPull] = useState(0);
  const [sortMode, setSortMode] = useState(0);
  const [devOpen, setDevOpen] = useState(false);
  const pullStart = useRef<number | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("nhaminh.pick") === "1") setPicking(true);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!family.me.houseId) return;
    try {
      const key = `nhaminh.onboard.${family.me.houseId}`;
      if (!localStorage.getItem(key)) setOnboard(true);
    } catch {
      /* ignore */
    }
  }, [family.me.houseId]);

  const unread = family.notices.filter((notice) => !notice.read).length;

  useEffect(() => {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const fresh = family.notices.filter((notice) => !notice.read && !seen.includes(notice.id));
    if (fresh.length === 0) return;
    setSeen((current) => [...current, ...fresh.map((notice) => notice.id)]);
    if (document.visibilityState === "hidden") {
      for (const notice of fresh.slice(0, 3)) {
        new Notification(notice.title, { body: notice.body });
      }
    }
  }, [family.notices, seen]);

  useEffect(() => {
    if (focusId == null) return;
    const timer = window.setTimeout(() => {
      const node = document.getElementById(`todo-${focusId}`);
      if (node) node.scrollIntoView({ behavior: "smooth", block: "center" });
      else {
        const todo = family.todos.find((item) => item.id === focusId);
        if (todo) setThread(todo);
      }
      setFocusId(null);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [family.todos, focusId]);

  const todayKey = vnToday();
  useEffect(() => {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const key = `nhaminh.due.${todayKey}`;
    if (localStorage.getItem(key)) return;
    const due = family.todos.filter((todo) => !todo.done && todo.dueAt && todo.dueAt <= todayKey);
    if (due.length === 0) return;
    localStorage.setItem(key, "1");
    if (document.visibilityState === "hidden") {
      new Notification("Việc đến hạn", { body: `${due.length} việc cần xem hôm nay` });
    }
  }, [family.todos, todayKey]);

  const liveTodos = useMemo(
    () => family.todos.filter((todo) => !isArchivedDone(todo, todayKey)),
    [family.todos, todayKey],
  );

  const visible = useMemo(() => {
    const responsible = (todo: Todo) =>
      todo.userId === userId || Boolean(todo.assignAll) || (todo.assigneeIds ?? []).includes(userId);
    const source =
      tab === "mine"
        ? liveTodos.filter(responsible)
        : liveTodos.filter((todo) => (todo.visibility === "private" ? todo.userId !== userId && responsible(todo) : true));
    const needle = query.trim().toLowerCase();
    const filtered = source.filter((todo) => {
      if (filter === "open" && todo.done) return false;
      if (filter === "done" && !todo.done) return false;
      if (filter === "private" && todo.visibility !== "private") return false;
      if (categoryId !== "all" && todo.categoryId !== categoryId) return false;
      if (needle && !todo.title.toLowerCase().includes(needle) && !todo.body.toLowerCase().includes(needle)) return false;
      return true;
    });
    const rank = (todo: Todo) => {
      if (todo.done) return 3;
      if (todo.dueAt && todo.dueAt <= todayKey) return 0;
      if (todo.dueAt) return 1;
      return 2;
    };
    return filtered.slice().sort((a, b) => {
      if (sort === "priority") {
        const diff = rank(a) - rank(b);
        if (diff !== 0) return diff;
      }
      if (sort === "due") {
        if (a.dueAt && b.dueAt && a.dueAt !== b.dueAt) return a.dueAt.localeCompare(b.dueAt);
        if (a.dueAt && !b.dueAt) return -1;
        if (!a.dueAt && b.dueAt) return 1;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [categoryId, filter, liveTodos, query, sort, tab, todayKey, userId]);

  if (family.locked) {
    const others = family.groups.filter((group) => group.id !== family.me.houseId);
    return (
      <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-3 bg-paper px-6 text-center">
        <h1 className="text-xl font-semibold">Bạn đã bị khóa trong nhóm này</h1>
        <p className="text-sm text-muted">Nhờ nhóm trưởng mở lại, hoặc chuyển sang nhóm khác.</p>
        {others.map((group) => (
          <button key={group.id} type="button" onClick={() => void family.openGroup(group.id)} className="h-12 rounded-2xl bg-surface font-medium ring-1 ring-line">
            Sang {group.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            lockRemember();
            void signOut("/login");
          }}
          className="h-12 rounded-2xl text-sm text-muted"
        >
          Đăng xuất
        </button>
      </main>
    );
  }

  if (family.needsGroup) {
    return (
      <StartScreen
        family={family}
        onOpenGroup={async (id) => {
          try {
            sessionStorage.removeItem("nhaminh.pick");
          } catch {
            /* ignore */
          }
          setPicking(false);
          await family.openGroup(id);
        }}
      />
    );
  }

  const showCreate = tab === "home" || tab === "mine";
  const title = TABS.find((item) => item.id === tab)?.label ?? "Trang chủ";
  const dueSource =
    tab === "mine"
      ? liveTodos.filter((todo) => todo.userId === userId)
      : liveTodos.filter((todo) => todo.visibility !== "private" || todo.userId !== userId);

  return (
    <div className="min-h-dvh bg-paper text-ink md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="hidden border-r border-line bg-surface md:flex md:flex-col md:px-4 md:py-6">
        <div className="px-2">
          <Mark className="size-16" />
          <p className="mt-1 text-xs text-muted">{family.me.displayName}</p>
        </div>
        <nav className="mt-8 space-y-1">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-sm font-medium ${active ? "bg-sage-soft text-sage" : "text-ink"}`}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
            <button type="button" aria-label="Các nhóm của bạn" onClick={() => setDrawer(true)} className="relative grid size-11 shrink-0 place-items-center">
              {family.me.avatar ? (
                <img src={family.me.avatar} alt="" className="size-9 rounded-full object-cover" />
              ) : (
                <span className="grid size-9 place-items-center rounded-full bg-sage-soft text-sage">
                  <User className="size-5" />
                </span>
              )}
              {(() => {
                const other = family.groups.filter((group) => group.id !== family.me.houseId && !group.pending).reduce((sum, group) => sum + group.unread, 0);
                const dev = family.notices.filter((notice) => notice.kind === "dev" && !notice.read).length;
                const total = other + dev;
                if (total <= 0) return null;
                return (
                  <span className={`absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-semibold text-white ${dev > 0 ? "bg-red-500" : "bg-clay"}`}>
                    {total > 9 ? "9+" : total}
                  </span>
                );
              })()}
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold">{title}</p>
              <p className="truncate text-xs text-muted">
                {family.offline
                  ? "Đang ngoại tuyến — xem bản đã lưu"
                  : family.syncing || family.pending
                    ? "Đang đồng bộ"
                    : family.house.name
                      ? `${family.house.name} · các máy cùng nhóm thấy trong vài giây`
                      : "Cả nhóm đều thấy việc công khai"}
              </p>
            </div>
            {family.offline ? <CloudOff className="size-4 text-clay" aria-label="Ngoại tuyến" /> : null}
            <button
              type="button"
              aria-label="Tải lại"
              onClick={() => void family.refresh()}
              className="grid size-11 place-items-center rounded-2xl hover:bg-surface"
            >
              <RefreshCw className={`size-4 ${family.syncing ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              aria-label="Thông báo"
              onClick={() => {
                setNoticesOpen(true);
                void family.markRead();
              }}
              className="relative grid size-11 place-items-center rounded-2xl hover:bg-surface"
            >
              <Bell className="size-5" />
              {unread > 0 ? (
                <span className="absolute top-2 right-2 grid h-4 min-w-4 place-items-center rounded-full bg-clay px-1 text-xs font-semibold text-surface">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
            </button>
          </div>
        </header>
        <main
          className="mx-auto max-w-3xl space-y-4 px-4 pt-4 pb-28 md:pb-10"
          onTouchStart={(event) => {
            if (window.scrollY <= 0) pullStart.current = event.touches[0]?.clientY ?? null;
          }}
          onTouchMove={(event) => {
            if (pullStart.current == null) return;
            const next = (event.touches[0]?.clientY ?? pullStart.current) - pullStart.current;
            if (next > 0 && window.scrollY <= 0) setPull(Math.min(next, 96));
          }}
          onTouchEnd={() => {
            if (pull > 64) void family.refresh();
            setPull(0);
            pullStart.current = null;
          }}
        >
          {pull > 24 ? (
            <p className="text-center text-xs text-muted">{pull > 64 ? "Thả để làm mới" : "Kéo xuống để làm mới"}</p>
          ) : null}
          {family.loading && family.todos.length === 0 ? (
            <div className="space-y-3">
              <div className="h-24 animate-pulse rounded-3xl bg-surface ring-1 ring-line" />
              <div className="h-40 animate-pulse rounded-3xl bg-surface ring-1 ring-line" />
            </div>
          ) : null}
          {family.error ? <p className="rounded-2xl bg-clay-soft px-3 py-2 text-sm text-clay">{family.error}</p> : null}
          {family.pending > 0 ? (
            <button type="button" onClick={() => void family.refresh()} className="flex w-full items-center gap-2 rounded-2xl bg-clay-soft px-3 py-2 text-left text-sm text-clay">
              <CloudOff className="size-4 shrink-0" />
              {family.pending} thay đổi đang chờ đồng bộ. Chạm để thử lại.
            </button>
          ) : null}
          {tab === "home" || tab === "mine" ? (
            <>
              <DueStrip todos={dueSource} />
              <div className="flex items-center gap-2">
                <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-2xl bg-surface px-3 ring-1 ring-line">
                  <Search className="size-4 shrink-0 text-muted" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Tìm việc…"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
                  />
                </label>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as typeof sort)}
                  aria-label="Sắp xếp"
                  className="h-11 rounded-2xl bg-surface px-2 text-sm ring-1 ring-line"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="due">Hạn gần</option>
                  <option value="priority">Ưu tiên</option>
                </select>
              </div>
              <div className="swipe-row">
                <Chip active={filter === "open"} onClick={() => setFilter("open")}>
                  Đang làm
                </Chip>
                <Chip active={filter === "all"} onClick={() => setFilter("all")}>
                  Tất cả
                </Chip>
                <Chip active={filter === "done"} onClick={() => setFilter("done")}>
                  Đã xong
                </Chip>
                {tab === "mine" ? (
                  <Chip active={filter === "private"} onClick={() => setFilter("private")}>
                    Riêng tư
                  </Chip>
                ) : null}
                {family.categories.map((category) => (
                  <Chip
                    key={category.id}
                    active={categoryId === category.id}
                    onClick={() => setCategoryId(categoryId === category.id ? "all" : category.id)}
                  >
                    {category.name}
                  </Chip>
                ))}
              </div>
              <TodoList
                todos={visible}
                meId={userId}
                meRole={family.me.role}
                members={family.members}
                emptyTitle={filter === "done" ? "Hôm nay chưa có việc xong" : query ? "Không tìm thấy việc" : "Không có công việc"}
                emptyBody={
                  filter === "done"
                    ? "Việc đã xong chỉ ở trên bảng đến hết ngày. Từ hôm sau, vào Nhóm rồi mở lịch sử."
                    : query
                      ? "Thử từ khóa khác, hoặc xóa ô tìm kiếm."
                      : tab === "home"
                        ? "Tạo một việc công khai để cả nhóm cùng thấy."
                        : "Việc riêng tư chỉ mình bạn xem được. Có thể chuyển sang công khai sau."
                }
                emptyAction={
                  filter !== "done" && !query
                    ? { label: "Tạo việc mới", onClick: () => setComposer("new") }
                    : undefined
                }
                onToggle={(id) =>
                  void family.submitToggle(id).catch((error: unknown) => {
                    family.setError(error instanceof Error ? error.message : "Không cập nhật được");
                  })
                }
                onReact={(id, emoji) => void family.submitReact(id, emoji)}
                onEdit={(todo) => setComposer(todo)}
                onComments={(todo) => setThread(todo)}
              />
            </>
          ) : null}
          {tab === "stats" ? (
            allowed(family.me, family.house.settings, "seeStats") ? (
              <StatsPanel family={family} seeRanking={allowed(family.me, family.house.settings, "seeRanking")} />
            ) : (
              <div className="rounded-3xl bg-surface px-5 py-10 text-center shadow-card ring-1 ring-line">
                <p className="text-lg font-semibold">Thống kê đang ẩn</p>
                <p className="mt-1 text-sm text-muted">Nhóm trưởng chưa cho vai trò của bạn xem thống kê.</p>
              </div>
            )
          ) : null}
          {tab === "categories" ? <CategoriesPanel family={family} /> : null}
          {tab === "account" ? <GroupPanel family={family} /> : null}
        </main>
      </div>
      {showCreate ? (
        <button
          type="button"
          onClick={() => setComposer("new")}
          className="fixed right-4 bottom-24 z-20 inline-flex h-14 items-center gap-2 rounded-full bg-sage px-5 font-semibold text-surface shadow-card md:bottom-8"
        >
          <Plus className="size-5" />
          Việc mới
        </button>
      ) : null}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 px-1 py-1">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex h-14 min-w-0 flex-col items-center justify-center gap-1 px-1 text-[11px] leading-tight font-medium ${active ? "text-sage" : "text-muted"}`}
              >
                <Icon className="size-5 shrink-0" />
                <span className="hidden min-[360px]:inline">{item.short}</span>
              </button>
            );
          })}
        </div>
      </nav>
      {composer ? (
        <Composer
          categories={family.categories}
          members={family.members}
          meId={userId}
          editing={composer === "new" ? null : composer}
          canDelete={
            composer !== "new" &&
            ((composer.userId === userId && !composer.done) ||
              (composer.done &&
                ((composer.userId === userId && family.house.settings.membersCanDeleteOwnHistory) ||
                  allowed(family.me, family.house.settings, "deleteHistory"))) ||
              (composer.userId !== userId && !composer.done && allowed(family.me, family.house.settings, "deleteOthers")))
          }
          canAssign={allowed(family.me, family.house.settings, "canAssign")}
          onClose={() => setComposer(null)}
          onCreate={family.submitCreate}
          onUpdate={family.submitUpdate}
          onDelete={family.submitDelete}
        />
      ) : null}
      {thread ? (
        <CommentSheet
          todo={family.todos.find((item) => item.id === thread.id) ?? thread}
          meId={userId}
          isAdmin={allowed(family.me, family.house.settings, "deleteOthers")}
          onClose={() => setThread(null)}
          onSend={(body, image) => family.submitComment(thread.id, body, image)}
          onDelete={(id) => family.submitDeleteComment(thread.id, id)}
        />
      ) : null}
      {noticesOpen ? (
        <NoticePanel
          notices={family.notices.filter((notice) => notice.kind !== "dev" && (notice.houseId == null || notice.houseId === family.me.houseId))}
          onClose={() => setNoticesOpen(false)}
          onClear={() => void family.clearAllNotices("group")}
          onDelete={(id) => void family.removeNotice(id)}
          onHistory={() => family.fetchNoticeHistory("group")}
          onOpen={(notice) => {
            setNoticesOpen(false);
            if (notice.kind === "join_request") {
              setTab("account");
              return;
            }
            if (!notice.todoId) return;
            const todo = family.todos.find((item) => item.id === notice.todoId);
            if (!todo) return;
            setCategoryId("all");
            setFilter("all");
            setTab(todo.visibility === "private" && todo.userId === userId ? "mine" : "home");
            setFocusId(todo.id);
          }}
        />
      ) : null}
      {onboard ? (
        <div className="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-4 md:place-items-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface p-5 shadow-card">
            <p className="text-lg font-semibold">Chào mừng đến nhóm</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><span className="font-medium text-ink">Công khai</span> — cả nhóm đều thấy.</li>
              <li><span className="font-medium text-ink">Riêng tư</span> — chỉ mình bạn.</li>
              <li><span className="font-medium text-ink">Phân công</span> — giao việc cho một hoặc nhiều người.</li>
              <li>Kéo xuống để làm mới. Tìm kiếm nằm ngay trên danh sách việc.</li>
            </ul>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.setItem(`nhaminh.onboard.${family.me.houseId}`, "1");
                } catch {
                  /* ignore */
                }
                setOnboard(false);
              }}
              className="mt-4 h-12 w-full rounded-2xl bg-sage font-semibold text-surface"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      ) : null}
      {drawer ? (
        <div className="fixed inset-0 z-40">
          <button type="button" aria-label="Đóng danh sách nhóm" className="absolute inset-0 bg-ink/40" onClick={() => setDrawer(false)} />
          <aside className="drawer-panel absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col bg-paper shadow-card">
            <div className="flex items-center gap-2 px-2 pt-3">
              <button
                type="button"
                aria-label="Cài đặt tài khoản"
                onClick={() => {
                  setDrawer(false);
                  setAccountOpen(true);
                }}
                className="grid size-11 place-items-center rounded-2xl hover:bg-surface"
              >
                <Settings className="size-5" />
              </button>
              <Mark className="size-9" />
              <p className="min-w-0 flex-1 font-semibold">Nhóm của bạn</p>
              <button
                type="button"
                aria-label="Thông báo từ Wedo"
                onClick={() => setDevOpen(true)}
                className="relative grid size-11 place-items-center rounded-2xl hover:bg-surface"
              >
                <Bell className="size-5" />
                {family.notices.filter((notice) => notice.kind === "dev" && !notice.read).length > 0 ? (
                  <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                    {family.notices.filter((notice) => notice.kind === "dev" && !notice.read).length}
                  </span>
                ) : null}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSortMode((mode) => (mode + 1) % 4)}
              className="mx-3 mt-2 h-10 rounded-2xl bg-surface text-sm ring-1 ring-line"
            >
              {["Sắp xếp: tên", "Sắp xếp: thông báo", "Sắp xếp: vào lâu nhất", "Sắp xếp: vào mới nhất"][sortMode]}
            </button>
            <ul className="mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
              {[...family.groups]
                .sort((a, b) => {
                  if (sortMode === 0) return a.name.localeCompare(b.name, "vi");
                  if (sortMode === 1) return b.unread - a.unread || Number(b.pending) - Number(a.pending);
                  if (sortMode === 2) return a.joinedAt.localeCompare(b.joinedAt);
                  return b.joinedAt.localeCompare(a.joinedAt);
                })
                .sort((a, b) => Number(b.pending) - Number(a.pending))
                .map((group) => {
                const current = group.id === family.me.houseId;
                return (
                  <li key={group.id}>
                    <button
                      type="button"
                      disabled={group.pending}
                      onClick={() => {
                        setDrawer(false);
                        if (!current && !group.pending) void family.openGroup(group.id);
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left ${current ? "bg-sage-soft" : ""}`}
                    >
                      <span className="relative">
                        <Face name={group.name} avatar={group.avatar} className="size-11" round />
                        {group.unread > 0 ? (
                          <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[10px] font-semibold text-surface">
                            {group.unread > 9 ? "9+" : group.unread}
                          </span>
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{group.name}</span>
                        <span className="block text-xs text-muted">
                          {group.pending ? "Đang chờ duyệt" : roleLabel(group.role)}
                          {current ? " · đang xem" : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="m-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setDrawer(false);
                  setStartPath("create");
                  setPicking(true);
                }}
                className="h-12 rounded-2xl bg-sage font-semibold text-surface"
              >
                Tạo nhóm
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawer(false);
                  setStartPath("join");
                  setPicking(true);
                }}
                className="h-12 rounded-2xl bg-surface font-semibold ring-1 ring-line"
              >
                Tham gia
              </button>
            </div>
          </aside>
        </div>
      ) : null}
      {devOpen ? (
        <NoticePanel
          notices={family.notices.filter((notice) => notice.kind === "dev")}
          onClose={() => setDevOpen(false)}
          onOpen={() => setDevOpen(false)}
          onClear={() => void family.clearAllNotices("group")}
          onDelete={(id) => void family.removeNotice(id)}
          onHistory={() => family.fetchNoticeHistory("group")}
        />
      ) : null}
      {accountOpen ? <AccountScreen family={family} onClose={() => setAccountOpen(false)} /> : null}
      {picking ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-paper">
          <StartScreen
            family={family}
            embedded
            initialPath={startPath}
            onClose={() => {
              try {
                sessionStorage.removeItem("nhaminh.pick");
              } catch {
                /* ignore */
              }
              setPicking(false);
            }}
            onOpenGroup={async (id) => {
              try {
                sessionStorage.removeItem("nhaminh.pick");
              } catch {
                /* ignore */
              }
              setPicking(false);
              if (id !== family.me.houseId) await family.openGroup(id);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
