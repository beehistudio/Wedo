import { useState } from "react";
import { Bell, Settings, User } from "lucide-react";
import { signOut } from "@/lib/auth/client";
import { roleLabel } from "@/lib/family/access";
import { applyTheme, THEMES, type ThemeId } from "@/lib/family/theme";
import { Face, Field, Mark, fieldClass } from "./bits";
import { PhotoField } from "./photo";
import { NoticePanel } from "./panels";
import { AccountScreen } from "./settings";
import type { FamilyState } from "./use-family";
import { errMsg } from "./use-family";

const STARTERS = ["Việc chung", "Mua sắm", "Sức khỏe", "Học tập", "Nhắc nhở"];

export function StartScreen({
  family,
  embedded = false,
  onOpenGroup,
  onClose,
  initialPath,
}: {
  family: FamilyState;
  embedded?: boolean;
  onOpenGroup?: (houseId: number) => void;
  onClose?: () => void;
  initialPath?: "pick" | "create" | "join";
}) {
  const [path, setPath] = useState<"pick" | "create" | "join">(
    initialPath ?? (family.pendingJoin && family.groups.length === 0 ? "join" : "pick"),
  );
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [policy, setPolicy] = useState<"open" | "approval">("approval");
  const [theme, setTheme] = useState<ThemeId>("sage");
  const [picked, setPicked] = useState<string[]>(STARTERS);
  const [code, setCode] = useState(family.pendingJoin?.code ?? "");
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  async function finish(skipRest: boolean) {
    const groupName = name.trim() || `Nhóm của ${family.me.displayName}`.slice(0, 40);
    const nextPolicy = skipRest && step < 1 ? "approval" : policy;
    const nextTheme = skipRest && step < 2 ? "sage" : theme;
    const categories = skipRest && step < 3 ? STARTERS : picked;
    setBusy(true);
    setError(null);
    try {
      await family.createGroup({ name: groupName, policy: nextPolicy, theme: nextTheme, categories });
      applyTheme(nextTheme);
      sessionStorage.removeItem("nhaminh.pick");
      onClose?.();
    } catch (caught) {
      setError(errMsg(caught));
      setBusy(false);
    }
  }

  async function join() {
    setBusy(true);
    setError(null);
    try {
      const result = await family.askJoin(code, message, image);
      if (result.status === "joined") {
        sessionStorage.removeItem("nhaminh.pick");
        onClose?.();
      }
    } catch (caught) {
      setError(errMsg(caught));
    } finally {
      setBusy(false);
    }
  }

  async function openGroup(houseId: number) {
    setBusy(true);
    setError(null);
    try {
      if (onOpenGroup) await onOpenGroup(houseId);
      else await family.openGroup(houseId);
      sessionStorage.removeItem("nhaminh.pick");
      onClose?.();
    } catch (caught) {
      setError(errMsg(caught));
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            aria-label="Cài đặt"
            onClick={() => setAccountOpen(true)}
            className="grid size-11 place-items-center rounded-2xl hover:bg-surface"
          >
            <Settings className="size-5" />
          </button>
          <Mark className="size-20" />
          <div className="size-11" />
        </div>
        <div className="mb-6 flex items-center gap-3">
          <button type="button" aria-label="Các nhóm của bạn" onClick={() => setDrawer(true)} className="relative grid size-12 shrink-0 place-items-center">
            {family.me.avatar ? (
              <img src={family.me.avatar} alt="" className="size-11 rounded-full object-cover" />
            ) : (
              <span className="grid size-11 place-items-center rounded-full bg-sage-soft text-sage">
                <User className="size-5" />
              </span>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-semibold tracking-tight">Chào {family.me.accountName || family.me.displayName}</h1>
            <p className="text-sm text-muted">
              {family.groups.length > 0 ? "Chọn một nhóm hoặc tham gia nhóm mới." : "Tạo nhóm mới hoặc vào một nhóm có sẵn."}
            </p>
          </div>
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
            {family.notices.filter((notice) => !notice.read && notice.kind !== "dev").length > 0 ? (
              <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-clay px-1 text-[10px] font-semibold text-surface">
                {family.notices.filter((notice) => !notice.read && notice.kind !== "dev").length}
              </span>
            ) : null}
          </button>
        </div>
        {path === "pick" ? (
          <div className="space-y-3">
            {family.groups.length > 0 ? (
              <ul className="space-y-2">
                {[...family.groups].sort((a, b) => Number(b.pending) - Number(a.pending)).map((group) => (
                  <li key={group.id}>
                    <button
                      type="button"
                      disabled={busy || group.pending}
                      onClick={() => void openGroup(group.id)}
                      className="flex w-full items-center gap-3 rounded-3xl bg-surface p-3 text-left shadow-card ring-1 ring-line disabled:opacity-80"
                    >
                      <span className="relative">
                        <Face name={group.name} avatar={group.avatar} className="size-12" round />
                        {group.unread > 0 ? (
                          <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[10px] font-semibold text-surface">
                            {group.unread > 9 ? "9+" : group.unread}
                          </span>
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{group.name}</span>
                        <span className="block text-sm text-muted">{group.pending ? "Đang chờ duyệt" : roleLabel(group.role)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <button type="button" onClick={() => setPath("join")} className="w-full rounded-3xl bg-sage p-4 text-left text-surface">
              <p className="font-semibold">Tham gia nhóm mới</p>
              <p className="mt-1 text-sm text-surface/80">Nhập mã nhóm. Nhóm công khai vào ngay. Nhóm riêng tư cần được duyệt.</p>
            </button>
            <button type="button" onClick={() => setPath("create")} className="w-full rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-line">
              <p className="font-semibold">Tạo nhóm mới</p>
              <p className="mt-1 text-sm text-muted">Bạn sẽ là nhóm trưởng. Có thể chọn tên, màu, mục và cách vào nhóm.</p>
            </button>
            {error ? <p className="text-sm text-clay">{error}</p> : null}
          </div>
        ) : null}
        {path === "create" ? (
          <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
            <p className="text-sm text-muted">Những mục này có thể đổi sau trong mục Nhóm.</p>
            {step === 0 ? (
              <div className="mt-4">
                <Field label="Tên nhóm">
                  <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ví dụ: Lớp 10A" maxLength={40} />
                </Field>
              </div>
            ) : null}
            {step === 1 ? (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium">Ai được vào nhóm?</p>
                <button type="button" onClick={() => setPolicy("open")} className={`w-full rounded-2xl px-3 py-3 text-left ring-1 ${policy === "open" ? "bg-sage-soft ring-sage" : "ring-line"}`}>
                  <span className="block font-medium">Nhóm công khai</span>
                  <span className="block text-sm text-muted">Ai có mã cũng vào được ngay.</span>
                </button>
                <button type="button" onClick={() => setPolicy("approval")} className={`w-full rounded-2xl px-3 py-3 text-left ring-1 ${policy === "approval" ? "bg-sage-soft ring-sage" : "ring-line"}`}>
                  <span className="block font-medium">Nhóm riêng tư</span>
                  <span className="block text-sm text-muted">Nhóm trưởng hoặc nhóm phó được cấp quyền phải duyệt thì mới vào.</span>
                </button>
              </div>
            ) : null}
            {step === 2 ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {THEMES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTheme(item.id);
                      applyTheme(item.id);
                    }}
                    className={`h-12 rounded-2xl text-sm font-medium ring-1 ${theme === item.id ? "bg-sage text-surface ring-sage" : "bg-paper ring-line"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
            {step === 3 ? (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium">Nhóm sẽ có những mục nào?</p>
                {STARTERS.map((item) => {
                  const on = picked.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPicked((current) => (on ? current.filter((name) => name !== item) : [...current, item]))}
                      className={`flex h-11 w-full items-center justify-between rounded-2xl px-3 text-sm ring-1 ${on ? "bg-sage-soft ring-sage" : "ring-line"}`}
                    >
                      {item}
                      <span>{on ? "Có" : "Bỏ"}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
            {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
            <div className="mt-4 flex gap-2">
              <button type="button" disabled={busy} onClick={() => void finish(true)} className="h-12 flex-1 rounded-2xl bg-paper text-sm font-medium ring-1 ring-line disabled:opacity-60">
                Bỏ qua
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (step < 3) setStep(step + 1);
                  else void finish(false);
                }}
                className="h-12 flex-1 rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60"
              >
                {busy ? "Đang tạo…" : step < 3 ? "Tiếp" : "Tạo nhóm"}
              </button>
            </div>
            <button type="button" onClick={() => setPath("pick")} className="mt-3 w-full text-sm text-muted">
              Quay lại
            </button>
          </div>
        ) : null}
        {path === "join" ? (
          <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
            {family.pendingJoin ? (
              <p className="mb-3 text-sm text-muted">
                Đang chờ duyệt nhóm {family.pendingJoin.name}. Bạn vẫn có thể xin vào nhóm khác.
              </p>
            ) : null}
            <>
                <Field label="Mã nhóm">
                  <input
                    className={fieldClass}
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                    placeholder="NHA001"
                    maxLength={8}
                  />
                </Field>
                <div className="mt-3">
                  <Field label="Lời nhắn (không bắt buộc)">
                    <textarea
                      className={fieldClass}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Vì sao bạn muốn vào nhóm này?"
                      maxLength={280}
                      rows={3}
                    />
                  </Field>
                  <div className="mt-2">
                    <PhotoField image={image} onChange={setImage} label="Ảnh kèm theo" />
                  </div>
                  <p className="mt-1 text-xs text-muted">Với nhóm riêng tư, nhóm trưởng hoặc nhóm phó được cấp quyền sẽ nhận lời nhắn này.</p>
                </div>
                <p className="mt-2 text-sm text-muted">Nhóm công khai vào ngay. Nhóm riêng tư sẽ gửi thông báo cho người duyệt.</p>
                {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
                <button type="button" disabled={busy} onClick={() => void join()} className="mt-4 h-12 w-full rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60">
                  {busy ? "Đang gửi…" : "Vào nhóm"}
                </button>
            </>
            <button type="button" onClick={() => setPath("pick")} className="mt-3 w-full text-sm text-muted">
              Quay lại
            </button>
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => (embedded && onClose ? onClose() : void signOut("/login"))}
          className="mt-6 w-full text-center text-sm text-muted"
        >
          {embedded && onClose ? "Đóng" : "Đăng xuất"}
        </button>
      </div>
      {noticesOpen ? (
        <NoticePanel
          notices={family.notices.filter((notice) => notice.kind !== "dev")}
          onClose={() => setNoticesOpen(false)}
          onOpen={() => setNoticesOpen(false)}
          onClear={() => void family.clearAllNotices("group")}
          onDelete={(id) => void family.removeNotice(id)}
          onHistory={() => family.fetchNoticeHistory("group")}
        />
      ) : null}
      {drawer ? (
        <div className="fixed inset-0 z-40">
          <button type="button" aria-label="Đóng" className="absolute inset-0 bg-ink/40" onClick={() => setDrawer(false)} />
          <aside className="drawer-panel absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col bg-paper shadow-card">
            <div className="flex items-center gap-2 px-2 pt-3">
              <Settings className="ml-2 size-5" />
              <p className="font-semibold">Nhóm của bạn</p>
            </div>
            <ul className="mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
              {[...family.groups].sort((a, b) => Number(b.pending) - Number(a.pending)).map((group) => (
                <li key={group.id}>
                  <button
                    type="button"
                    disabled={group.pending}
                    onClick={() => {
                      setDrawer(false);
                      if (!group.pending) void openGroup(group.id);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left"
                  >
                    <Face name={group.name} avatar={group.avatar} className="size-11" round />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{group.name}</span>
                      <span className="block text-xs text-muted">{group.pending ? "Đang chờ duyệt" : roleLabel(group.role)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      ) : null}
      {accountOpen ? <AccountScreen family={family} onClose={() => setAccountOpen(false)} /> : null}
    </main>
  );
}
