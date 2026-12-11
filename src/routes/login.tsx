import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Boot, Field, Mark, SecretField, fieldClass } from "@/components/family/bits";
import { resetPassword, saveKnownPassword, setRecovery } from "@/lib/family/server";
import {
  accountToEmail,
  cleanName,
  isFamilyEmail,
  nameToEmail,
  normalizeCode,
} from "@/lib/family/names";
import { clearRemember, readRemember, writeRemember } from "@/lib/family/remember";
import { applyTheme, readTheme, THEMES, type ThemeId } from "@/lib/family/theme";

export const Route = createFileRoute("/login")({ component: Login });

const BEARER_KEY = "grok-auth.bearer-token";

function authMessage(code: string | undefined, message: string | undefined): string {
  if (code === "USER_ALREADY_EXISTS" || code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
    return "Tên đăng nhập này đã có. Chọn tên khác hoặc đăng nhập.";
  }
  if (code === "INVALID_EMAIL_OR_PASSWORD") return "Sai tên đăng nhập hoặc mật khẩu.";
  if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") return "Mật khẩu cần từ 8 đến 128 ký tự.";
  if (message && /already exists/i.test(message)) return "Tên đăng nhập này đã có.";
  if (message && /invalid email or password/i.test(message)) return "Sai tên đăng nhập hoặc mật khẩu.";
  if (message && /password/i.test(message)) return "Mật khẩu cần ít nhất 8 ký tự.";
  return "Không vào được. Kiểm tra tên đăng nhập và mật khẩu rồi thử lại.";
}

async function authRequest(path: "sign-up/email" | "sign-in/email", body: Record<string, string>) {
  const response = await fetch(`/api/auth/${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let json: { message?: string; code?: string; token?: string } = {};
  try {
    json = text ? (JSON.parse(text) as typeof json) : {};
  } catch {
    json = {};
  }
  const token = response.headers.get("set-auth-token") ?? json.token ?? null;
  if (token) sessionStorage.setItem(BEARER_KEY, token);
  if (!response.ok) throw new Error(authMessage(json.code, json.message));
}

function Login() {
  const { user, isPending } = useCurrentUserState();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready || isPending) return <Boot />;
  if (user && isFamilyEmail(user.primaryEmail)) return <Navigate to="/" />;
  return <LoginCard />;
}

function LoginCard() {
  const remembered = readRemember();
  const [mode, setMode] = useState<"in" | "up" | "forgot">(remembered?.name ? "in" : "in");
  const [login, setLogin] = useState(remembered?.name ?? "");
  const [display, setDisplay] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [word, setWord] = useState("");
  const [keep, setKeep] = useState(true);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(readTheme());

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const cleaned = cleanName(login);
    if (!cleaned) {
      setError("Tên đăng nhập từ 2 đến 24 ký tự, gồm chữ, số và khoảng trắng.");
      return;
    }
    if (password.length < 8) {
      setError("Mật khẩu cần ít nhất 8 ký tự.");
      return;
    }
    if (mode === "up") {
      const shown = cleanName(display);
      if (!shown) {
        setError("Họ tên từ 2 đến 24 ký tự.");
        return;
      }
      if (password !== again) {
        setError("Mật khẩu nhập lại chưa khớp.");
        return;
      }
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === "up") {
        const shown = cleanName(display) ?? cleaned;
        await authRequest("sign-up/email", { email: accountToEmail(cleaned), password, name: shown });
        if (word.trim().length >= 4) await setRecovery({ data: { word: word.trim() } }).catch(() => undefined);
        if (keep) writeRemember(cleaned, "", true);
        else clearRemember();
      } else {
        await authRequest("sign-in/email", { email: accountToEmail(cleaned), password });
        if (keep) writeRemember(cleaned, "", true);
        else clearRemember();
        sessionStorage.setItem("nhaminh.pick", "1");
      }
      await saveKnownPassword({ data: { password } }).catch(() => undefined);
      window.location.assign("/");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không vào được.");
      setBusy(false);
    }
  }

  const title = mode === "up" ? "Tạo tài khoản" : "Đăng nhập";

  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            aria-label="Cài đặt"
            onClick={() => setSettingsOpen(true)}
            className="grid size-11 place-items-center rounded-2xl hover:bg-surface"
          >
            <Settings className="size-5" />
          </button>
          <div className="size-11" />
          <div className="size-11" />
        </div>
        <div className="mb-6 text-center">
          <Mark className="mx-auto size-28" />
          <p className="mt-2 text-sm text-muted">Việc chung cho gia đình, bạn bè, hội nhóm hay lớp học.</p>
        </div>
        <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
          <h2 className="text-lg font-semibold">{mode === "forgot" ? "Quên mật khẩu" : title}</h2>
          {mode === "forgot" ? (
            <form
              className="mt-4 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                setError(null);
                setBusy(true);
                void resetPassword({ data: { login, word, password } })
                  .then(() => {
                    setDone("Đã đổi mật khẩu. Đăng nhập bằng mật khẩu mới.");
                    setMode("in");
                    setPassword("");
                    setWord("");
                  })
                  .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Không đổi được mật khẩu."))
                  .finally(() => setBusy(false));
              }}
            >
              <Field label="Tên đăng nhập">
                <input className={fieldClass} value={login} onChange={(event) => setLogin(event.target.value)} required />
              </Field>
              <SecretField label="Từ khôi phục" value={word} onChange={setWord} required />
              <SecretField label="Mật khẩu mới" value={password} onChange={setPassword} minLength={8} required />
              {done ? <p className="text-sm text-sage">{done}</p> : null}
            {error ? <p className="text-sm text-clay">{error}</p> : null}
              <button type="submit" disabled={busy} className="h-12 w-full rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60">
                {busy ? "Đang đổi…" : "Đổi mật khẩu"}
              </button>
              <button type="button" onClick={() => { setMode("in"); setError(null); }} className="w-full text-sm text-muted">
                Quay lại đăng nhập
              </button>
            </form>
          ) : (
          <>
          <form className="mt-4 space-y-4" onSubmit={(event) => void onSubmit(event)}>
            {mode === "up" ? (
              <Field label="Họ và tên">
                <input className={fieldClass} value={display} onChange={(event) => setDisplay(event.target.value)} placeholder="Ví dụ: Lan Nguyễn" maxLength={24} required />
              </Field>
            ) : null}
            <Field label="Tên đăng nhập">
              <input
                className={fieldClass}
                value={login}
                onChange={(event) => setLogin(event.target.value)}
                autoComplete="username"
                placeholder={mode === "up" ? "Ví dụ: lannguyen" : "Tên bạn đã đăng ký"}
                maxLength={24}
                required
              />
            </Field>
            <SecretField
              label="Mật khẩu"
              value={password}
              onChange={setPassword}
              autoComplete={mode === "in" ? "current-password" : "new-password"}
              placeholder="Ít nhất 8 ký tự"
              minLength={8}
              required
            />
            {mode === "up" ? (
              <>
              <SecretField label="Nhập lại mật khẩu" value={again} onChange={setAgain} autoComplete="new-password" minLength={8} required />
              <SecretField label="Từ khôi phục (không bắt buộc)" value={word} onChange={setWord} />
              <p className="text-xs text-muted">Dùng từ này khi quên mật khẩu. Hãy nhớ từ, không cần giống mật khẩu.</p>
              </>
            ) : null}
            {error ? <p className="text-sm text-clay">{error}</p> : null}
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1 size-4" checked={keep} onChange={(event) => setKeep(event.target.checked)} />
              Nhớ tài khoản trên máy này. Sau 7 ngày phải nhập lại mật khẩu.
            </label>
            <button type="submit" disabled={busy} className="h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60">
              {busy ? "Đang xử lý…" : mode === "up" ? "Đăng ký" : "Đăng nhập"}
            </button>
          </form>
          {mode === "in" ? (
            <p className="mt-4 text-center text-sm text-muted">
              Chưa có tài khoản?{" "}
              <button type="button" onClick={() => { setMode("up"); setError(null); }} className="font-semibold text-[#2a6fdb]">
                Đăng ký ngay
              </button>
            </p>
          ) : (
            <p className="mt-4 text-center text-sm text-muted">
              <button type="button" onClick={() => { setMode("in"); setError(null); }} className="font-semibold text-[#2a6fdb]">
                Đã có tài khoản? Đăng nhập
              </button>
            </p>
          )}
          {mode === "in" ? (
            <button type="button" onClick={() => { setMode("forgot"); setError(null); setDone(null); }} className="mt-2 w-full text-sm text-sage">
              Quên mật khẩu?
            </button>
          ) : null}
          </>
          )}
        </div>
        <Link to="/privacy" className="mt-4 block text-center text-sm text-muted">
          Chính sách quyền riêng tư
        </Link>
      </div>

      {settingsOpen ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-paper">
          <div className="mx-auto max-w-sm px-4 pt-6 pb-16">
            <button type="button" onClick={() => setSettingsOpen(false)} className="mb-4 text-sm font-medium text-sage">
              Đóng
            </button>
            <h2 className="text-lg font-semibold">Cài đặt</h2>
            <p className="mt-1 text-sm text-muted">Đổi giao diện ngay trên màn hình đăng nhập.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {THEMES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTheme(item.id);
                    applyTheme(item.id);
                  }}
                  className={`h-12 rounded-2xl text-sm font-medium ring-1 ${theme === item.id ? "bg-sage text-surface ring-sage" : "bg-surface ring-line"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">
              Các mục cài đặt tài khoản (đổi mật khẩu, xóa tài khoản…) sẽ hiện sau khi bạn đăng nhập.
            </p>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export function PasswordGate({
  name,
  code,
  account,
  onDone,
}: {
  name: string;
  code: string;
  account?: boolean;
  onDone: () => void;
}) {
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Mật khẩu cần ít nhất 8 ký tự.");
      return;
    }
    const houseCode = account ? "" : normalizeCode(code);
    if (!account && !houseCode) {
      setError("Thiếu mã nhóm. Hãy đăng nhập lại.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await authRequest("sign-in/email", {
        email: account ? accountToEmail(name) : nameToEmail(name, houseCode ?? ""),
        password,
      });
      if (keep) writeRemember(name, account ? "" : (houseCode ?? ""), Boolean(account));
      else clearRemember();
      sessionStorage.setItem("nhaminh.pick", "1");
      await saveKnownPassword({ data: { password } }).catch(() => undefined);
      onDone();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sai mật khẩu.");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Mark className="mx-auto size-24" />
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Nhập lại mật khẩu</h1>
          <p className="mt-1 text-sm text-muted">
            Đã quá 7 ngày. Tài khoản {name}
            {code ? ` · nhóm ${code}` : ""} cần xác nhận lại.
          </p>
        </div>
        <form className="space-y-4 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line" onSubmit={(event) => void onSubmit(event)}>
          <SecretField label="Mật khẩu" value={password} onChange={setPassword} autoComplete="current-password" required />
          {error ? <p className="text-sm text-clay">{error}</p> : null}
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 size-4" checked={keep} onChange={(event) => setKeep(event.target.checked)} />
            Nhớ thêm 7 ngày trên máy này.
          </label>
          <button type="submit" disabled={busy} className="h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60">
            {busy ? "Đang vào…" : "Vào nhóm"}
          </button>
        </form>
      </div>
    </main>
  );
}
