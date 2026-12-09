import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Boot, Field, Mark, SecretField, fieldClass } from "@/components/family/bits";
import { saveKnownPassword } from "@/lib/family/server";
import {
  accountToEmail,
  cleanName,
  isFamilyEmail,
  nameToEmail,
  normalizeCode,
} from "@/lib/family/names";
import { clearRemember, readRemember, writeRemember } from "@/lib/family/remember";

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
  const [mode, setMode] = useState<"in" | "up">(remembered?.name ? "in" : "in");
  const [login, setLogin] = useState(remembered?.name ?? "");
  const [display, setDisplay] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
        <div className="mb-6 text-center">
          <Mark className="mx-auto size-28" />
          <p className="mt-2 text-sm text-muted">Việc chung cho gia đình, bạn bè, hội nhóm hay lớp học.</p>
        </div>
        <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line">
          <h2 className="text-lg font-semibold">{title}</h2>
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
              <SecretField label="Nhập lại mật khẩu" value={again} onChange={setAgain} autoComplete="new-password" minLength={8} required />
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
        </div>
      </div>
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
