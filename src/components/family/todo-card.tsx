import { memo } from "react";
import { Check, Lock, MessageCircle, Pencil } from "lucide-react";
import { dueLabel, formatWhen, isOverdue, vnToday } from "@/lib/family/format";
import { REACTIONS, type Profile, type Role, type Todo } from "@/lib/family/types";

export const TodoCard = memo(function TodoCard({
  todo,
  meId,
  meRole,
  members,
  onToggle,
  onReact,
  onEdit,
  onComments,
}: {
  todo: Todo;
  meId: string;
  meRole: Role;
  members: Profile[];
  onToggle: (id: number) => void;
  onReact: (id: number, emoji: string) => void;
  onEdit: (todo: Todo) => void;
  onComments: (todo: Todo) => void;
}) {
  const today = vnToday();
  const dueTime = todo.dueTime ?? null;
  const due = dueLabel(todo.dueAt, todo.done, today, dueTime);
  const overdue = isOverdue({ done: todo.done, dueAt: todo.dueAt, dueTime });
  const mine = todo.userId === meId;
  const canComplete =
    mine || meRole === "leader" || Boolean(todo.assignAll) || (todo.assigneeIds ?? []).includes(meId);
  const crew = todo.assignAll
    ? "Cả nhóm cùng làm"
    : (todo.assigneeIds ?? [])
        .map((id) => members.find((member) => member.userId === id)?.displayName)
        .filter((name): name is string => Boolean(name))
        .join(", ");
  const comments = todo.commentCount ?? 0;
  const counts = new Map<string, number>();
  for (const reaction of todo.reactions) {
    counts.set(reaction.emoji, (counts.get(reaction.emoji) ?? 0) + 1);
  }

  return (
    <article id={`todo-${todo.id}`} className="todo-card overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line">
      <div className="flex">
        <span
          className="w-1.5 shrink-0"
          style={{ backgroundColor: todo.categoryColor ?? "var(--color-line)" }}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 p-4">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                {todo.categoryName ? (
                  <span className="rounded-full bg-sage-soft px-2 py-0.5 font-medium text-sage">{todo.categoryName}</span>
                ) : (
                  <span>Chưa phân loại</span>
                )}
                {todo.visibility === "private" ? (
                  <span className="inline-flex items-center gap-1">
                    <Lock className="size-3" aria-hidden="true" /> Riêng tư
                  </span>
                ) : null}
                {todo.visibility === "limited" ? <span>Một số người</span> : null}
                <span>{formatWhen(todo.createdAt)}</span>
              </div>
              <h3 className={`mt-2 text-lg font-semibold leading-snug ${todo.done ? "text-muted line-through" : "text-ink"}`}>
                {todo.title}
              </h3>
              {todo.body ? <p className="mt-1 line-clamp-3 text-sm text-muted">{todo.body}</p> : null}
              {todo.image ? (
                <img
                  src={todo.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="mt-2 h-40 w-full rounded-2xl object-cover"
                />
              ) : null}
              {due ? (
                <p className={`mt-2 text-sm font-medium ${overdue ? "text-clay" : "text-muted"}`}>{due}</p>
              ) : null}
              <p className="mt-2 text-sm text-ink">{todo.authorName}</p>
              {todo.assignAll ? <p className="mt-1 text-sm text-muted">Cả nhóm cùng làm</p> : null}
              {!todo.assignAll && crew ? <p className="mt-1 text-sm text-muted">Cùng làm: {crew}</p> : null}
            </div>
            {canComplete ? (
              <button
                type="button"
                aria-label={todo.done ? "Mở lại việc" : "Đánh dấu xong"}
                aria-pressed={todo.done}
                onClick={() => onToggle(todo.id)}
                className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
                  todo.done ? "bg-sage text-surface" : "bg-paper text-sage ring-1 ring-line"
                }`}
              >
                <Check className="size-5" strokeWidth={2.5} />
              </button>
            ) : (
              <span
                title="Chỉ người tạo, người được giao hoặc nhóm trưởng đánh dấu xong"
                aria-label={todo.done ? "Đã xong" : "Chỉ người tạo, người được giao hoặc nhóm trưởng đánh dấu xong"}
                className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
                  todo.done ? "bg-sage text-surface" : "bg-paper text-muted ring-1 ring-line"
                }`}
              >
                <Check className="size-5" strokeWidth={2.5} />
              </span>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex min-w-0 flex-1 flex-wrap gap-1">
              {REACTIONS.map((emoji) => {
                const count = counts.get(emoji) ?? 0;
                const active = todo.reactions.some((reaction) => reaction.userId === meId && reaction.emoji === emoji);
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`Thả ${emoji}`}
                    aria-pressed={active}
                    onClick={() => onReact(todo.id, emoji)}
                    className={`h-9 rounded-full px-2 text-sm ${active ? "bg-sage-soft" : "bg-paper"}`}
                  >
                    <span aria-hidden="true">{emoji}</span>
                    {count > 0 ? <span className="ml-1 text-xs text-muted">{count}</span> : null}
                  </button>
                );
              })}
            </div>
            {mine ? (
              <button
                type="button"
                aria-label="Sửa việc"
                onClick={() => onEdit(todo)}
                className="grid size-10 shrink-0 place-items-center rounded-2xl text-muted hover:bg-paper"
              >
                <Pencil className="size-4" />
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onComments(todo)}
            className="mt-3 inline-flex h-10 items-center gap-2 rounded-2xl bg-paper px-3 text-sm text-ink"
          >
            <MessageCircle className="size-4 text-sage" />
            Bình luận{comments > 0 ? ` · ${comments}` : ""}
          </button>
        </div>
      </div>
    </article>
  );
}, sameCard);

function sameCard(
  prev: { todo: { id: number }; meId: string; meRole: string; members: { userId: string; displayName: string; disabled: boolean }[] },
  next: { todo: { id: number }; meId: string; meRole: string; members: { userId: string; displayName: string; disabled: boolean }[] },
) {
  if (prev.todo !== next.todo || prev.meId !== next.meId || prev.meRole !== next.meRole) return false;
  if (prev.members === next.members) return true;
  if (prev.members.length !== next.members.length) return false;
  for (let i = 0; i < prev.members.length; i += 1) {
    const a = prev.members[i];
    const b = next.members[i];
    if (a.userId !== b.userId || a.displayName !== b.displayName || a.disabled !== b.disabled) return false;
  }
  return true;
}
