import { useEffect, useState } from "react";
import { CheckCircle2, History as HistoryIcon } from "lucide-react";
import { allowed } from "@/lib/family/access";
import { dueLabel, formatWhen, vnToday } from "@/lib/family/format";
import { boardStats, leaders } from "@/lib/family/stats";
import { CATEGORY_COLORS, type Category, type Notice, type Profile, type RangeKey, type Role, type Todo } from "@/lib/family/types";
import type { FamilyState } from "./use-family";
import { Chip, Field, fieldClass } from "./bits";
import { TodoCard } from "./todo-card";
import { errMsg } from "./use-family";

const RANGES: { id: RangeKey; label: string }[] = [
  { id: "day", label: "Hôm nay" },
  { id: "week", label: "Tuần" },
  { id: "month", label: "Tháng" },
  { id: "quarter", label: "3 tháng" },
  { id: "all", label: "Tất cả" },
];

export function TodoList({
  todos,
  meId,
  meRole,
  members,
  emptyTitle,
  emptyBody,
  emptyAction,
  onToggle,
  onReact,
  onEdit,
  onComments,
}: {
  todos: Todo[];
  meId: string;
  meRole: Role;
  members: Profile[];
  emptyTitle: string;
  emptyBody: string;
  emptyAction?: { label: string; onClick: () => void };
  onToggle: (id: number) => void;
  onReact: (id: number, emoji: string) => void;
  onEdit: (todo: Todo) => void;
  onComments: (todo: Todo) => void;
}) {
  if (todos.length === 0) {
    return (
      <div className="rounded-3xl bg-surface px-5 py-12 text-center shadow-card ring-1 ring-line">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-sage-soft text-sage">
          <CheckCircle2 className="size-7" />
        </span>
        <p className="mt-4 text-lg font-semibold">{emptyTitle}</p>
        <p className="mt-1 text-sm text-muted">{emptyBody}</p>
        {emptyAction ? (
          <button type="button" onClick={emptyAction.onClick} className="mt-4 h-11 rounded-2xl bg-sage px-5 text-sm font-semibold text-surface">
            {emptyAction.label}
          </button>
        ) : null}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <TodoCard
          key={todo.id}
          todo={todo}
          meId={meId}
          meRole={meRole}
          members={members}
          onToggle={onToggle}
          onReact={onReact}
          onEdit={onEdit}
          onComments={onComments}
        />
      ))}
    </div>
  );
}

export function DueStrip({ todos }: { todos: Todo[] }) {
  const today = vnToday();
  const due = todos.filter((todo) => !todo.done && todo.dueAt && todo.dueAt <= today);
  if (due.length === 0) return null;
  return (
    <div className="rounded-3xl bg-clay-soft px-4 py-3 text-sm text-ink">
      <p className="font-semibold text-clay">{due.length} việc đến hạn hoặc quá hạn</p>
      <ul className="mt-1 space-y-1">
        {due.slice(0, 3).map((todo) => (
          <li key={todo.id}>
            {todo.title}
            <span className="text-muted"> · {dueLabel(todo.dueAt, false, today, todo.dueTime ?? null)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type ChartPoint = { name: string; Đăng: number; Xong: number };

function FamilyChart({ data }: { data: ChartPoint[] }) {
  const [charts, setCharts] = useState<typeof import("recharts") | null>(null);
  useEffect(() => {
    let alive = true;
    void import("recharts").then((loaded) => {
      if (alive) setCharts(loaded);
    });
    return () => {
      alive = false;
    };
  }, []);
  if (!charts) {
    return <p className="grid h-full place-items-center text-sm text-muted">Đang vẽ biểu đồ…</p>;
  }
  const { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } = charts;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barGap={4}>
        <XAxis
          dataKey="name"
          tick={{ fill: "var(--color-muted)", fontSize: 12 }}
          interval={0}
          tickFormatter={(value: string) => (value.length > 8 ? `${value.slice(0, 7)}…` : value)}
        />
        <YAxis allowDecimals={false} width={28} tick={{ fill: "var(--color-muted)", fontSize: 12 }} />
        <Tooltip cursor={{ fill: "var(--color-paper)" }} />
        <Bar dataKey="Đăng" fill="var(--color-sage)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="Xong" fill="var(--color-clay)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatsPanel({ family, seeRanking }: { family: FamilyState; seeRanking: boolean }) {
  const [range, setRange] = useState<RangeKey>("week");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const custom = Boolean(from || to);
  const stats = boardStats(family.todos, family.me.userId, range, new Date(), {
    from: from || null,
    to: to || null,
  });
  const topCreated = leaders(stats.family, "created");
  const topDone = leaders(stats.family, "completed");
  const chart = stats.family.map((row) => ({
    name: row.displayName,
    Đăng: row.created,
    Xong: row.completed,
  }));

  return (
    <div className="space-y-4">
      <div className="swipe-row">
        {RANGES.map((item) => (
          <Chip
            key={item.id}
            active={!custom && range === item.id}
            onClick={() => {
              setRange(item.id);
              setFrom("");
              setTo("");
            }}
          >
            {item.label}
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Từ ngày">
          <input className={fieldClass} type="date" aria-label="Từ ngày" value={from} onChange={(event) => setFrom(event.target.value)} />
        </Field>
        <Field label="Đến ngày">
          <input className={fieldClass} type="date" aria-label="Đến ngày" value={to} onChange={(event) => setTo(event.target.value)} />
        </Field>
      </div>
      <p className="text-sm text-muted">Chọn từ ngày đến ngày để xem đúng khoảng đó. Để trống thì dùng mốc phía trên.</p>
      <div className="grid grid-cols-2 gap-3">
        <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
          <p className="text-sm text-muted">Công việc đang có</p>
          <p className="mt-1 text-3xl font-semibold">{stats.mineOpen}</p>
          <p className="text-xs text-muted">Riêng tư: {stats.minePrivateOpen}</p>
        </article>
        <article className="rounded-3xl bg-sage p-4 text-surface shadow-card">
          <p className="text-sm text-sage-soft">Công việc đã xong</p>
          <p className="mt-1 text-3xl font-semibold">{stats.mineDone}</p>
          <p className="text-xs text-sage-soft">Riêng tư: {stats.minePrivateDone}</p>
        </article>
      </div>
      {seeRanking ? (
        <>
          <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
            <p className="text-sm text-muted">Cả nhóm — chỉ tính việc công khai</p>
            <p className="mt-2 text-sm">
              <span className="font-semibold">Đăng nhiều nhất: </span>
              {topCreated.length ? topCreated.map((row) => `${row.displayName} (${row.created})`).join(", ") : "Chưa có"}
            </p>
            <p className="mt-1 text-sm">
              <span className="font-semibold">Xong nhiều nhất: </span>
              {topDone.length ? topDone.map((row) => `${row.displayName} (${row.completed})`).join(", ") : "Chưa có"}
            </p>
          </article>
          <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
            <h3 className="text-sm font-semibold">Theo từng người</h3>
            <div className="mt-3 h-56">
              {chart.length > 0 ? (
                <FamilyChart data={chart} />
              ) : (
                <p className="grid h-full place-items-center text-sm text-muted">Chưa có việc công khai trong kỳ này.</p>
              )}
            </div>
          </article>
        </>
      ) : null}
    </div>
  );
}

export function CategoriesPanel({ family }: { family: FamilyState }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(CATEGORY_COLORS[0]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const canManage = allowed(family.me, family.house.settings, "manageCategories");

  async function save() {
    setError(null);
    try {
      await family.submitCategory({ id: editing?.id ?? null, name, color });
      setName("");
      setEditing(null);
      setColor(CATEGORY_COLORS[0]);
    } catch (caught) {
      setError(errMsg(caught));
    }
  }

  return (
    <div className="space-y-4">
      {canManage ? (
      <form
        className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Field label={editing ? "Sửa danh mục" : "Thêm danh mục"}>
          <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Tên danh mục" maxLength={30} required />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Chọn màu ${swatch}`}
              onClick={() => setColor(swatch)}
              className={`size-11 rounded-2xl ring-2 ring-offset-2 ring-offset-surface ${color === swatch ? "ring-ink" : "ring-transparent"}`}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
        {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
        <div className="mt-3 flex gap-2">
          <button type="submit" className="h-11 flex-1 rounded-2xl bg-sage font-semibold text-surface">
            {editing ? "Lưu" : "Thêm"}
          </button>
          {editing ? (
            <button
              type="button"
              className="h-11 rounded-2xl px-4 text-sm text-muted"
              onClick={() => {
                setEditing(null);
                setName("");
              }}
            >
              Hủy
            </button>
          ) : null}
        </div>
      </form>
      ) : (
        <p className="text-sm text-muted">Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới thêm mục.</p>
      )}
      <ul className="space-y-2">
        {family.categories.map((category) => (
          <li key={category.id} className="flex items-center gap-3 rounded-3xl bg-surface px-4 py-3 shadow-card ring-1 ring-line">
            <span className="size-4 rounded-full" style={{ backgroundColor: category.color }} />
            <span className="min-w-0 flex-1 truncate font-medium">{category.name}</span>
            {canManage ? (
              <>
            <button
              type="button"
              className="h-10 rounded-xl px-2 text-sm text-sage"
              onClick={() => {
                setEditing(category);
                setName(category.name);
                setColor(category.color);
              }}
            >
              Sửa
            </button>
            {confirmId === category.id ? (
              <button
                type="button"
                className="h-10 rounded-xl px-2 text-sm text-clay"
                onClick={() => {
                  void family.removeCategory(category.id).catch((caught) => setError(errMsg(caught)));
                  setConfirmId(null);
                }}
              >
                Xóa hẳn
              </button>
            ) : (
              <button type="button" className="h-10 rounded-xl px-2 text-sm text-muted" onClick={() => setConfirmId(category.id)}>
                Xóa
              </button>
            )}
              </>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NoticePanel({
  notices,
  onClose,
  onOpen,
  onClear,
  onDelete,
  onHistory,
}: {
  notices: Notice[];
  onClose: () => void;
  onOpen: (notice: Notice) => void;
  onClear?: () => void;
  onDelete?: (id: number) => void;
  onHistory?: () => Promise<Notice[]>;
}) {
  const [bucket, setBucket] = useState<"all" | "work" | "talk">("all");
  const [history, setHistory] = useState<Notice[] | null>(null);
  const work = (kind: string) => kind === "assigned" || kind === "assigned_edit";
  const talk = (kind: string) => kind === "comment";
  const shown = notices.filter((notice) => (bucket === "work" ? work(notice.kind) : bucket === "talk" ? talk(notice.kind) : true));
  const tabs = [
    { id: "all" as const, label: "Tất cả", count: notices.length },
    { id: "work" as const, label: "Việc được giao", count: notices.filter((notice) => work(notice.kind)).length },
    { id: "talk" as const, label: "Bình luận", count: notices.filter((notice) => talk(notice.kind)).length },
  ];
  return (
    <div className="fixed inset-0 z-30 bg-ink/40" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-label="Thông báo"
        className="absolute inset-x-0 top-0 mx-auto max-h-[80dvh] max-w-lg overflow-y-auto rounded-b-3xl bg-surface p-4 shadow-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">{history ? "Lịch sử thông báo" : "Thông báo"}</h2>
          <button type="button" onClick={onClose} className="h-10 rounded-xl px-3 text-sm text-muted">
            Đóng
          </button>
        </div>
        {history ? (
          <>
            <button type="button" onClick={() => setHistory(null)} className="mb-3 text-sm text-sage">
              Quay lại
            </button>
            {history.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">Chưa có lịch sử.</p>
            ) : (
              <ul className="space-y-2">
                {history.map((notice) => (
                  <li key={notice.id} className="rounded-2xl bg-paper px-3 py-3">
                    <p className="font-medium">{notice.title}</p>
                    <p className="text-sm text-muted">{notice.body}</p>
                    <p className="mt-1 text-xs text-muted">{formatWhen(notice.createdAt)}</p>
                    {onDelete ? (
                      <button type="button" onClick={() => { onDelete(notice.id); setHistory(history.filter((item) => item.id !== notice.id)); }} className="mt-2 text-sm text-clay">
                        Xóa khỏi lịch sử
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <>
            <div className="swipe-row mb-3">
              {tabs.map((item) => (
                <Chip key={item.id} active={bucket === item.id} onClick={() => setBucket(item.id)}>
                  {item.label} · {item.count}
                </Chip>
              ))}
            </div>
            <div className="mb-3 flex gap-2">
              {onClear ? (
                <button type="button" onClick={onClear} className="h-10 rounded-xl bg-paper px-3 text-sm ring-1 ring-line">
                  Làm trống
                </button>
              ) : null}
              {onHistory ? (
                <button type="button" aria-label="Lịch sử thông báo" onClick={() => void onHistory().then(setHistory)} className="grid size-10 place-items-center rounded-xl bg-paper ring-1 ring-line">
                  <HistoryIcon className="size-4" />
                </button>
              ) : null}
            </div>
            {shown.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">Chưa có thông báo trong mục này.</p>
            ) : (
              <ul className="space-y-2">
                {shown.map((notice) => (
                  <li key={notice.id} className="rounded-2xl bg-paper px-3 py-3">
                    <button
                      type="button"
                      disabled={!notice.todoId && notice.kind !== "join_request" && notice.kind !== "join_approved" && notice.kind !== "join_rejected"}
                      onClick={() => onOpen(notice)}
                      className="w-full text-left disabled:opacity-70"
                    >
                      <p className="font-medium">{notice.title}</p>
                      <p className="text-sm text-muted">{notice.body}</p>
                      {notice.image ? <img src={notice.image} alt="" className="mt-2 h-24 w-full rounded-xl object-cover" /> : null}
                      <p className="mt-1 text-xs text-muted">{formatWhen(notice.createdAt)}</p>
                    </button>
                    {onDelete ? (
                      <button type="button" onClick={() => onDelete(notice.id)} className="mt-2 text-sm text-clay">
                        Xóa
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
