import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { formatWhen } from "@/lib/family/format";
import { listComments } from "@/lib/family/server";
import type { Comment, Todo } from "@/lib/family/types";
import { errMsg } from "./use-family";
import { PhotoField } from "./photo";

export function CommentSheet({
  todo,
  meId,
  isAdmin,
  onClose,
  onSend,
  onDelete,
}: {
  todo: Todo;
  meId: string;
  isAdmin: boolean;
  onClose: () => void;
  onSend: (body: string, image: string | null) => Promise<Comment>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [items, setItems] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void listComments({ data: { todoId: todo.id } })
      .then((next) => {
        if (alive) setItems(next);
      })
      .catch((caught: unknown) => {
        if (alive) setError(errMsg(caught));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [todo.id]);

  async function send(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const created = await onSend(body, image);
      setItems((current) => [...current, created]);
      setBody("");
      setImage(null);
    } catch (caught) {
      setError(errMsg(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 md:items-center md:p-6" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="comment-title"
        className="sheet-in flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-surface shadow-card md:max-w-md md:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-5 pt-5">
          <div className="min-w-0 flex-1">
            <h2 id="comment-title" className="text-lg font-semibold">
              Bình luận
            </h2>
            <p className="truncate text-sm text-muted">{todo.title}</p>
          </div>
          <button type="button" aria-label="Đóng" onClick={onClose} className="grid size-11 place-items-center rounded-2xl hover:bg-paper">
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {loading ? <p className="text-sm text-muted">Đang mở lời nhắn…</p> : null}
          {!loading && items.length === 0 ? (
            <p className="rounded-2xl bg-paper px-4 py-6 text-center text-sm text-muted">
              Chưa có lời nhắn. Nhắc, hỗ trợ hoặc góp ý cho việc này.
            </p>
          ) : null}
          {items.map((item) => {
            const canDelete = item.userId === meId || isAdmin;
            return (
              <article key={item.id} className="rounded-2xl bg-paper px-3 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold">{item.authorName}</p>
                  <p className="text-xs text-muted">{formatWhen(item.createdAt)}</p>
                </div>
                {item.body ? <p className="mt-1 text-sm whitespace-pre-wrap">{item.body}</p> : null}
                {item.image ? (
                  <img src={item.image} alt="" loading="lazy" decoding="async" className="mt-2 h-40 w-full rounded-2xl object-cover" />
                ) : null}
                {canDelete ? (
                  <button
                    type="button"
                    className="mt-2 text-sm text-clay"
                    onClick={() => {
                      void onDelete(item.id)
                        .then(() => setItems((current) => current.filter((row) => row.id !== item.id)))
                        .catch((caught: unknown) => setError(errMsg(caught)));
                    }}
                  >
                    Xóa
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>
        <form className="space-y-3 border-t border-line px-5 py-4" onSubmit={(event) => void send(event)}>
          <textarea
            className="min-h-20 w-full rounded-2xl border border-line bg-surface px-3 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-sage"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={500}
            placeholder="Nhắc, hỗ trợ hoặc góp ý…"
          />
          <PhotoField image={image} onChange={setImage} label="Thêm ảnh" />
          {error ? <p className="text-sm text-clay">{error}</p> : null}
          <button type="submit" disabled={busy} className="h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60">
            {busy ? "Đang gửi…" : "Gửi lời nhắn"}
          </button>
        </form>
      </div>
    </div>
  );
}
