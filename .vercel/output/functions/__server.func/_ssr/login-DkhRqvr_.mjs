import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime, y as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { T as normalizeCode, b as isFamilyEmail, f as cleanName, s as accountToEmail, w as nameToEmail } from "./theme-BZpXkj5s.mjs";
import { n as useCurrentUserState } from "./use-current-user-CtwArpXh.mjs";
import { P as saveKnownPassword, Q as writeRemember, b as fieldClass, c as SecretField, d as clearRemember, k as readRemember, o as Field, r as Boot, s as Mark } from "./router-Dn8kFyrK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-DkhRqvr_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BEARER_KEY = "grok-auth.bearer-token";
function authMessage(code, message) {
	if (code === "USER_ALREADY_EXISTS" || code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") return "Tên đăng nhập này đã có. Chọn tên khác hoặc đăng nhập.";
	if (code === "INVALID_EMAIL_OR_PASSWORD") return "Sai tên đăng nhập hoặc mật khẩu.";
	if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") return "Mật khẩu cần từ 8 đến 128 ký tự.";
	if (message && /already exists/i.test(message)) return "Tên đăng nhập này đã có.";
	if (message && /invalid email or password/i.test(message)) return "Sai tên đăng nhập hoặc mật khẩu.";
	if (message && /password/i.test(message)) return "Mật khẩu cần ít nhất 8 ký tự.";
	return "Không vào được. Kiểm tra tên đăng nhập và mật khẩu rồi thử lại.";
}
async function authRequest(path, body) {
	const response = await fetch(`/api/auth/${path}`, {
		method: "POST",
		headers: { "content-type": "application/json" },
		credentials: "include",
		body: JSON.stringify(body)
	});
	const text = await response.text();
	let json = {};
	try {
		json = text ? JSON.parse(text) : {};
	} catch {
		json = {};
	}
	const token = response.headers.get("set-auth-token") ?? json.token ?? null;
	if (token) sessionStorage.setItem(BEARER_KEY, token);
	if (!response.ok) throw new Error(authMessage(json.code, json.message));
}
function Login() {
	const { user, isPending } = useCurrentUserState();
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	if (!ready || isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boot, {});
	if (user && isFamilyEmail(user.primaryEmail)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoginCard, {});
}
function LoginCard() {
	const remembered = readRemember();
	const [mode, setMode] = (0, import_react.useState)(remembered?.name ? "in" : "in");
	const [login, setLogin] = (0, import_react.useState)(remembered?.name ?? "");
	const [display, setDisplay] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [again, setAgain] = (0, import_react.useState)("");
	const [keep, setKeep] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onSubmit(event) {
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
			if (!cleanName(display)) {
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
				await authRequest("sign-up/email", {
					email: accountToEmail(cleaned),
					password,
					name: shown
				});
				if (keep) writeRemember(cleaned, "", true);
				else clearRemember();
			} else {
				await authRequest("sign-in/email", {
					email: accountToEmail(cleaned),
					password
				});
				if (keep) writeRemember(cleaned, "", true);
				else clearRemember();
				sessionStorage.setItem("nhaminh.pick", "1");
			}
			await saveKnownPassword({ data: { password } }).catch(() => void 0);
			window.location.assign("/");
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "Không vào được.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-12" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Nhà Mình"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Việc chung cho gia đình, bạn bè, hội nhóm hay lớp học."
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: mode === "up" ? "Tạo tài khoản" : "Đăng nhập"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 space-y-4",
						onSubmit: (event) => void onSubmit(event),
						children: [
							mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Họ và tên",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: display,
									onChange: (event) => setDisplay(event.target.value),
									placeholder: "Ví dụ: Lan Nguyễn",
									maxLength: 24,
									required: true
								})
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Tên đăng nhập",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: login,
									onChange: (event) => setLogin(event.target.value),
									autoComplete: "username",
									placeholder: mode === "up" ? "Ví dụ: lannguyen" : "Tên bạn đã đăng ký",
									maxLength: 24,
									required: true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecretField, {
								label: "Mật khẩu",
								value: password,
								onChange: setPassword,
								autoComplete: mode === "in" ? "current-password" : "new-password",
								placeholder: "Ít nhất 8 ký tự",
								minLength: 8,
								required: true
							}),
							mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecretField, {
								label: "Nhập lại mật khẩu",
								value: again,
								onChange: setAgain,
								autoComplete: "new-password",
								minLength: 8,
								required: true
							}) : null,
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-clay",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: "mt-1 size-4",
									checked: keep,
									onChange: (event) => setKeep(event.target.checked)
								}), "Nhớ tài khoản trên máy này. Sau 7 ngày phải nhập lại mật khẩu."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								className: "h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60",
								children: busy ? "Đang xử lý…" : mode === "up" ? "Đăng ký" : "Đăng nhập"
							})
						]
					}),
					mode === "in" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 text-center text-sm text-muted",
						children: [
							"Chưa có tài khoản?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setMode("up");
									setError(null);
								},
								className: "font-semibold text-[#2a6fdb]",
								children: "Đăng ký ngay"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-center text-sm text-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setMode("in");
								setError(null);
							},
							className: "font-semibold text-[#2a6fdb]",
							children: "Đã có tài khoản? Đăng nhập"
						})
					})
				]
			})]
		})
	});
}
function PasswordGate({ name, code, account, onDone }) {
	const [password, setPassword] = (0, import_react.useState)("");
	const [keep, setKeep] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onSubmit(event) {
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
				password
			});
			if (keep) writeRemember(name, account ? "" : houseCode ?? "", Boolean(account));
			else clearRemember();
			sessionStorage.setItem("nhaminh.pick", "1");
			await saveKnownPassword({ data: { password } }).catch(() => void 0);
			onDone();
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "Sai mật khẩu.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-12" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Nhập lại mật khẩu"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						"Đã quá 7 ngày. Tài khoản ",
						name,
						code ? ` · nhóm ${code}` : "",
						" cần xác nhận lại."
					]
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-4 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line",
				onSubmit: (event) => void onSubmit(event),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecretField, {
						label: "Mật khẩu",
						value: password,
						onChange: setPassword,
						autoComplete: "current-password",
						required: true
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-clay",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "mt-1 size-4",
							checked: keep,
							onChange: (event) => setKeep(event.target.checked)
						}), "Nhớ thêm 7 ngày trên máy này."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60",
						children: busy ? "Đang vào…" : "Vào nhóm"
					})
				]
			})]
		})
	});
}
//#endregion
export { PasswordGate, Login as component };
