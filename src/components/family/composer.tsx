import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { type Category, type Profile, type Todo, type TodoDraft } from "@/lib/family/types";
import { Field, fieldClass } from "./bits";
import { PhotoField } from "./photo";

const empty: TodoDraft = {
  title: "",
  body: "",
  categoryId: null,
  visibility: "public",
  dueAt: null,
  dueTime: null,
  image: null,
  assignAll: false,
  assigneeIds: [],
  audienceIds: [],
};

export function Composer({
  categories,
  members,
  meId,
  editing,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
  canDelete,
  canAssign,
}: {
  categories: Category[];
  members: Profile[];
  meId: string;
  editing: Todo | null;
  onClose: () => void;
  onCreate: (draft: TodoDraft) => Promise<void>;
  onUpdate: (id: number, draft: TodoDraft) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  canDelete: boolean;
  canAssign: boolean;
}) {
  const [draft, setDraft] = useState<TodoDraft>(empty);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setError(null);
    setBusy(false);
    if (!editing) {
      setDraft({ ...empty, categoryId: categories[0]?.id ?? null });
      return;
    }
    setDraft({
      title: editing.title,
      body: editing.body,
      categoryId: editing.categoryId,
      visibility: editing.visibility,
      dueAt: editing.dueAt,
      dueTime: editing.dueTime ?? null,
      image: editing.image ?? null,
      assignAll: Boolean(editing.assignAll),
      assigneeIds: editing.assigneeIds ?? [],
      audienceIds: editing.audienceIds ?? [],
    });
    // Reset only when opening a different việc, not on every poll.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const payload = canAssign ? draft : { ...draft, assignAll: false, assigneeIds: [] };
      if (editing) await onUpdate(editing.id, payload);
      else await onCreate(payload);
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không lưu được");
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-0 md:items-center md:p-6" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="composer-title"
        className="sheet-in max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-card md:max-w-md md:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="composer-title" className="text-lg font-semibold">
            {editing ? "Sửa việc" : "Việc mới"}
          </h2>
          <button type="button" aria-label="Đóng" onClick={onClose} className="grid size-11 place-items-center rounded-2xl hover:bg-paper">
            <X className="size-5" />
          </button>
        </div>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <Field label="Việc cần làm">
            <input
              className={fieldClass}
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              placeholder="Mua sữa, tưới cây, gọi ông bà…"
              maxLength={120}
              required
            />
          </Field>
          <Field label="Ghi chú">
            <textarea
              className="min-h-24 w-full rounded-2xl border border-line bg-surface px-3 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-sage"
              value={draft.body}
              onChange={(event) => setDraft({ ...draft, body: event.target.value })}
              maxLength={2000}
              placeholder="Không bắt buộc"
            />
          </Field>
          <Field label="Danh mục">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft({ ...draft, categoryId: null })}
                className={`h-10 rounded-full px-3 text-sm ${draft.categoryId == null ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`}
              >
                Không chọn
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setDraft({ ...draft, categoryId: category.id })}
                  className={`inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm ${
                    draft.categoryId === category.id ? "bg-ink text-surface" : "bg-paper ring-1 ring-line"
                  }`}
                >
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: category.color }} />
                  {category.name}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Ai được xem">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDraft({ ...draft, visibility: "public", audienceIds: [] })}
                className={`h-12 rounded-2xl px-1 text-sm font-medium ${draft.visibility === "public" ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`}
              >
                Cả nhóm
              </button>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, visibility: "limited" })}
                className={`h-12 rounded-2xl px-1 text-sm font-medium ${draft.visibility === "limited" ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`}
              >
                Một số người
              </button>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, visibility: "private", audienceIds: [] })}
                className={`h-12 rounded-2xl px-1 text-sm font-medium ${draft.visibility === "private" ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`}
              >
                Chỉ mình tôi
              </button>
            </div>
            {draft.visibility === "limited" ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {members
                  .filter((member) => member.userId !== meId && !member.disabled)
                  .map((member) => {
                    const on = draft.audienceIds.includes(member.userId);
                    return (
                      <button
                        key={member.userId}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            audienceIds: on
                              ? draft.audienceIds.filter((id) => id !== member.userId)
                              : [...draft.audienceIds, member.userId],
                          })
                        }
                        className={`h-10 rounded-full px-3 text-sm ${on ? "bg-ink text-surface" : "bg-paper ring-1 ring-line"}`}
                      >
                        {member.displayName}
                      </button>
                    );
                  })}
                <p className="w-full text-sm text-muted">Người không được chọn sẽ không thấy việc này. Nhóm trưởng vẫn xem được.</p>
              </div>
            ) : null}
          </Field>
          {canAssign ? (
          <Field label="Giao cho">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft({ ...draft, assignAll: !draft.assignAll, assigneeIds: [] })}
                className={`h-10 rounded-full px-3 text-sm ${draft.assignAll ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`}
              >
                Tất cả mọi người
              </button>
              {members
                .filter((member) => member.userId !== meId && !member.disabled)
                .map((member) => {
                  const on = draft.assignAll || draft.assigneeIds.includes(member.userId);
                  return (
                    <button
                      key={member.userId}
                      type="button"
                      onClick={() => {
                        if (draft.assignAll) {
                          setDraft({ ...draft, assignAll: false, assigneeIds: [member.userId] });
                          return;
                        }
                        const has = draft.assigneeIds.includes(member.userId);
                        setDraft({
                          ...draft,
                          assigneeIds: has
                            ? draft.assigneeIds.filter((id) => id !== member.userId)
                            : [...draft.assigneeIds, member.userId],
                        });
                      }}
                      className={`h-10 rounded-full px-3 text-sm ${on ? "bg-ink text-surface" : "bg-paper ring-1 ring-line"}`}
                    >
                      {member.displayName}
                    </button>
                  );
                })}
            </div>
            <p className="mt-1 text-sm text-muted">Chọn một người, nhiều người, hoặc cả nhóm. Ai được giao sẽ nhận thông báo.</p>
          </Field>
          ) : (
            <p className="text-sm text-muted">Nhóm trưởng chưa bật giao việc cho vai trò của bạn.</p>
          )}
          <Field label="Hạn">
            <div className="grid grid-cols-2 gap-2">
              <input
                className={fieldClass}
                type="date"
                aria-label="Ngày hạn"
                value={draft.dueAt ?? ""}
                onChange={(event) => setDraft({ ...draft, dueAt: event.target.value || null })}
              />
              <input
                className={fieldClass}
                type="time"
                aria-label="Giờ hạn"
                value={draft.dueTime ?? ""}
                onChange={(event) => setDraft({ ...draft, dueTime: event.target.value ? event.target.value.slice(0, 5) : null })}
              />
            </div>
            <p className="mt-1 text-sm text-muted">Giờ và phút không bắt buộc. Có chọn giờ thì cần chọn ngày.</p>
          </Field>
          <PhotoField image={draft.image} onChange={(image) => setDraft({ ...draft, image })} label="Thêm ảnh cho việc này" />
          {error ? <p className="text-sm text-clay">{error}</p> : null}
          <button type="submit" disabled={busy} className="h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60">
            {busy ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Đăng việc"}
          </button>
          {editing && canDelete ? (
            <button
              type="button"
              className="h-11 w-full rounded-2xl text-sm font-medium text-clay"
              onClick={() => {
                void onDelete(editing.id).then(onClose);
              }}
            >
              Xóa việc này
            </button>
          ) : null}
        </form>
      </div>
    </div>
  );
}
