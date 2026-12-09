import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, _ as createFileRoute, b as useRouter, d as Scripts, f as HeadContent, g as lazyRouteComponent, h as Outlet, m as createRouter, v as createRootRoute, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn, s as __exportAll } from "./ssr.mjs";
import { L as string, N as number, P as object, R as union, j as literal } from "../_libs/@better-auth/core+[...].mjs";
import { A as parseDraft, D as parseCategoryName, L as seedHouseCategories, M as parsePerms, N as parseSettings, O as parseColor, P as readTheme, S as makeHouseCode, T as normalizeCode, _ as getSql, d as cleanHouseName, f as cleanName, j as parseEmoji, k as parseComment, l as applyTheme, s as accountToEmail, u as authMiddleware, w as nameToEmail, x as isThemeId } from "./theme-BZpXkj5s.mjs";
import { C as Eye, a as TriangleAlert, w as EyeClosed, x as House } from "../_libs/lucide-react.mjs";
import { t as auth } from "./server-nCZ2qFiP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/remember-5FWLMgPh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Mark({ className = "size-9" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `grid place-items-center rounded-2xl bg-sage text-surface ${className}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, {
			className: "size-5",
			strokeWidth: 2.25
		})
	});
}
function Boot() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-dvh place-items-center bg-paper px-6 text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "mx-auto size-14" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-muted",
				children: "Đang mở sổ việc…"
			})]
		})
	});
}
function Face({ name, avatar, className = "size-12", round = false }) {
	const shape = round ? "rounded-full" : "rounded-2xl";
	if (avatar) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: avatar,
		alt: "",
		className: `${className} ${shape} object-cover`
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `grid place-items-center ${shape} bg-sage-soft font-semibold text-sage ${className}`,
		children: (name || "?").slice(0, 1).toUpperCase()
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mb-1.5 block text-sm font-medium text-ink",
			children: label
		}), children]
	});
}
var fieldClass = "h-12 w-full rounded-2xl border border-line bg-surface px-3 text-base text-ink outline-none placeholder:text-muted focus:border-sage";
function SecretField({ label, value, onChange, autoComplete, placeholder, required, minLength }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: `${fieldClass} pr-12`,
				type: open ? "text" : "password",
				value,
				onChange: (event) => onChange(event.target.value),
				autoComplete,
				placeholder,
				required,
				minLength
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": open ? "Ẩn mật khẩu" : "Hiện mật khẩu",
				"aria-pressed": open,
				onClick: () => setOpen((shown) => !shown),
				className: "absolute top-1 right-1 grid size-10 place-items-center rounded-xl text-muted",
				children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeClosed, { className: "size-5" })
			})]
		})
	});
}
function Chip({ active, children, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-pressed": active,
		className: `h-10 shrink-0 rounded-full px-3 text-sm font-medium transition-colors ${active ? "bg-sage text-surface" : "bg-surface text-ink ring-1 ring-line"}`,
		children
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function asNum(value) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : 0;
}
var loadHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f17012b2a758b86f4e73c7c05119106b1b798b772e034f1ba13c95d2ed30ff11"));
var loadPulse = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("cd3b849316234234a310e44f2010d7c291faa0f5bb4665c4c9e966e0003ea970"));
var createTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => parseDraft(input)).handler(createSsrRpc("1dadd4bb3fdccca2817afd334c419a05348ad2332ed54bb4a876d2a4310fa63d"));
var updateTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return {
		id,
		...parseDraft(input)
	};
}).handler(createSsrRpc("bbbc4a07ea7ac8f38ef256011dc6f65130c2769444ffe8578d66a8617cab048e"));
var toggleTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return { id };
}).handler(createSsrRpc("1b908b5a348b7441400574e4b1fc2b28ae2bfde8a4d994e959485101a6a8b3fd"));
var deleteTodo = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return { id };
}).handler(createSsrRpc("01357ebc79ad1d005927d2571dfc11ec52ee84a0f80a9a3eeb8f3947e7ec573b"));
var listComments = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const todoId = asNum(input.todoId);
	if (!Number.isInteger(todoId) || todoId <= 0) throw new Error("Việc không hợp lệ");
	return { todoId };
}).handler(createSsrRpc("feb4a896f4d0e08a8b6b9e119bee6ca85424567e5f13e501f3008476f11c7432"));
var addComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => parseComment(input)).handler(createSsrRpc("14de2593609da388bf554afd0bbf5ec9415b586deab9278ecfbd2687169887e5"));
var deleteComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Bình luận không hợp lệ");
	return { id };
}).handler(createSsrRpc("55a2780bb51c69b28e34ede048294395e7e15dfe89a40c6baeb0f6f0b82b3fb6"));
var toggleReaction = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Việc không hợp lệ");
	return {
		id,
		emoji: parseEmoji(input.emoji)
	};
}).handler(createSsrRpc("a4a371eda53535f9322004c107c923cfc45b76c7639b33efeb9cb2d392496af7"));
var saveCategory = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = parseCategoryName(input.name);
	const color = parseColor(input.color);
	if (input.id == null) return {
		id: null,
		name,
		color
	};
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Danh mục không hợp lệ");
	return {
		id,
		name,
		color
	};
}).handler(createSsrRpc("03ae9214bf290ea1266e44d39524656ed2ae4ffd5000f979b13377451df3665b"));
var deleteCategory = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input.id);
	if (!Number.isInteger(id) || id <= 0) throw new Error("Danh mục không hợp lệ");
	return { id };
}).handler(createSsrRpc("b0453072d83b90846efd10f78480fe52f2fbed6cae3fa6fb46dafe1970e4d88a"));
var setMemberRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (input.role !== "leader" && input.role !== "deputy" && input.role !== "member") throw new Error("Vai trò không hợp lệ");
	if (!input.userId) throw new Error("Thiếu thành viên");
	return input;
}).handler(createSsrRpc("afe762dda2699df4c0a202bb64be8ea2dcac3747321eb0e09575e503dfa28320"));
var setDeputyPerms = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return {
		userId: input.userId,
		perms: parsePerms(input.perms)
	};
}).handler(createSsrRpc("0ec06f2b20364be87db0d3aba7724efb9886711a35d49d2f0f587359618721b3"));
var setGroupSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => parseSettings(input)).handler(createSsrRpc("16647b0726c61014b2cb17499d20a0eaddb09fe3189a061a20f2427fd45e88be"));
var setMemberDisabled = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return {
		userId: input.userId,
		disabled: Boolean(input.disabled)
	};
}).handler(createSsrRpc("915975c55effb09a6e4a0b4df6e17a91244fa86186a54af3a60ac304be6ea181"));
var markNoticesRead = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("70a8859240d42862ff659b388d2fb9f6551f82b2cdd997924ddb09c03a0e29c4"));
var renameMe = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const displayName = cleanName(input.displayName);
	if (!displayName) throw new Error("Tên từ 2 đến 24 ký tự, gồm chữ, số và khoảng trắng.");
	return { displayName };
}).handler(createSsrRpc("e7b885cfae609e0c59810782c950ad4a56bb06a948373b04f0be054df48ca9b8"));
var deleteMyAccount = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const password = typeof input.password === "string" ? input.password : "";
	if (password.length < 8 || password.length > 128) throw new Error("Sai mật khẩu.");
	return { password };
}).handler(createSsrRpc("74c59361dc97e86cebb44831985c1b0fecbea4cbb30df00862e1a7d8822f0450"));
var saveKnownPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const password = typeof input.password === "string" ? input.password : "";
	if (password.length < 8 || password.length > 128) throw new Error("Mật khẩu không hợp lệ.");
	return { password };
}).handler(createSsrRpc("c8aabbbb2d1cddfef53565ef5874b775e290cc9c2e718b598ba4f06f80e050a2"));
var loadMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return { userId: input.userId };
}).handler(createSsrRpc("f826fb2d803b0caf9501e65e0aa6ff9a774243b5f3c9a704a7ca6488f3089a2d"));
var deleteMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.userId) throw new Error("Thiếu thành viên");
	return { userId: input.userId };
}).handler(createSsrRpc("bd76797d9cbc9748ea65a2b63eadb69fc919b23e7a75c7aae64cf3dca4d58bd2"));
var savePushSubscription = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const endpoint = typeof input.endpoint === "string" ? input.endpoint : "";
	const p256dh = typeof input.p256dh === "string" ? input.p256dh : "";
	const auth = typeof input.auth === "string" ? input.auth : "";
	if (!endpoint.startsWith("https://") || endpoint.length > 2e3 || !p256dh || !auth || p256dh.length > 300 || auth.length > 300) throw new Error("Không đăng ký được thông báo trên máy này.");
	return {
		endpoint,
		p256dh,
		auth
	};
}).handler(createSsrRpc("29f7fce12544ce8f86e9e979d2b09752f8af60312b13faec15655d3089baa1cc"));
function parseAvatar(value) {
	if (value == null || value === "") return null;
	if (typeof value !== "string" || !value.startsWith("data:image/jpeg") || value.length > 18e4) throw new Error("Ảnh đại diện chưa hợp lệ. Chọn ảnh nhỏ hơn.");
	return value;
}
var createMyGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = cleanHouseName(input?.name ?? "");
	if (!name) throw new Error("Tên nhóm từ 2 đến 40 ký tự.");
	return {
		name,
		policy: input?.policy === "approval" ? "approval" : "open",
		theme: isThemeId(input?.theme) ? input.theme : "sage",
		categories: Array.isArray(input?.categories) ? input.categories.map((item) => parseCategoryName(String(item))).slice(0, 8) : []
	};
}).handler(createSsrRpc("eef968431b55e5e32cff59718df56bce47868f6476798a3ec13fdb4fa72167ca"));
var requestJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const code = normalizeCode(input?.code ?? "");
	if (!code) throw new Error("Mã nhóm gồm 4 đến 8 chữ hoặc số.");
	return { code };
}).handler(createSsrRpc("e6acd474786bc8ef915745f66cf35d1ae98f1df128fc77f9ad3f1315e77e5ff1"));
var cancelJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f044b00e30406bb9e9d3e30101bf5e6c6863988c4c4a0dfa1a481f135cb86c86"));
var decideJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = asNum(input?.id);
	if (!id) throw new Error("Thiếu yêu cầu.");
	return {
		id,
		accept: Boolean(input?.accept)
	};
}).handler(createSsrRpc("468564b6a3d10a39eae86f1fccf356d712fbffa3a008e89756679bed8799c90a"));
var setAvatar = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ image: parseAvatar(input?.image) })).handler(createSsrRpc("c3b4ef8764f6d49656475395c41b9ae2319bbd63d5f06d59ce511def648dcad9"));
var setNotifyJoins = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ on: Boolean(input?.on) })).handler(createSsrRpc("1ed45b19066247fb0794c7790d4d806ecc1ace5f8ec0c54ee5b318bb79b24a98"));
var setJoinPolicy = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ policy: input?.policy === "approval" ? "approval" : "open" })).handler(createSsrRpc("e4c936dc176c6b07e65b6413fd1d5e513c5277383eb62e0f220da6458a5c0e48"));
var setHouseTheme = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!isThemeId(input?.theme)) throw new Error("Màu không hợp lệ.");
	return { theme: input.theme };
}).handler(createSsrRpc("a5b04532ed6e996a8018d193f30a899aa7dad0cb1b7af17f739dfdf24e619999"));
var switchGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const houseId = asNum(input?.houseId);
	if (!houseId) throw new Error("Thiếu nhóm.");
	return { houseId };
}).handler(createSsrRpc("ae0e8fe80db5343e2a8011e9eba2f5c34979864363860a645ab5e00e39f24509"));
var leaveGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("792c894142a374bca948f384085dd32ba4e1e418cf2b72eaf11dbd8cabd45bbc"));
var setHouseName = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = cleanHouseName(input?.name ?? "");
	if (!name) throw new Error("Tên nhóm từ 2 đến 40 ký tự.");
	return { name };
}).handler(createSsrRpc("3787ee82a4c1214c6d1b56ea12d1a1caf4f7d3914cf54dc5d942cb4cf468679e"));
var setHouseCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const code = normalizeCode(input?.code ?? "");
	if (!code) throw new Error("Mã nhóm gồm 4 đến 8 chữ hoặc số.");
	return { code };
}).handler(createSsrRpc("a428c059aeb73d679abd288c6d12921b97e795c7389205ed14034fbaef02dc5b"));
var setHouseAvatar = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ image: parseAvatar(input?.image) })).handler(createSsrRpc("bfd261b09278a36893ebad4ee61893e98e17f799a9ed93e7a2a0926b1ad67f51"));
var setHistoryVisibility = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	return {
		visibility: input?.visibility === "hidden" || input?.visibility === "limited" ? input.visibility : "everyone",
		viewerIds: Array.isArray(input?.viewerIds) ? [...new Set(input.viewerIds.filter((id) => typeof id === "string" && id.length > 0 && id.length < 80))].slice(0, 40) : []
	};
}).handler(createSsrRpc("bc95624c0ac050348659ba697a838b135ea6bf8cba9952795eba8578b9b85afe"));
var renameAccount = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const accountName = cleanName(input?.accountName ?? "");
	if (!accountName) throw new Error("Họ tên từ 2 đến 24 ký tự, gồm chữ, số và khoảng trắng.");
	return { accountName };
}).handler(createSsrRpc("600b36c6cbc5181af642fe1fdf65531f2439c9c204365e0fff6e655b8d4711bc"));
var KEY = "nhaminh.remember";
var PASS_OK = "nhaminh.passOk";
var WEEK_MS = 6048e5;
function readRemember() {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed.name !== "string") return null;
		const account = Boolean(parsed.account);
		const code = account ? "" : normalizeCode(typeof parsed.code === "string" ? parsed.code : "") ?? "NHA001";
		return {
			name: parsed.name,
			code,
			until: Number(parsed.until) || 0,
			account
		};
	} catch {
		return null;
	}
}
function writeRemember(name, code, account = false) {
	const value = {
		name,
		code: account ? "" : normalizeCode(code) ?? "NHA001",
		until: Date.now() + WEEK_MS,
		account
	};
	localStorage.setItem(KEY, JSON.stringify(value));
	sessionStorage.setItem(PASS_OK, "1");
}
function clearRemember() {
	localStorage.removeItem(KEY);
	sessionStorage.setItem(PASS_OK, "1");
}
function lockRemember() {
	const current = readRemember();
	try {
		sessionStorage.removeItem(PASS_OK);
	} catch {}
	if (!current) return;
	localStorage.setItem(KEY, JSON.stringify({
		name: current.name,
		code: current.code,
		until: 0,
		account: current.account
	}));
}
function maySkipPassword(name, code, account = false) {
	if (typeof window === "undefined") return false;
	try {
		if (sessionStorage.getItem(PASS_OK) === "1") return true;
	} catch {}
	const remembered = readRemember();
	if (!remembered) return false;
	if (Boolean(remembered.account) !== account) return false;
	if (!account) {
		const wanted = normalizeCode(code) ?? "";
		if (remembered.code !== wanted) return false;
	}
	if (remembered.name.trim().toLowerCase() !== name.trim().toLowerCase()) return false;
	return remembered.until > Date.now();
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-Dn8kFyrK.js
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
function ThemeBoot() {
	(0, import_react.useEffect)(() => {
		applyTheme(readTheme());
	}, []);
	return null;
}
var styles_default = "/assets/styles-415ttU3K.css";
var APP_NAME = "Nhà Mình";
var Route$4 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "description",
				content: "Sổ việc chung cho gia đình, nhóm bạn, hội nhóm và lớp học."
			},
			{
				name: "theme-color",
				content: "#3f6f58"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "vi",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeBoot, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
var $$splitComponentImporter$1 = () => import("./routes-Bc7nc7LX.mjs");
var Route$3 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./login-DkhRqvr_.mjs");
var Route$2 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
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
function reply(status, body) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json" }
	});
}
var Route$1 = createFileRoute("/api/house")({ server: { handlers: { POST: async ({ request }) => {
	let body = {};
	try {
		body = await request.json();
	} catch {
		return reply(400, { message: "Thiếu thông tin nhóm." });
	}
	try {
		const sql = await getSql();
		if (body.action === "lookup") {
			const code = normalizeCode(body.code ?? "");
			if (!code) return reply(400, { message: "Mã nhóm gồm 4 đến 8 chữ hoặc số." });
			const rows = await sql`
              select name, code from houses where code = ${code}
            `;
			if (!rows[0]) return reply(404, { message: "Không có nhóm với mã này." });
			return reply(200, {
				code: rows[0].code,
				name: rows[0].name
			});
		}
		if (body.action === "create") {
			const houseName = cleanHouseName(body.houseName ?? "");
			if (!houseName) return reply(400, { message: "Tên nhóm từ 2 đến 40 ký tự." });
			let code = "";
			for (let attempt = 0; attempt < 6; attempt += 1) {
				const next = makeHouseCode();
				if (!(await sql`select id from houses where code = ${next}`)[0]) {
					code = next;
					break;
				}
			}
			if (!code) return reply(500, { message: "Chưa tạo được mã nhóm. Thử lại." });
			const inserted = await sql`
              insert into houses (name, code) values (${houseName}, ${code}) returning id
            `;
			await seedHouseCategories(sql, Number(inserted[0]?.id));
			return reply(200, {
				code,
				name: houseName
			});
		}
		return reply(400, { message: "Không rõ yêu cầu." });
	} catch {
		return reply(500, { message: "Không mở được nhóm lúc này." });
	}
} } } });
var Route = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => auth.handler(request)
} } });
var rootRouteChildren = {
	IndexRoute: Route$3.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$4
	}),
	LoginRoute: Route$2.update({
		id: "/login",
		path: "/login",
		getParentRoute: () => Route$4
	}),
	ApiHouseRoute: Route$1.update({
		id: "/api/house",
		path: "/api/house",
		getParentRoute: () => Route$4
	}),
	ApiAuthSplatRoute: Route.update({
		id: "/api/auth/$",
		path: "/api/auth/$",
		getParentRoute: () => Route$4
	})
};
var routeTree = Route$4._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { renameAccount as A, setHouseAvatar as B, loadHome as C, markNoticesRead as D, lockRemember as E, savePushSubscription as F, setMemberDisabled as G, setHouseName as H, setAvatar as I, switchGroup as J, setMemberRole as K, setDeputyPerms as L, requestJoin as M, saveCategory as N, maySkipPassword as O, saveKnownPassword as P, writeRemember as Q, setGroupSettings as R, listComments as S, loadPulse as T, setHouseTheme as U, setHouseCode as V, setJoinPolicy as W, toggleTodo as X, toggleReaction as Y, updateTodo as Z, deleteMember as _, Face as a, fieldClass as b, SecretField as c, clearRemember as d, createMyGroup as f, deleteComment as g, deleteCategory as h, Chip as i, renameMe as j, readRemember as k, addComment as l, decideJoin as m, PasswordGate as n, Field as o, createTodo as p, setNotifyJoins as q, Boot as r, Mark as s, router_exports as t, cancelJoin as u, deleteMyAccount as v, loadMember as w, leaveGroup as x, deleteTodo as y, setHistoryVisibility as z };
