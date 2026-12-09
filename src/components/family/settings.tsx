import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Bell, ChevronLeft, ChevronRight, Copy, History, KeyRound, LogOut, Palette, Search, Settings, Shield, Smartphone, Trash2, UserRound, Users } from "lucide-react";
import { signOut } from "@/lib/auth/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatWhen, isOverdue } from "@/lib/family/format";
import { emailToName } from "@/lib/family/names";
import { lockRemember } from "@/lib/family/remember";
import { THEMES, applyTheme, readTheme, type ThemeId } from "@/lib/family/theme";
import { allowed, managesGroup, PERM_FIELDS, roleLabel, SETTING_FIELDS } from "@/lib/family/access";
import type { HistoryVisibility, MemberFile, Todo } from "@/lib/family/types";
import { Field, Face, SecretField, fieldClass } from "./bits";
import { fileToPhoto } from "@/lib/family/image";
import { errMsg, type FamilyState } from "./use-family";
import { setRecovery } from "@/lib/family/server";
import { canInstall, isStandalone, onInstallReady, promptInstall } from "@/lib/family/install";
import { enablePush } from "@/lib/family/push-client";

type View = "menu" | "look" | "profile" | "password" | "delete" | "notify";

const BEARER_KEY = "grok-auth.bearer-token";

async function changePassword(currentPassword: string, newPassword: string) {
  const token = typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(BEARER_KEY);
  const response = await fetch("/api/auth/change-password", {
    method: "POST",
    credentials: "include",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ currentPassword, newPassword, revokeOtherSessions: false }),
  });
  const text = await response.text();
  let json: { message?: string } = {};
  try {
    json = text ? (JSON.parse(text) as { message?: string }) : {};
  } catch {
    json = {};
  }
  if (!response.ok) {
    const message = json.message ?? "";
    if (/password/i.test(message) && /invalid|incorrect|wrong/i.test(message)) {
      throw new Error("Mật khẩu hiện tại không đúng.");
    }
    if (/short|length/i.test(message)) throw new Error("Mật khẩu mới cần từ 8 ký tự.");
    throw new Error(message || "Không đổi được mật khẩu.");
  }
}

export function GroupPanel({ family }: { family: FamilyState }) {
  const [view, setView] = useState<"home" | "members" | "settings" | "history">("home");
  const [memberId, setMemberId] = useState<string | null>(null);
  if (memberId) return <MemberView family={family} userId={memberId} onBack={() => setMemberId(null)} />;
  if (view === "members") return <MembersPage family={family} onBack={() => setView("home")} onMember={setMemberId} />;
  if (view === "settings") return <GroupSettingsView family={family} onBack={() => setView("home")} />;
  if (view === "history") return <GroupHistory family={family} onBack={() => setView("home")} />;
  return <GroupHome family={family} onMembers={() => setView("members")} onSettings={() => setView("settings")} onHistory={() => setView("history")} />;
}

export function AccountScreen({ family, onClose }: { family: FamilyState; onClose: () => void }) {
  const [view, setView] = useState<View>("menu");
  if (view === "look") return <ScreenWrap onClose={onClose}><LookView onBack={() => setView("menu")} /></ScreenWrap>;
  if (view === "profile") return <ScreenWrap onClose={onClose}><AccountProfile family={family} onBack={() => setView("menu")} /></ScreenWrap>;
  if (view === "password") return <ScreenWrap onClose={onClose}><PasswordView family={family} onBack={() => setView("menu")} /></ScreenWrap>;
  if (view === "delete") return <ScreenWrap onClose={onClose}><DeleteView family={family} onBack={() => setView("menu")} /></ScreenWrap>;
  if (view === "notify") return <ScreenWrap onClose={onClose}><NotifyView family={family} onBack={() => setView("menu")} /></ScreenWrap>;
  return (
    <ScreenWrap onClose={onClose}>
      <AccountMenu family={family} onOpen={setView} />
    </ScreenWrap>
  );
}

function ScreenWrap({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-paper">
      <div className="mx-auto max-w-3xl px-4 pt-4 pb-16">
        <button type="button" onClick={onClose} className="mb-3 text-sm font-medium text-sage">
          Đóng
        </button>
        {children}
      </div>
    </div>
  );
}

function AccountMenu({ family, onOpen }: { family: FamilyState; onOpen: (view: View) => void }) {
  const [signingOut, setSigningOut] = useState(false);
  const rows: { id: View; label: string; hint: string; icon: typeof Palette }[] = [
    { id: "profile", label: "Sửa tài khoản", hint: "Họ tên và ảnh đại diện", icon: UserRound },
    { id: "password", label: "Đổi mật khẩu", hint: "Mật khẩu mới từ 8 ký tự", icon: KeyRound },
    { id: "look", label: "Đổi giao diện", hint: "Màu của riêng bạn trên máy này", icon: Palette },
    { id: "notify", label: "Cài đặt thông báo", hint: "Thông báo trên máy này", icon: Bell },
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Face name={family.me.accountName || family.me.displayName} avatar={family.me.avatar} round />
        <div>
          <h2 className="text-lg font-semibold">Tài khoản</h2>
          <p className="text-sm text-muted">{family.me.accountName || family.me.displayName}</p>
        </div>
      </div>
      <ul className="overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <li key={row.id} className="border-t border-line first:border-t-0">
              <button type="button" onClick={() => onOpen(row.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                <Icon className="size-5 shrink-0 text-sage" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{row.label}</span>
                  <span className="block text-sm text-muted">{row.hint}</span>
                </span>
                <ChevronRight className="size-4 text-muted" />
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => onOpen("delete")}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-clay-soft font-medium text-clay"
      >
        <Trash2 className="size-4" />
        Xóa tài khoản
      </button>
      <button
        type="button"
        disabled={signingOut}
        onClick={() => {
          setSigningOut(true);
          lockRemember();
          void signOut("/login").catch(() => setSigningOut(false));
        }}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium ring-1 ring-line disabled:opacity-60"
      >
        <LogOut className="size-4" />
        {signingOut ? "Đang thoát…" : "Đăng xuất"}
      </button>
    </div>
  );
}

function rankMember(role: string) {
  if (role === "leader") return 0;
  if (role === "deputy") return 1;
  return 2;
}

function sortedMembers(family: FamilyState) {
  return family.members.slice().sort((a, b) => {
    const rank = rankMember(a.role) - rankMember(b.role);
    if (rank !== 0) return rank;
    return a.displayName.localeCompare(b.displayName, "vi");
  });
}

function GroupHome({
  family,
  onMembers,
  onSettings,
  onHistory,
}: {
  family: FamilyState;
  onMembers: () => void;
  onSettings: () => void;
  onHistory: () => void;
}) {
  const [name, setName] = useState(family.me.displayName);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [leaveAsk, setLeaveAsk] = useState(false);
  const canReview = family.me.role === "leader" || (family.me.role === "deputy" && allowed(family.me, family.house.settings, "approveMembers"));
  useEffect(() => {
    setName(family.me.displayName);
  }, [family.me.displayName, family.me.houseId]);

  async function saveName(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await family.submitRename(name);
      setNote("Đã lưu cách xưng hô trong nhóm này.");
    } catch (caught) {
      setError(errMsg(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <article className="flex items-center gap-3 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
        <Face name={family.house.name || "Nhóm"} avatar={family.house.avatar} round />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{family.house.name || "Nhóm"}</p>
          <p className="text-sm text-muted">
            {roleLabel(family.me.role)} · mã {family.house.code || "—"}
          </p>
        </div>
      </article>
      <form className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line" onSubmit={(event) => void saveName(event)}>
        <Field label="Cách xưng hô trong nhóm này">
          <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} maxLength={24} required />
        </Field>
        <p className="mt-1 text-sm text-muted">Tên này chỉ dùng trong nhóm hiện tại. Họ tên tài khoản nằm ở bánh răng.</p>
        {error ? <p className="mt-2 text-sm text-clay">{error}</p> : null}
        {note ? <p className="mt-2 text-sm text-sage">{note}</p> : null}
        <button type="submit" disabled={busy} className="mt-3 h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface disabled:opacity-60">
          {busy ? "Đang lưu…" : "Lưu xưng hô"}
        </button>
      </form>
      <button type="button" onClick={onMembers} className="flex w-full items-center justify-between rounded-3xl bg-surface px-4 py-4 text-left shadow-card ring-1 ring-line">
        <span>
          <span className="block font-semibold">Xem thành viên</span>
          <span className="block text-sm text-muted">Nhóm trưởng, nhóm phó, rồi theo tên</span>
        </span>
        <span className="rounded-full bg-sage-soft px-3 py-1 text-sm font-semibold text-sage">{family.members.length}</span>
      </button>
      <button
        type="button"
        aria-pressed={family.me.notifyJoins}
        onClick={() => {
          void family.saveNotifyJoins(!family.me.notifyJoins).catch((caught: unknown) => setError(errMsg(caught)));
        }}
        className="flex w-full items-center justify-between rounded-3xl bg-surface px-4 py-4 text-left shadow-card ring-1 ring-line"
      >
        <span>
          <span className="block font-semibold">Thông báo của nhóm này</span>
          <span className="block text-sm text-muted">Báo khi có người mới vào nhóm</span>
        </span>
        <span className={`rounded-full px-2 py-1 text-xs font-medium ${family.me.notifyJoins ? "bg-sage-soft text-sage" : "bg-paper text-muted"}`}>
          {family.me.notifyJoins ? "Bật" : "Tắt"}
        </span>
      </button>
      {canReview && family.joinRequests.length > 0 ? (
        <article id="join-requests" className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
          <h3 className="font-semibold">Xin vào nhóm</h3>
          <ul className="mt-3 space-y-2">
            {family.joinRequests.map((request) => (
              <li key={request.id} className="rounded-2xl bg-paper px-3 py-3">
                <p className="font-medium">{request.displayName}</p>
                <p className="text-xs text-muted">{formatWhen(request.createdAt)}</p>
                {request.message ? <p className="mt-2 text-sm">{request.message}</p> : null}
                {request.image ? <img src={request.image} alt="" className="mt-2 h-32 w-full rounded-xl object-cover" /> : null}
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => void family.reviewJoin(request.id, true).catch((caught: unknown) => setError(errMsg(caught)))} className="h-10 flex-1 rounded-xl bg-sage text-sm font-medium text-surface">
                    Duyệt
                  </button>
                  <button type="button" onClick={() => void family.reviewJoin(request.id, false).catch((caught: unknown) => setError(errMsg(caught)))} className="h-10 flex-1 rounded-xl bg-surface text-sm font-medium text-clay ring-1 ring-line">
                    Từ chối
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>
      ) : null}
      <button type="button" onClick={onHistory} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium ring-1 ring-line">
        <History className="size-4" />
        Lịch sử nhóm
      </button>
      {managesGroup(family.me) ? (
        <button type="button" onClick={onSettings} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium ring-1 ring-line">
          <Settings className="size-4" />
          Cài đặt nhóm
        </button>
      ) : null}
      {leaveAsk ? (
        <article className="rounded-3xl bg-clay-soft p-4">
          <p className="text-sm">Rời nhóm {family.house.name}? Việc bạn đã tạo vẫn ở lại nhóm. Nếu bạn là nhóm trưởng duy nhất và nhóm còn người khác, hãy trao quyền trước.</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="h-11 flex-1 rounded-2xl bg-clay text-sm font-medium text-surface"
              onClick={() => {
                setError(null);
                void family.submitLeaveGroup()
                  .then(() => setLeaveAsk(false))
                  .catch((caught: unknown) => {
                    setError(errMsg(caught));
                    setLeaveAsk(false);
                  });
              }}
            >
              Rời nhóm
            </button>
            <button type="button" className="h-11 flex-1 rounded-2xl bg-surface text-sm" onClick={() => setLeaveAsk(false)}>
              Ở lại
            </button>
          </div>
        </article>
      ) : (
        <button type="button" onClick={() => setLeaveAsk(true)} className="flex h-12 w-full items-center justify-center rounded-2xl bg-clay-soft font-medium text-clay">
          Rời nhóm
        </button>
      )}
    </div>
  );
}

function MembersPage({ family, onBack, onMember }: { family: FamilyState; onBack: () => void; onMember: (id: string) => void }) {
  const members = sortedMembers(family);
  return (
    <div>
      <BackBar title="Thành viên" onBack={onBack} />
      <ul className="space-y-2">
        {members.map((member) => (
          <li key={member.userId}>
            <button type="button" onClick={() => onMember(member.userId)} className="flex w-full items-center gap-3 rounded-3xl bg-surface px-3 py-3 text-left shadow-card ring-1 ring-line">
              <Face name={member.displayName} avatar={member.avatar} className="size-10" round />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">
                  {member.displayName}
                  {member.userId === family.me.userId ? " · bạn" : ""}
                </span>
                <span className="block text-sm text-muted">
                  {roleLabel(member.role)}
                  {member.disabled ? " · đã khóa" : ""}
                </span>
              </span>
              <ChevronRight className="size-4 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GroupSettingsView({ family, onBack }: { family: FamilyState; onBack: () => void }) {
  const [name, setName] = useState(family.house.name);
  const [code, setCode] = useState(family.house.code);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    if (!family.house.code) return;
    try {
      await navigator.clipboard.writeText(family.house.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Không chép được mã. Hãy ghi lại " + family.house.code);
    }
  }

  return (
    <div className="space-y-4">
      <BackBar title="Cài đặt nhóm" onBack={onBack} />
      <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
        <div className="mb-3 flex items-center gap-3">
          <Face name={name || family.house.name} avatar={family.house.avatar} round />
          <label className="text-sm font-medium text-sage">
            Ảnh đại diện nhóm
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                void fileToPhoto(file)
                  .then((image) => family.saveHouseAvatar(image))
                  .then(() => setNote("Đã lưu ảnh nhóm."))
                  .catch((caught: unknown) => setError(errMsg(caught)));
              }}
            />
          </label>
          {family.house.avatar ? (
            <button type="button" className="text-sm text-muted" onClick={() => void family.saveHouseAvatar(null)}>
              Bỏ ảnh
            </button>
          ) : null}
        </div>
        <Field label="Tên nhóm">
          <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} maxLength={40} />
        </Field>
        <button
          type="button"
          className="mt-3 h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface"
          onClick={() => {
            setError(null);
            void family.saveHouseName(name).then(() => setNote("Đã lưu tên nhóm.")).catch((caught: unknown) => setError(errMsg(caught)));
          }}
        >
          Lưu tên
        </button>
        <div className="mt-4">
          <Field label="Mã nhóm">
            <input className={fieldClass} value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} maxLength={8} />
          </Field>
          <p className="mt-1 text-sm text-muted">Tên nhóm được trùng. Mã thì không. Hai nhóm không thể dùng cùng một mã.</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface"
              onClick={() => {
                setError(null);
                void family.saveHouseCode(code).then(() => setNote("Đã đổi mã nhóm.")).catch((caught: unknown) => setError(errMsg(caught)));
              }}
            >
              Lưu mã
            </button>
            <button type="button" onClick={() => void copyCode()} className="flex h-11 items-center gap-2 rounded-2xl bg-sage-soft px-4 text-sm font-medium text-sage">
              <Copy className="size-4" />
              {copied ? "Đã chép" : "Sao chép"}
            </button>
          </div>
        </div>
        {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
        {note ? <p className="mt-3 text-sm text-sage">{note}</p> : null}
      </article>
      <GroupRules family={family} />
    </div>
  );
}

function BackBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <button type="button" onClick={onBack} className="grid size-11 place-items-center rounded-2xl bg-surface ring-1 ring-line" aria-label="Quay lại">
        <ChevronLeft className="size-5" />
      </button>
      <h2 className="text-lg font-semibold">{title}</h2>
    </div>
  );
}

function GroupRules({ family }: { family: FamilyState }) {
  const [error, setError] = useState<string | null>(null);
  const settings = family.house.settings;
  return (
    <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
      <h3 className="font-semibold">Quyền trong nhóm</h3>
      <p className="mt-1 text-sm text-muted">
        Áp dụng cho thành viên. Nhóm trưởng luôn xem và làm được. Nhóm phó theo quyền bạn bật riêng cho từng người.
      </p>
      <div className="mt-3 space-y-2">
        {SETTING_FIELDS.map((field) => {
          const on = settings[field.key];
          return (
            <button
              key={field.key}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setError(null);
                void family.saveSettings({ ...settings, [field.key]: !on }).catch((caught: unknown) => setError(errMsg(caught)));
              }}
              className="flex w-full items-start justify-between gap-3 rounded-2xl bg-paper px-3 py-3 text-left"
            >
              <span>
                <span className="block text-sm font-medium">{field.label}</span>
                <span className="block text-xs text-muted">{field.hint}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${on ? "bg-sage-soft text-sage" : "bg-surface text-muted"}`}>
                {on ? "Bật" : "Ẩn"}
              </span>
            </button>
          );
        })}
      </div>
      {error ? <p className="mt-2 text-sm text-clay">{error}</p> : null}
      <div className="mt-4 space-y-2">
        <p className="text-sm font-medium">Cách vào nhóm</p>
        <button
          type="button"
          onClick={() => void family.savePolicy("open").catch((caught: unknown) => setError(errMsg(caught)))}
          className={`w-full rounded-2xl px-3 py-3 text-left ring-1 ${family.house.joinPolicy === "open" ? "bg-sage-soft ring-sage" : "ring-line"}`}
        >
          <span className="block text-sm font-medium">Công khai</span>
          <span className="block text-xs text-muted">Ai có mã cũng vào được.</span>
        </button>
        <button
          type="button"
          onClick={() => void family.savePolicy("approval").catch((caught: unknown) => setError(errMsg(caught)))}
          className={`w-full rounded-2xl px-3 py-3 text-left ring-1 ${family.house.joinPolicy === "approval" ? "bg-sage-soft ring-sage" : "ring-line"}`}
        >
          <span className="block text-sm font-medium">Riêng tư, cần duyệt</span>
          <span className="block text-xs text-muted">Bạn hoặc nhóm phó được cấp quyền nhận thông báo để nhận hoặc từ chối.</span>
        </button>
      </div>
    </article>
  );
}

function LookView({ onBack }: { onBack: () => void }) {
  const [theme, setTheme] = useState<ThemeId>(readTheme());
  return (
    <div>
      <BackBar title="Giao diện" onBack={onBack} />
      <p className="mb-3 text-sm text-muted">Màu này chỉ đổi trên máy của bạn, không đổi màu của cả nhóm.</p>
      <div className="grid grid-cols-2 gap-3">
        {THEMES.map((item) => {
          const active = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                applyTheme(item.id);
                setTheme(item.id);
              }}
              className={`rounded-3xl bg-surface p-4 text-left shadow-card ring-2 ${active ? "ring-sage" : "ring-line"}`}
            >
              <span className={`mb-3 block size-8 rounded-full ${item.pick}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NotifyView({ family, onBack }: { family: FamilyState; onBack: () => void }) {
  const [note, setNote] = useState<string | null>(null);
  const [notifyOn, setNotifyOn] = useState(typeof Notification !== "undefined" && Notification.permission === "granted");
  const [installReady, setInstallReady] = useState(canInstall);
  const [installed, setInstalled] = useState(isStandalone);
  useEffect(() => onInstallReady(() => setInstallReady(canInstall())), []);

  async function askNotify() {
    try {
      await enablePush(family.vapidPublicKey ?? "");
      setNotifyOn(true);
      setNote("Đã bật thông báo. Việc mới có thể hiện khi app đang tắt, nếu máy cho phép.");
    } catch (caught) {
      setNotifyOn(typeof Notification !== "undefined" && Notification.permission === "granted");
      setNote(errMsg(caught));
    }
  }

  return (
    <div className="space-y-4">
      <BackBar title="Thông báo" onBack={onBack} />
      <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
        <div className="flex items-center gap-2 font-semibold">
          <Bell className="size-4 text-sage" />
          Thông báo trên máy
        </div>
        <p className="mt-1 text-sm text-muted">Bật để việc mới hiện cả khi app đang tắt. Trên iPhone, hãy cài lên màn hình chính trước.</p>
        <button type="button" onClick={() => void askNotify()} className="mt-3 h-11 rounded-2xl bg-sage-soft px-4 text-sm font-medium text-sage">
          {notifyOn ? "Thông báo đang bật" : "Bật thông báo"}
        </button>
        {note ? <p className="mt-2 text-sm text-muted">{note}</p> : null}
      </article>
      <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
        <div className="flex items-center gap-2 font-semibold">
          <Smartphone className="size-4 text-sage" />
          Cài trên điện thoại
        </div>
        {installed ? <p className="mt-3 text-sm font-medium text-sage">App đang chạy từ màn hình chính.</p> : null}
        {installReady ? (
          <button
            type="button"
            onClick={() => {
              void promptInstall().then((accepted) => {
                setInstalled(isStandalone() || accepted);
                setInstallReady(canInstall());
              });
            }}
            className="mt-3 h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface"
          >
            Cài ứng dụng
          </button>
        ) : (
          <p className="mt-3 text-sm text-muted">Android: menu trình duyệt, rồi Cài ứng dụng. iPhone: nút Chia sẻ, rồi Thêm vào Màn hình chính.</p>
        )}
      </article>
    </div>
  );
}

function AccountProfile({ family, onBack }: { family: FamilyState; onBack: () => void }) {
  const user = useCurrentUser();
  const loginName = emailToName(user?.primaryEmail) ?? "";
  const [name, setName] = useState(family.me.accountName || family.me.displayName);
  const [avatar, setAvatar] = useState<string | null>(family.me.avatar);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await family.submitRenameAccount(name);
      setNote("Đã lưu họ tên.");
    } catch (caught) {
      setError(errMsg(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <BackBar title="Sửa tài khoản" onBack={onBack} />
      <form className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line" onSubmit={(event) => void onSubmit(event)}>
        <div className="mb-4 flex items-center gap-3">
          <Face name={name || family.me.displayName} avatar={avatar} round />
          <label className="text-sm font-medium text-sage">
            Đổi ảnh đại diện
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                void fileToPhoto(file)
                  .then(async (image) => {
                    setAvatar(image);
                    await family.saveAvatar(image);
                    setNote("Đã lưu ảnh đại diện.");
                  })
                  .catch((caught: unknown) => setError(errMsg(caught)));
              }}
            />
          </label>
          {avatar ? (
            <button
              type="button"
              className="text-sm text-muted"
              onClick={() => {
                setAvatar(null);
                void family.saveAvatar(null);
              }}
            >
              Bỏ ảnh
            </button>
          ) : null}
        </div>
        <Field label="Tên đăng nhập">
          <input className={fieldClass} value={loginName} readOnly />
        </Field>
        <p className="mt-1 text-sm text-muted">Tên đăng nhập không đổi. Cách xưng hô trong từng nhóm nằm ở mục Nhóm.</p>
        <div className="mt-4">
          <Field label="Họ và tên">
            <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} maxLength={24} required />
          </Field>
        </div>
        {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
        {note ? <p className="mt-3 text-sm text-sage">{note}</p> : null}
        <button type="submit" disabled={busy} className="mt-4 h-12 w-full rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60">
          {busy ? "Đang lưu…" : "Lưu"}
        </button>
      </form>
      <form
        className="mt-3 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const word = new FormData(form).get("word");
          setBusy(true);
          setError(null);
          void setRecovery({ data: { word: String(word ?? "") } })
            .then(() => {
              setNote("Đã lưu từ khôi phục.");
              form.reset();
            })
            .catch((caught: unknown) => setError(errMsg(caught)))
            .finally(() => setBusy(false));
        }}
      >
        <p className="font-medium">Từ khôi phục</p>
        <p className="mt-1 text-sm text-muted">Dùng khi quên mật khẩu. Từ này không hiện lại sau khi lưu.</p>
        <input name="word" className={fieldClass + " mt-3"} placeholder="Ví dụ: con mèo nhà mình" minLength={4} maxLength={40} required />
        <button type="submit" disabled={busy} className="mt-3 h-11 w-full rounded-2xl bg-paper text-sm font-medium ring-1 ring-line">
          Lưu từ khôi phục
        </button>
      </form>
    </div>
  );
}

function PasswordView({ family, onBack }: { family: FamilyState; onBack: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (next.length < 8) {
      setError("Mật khẩu mới cần ít nhất 8 ký tự.");
      return;
    }
    if (next !== again) {
      setError("Mật khẩu nhập lại chưa khớp.");
      return;
    }
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await changePassword(current, next);
      await family.submitSavePassword(next);
      setCurrent("");
      setNext("");
      setAgain("");
      setNote("Đã đổi mật khẩu.");
    } catch (caught) {
      setError(errMsg(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <BackBar title="Đổi mật khẩu" onBack={onBack} />
      <form className="space-y-4 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line" onSubmit={(event) => void onSubmit(event)}>
        <SecretField label="Mật khẩu hiện tại" value={current} onChange={setCurrent} autoComplete="current-password" required />
        <SecretField label="Mật khẩu mới" value={next} onChange={setNext} autoComplete="new-password" minLength={8} required />
        <SecretField label="Nhập lại mật khẩu mới" value={again} onChange={setAgain} autoComplete="new-password" minLength={8} required />
        {error ? <p className="text-sm text-clay">{error}</p> : null}
        {note ? <p className="text-sm text-sage">{note}</p> : null}
        <button type="submit" disabled={busy} className="h-12 w-full rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60">
          {busy ? "Đang đổi…" : "Đổi mật khẩu"}
        </button>
      </form>
    </div>
  );
}

function DeleteView({ family, onBack }: { family: FamilyState; onBack: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!confirm) {
      setError("Hãy xác nhận trước khi xóa.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await family.submitDeleteAccount(password);
      try {
        await signOut("/login");
      } catch {
        window.location.href = "/login";
      }
    } catch (caught) {
      setError(errMsg(caught));
      setBusy(false);
    }
  }

  return (
    <div>
      <BackBar title="Xóa tài khoản" onBack={onBack} />
      <form className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line" onSubmit={(event) => void onSubmit(event)}>
        <p className="text-sm text-muted">
          Tài khoản {family.me.displayName} và các việc do bạn tạo sẽ bị xóa. Việc này không hoàn tác.
        </p>
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 size-4" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
          Tôi hiểu và muốn xóa tài khoản này.
        </label>
        <div className="mt-4">
          <SecretField label="Mật khẩu để xác nhận" value={password} onChange={setPassword} autoComplete="current-password" required />
        </div>
        {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
        <button type="submit" disabled={busy} className="mt-4 h-12 w-full rounded-2xl bg-clay font-semibold text-surface disabled:opacity-60">
          {busy ? "Đang xóa…" : "Xóa tài khoản"}
        </button>
      </form>
    </div>
  );
}

function splitTodos(file: MemberFile) {
  const overdue = file.todos.filter((todo) => isOverdue(todo));
  const open = file.todos.filter((todo) => !todo.done && !isOverdue(todo));
  const done = file.todos.filter((todo) => todo.done);
  return { open, done, overdue };
}

function TodoLines({ title, items }: { title: string; items: MemberFile["todos"] }) {
  return (
    <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
      <h3 className="font-semibold">
        {title} ({items.length})
      </h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Không có.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {items.map((todo) => (
            <li key={todo.id} className="text-sm">
              <span className="font-medium">{todo.title}</span>
              <span className="text-muted">
                {todo.visibility === "private" ? " · riêng tư" : todo.visibility === "limited" ? " · một số người" : ""}
                {todo.dueAt ? ` · hạn ${todo.dueAt.split("-").reverse().join("/")}${todo.dueTime ? ` ${todo.dueTime}` : ""}` : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function dayKey(value: string | null) {
  if (!value) return "";
  return value.slice(0, 10);
}

function inRange(todo: Todo, from: string, to: string) {
  const day = dayKey(todo.completedAt || todo.createdAt);
  if (!day) return !from && !to;
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

function MemberHistory({ family, file, onBack }: { family: FamilyState; file: MemberFile; onBack: () => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<number | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [visibility, setVisibility] = useState<HistoryVisibility>(family.me.historyVisibility);
  const [viewers, setViewers] = useState<string[]>(family.me.historyViewerIds);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const mine = file.userId === family.me.userId;
  const canWipe = allowed(family.me, family.house.settings, "deleteHistory");
  const canDeleteOwn = family.house.settings.membersCanDeleteOwnHistory;
  const categories = family.categories;
  const filtered = file.todos.filter((todo) => {
    if (!todo.done) return false;
    const hay = `${todo.title} ${todo.body}`.toLowerCase();
    if (query.trim() && !hay.includes(query.trim().toLowerCase())) return false;
    if (category !== "all" && todo.categoryId !== category) return false;
    if (!inRange(todo, from, to)) return false;
    return true;
  });

  function canDelete(todo: Todo) {
    if (todo.userId === family.me.userId) return canDeleteOwn || canWipe;
    return canWipe;
  }

  if (!file.historyAllowed) {
    return (
      <div>
        <BackBar title="Lịch sử" onBack={onBack} />
        <p className="rounded-3xl bg-surface px-4 py-8 text-center text-sm text-muted shadow-card ring-1 ring-line">
          Thành viên này đang ẩn lịch sử. Nhóm trưởng và nhóm phó được cấp quyền vẫn xem được.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <BackBar title={`Lịch sử · ${file.displayName}`} onBack={onBack} />
      {mine ? (
        <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
          <p className="text-sm font-medium">Ai được xem lịch sử của bạn</p>
          <p className="mt-1 text-xs text-muted">Nhóm trưởng và nhóm phó được cấp quyền luôn xem được.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              [
                ["everyone", "Mọi người"],
                ["limited", "Một số người"],
                ["hidden", "Ẩn"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setVisibility(id);
                  void family.saveHistory(id, id === "limited" ? viewers : []).catch((caught: unknown) => setError(errMsg(caught)));
                }}
                className={`h-9 rounded-full px-3 text-sm ${visibility === id ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {visibility === "limited" ? (
            <ul className="mt-3 space-y-1">
              {family.members
                .filter((member) => member.userId !== family.me.userId)
                .map((member) => {
                  const on = viewers.includes(member.userId);
                  return (
                    <li key={member.userId}>
                      <button
                        type="button"
                        className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-sm"
                        onClick={() => {
                          const next = on ? viewers.filter((id) => id !== member.userId) : [...viewers, member.userId];
                          setViewers(next);
                          void family.saveHistory("limited", next).catch((caught: unknown) => setError(errMsg(caught)));
                        }}
                      >
                        <span>{member.displayName}</span>
                        <span className={on ? "text-sage" : "text-muted"}>{on ? "Được xem" : "Không"}</span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          ) : null}
        </article>
      ) : null}
      <div className="relative">
        <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted" />
        <input
          className={`${fieldClass} pl-10`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm trong lịch sử"
        />
      </div>
      <div className="swipe-row">
        <button type="button" onClick={() => setCategory("all")} className={`h-10 shrink-0 rounded-full px-3 text-sm ${category === "all" ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`}>
          Mọi mục
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(category === item.id ? "all" : item.id)}
            className={`h-10 shrink-0 rounded-full px-3 text-sm ${category === item.id ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="rounded-2xl bg-surface px-3 py-2 ring-1 ring-line">
          <span className="block text-xs text-muted">Từ ngày</span>
          <input type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} className="mt-1 w-full bg-transparent text-sm outline-none" />
        </label>
        <label className="rounded-2xl bg-surface px-3 py-2 ring-1 ring-line">
          <span className="block text-xs text-muted">Đến ngày</span>
          <input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} className="mt-1 w-full bg-transparent text-sm outline-none" />
        </label>
      </div>
      {from || to ? (
        <button type="button" onClick={() => { setFrom(""); setTo(""); }} className="text-sm text-sage">
          Xóa khoảng ngày
        </button>
      ) : null}
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      {filtered.length === 0 ? (
        <p className="rounded-3xl bg-surface px-4 py-8 text-center text-sm text-muted shadow-card ring-1 ring-line">Không có việc nào khớp.</p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((todo) => (
            <li key={todo.id} className="rounded-3xl bg-surface px-4 py-3 shadow-card ring-1 ring-line">
              <p className="font-medium">{todo.title}</p>
              <p className="text-sm text-muted">
                {todo.categoryName || "Không mục"}
                {todo.completedAt ? ` · ${formatWhen(todo.completedAt)}` : ""}
              </p>
              {canDelete(todo) ? (
                confirmId === todo.id ? (
                  <button
                    type="button"
                    className="mt-2 h-10 rounded-xl px-3 text-sm text-clay"
                    onClick={() => {
                      void family.submitDelete(todo.id).catch((caught: unknown) => setError(errMsg(caught)));
                      setConfirmId(null);
                    }}
                  >
                    Xóa hẳn khỏi lịch sử
                  </button>
                ) : (
                  <button type="button" className="mt-2 h-10 rounded-xl px-3 text-sm text-muted" onClick={() => setConfirmId(todo.id)}>
                    Xóa lịch sử
                  </button>
                )
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MemberView({ family, userId, onBack }: { family: FamilyState; userId: string; onBack: () => void }) {
  const [file, setFile] = useState<MemberFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [confirmLeader, setConfirmLeader] = useState(false);
  const [confirmResign, setConfirmResign] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    let alive = true;
    void family
      .submitLoadMember(userId)
      .then((next) => {
        if (alive) setFile(next);
      })
      .catch((caught: unknown) => {
        if (alive) setError(errMsg(caught));
      });
    return () => {
      alive = false;
    };
  }, [userId]);

  async function act(work: () => Promise<void>) {
    setNote(null);
    setError(null);
    try {
      await work();
      const next = await family.submitLoadMember(userId);
      setFile(next);
    } catch (caught) {
      setError(errMsg(caught));
    }
  }

  if (!file) {
    return (
      <div>
        <BackBar title="Thành viên" onBack={onBack} />
        {error ? <p className="text-sm text-clay">{error}</p> : <p className="text-sm text-muted">Đang mở hồ sơ…</p>}
      </div>
    );
  }

  const live = family.members.find((member) => member.userId === file.userId);
  const role = live?.role ?? file.role;
  const perms = live?.perms;
  const iAmLeader = family.me.role === "leader";
  const leaderCount = family.members.filter((member) => member.role === "leader").length;
  const other = file.userId !== family.me.userId;
  const canLock = allowed(family.me, family.house.settings, "lockMembers") && other && role !== "leader" && (role !== "deputy" || iAmLeader);
  const { open, overdue } = splitTodos(file);
  if (showHistory) {
    return <MemberHistory family={family} file={file} onBack={() => setShowHistory(false)} />;
  }

  return (
    <div className="space-y-4">
      <BackBar title={file.displayName} onBack={onBack} />
      <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
        <p className="text-lg font-semibold">{file.displayName}</p>
        <p className="text-sm text-muted">
          {roleLabel(role)}
          {file.disabled ? " · đã khóa" : ""}
        </p>
        <p className="mt-2 text-sm text-muted">Tên tài khoản: {file.accountName}</p>
      </article>
      <div className="grid grid-cols-3 gap-2">
        <article className="rounded-2xl bg-surface p-3 text-center shadow-card ring-1 ring-line">
          <p className="text-2xl font-semibold">{open.length}</p>
          <p className="text-xs text-muted">Đang có</p>
        </article>
        <article className="rounded-2xl bg-surface p-3 text-center shadow-card ring-1 ring-line">
          <p className="text-2xl font-semibold">{file.doneCount}</p>
          <p className="text-xs text-muted">Đã xong</p>
        </article>
        <article className="rounded-2xl bg-clay-soft p-3 text-center">
          <p className="text-2xl font-semibold text-clay">{overdue.length}</p>
          <p className="text-xs text-clay">Quá hạn</p>
        </article>
      </div>
      <TodoLines title="Đang có" items={open} />
      <TodoLines title="Quá hạn" items={overdue} />
      <button type="button" onClick={() => setShowHistory(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium ring-1 ring-line">
        <History className="size-4" />
        Lịch sử
      </button>
      {iAmLeader && !other && role === "leader" ? (
        <article className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
          <p className="text-sm text-muted">
            {leaderCount <= 1
              ? "Nhóm chỉ còn bạn là nhóm trưởng. Hãy trao quyền cho người khác trước, rồi bạn mới từ chức được."
              : "Sau khi từ chức, bạn thành thành viên thường. Không tự lấy lại quyền nhóm trưởng."}
          </p>
          {leaderCount > 1 ? (
            confirmResign ? (
              <button
                type="button"
                className="mt-3 h-11 rounded-2xl bg-clay px-3 text-sm font-medium text-surface"
                onClick={() => void act(() => family.changeRole(file.userId, "member"))}
              >
                Xác nhận từ chức
              </button>
            ) : (
              <button type="button" className="mt-3 h-11 rounded-2xl bg-paper px-3 text-sm" onClick={() => setConfirmResign(true)}>
                Từ chức nhóm trưởng
              </button>
            )
          ) : null}
        </article>
      ) : null}
      {iAmLeader && other && role === "leader" ? (
        <p className="rounded-2xl bg-paper px-3 py-3 text-sm text-muted">
          Đây là nhóm trưởng. Bạn không thể tước quyền này. Họ chỉ mất quyền khi tự từ chức.
        </p>
      ) : null}
      {iAmLeader && other && role !== "leader" ? (
        <div className="space-y-3">
          {leaderCount >= 5 ? (
            <p className="text-sm text-muted">Nhóm đã có đủ 5 nhóm trưởng.</p>
          ) : confirmLeader ? (
            <article className="rounded-3xl bg-clay-soft p-4">
              <p className="text-sm">
                Nếu bạn trao quyền nhóm trưởng cho tài khoản này, họ sẽ ngang quyền với bạn. Bạn không thể thu hồi. Họ chỉ mất quyền khi tự từ chức nhóm trưởng.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="h-11 rounded-2xl bg-sage px-3 text-sm font-medium text-surface"
                  onClick={() => void act(() => family.changeRole(file.userId, "leader"))}
                >
                  Trao quyền
                </button>
                <button type="button" className="h-11 rounded-2xl bg-surface px-3 text-sm" onClick={() => setConfirmLeader(false)}>
                  Để sau
                </button>
              </div>
            </article>
          ) : (
            <button type="button" className="h-11 rounded-2xl bg-paper px-3 text-sm" onClick={() => setConfirmLeader(true)}>
              Trao quyền nhóm trưởng
            </button>
          )}
          <button
            type="button"
            className="h-11 rounded-2xl bg-paper px-3 text-sm"
            onClick={() => void act(() => family.changeRole(file.userId, role === "deputy" ? "member" : "deputy"))}
          >
            {role === "deputy" ? "Tước nhóm phó" : "Cấp làm nhóm phó"}
          </button>
          {role === "deputy" && perms ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">Quyền của nhóm phó</p>
              {PERM_FIELDS.map((field) => {
                const on = perms[field.key];
                return (
                  <button
                    key={field.key}
                    type="button"
                    aria-pressed={on}
                    className="flex w-full items-center justify-between rounded-2xl bg-paper px-3 py-3 text-left text-sm"
                    onClick={() => void act(() => family.changePerms(file.userId, { ...perms, [field.key]: !on }))}
                  >
                    <span>{field.label}</span>
                    <span className={on ? "text-sage" : "text-muted"}>{on ? "Bật" : "Tắt"}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}
      {canLock || (iAmLeader && other && role !== "leader") ? (
        <div className="flex flex-wrap gap-2">
          {canLock ? (
            <button
              type="button"
              className="h-11 rounded-2xl bg-paper px-3 text-sm"
              onClick={() => void act(() => family.changeDisabled(file.userId, !file.disabled))}
            >
              {file.disabled ? "Mở khóa" : "Khóa tài khoản"}
            </button>
          ) : null}
          {iAmLeader && other ? (
            confirmDelete ? (
              <button
                type="button"
                className="h-11 rounded-2xl bg-clay px-3 text-sm font-medium text-surface"
                onClick={() => {
                  void family
                    .submitDeleteMember(file.userId)
                    .then(onBack)
                    .catch((caught: unknown) => setError(errMsg(caught)));
                }}
              >
                Xóa khỏi nhóm
              </button>
            ) : (
              <button type="button" className="h-11 rounded-2xl bg-clay-soft px-3 text-sm text-clay" onClick={() => setConfirmDelete(true)}>
                Xóa khỏi nhóm
              </button>
            )
          ) : null}
        </div>
      ) : null}
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      {note ? <p className="text-sm text-sage">{note}</p> : null}
    </div>
  );
}


function GroupHistory({ family, onBack }: { family: FamilyState; onBack: () => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<number | "all">("all");
  const [person, setPerson] = useState<string | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const canWipe = allowed(family.me, family.house.settings, "deleteHistory");
  const canDeleteOwn = family.house.settings.membersCanDeleteOwnHistory;
  const categories = family.categories;
  const people = family.members.slice().sort((a, b) => a.displayName.localeCompare(b.displayName, "vi"));

  function canDelete(todo: Todo) {
    if (todo.userId === family.me.userId) return canDeleteOwn || canWipe;
    return canWipe;
  }

  const filtered = family.todos
    .filter((todo) => {
      if (!todo.done) return false;
      const hay = `${todo.title} ${todo.body}`.toLowerCase();
      if (query.trim() && !hay.includes(query.trim().toLowerCase())) return false;
      if (category !== "all" && todo.categoryId !== category) return false;
      if (person !== "all" && todo.userId !== person) return false;
      if (!inRange(todo, from, to)) return false;
      return true;
    })
    .slice()
    .sort((a, b) => (b.completedAt ?? b.createdAt).localeCompare(a.completedAt ?? a.createdAt));

  return (
    <div className="space-y-3">
      <BackBar title="Lịch sử nhóm" onBack={onBack} />
      <p className="text-sm text-muted">Việc đã xong trong nhóm. Việc riêng tư chỉ hiện với người được phép xem.</p>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tìm theo tên việc hoặc nội dung"
        className={fieldClass}
      />
      <div className="swipe-row">
        <button type="button" onClick={() => setPerson("all")} className={`h-10 shrink-0 rounded-full px-3 text-sm ${person === "all" ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`}>
          Mọi người
        </button>
        {people.map((member) => (
          <button
            key={member.userId}
            type="button"
            onClick={() => setPerson(person === member.userId ? "all" : member.userId)}
            className={`h-10 shrink-0 rounded-full px-3 text-sm ${person === member.userId ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`}
          >
            {member.displayName}
          </button>
        ))}
      </div>
      <div className="swipe-row">
        <button type="button" onClick={() => setCategory("all")} className={`h-10 shrink-0 rounded-full px-3 text-sm ${category === "all" ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`}>
          Mọi mục
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(category === item.id ? "all" : item.id)}
            className={`h-10 shrink-0 rounded-full px-3 text-sm ${category === item.id ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="rounded-2xl bg-surface px-3 py-2 ring-1 ring-line">
          <span className="block text-xs text-muted">Từ ngày</span>
          <input type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} className="mt-1 w-full bg-transparent text-sm outline-none" />
        </label>
        <label className="rounded-2xl bg-surface px-3 py-2 ring-1 ring-line">
          <span className="block text-xs text-muted">Đến ngày</span>
          <input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} className="mt-1 w-full bg-transparent text-sm outline-none" />
        </label>
      </div>
      {from || to ? (
        <button type="button" onClick={() => { setFrom(""); setTo(""); }} className="text-sm text-sage">
          Xóa khoảng ngày
        </button>
      ) : null}
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      {filtered.length === 0 ? (
        <p className="rounded-3xl bg-surface px-4 py-8 text-center text-sm text-muted shadow-card ring-1 ring-line">Không có việc nào khớp.</p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((todo) => (
            <li key={todo.id} className="rounded-3xl bg-surface px-4 py-3 shadow-card ring-1 ring-line">
              <p className="font-medium">{todo.title}</p>
              <p className="text-sm text-muted">
                {todo.authorName}
                {todo.categoryName ? ` · ${todo.categoryName}` : ""}
                {todo.completedAt ? ` · ${formatWhen(todo.completedAt)}` : ""}
              </p>
              {canDelete(todo) ? (
                confirmId === todo.id ? (
                  <button
                    type="button"
                    className="mt-2 h-10 rounded-xl px-3 text-sm text-clay"
                    onClick={() => {
                      void family.submitDelete(todo.id).catch((caught: unknown) => setError(errMsg(caught)));
                      setConfirmId(null);
                    }}
                  >
                    Xóa hẳn khỏi lịch sử
                  </button>
                ) : (
                  <button type="button" className="mt-2 h-10 rounded-xl px-3 text-sm text-muted" onClick={() => setConfirmId(todo.id)}>
                    Xóa lịch sử
                  </button>
                )
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
