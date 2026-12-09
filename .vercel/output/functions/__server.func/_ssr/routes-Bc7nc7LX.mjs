import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime, y as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signOut } from "./client-BhcLuWvF.mjs";
import { C as managesGroup, E as normalizeRole, F as roleLabel, M as parsePerms, N as parseSettings, P as readTheme, a as SETTING_FIELDS, b as isFamilyEmail, c as allowed, i as REACTIONS, l as applyTheme, m as emailToName, o as THEMES, p as emailToCode, r as PERM_FIELDS, t as CATEGORY_COLORS, y as isAccountEmail } from "./theme-BZpXkj5s.mjs";
import { A as ChartColumn, D as ChevronRight, E as CloudOff, O as ChevronLeft, S as History, T as Copy, _ as Lock, b as ImagePlus, c as Smartphone, d as RefreshCw, f as Plus, g as LogOut, h as MessageCircle, i as UserRound, j as Bell, k as Check, l as Settings, m as Palette, n as Users, o as Trash2, p as Pencil, r as User, s as Tags, t as X, u as Search, v as ListTodo, x as House, y as KeyRound } from "../_libs/lucide-react.mjs";
import { n as useCurrentUserState, t as useCurrentUser } from "./use-current-user-CtwArpXh.mjs";
import { A as renameAccount, B as setHouseAvatar, C as loadHome, D as markNoticesRead, E as lockRemember, F as savePushSubscription, G as setMemberDisabled, H as setHouseName, I as setAvatar, J as switchGroup, K as setMemberRole, L as setDeputyPerms, M as requestJoin, N as saveCategory, O as maySkipPassword, P as saveKnownPassword, R as setGroupSettings, S as listComments, T as loadPulse, U as setHouseTheme, V as setHouseCode, W as setJoinPolicy, X as toggleTodo, Y as toggleReaction, Z as updateTodo, _ as deleteMember, a as Face, b as fieldClass, c as SecretField, f as createMyGroup, g as deleteComment, h as deleteCategory, i as Chip, j as renameMe, k as readRemember, l as addComment, m as decideJoin, n as PasswordGate, o as Field, p as createTodo, q as setNotifyJoins, r as Boot, s as Mark, u as cancelJoin, v as deleteMyAccount, w as loadMember, x as leaveGroup, y as deleteTodo, z as setHistoryVisibility } from "./router-Dn8kFyrK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Bc7nc7LX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Auth state components — plain wrappers around `useCurrentUserState()`.
*
* With auth on, visitors are signed out until they authenticate — in the sandbox
* live preview too, which does real sign-in. The shared dev user appears only
* when auth is disabled (`VITE_AUTH_ENABLED=false`, the shipped default).
* While the session is still resolving, gates that care about signed-out state
* render nothing so there's no signed-out flash on hard reload.
*/
/** Where `RedirectToSignIn` sends signed-out visitors. Create this route. */
var SIGN_IN_PATH = "/login";
/**
* Client-side redirect to the sign-in route (TanStack `<Navigate>` — NOT a full
* `window.location` reload). A hard navigation re-bootstraps the SPA and re-runs
* session loading, which feels like a second "Loading…" on /login.
*
* Guard routes by waiting out `isPending` first (see `use-current-user`), then
* render this.
*/
function RedirectToSignIn({ to = SIGN_IN_PATH }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to });
}
var VN = "Asia/Ho_Chi_Minh";
function vnToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: VN,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
function completedDay(iso) {
	if (!iso) return null;
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return null;
	return vnToday(date);
}
/** Done items stay on the board only through the day they were finished (Vietnam time). */
function isArchivedDone(todo, today = vnToday()) {
	if (!todo.done) return false;
	const day = completedDay(todo.completedAt);
	if (!day) return true;
	return day < today;
}
function formatWhen(iso, now = Date.now()) {
	const time = new Date(iso).getTime();
	if (Number.isNaN(time)) return "";
	const diff = now - time;
	const min = Math.round(diff / 6e4);
	if (min < 1) return "Vừa xong";
	if (min < 60) return `${min} phút trước`;
	const hr = Math.round(min / 60);
	if (hr < 24) return `${hr} giờ trước`;
	return new Intl.DateTimeFormat("vi-VN", {
		timeZone: VN,
		day: "numeric",
		month: "short"
	}).format(time);
}
function isOverdue(todo, now = /* @__PURE__ */ new Date()) {
	if (todo.done || !todo.dueAt) return false;
	const today = vnToday(now);
	if (!todo.dueTime) return todo.dueAt < today;
	if (todo.dueAt < today) return true;
	if (todo.dueAt > today) return false;
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: VN,
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).format(now) > todo.dueTime;
}
function dueLabel(dueAt, done, today = vnToday(), dueTime = null, now = /* @__PURE__ */ new Date()) {
	if (!dueAt) return null;
	const clock = dueTime ? ` ${dueTime}` : "";
	const pretty = dueAt.split("-").reverse().join("/");
	if (done) return `Hạn ${pretty}${clock}`;
	if (isOverdue({
		done,
		dueAt,
		dueTime
	}, now)) return dueTime ? `Quá hạn ${dueTime}` : "Quá hạn";
	if (dueAt === today) return dueTime ? `Hôm nay ${dueTime}` : "Hôm nay";
	if (dueAt === addDays(today, 1)) return dueTime ? `Ngày mai ${dueTime}` : "Ngày mai";
	return `Hạn ${pretty}${clock}`;
}
function addDays(ymd, days) {
	const [y, m, d] = ymd.split("-").map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d));
	dt.setUTCDate(dt.getUTCDate() + days);
	const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
	const dd = String(dt.getUTCDate()).padStart(2, "0");
	return `${dt.getUTCFullYear()}-${mm}-${dd}`;
}
function vnDayStartMs(ymd) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
	const time = (/* @__PURE__ */ new Date(`${ymd}T00:00:00+07:00`)).getTime();
	return Number.isNaN(time) ? null : time;
}
function vnDayEndMs(ymd) {
	const start = vnDayStartMs(ymd);
	if (start == null) return null;
	return start + 864e5 - 1;
}
function rangeStartMs(range, now = /* @__PURE__ */ new Date()) {
	if (range === "all") return null;
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: VN,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		weekday: "short"
	}).formatToParts(now);
	const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
	const y = Number(get("year"));
	const m = Number(get("month"));
	const d = Number(get("day"));
	const wd = get("weekday");
	const pad = (n) => String(n).padStart(2, "0");
	const midnight = (/* @__PURE__ */ new Date(`${y}-${pad(m)}-${pad(d)}T00:00:00+07:00`)).getTime();
	if (range === "day") return midnight;
	if (range === "week") return midnight - ({
		Mon: 0,
		Tue: 1,
		Wed: 2,
		Thu: 3,
		Fri: 4,
		Sat: 5,
		Sun: 6
	}[wd] ?? 0) * 864e5;
	if (range === "month") return (/* @__PURE__ */ new Date(`${y}-${pad(m)}-01T00:00:00+07:00`)).getTime();
	let month = m - 3;
	let year = y;
	while (month <= 0) {
		month += 12;
		year -= 1;
	}
	return (/* @__PURE__ */ new Date(`${year}-${pad(month)}-${pad(Math.min(d, 28))}T00:00:00+07:00`)).getTime();
}
var MAX_EDGE = 960;
var MAX_CHARS = 18e4;
/** Shrink a phone photo to a JPEG data URL small enough to store with the todo. */
async function fileToPhoto(file) {
	if (!file.type.startsWith("image/")) throw new Error("Chỉ nhận file ảnh.");
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
	const width = Math.max(1, Math.round(bitmap.width * scale));
	const height = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) {
		bitmap.close();
		throw new Error("Không xử lý được ảnh.");
	}
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, width, height);
	ctx.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();
	let quality = .72;
	let url = canvas.toDataURL("image/jpeg", quality);
	while (url.length > MAX_CHARS && quality > .42) {
		quality -= .08;
		url = canvas.toDataURL("image/jpeg", quality);
	}
	if (url.length > MAX_CHARS) throw new Error("Ảnh vẫn quá lớn. Chọn ảnh khác.");
	return url;
}
function PhotoField({ image, onChange, label }) {
	const [error, setError] = (0, import_react.useState)(null);
	const inputRef = (0, import_react.useRef)(null);
	async function pick(file) {
		if (!file) return;
		setError(null);
		try {
			onChange(await fileToPhoto(file));
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "Không đọc được ảnh");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			ref: inputRef,
			type: "file",
			accept: "image/*",
			className: "hidden",
			onChange: (event) => {
				pick(event.target.files?.[0]);
				event.target.value = "";
			}
		}),
		image ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: image,
				alt: "",
				className: "h-40 w-full rounded-2xl object-cover"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onChange(null),
				className: "absolute top-2 right-2 h-10 rounded-xl bg-surface px-3 text-sm font-medium shadow-card ring-1 ring-line",
				children: "Bỏ ảnh"
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => inputRef.current?.click(),
			className: "inline-flex h-11 items-center gap-2 rounded-2xl bg-paper px-3 text-sm ring-1 ring-line",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-4 text-sage" }), label]
		}),
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-clay",
			children: error
		}) : null
	] });
}
var empty = {
	title: "",
	body: "",
	categoryId: null,
	visibility: "public",
	dueAt: null,
	dueTime: null,
	image: null,
	assignAll: false,
	assigneeIds: [],
	audienceIds: []
};
function Composer({ categories, members, meId, editing, onClose, onCreate, onUpdate, onDelete, canDelete, canAssign }) {
	const [draft, setDraft] = (0, import_react.useState)(empty);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setError(null);
		setBusy(false);
		if (!editing) {
			setDraft({
				...empty,
				categoryId: categories[0]?.id ?? null
			});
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
			audienceIds: editing.audienceIds ?? []
		});
	}, [editing]);
	async function save() {
		setBusy(true);
		setError(null);
		try {
			const payload = canAssign ? draft : {
				...draft,
				assignAll: false,
				assigneeIds: []
			};
			if (editing) await onUpdate(editing.id, payload);
			else await onCreate(payload);
			onClose();
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "Không lưu được");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-0 md:items-center md:p-6",
		role: "presentation",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "composer-title",
			className: "sheet-in max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-card md:max-w-md md:rounded-3xl",
			onClick: (event) => event.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "composer-title",
					className: "text-lg font-semibold",
					children: editing ? "Sửa việc" : "Việc mới"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Đóng",
					onClick: onClose,
					className: "grid size-11 place-items-center rounded-2xl hover:bg-paper",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-4",
				onSubmit: (event) => {
					event.preventDefault();
					save();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Việc cần làm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: fieldClass,
							value: draft.title,
							onChange: (event) => setDraft({
								...draft,
								title: event.target.value
							}),
							placeholder: "Mua sữa, tưới cây, gọi ông bà…",
							maxLength: 120,
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Ghi chú",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-24 w-full rounded-2xl border border-line bg-surface px-3 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-sage",
							value: draft.body,
							onChange: (event) => setDraft({
								...draft,
								body: event.target.value
							}),
							maxLength: 2e3,
							placeholder: "Không bắt buộc"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Danh mục",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDraft({
									...draft,
									categoryId: null
								}),
								className: `h-10 rounded-full px-3 text-sm ${draft.categoryId == null ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`,
								children: "Không chọn"
							}), categories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setDraft({
									...draft,
									categoryId: category.id
								}),
								className: `inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm ${draft.categoryId === category.id ? "bg-ink text-surface" : "bg-paper ring-1 ring-line"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "size-2.5 rounded-full",
									style: { backgroundColor: category.color }
								}), category.name]
							}, category.id))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
						label: "Ai được xem",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDraft({
										...draft,
										visibility: "public",
										audienceIds: []
									}),
									className: `h-12 rounded-2xl px-1 text-sm font-medium ${draft.visibility === "public" ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`,
									children: "Cả nhóm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDraft({
										...draft,
										visibility: "limited"
									}),
									className: `h-12 rounded-2xl px-1 text-sm font-medium ${draft.visibility === "limited" ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`,
									children: "Một số người"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDraft({
										...draft,
										visibility: "private",
										audienceIds: []
									}),
									className: `h-12 rounded-2xl px-1 text-sm font-medium ${draft.visibility === "private" ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`,
									children: "Chỉ mình tôi"
								})
							]
						}), draft.visibility === "limited" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: [members.filter((member) => member.userId !== meId && !member.disabled).map((member) => {
								const on = draft.audienceIds.includes(member.userId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDraft({
										...draft,
										audienceIds: on ? draft.audienceIds.filter((id) => id !== member.userId) : [...draft.audienceIds, member.userId]
									}),
									className: `h-10 rounded-full px-3 text-sm ${on ? "bg-ink text-surface" : "bg-paper ring-1 ring-line"}`,
									children: member.displayName
								}, member.userId);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "w-full text-sm text-muted",
								children: "Người không được chọn sẽ không thấy việc này. Nhóm trưởng vẫn xem được."
							})]
						}) : null]
					}),
					canAssign ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
						label: "Giao cho",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDraft({
									...draft,
									assignAll: !draft.assignAll,
									assigneeIds: []
								}),
								className: `h-10 rounded-full px-3 text-sm ${draft.assignAll ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`,
								children: "Tất cả mọi người"
							}), members.filter((member) => member.userId !== meId && !member.disabled).map((member) => {
								const on = draft.assignAll || draft.assigneeIds.includes(member.userId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										if (draft.assignAll) {
											setDraft({
												...draft,
												assignAll: false,
												assigneeIds: [member.userId]
											});
											return;
										}
										const has = draft.assigneeIds.includes(member.userId);
										setDraft({
											...draft,
											assigneeIds: has ? draft.assigneeIds.filter((id) => id !== member.userId) : [...draft.assigneeIds, member.userId]
										});
									},
									className: `h-10 rounded-full px-3 text-sm ${on ? "bg-ink text-surface" : "bg-paper ring-1 ring-line"}`,
									children: member.displayName
								}, member.userId);
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "Chọn một người, nhiều người, hoặc cả nhóm. Ai được giao sẽ nhận thông báo."
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Nhóm trưởng chưa bật giao việc cho vai trò của bạn."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
						label: "Hạn",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								type: "date",
								"aria-label": "Ngày hạn",
								value: draft.dueAt ?? "",
								onChange: (event) => setDraft({
									...draft,
									dueAt: event.target.value || null
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								type: "time",
								"aria-label": "Giờ hạn",
								value: draft.dueTime ?? "",
								onChange: (event) => setDraft({
									...draft,
									dueTime: event.target.value ? event.target.value.slice(0, 5) : null
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "Giờ và phút không bắt buộc. Có chọn giờ thì cần chọn ngày."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoField, {
						image: draft.image,
						onChange: (image) => setDraft({
							...draft,
							image
						}),
						label: "Thêm ảnh cho việc này"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-clay",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60",
						children: busy ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Đăng việc"
					}),
					editing && canDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 w-full rounded-2xl text-sm font-medium text-clay",
						onClick: () => {
							onDelete(editing.id).then(onClose);
						},
						children: "Xóa việc này"
					}) : null
				]
			})]
		})
	});
}
function cacheKey(userId) {
	return `nhaminh.cache.${userId}`;
}
function readCache(userId) {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(cacheKey(userId));
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || parsed.userId !== userId || !parsed.data) return null;
		return parsed;
	} catch {
		return null;
	}
}
function writeCache(blob) {
	try {
		const slim = {
			...blob,
			data: {
				...blob.data,
				me: {
					...blob.data.me,
					avatar: null
				},
				members: blob.data.members.map((member) => ({
					...member,
					avatar: null
				})),
				todos: blob.data.todos.map((todo) => ({
					...todo,
					image: null
				}))
			}
		};
		localStorage.setItem(cacheKey(blob.userId), JSON.stringify(slim));
	} catch {}
}
function sameTodo(a, b) {
	if (a === b) return true;
	if (a.id !== b.id || a.userId !== b.userId || a.authorName !== b.authorName || a.title !== b.title || a.body !== b.body || a.categoryId !== b.categoryId || a.categoryName !== b.categoryName || a.categoryColor !== b.categoryColor || a.visibility !== b.visibility || a.done !== b.done || a.dueAt !== b.dueAt || a.dueTime !== b.dueTime || a.image !== b.image || a.commentCount !== b.commentCount || a.assignAll !== b.assignAll || a.completedAt !== b.completedAt || a.createdAt !== b.createdAt) return false;
	if (a.assigneeIds.length !== b.assigneeIds.length || a.audienceIds.length !== b.audienceIds.length || a.reactions.length !== b.reactions.length) return false;
	for (let i = 0; i < a.assigneeIds.length; i += 1) if (a.assigneeIds[i] !== b.assigneeIds[i]) return false;
	for (let i = 0; i < a.audienceIds.length; i += 1) if (a.audienceIds[i] !== b.audienceIds[i]) return false;
	for (let i = 0; i < a.reactions.length; i += 1) if (a.reactions[i].userId !== b.reactions[i].userId || a.reactions[i].emoji !== b.reactions[i].emoji) return false;
	return true;
}
function mergeTodos(prev, next) {
	if (prev.length === next.length && prev.every((todo, index) => todo === next[index])) return prev;
	const byId = new Map(prev.map((todo) => [todo.id, todo]));
	let identical = prev.length === next.length;
	const merged = next.map((todo, index) => {
		if (identical && prev[index]?.id !== todo.id) identical = false;
		const old = byId.get(todo.id);
		if (old && sameTodo(old, todo)) return old;
		identical = false;
		return todo;
	});
	return identical ? prev : merged;
}
function errMsg(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "object" && error && "message" in error) {
		const message = error.message;
		if (typeof message === "string" && message) return message;
	}
	return "Không thực hiện được. Thử lại nhé.";
}
function isNetwork(error) {
	if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
	const message = errMsg(error).toLowerCase();
	return message.includes("failed to fetch") || message.includes("network") || message.includes("load failed") || message.includes("offline") || message.includes("failed to load");
}
function remapId(id, map) {
	return id < 0 ? map.get(id) ?? id : id;
}
function blankHome(displayName, userId) {
	const me = {
		userId,
		displayName: displayName || "Tôi",
		accountName: displayName || "Tôi",
		role: "member",
		disabled: false,
		houseId: 0,
		perms: parsePerms(null),
		avatar: null,
		notifyJoins: true,
		historyVisibility: "everyone",
		historyViewerIds: [],
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	return {
		locked: false,
		needsGroup: false,
		pendingJoin: null,
		joinRequests: [],
		groups: [],
		me,
		house: {
			name: "",
			code: "",
			revision: 0,
			settings: parseSettings(null),
			joinPolicy: "open",
			theme: null,
			avatar: null
		},
		vapidPublicKey: null,
		members: [me],
		categories: [],
		todos: [],
		notices: []
	};
}
function hydrate(data) {
	return {
		...blankHome(data.me?.displayName ?? "Tôi", data.me?.userId ?? ""),
		...data,
		needsGroup: Boolean(data.needsGroup),
		pendingJoin: data.pendingJoin ?? null,
		joinRequests: data.joinRequests ?? [],
		groups: data.groups ?? [],
		house: {
			name: data.house?.name ?? "",
			code: data.house?.code ?? "",
			revision: data.house?.revision ?? 0,
			settings: parseSettings(data.house?.settings),
			joinPolicy: data.house?.joinPolicy === "approval" ? "approval" : "open",
			theme: data.house?.theme ?? null,
			avatar: data.house?.avatar ?? null
		},
		vapidPublicKey: data.vapidPublicKey ?? null,
		me: {
			...data.me,
			accountName: data.me?.accountName || data.me?.displayName || "Tôi",
			houseId: data.me?.houseId ?? 0,
			role: normalizeRole(data.me?.role),
			perms: parsePerms(data.me?.perms),
			avatar: data.me?.avatar ?? null,
			notifyJoins: data.me?.notifyJoins !== false,
			historyVisibility: data.me?.historyVisibility === "hidden" || data.me?.historyVisibility === "limited" ? data.me.historyVisibility : "everyone",
			historyViewerIds: data.me?.historyViewerIds ?? []
		},
		members: (data.members ?? []).map((member) => ({
			...member,
			accountName: member.accountName || member.displayName,
			role: normalizeRole(member.role),
			perms: parsePerms(member.perms),
			avatar: member.avatar ?? null,
			notifyJoins: member.notifyJoins !== false,
			historyVisibility: member.historyVisibility === "hidden" || member.historyVisibility === "limited" ? member.historyVisibility : "everyone",
			historyViewerIds: member.historyViewerIds ?? []
		}))
	};
}
function useFamily(userId, displayName) {
	const cached = (0, import_react.useRef)(readCache(userId));
	const [data, setData] = (0, import_react.useState)(cached.current?.data ? hydrate(cached.current.data) : blankHome(displayName ?? "Tôi", userId));
	const [outbox, setOutbox] = (0, import_react.useState)(cached.current?.outbox ?? []);
	const [loading, setLoading] = (0, import_react.useState)(!cached.current);
	const [offline, setOffline] = (0, import_react.useState)(false);
	const [syncing, setSyncing] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const outboxRef = (0, import_react.useRef)(outbox);
	const dataRef = (0, import_react.useRef)(data);
	const flushing = (0, import_react.useRef)(false);
	const pendingCache = (0, import_react.useRef)(null);
	const cacheTimer = (0, import_react.useRef)(null);
	outboxRef.current = outbox;
	dataRef.current = data;
	const flushCache = (0, import_react.useCallback)(() => {
		if (typeof window === "undefined") return;
		if (cacheTimer.current != null) {
			window.clearTimeout(cacheTimer.current);
			cacheTimer.current = null;
		}
		const blob = pendingCache.current;
		pendingCache.current = null;
		if (blob) writeCache(blob);
	}, []);
	const persist = (0, import_react.useCallback)((nextData, nextOps) => {
		pendingCache.current = {
			userId,
			data: nextData,
			outbox: nextOps
		};
		if (typeof window === "undefined" || cacheTimer.current != null) return;
		cacheTimer.current = window.setTimeout(() => {
			cacheTimer.current = null;
			const blob = pendingCache.current;
			pendingCache.current = null;
			if (blob) writeCache(blob);
		}, 350);
	}, [userId]);
	(0, import_react.useEffect)(() => {
		const onHide = () => flushCache();
		window.addEventListener("pagehide", onHide);
		return () => {
			window.removeEventListener("pagehide", onHide);
			flushCache();
		};
	}, [flushCache]);
	const setOps = (0, import_react.useCallback)((next) => {
		outboxRef.current = next;
		setOutbox(next);
		persist(dataRef.current, next);
	}, [persist]);
	const replaceData = (0, import_react.useCallback)((next) => {
		dataRef.current = next;
		setData(next);
		persist(next, outboxRef.current);
	}, [persist]);
	const patchTodos = (0, import_react.useCallback)((todos) => {
		const next = {
			...dataRef.current,
			todos
		};
		replaceData(next);
	}, [replaceData]);
	const exec = (0, import_react.useCallback)(async (op, map) => {
		if (op.kind === "create") {
			const created = await createTodo({ data: op.payload });
			map.set(op.tempId, created.id);
			return;
		}
		if (op.kind === "update") {
			const id = remapId(op.id, map);
			if (id < 0) throw new Error("Chưa đồng bộ được việc cần sửa");
			await updateTodo({ data: {
				id,
				...op.payload
			} });
			return;
		}
		if (op.kind === "toggle") {
			const id = remapId(op.id, map);
			if (id < 0) throw new Error("Chưa đồng bộ được việc cần đánh dấu");
			await toggleTodo({ data: { id } });
			return;
		}
		if (op.kind === "delete") {
			const id = remapId(op.id, map);
			if (id < 0) return;
			await deleteTodo({ data: { id } });
			return;
		}
		if (op.kind === "react") {
			const id = remapId(op.id, map);
			if (id < 0) throw new Error("Chưa đồng bộ được cảm xúc");
			await toggleReaction({ data: {
				id,
				emoji: op.emoji
			} });
			return;
		}
		await markNoticesRead();
	}, []);
	const flush = (0, import_react.useCallback)(async () => {
		if (flushing.current || outboxRef.current.length === 0) return;
		flushing.current = true;
		setSyncing(true);
		const pending = [...outboxRef.current];
		const map = /* @__PURE__ */ new Map();
		let index = 0;
		try {
			for (; index < pending.length; index += 1) {
				const op = pending[index];
				try {
					await exec(op, map);
				} catch (error) {
					if (isNetwork(error)) throw error;
					setError(errMsg(error));
				}
			}
			setOps([]);
			setOffline(false);
		} catch (error) {
			if (isNetwork(error)) {
				const rest = pending.slice(index).map((op) => {
					if (op.kind === "create" || op.kind === "mark-read") return op;
					return {
						...op,
						id: remapId(op.id, map)
					};
				});
				setOps(rest);
				setOffline(true);
			}
		} finally {
			flushing.current = false;
			setSyncing(false);
		}
	}, [exec, setOps]);
	const refresh = (0, import_react.useCallback)(async () => {
		try {
			await flush();
			const home = await loadHome();
			const temps = dataRef.current.todos.filter((todo) => todo.id < 0 && outboxRef.current.some((op) => op.kind === "create" && op.tempId === todo.id));
			replaceData({
				...home,
				todos: mergeTodos(dataRef.current.todos, [...temps, ...home.todos])
			});
			setOffline(false);
			setError(null);
		} catch (error) {
			if (isNetwork(error)) setOffline(true);
			else if (!dataRef.current.todos.length && dataRef.current.me.displayName === (displayName ?? "Tôi") && !cached.current) setError(errMsg(error));
			else if (!isNetwork(error)) setError(errMsg(error));
		} finally {
			setLoading(false);
		}
	}, [
		displayName,
		flush,
		replaceData
	]);
	const refreshRef = (0, import_react.useRef)(refresh);
	refreshRef.current = refresh;
	(0, import_react.useEffect)(() => {
		refreshRef.current();
		let stopped = false;
		const tick = async () => {
			if (stopped || document.visibilityState === "hidden") return;
			if (typeof navigator !== "undefined" && navigator.onLine === false) return;
			try {
				if (dataRef.current.needsGroup) {
					await refreshRef.current();
					return;
				}
				if ((await loadPulse()).revision !== dataRef.current.house.revision) await refreshRef.current();
			} catch {}
		};
		const timer = window.setInterval(() => void tick(), 4e3);
		const onOnline = () => void refreshRef.current();
		const onOffline = () => setOffline(true);
		const onVisible = () => {
			if (document.visibilityState === "visible") tick();
		};
		window.addEventListener("online", onOnline);
		window.addEventListener("offline", onOffline);
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			stopped = true;
			window.clearInterval(timer);
			window.removeEventListener("online", onOnline);
			window.removeEventListener("offline", onOffline);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [userId]);
	const authorName = data.me.displayName || displayName || "Tôi";
	function draftTodo(tempId, payload) {
		const category = dataRef.current.categories.find((item) => item.id === payload.categoryId) ?? null;
		return {
			id: tempId,
			userId,
			authorName,
			title: payload.title,
			body: payload.body,
			categoryId: payload.categoryId,
			categoryName: category?.name ?? null,
			categoryColor: category?.color ?? null,
			visibility: payload.visibility,
			done: false,
			dueAt: payload.dueAt,
			dueTime: payload.dueTime ?? null,
			image: payload.image ?? null,
			commentCount: 0,
			assignAll: Boolean(payload.assignAll),
			assigneeIds: payload.assigneeIds ?? [],
			audienceIds: payload.audienceIds ?? [],
			completedAt: null,
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
			reactions: []
		};
	}
	async function submitCreate(payload) {
		const tempId = -Date.now();
		const optimistic = draftTodo(tempId, payload);
		const prev = dataRef.current.todos;
		patchTodos([optimistic, ...prev]);
		const op = {
			kind: "create",
			tempId,
			payload
		};
		if (typeof navigator !== "undefined" && navigator.onLine === false) {
			setOps([...outboxRef.current, op]);
			setOffline(true);
			return;
		}
		try {
			const created = await createTodo({ data: payload });
			patchTodos([created, ...prev]);
			refresh();
		} catch (error) {
			if (isNetwork(error)) {
				setOps([...outboxRef.current, op]);
				setOffline(true);
				return;
			}
			patchTodos(prev);
			throw error;
		}
	}
	async function submitUpdate(id, payload) {
		if (id < 0) {
			setOps(outboxRef.current.map((op) => op.kind === "create" && op.tempId === id ? {
				...op,
				payload
			} : op));
			patchTodos(dataRef.current.todos.map((todo) => todo.id === id ? {
				...draftTodo(id, payload),
				done: todo.done,
				reactions: todo.reactions,
				createdAt: todo.createdAt,
				completedAt: todo.completedAt
			} : todo));
			return;
		}
		const prev = dataRef.current.todos;
		patchTodos(prev.map((todo) => todo.id === id ? {
			...todo,
			...payload,
			categoryName: dataRef.current.categories.find((item) => item.id === payload.categoryId)?.name ?? null,
			categoryColor: dataRef.current.categories.find((item) => item.id === payload.categoryId)?.color ?? null
		} : todo));
		try {
			const updated = await updateTodo({ data: {
				id,
				...payload
			} });
			patchTodos(dataRef.current.todos.map((todo) => todo.id === id ? updated : todo));
			refresh();
		} catch (error) {
			if (isNetwork(error)) {
				setOps([...outboxRef.current, {
					kind: "update",
					id,
					payload
				}]);
				setOffline(true);
				return;
			}
			patchTodos(prev);
			throw error;
		}
	}
	async function submitToggle(id) {
		const prev = dataRef.current.todos;
		patchTodos(prev.map((todo) => todo.id === id ? {
			...todo,
			done: !todo.done,
			completedAt: todo.done ? null : (/* @__PURE__ */ new Date()).toISOString()
		} : todo));
		if (id < 0 || typeof navigator !== "undefined" && navigator.onLine === false) {
			setOps([...outboxRef.current, {
				kind: "toggle",
				id
			}]);
			setOffline(id > 0 && typeof navigator !== "undefined" && navigator.onLine === false);
			return;
		}
		try {
			const updated = await toggleTodo({ data: { id } });
			patchTodos(dataRef.current.todos.map((todo) => todo.id === id ? updated : todo));
		} catch (error) {
			if (isNetwork(error)) {
				setOps([...outboxRef.current, {
					kind: "toggle",
					id
				}]);
				setOffline(true);
				return;
			}
			patchTodos(prev);
			throw error;
		}
	}
	async function submitDelete(id) {
		const prev = dataRef.current.todos;
		patchTodos(prev.filter((todo) => todo.id !== id));
		if (id < 0) {
			setOps(outboxRef.current.filter((op) => !(op.kind === "create" && op.tempId === id) && !(op.kind !== "create" && op.kind !== "mark-read" && op.id === id)));
			return;
		}
		try {
			await deleteTodo({ data: { id } });
		} catch (error) {
			if (isNetwork(error)) {
				setOps([...outboxRef.current, {
					kind: "delete",
					id
				}]);
				setOffline(true);
				return;
			}
			patchTodos(prev);
			throw error;
		}
	}
	async function submitReact(id, emoji) {
		if (!REACTIONS.includes(emoji)) return;
		const prev = dataRef.current.todos;
		patchTodos(prev.map((todo) => {
			if (todo.id !== id) return todo;
			const reactions = todo.reactions.some((reaction) => reaction.userId === userId && reaction.emoji === emoji) ? todo.reactions.filter((reaction) => !(reaction.userId === userId && reaction.emoji === emoji)) : [...todo.reactions, {
				userId,
				emoji
			}];
			return {
				...todo,
				reactions
			};
		}));
		if (id < 0 || typeof navigator !== "undefined" && navigator.onLine === false) {
			setOps([...outboxRef.current, {
				kind: "react",
				id,
				emoji
			}]);
			if (typeof navigator !== "undefined" && navigator.onLine === false) setOffline(true);
			return;
		}
		try {
			const updated = await toggleReaction({ data: {
				id,
				emoji
			} });
			patchTodos(dataRef.current.todos.map((todo) => todo.id === id ? updated : todo));
		} catch (error) {
			if (isNetwork(error)) {
				setOps([...outboxRef.current, {
					kind: "react",
					id,
					emoji
				}]);
				setOffline(true);
				return;
			}
			patchTodos(prev);
			throw error;
		}
	}
	async function submitCategory(input) {
		const saved = await saveCategory({ data: input });
		const categories = dataRef.current.categories.some((item) => item.id === saved.id) ? dataRef.current.categories.map((item) => item.id === saved.id ? saved : item) : [...dataRef.current.categories, saved];
		const todos = dataRef.current.todos.map((todo) => todo.categoryId === saved.id ? {
			...todo,
			categoryName: saved.name,
			categoryColor: saved.color
		} : todo);
		replaceData({
			...dataRef.current,
			categories,
			todos
		});
	}
	async function removeCategory(id) {
		await deleteCategory({ data: { id } });
		replaceData({
			...dataRef.current,
			categories: dataRef.current.categories.filter((item) => item.id !== id),
			todos: dataRef.current.todos.map((todo) => todo.categoryId === id ? {
				...todo,
				categoryId: null,
				categoryName: null,
				categoryColor: null
			} : todo)
		});
	}
	async function changeRole(targetId, role) {
		const members = await setMemberRole({ data: {
			userId: targetId,
			role
		} });
		const me = members.find((member) => member.userId === userId) ?? dataRef.current.me;
		replaceData({
			...dataRef.current,
			members,
			me
		});
	}
	async function changePerms(targetId, perms) {
		const members = await setDeputyPerms({ data: {
			userId: targetId,
			perms
		} });
		replaceData({
			...dataRef.current,
			members
		});
	}
	async function saveSettings(settings) {
		const next = await setGroupSettings({ data: settings });
		replaceData({
			...dataRef.current,
			house: {
				...dataRef.current.house,
				settings: next
			}
		});
	}
	async function changeDisabled(targetId, disabled) {
		const members = await setMemberDisabled({ data: {
			userId: targetId,
			disabled
		} });
		replaceData({
			...dataRef.current,
			members
		});
	}
	async function markRead() {
		const notices = dataRef.current.notices.map((notice) => ({
			...notice,
			read: true
		}));
		replaceData({
			...dataRef.current,
			notices
		});
		try {
			await markNoticesRead();
		} catch (error) {
			if (isNetwork(error)) {
				setOps([...outboxRef.current, { kind: "mark-read" }]);
				setOffline(true);
			}
		}
	}
	async function submitRename(displayName) {
		const me = await renameMe({ data: { displayName } });
		replaceData({
			...dataRef.current,
			me,
			members: dataRef.current.members.map((member) => member.userId === me.userId ? me : member),
			todos: dataRef.current.todos.map((todo) => todo.userId === me.userId ? {
				...todo,
				authorName: me.displayName
			} : todo)
		});
	}
	async function submitComment(todoId, body, image) {
		if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("Cần có mạng để gửi lời nhắn.");
		const created = await addComment({ data: {
			todoId,
			body,
			image
		} });
		patchTodos(dataRef.current.todos.map((todo) => todo.id === todoId ? {
			...todo,
			commentCount: (todo.commentCount ?? 0) + 1
		} : todo));
		return created;
	}
	async function submitDeleteComment(todoId, id) {
		if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("Cần có mạng để xóa lời nhắn.");
		await deleteComment({ data: { id } });
		patchTodos(dataRef.current.todos.map((todo) => todo.id === todoId ? {
			...todo,
			commentCount: Math.max(0, (todo.commentCount ?? 1) - 1)
		} : todo));
	}
	async function submitDeleteAccount(password) {
		await deleteMyAccount({ data: { password } });
		pendingCache.current = null;
		if (cacheTimer.current != null) {
			window.clearTimeout(cacheTimer.current);
			cacheTimer.current = null;
		}
		try {
			localStorage.removeItem(cacheKey(userId));
		} catch {}
	}
	async function submitSavePassword(password) {
		await saveKnownPassword({ data: { password } });
	}
	async function submitLoadMember(targetId) {
		return loadMember({ data: { userId: targetId } });
	}
	async function submitDeleteMember(targetId) {
		await deleteMember({ data: { userId: targetId } });
		await refresh();
	}
	async function createGroup(input) {
		await createMyGroup({ data: input });
		await refresh();
	}
	async function askJoin(code) {
		const result = await requestJoin({ data: { code } });
		await refresh();
		return result;
	}
	async function stopJoin() {
		await cancelJoin();
		await refresh();
	}
	async function reviewJoin(id, accept) {
		await decideJoin({ data: {
			id,
			accept
		} });
		await refresh();
	}
	async function saveAvatar(image) {
		const saved = await setAvatar({ data: { image } });
		replaceData({
			...dataRef.current,
			me: {
				...dataRef.current.me,
				avatar: saved.image
			}
		});
	}
	async function saveNotifyJoins(on) {
		await setNotifyJoins({ data: { on } });
		replaceData({
			...dataRef.current,
			me: {
				...dataRef.current.me,
				notifyJoins: on
			}
		});
	}
	async function savePolicy(policy) {
		await setJoinPolicy({ data: { policy } });
		replaceData({
			...dataRef.current,
			house: {
				...dataRef.current.house,
				joinPolicy: policy
			}
		});
	}
	async function saveTheme(theme) {
		await setHouseTheme({ data: { theme } });
		replaceData({
			...dataRef.current,
			house: {
				...dataRef.current.house,
				theme
			}
		});
	}
	async function openGroup(houseId) {
		await switchGroup({ data: { houseId } });
		await refresh();
	}
	async function submitLeaveGroup() {
		await leaveGroup();
		await refresh();
	}
	async function saveHouseName(name) {
		const saved = await setHouseName({ data: { name } });
		replaceData({
			...dataRef.current,
			house: {
				...dataRef.current.house,
				name: saved.name
			}
		});
	}
	async function saveHouseCode(code) {
		const saved = await setHouseCode({ data: { code } });
		replaceData({
			...dataRef.current,
			house: {
				...dataRef.current.house,
				code: saved.code
			}
		});
	}
	async function saveHouseAvatar(image) {
		const saved = await setHouseAvatar({ data: { image } });
		replaceData({
			...dataRef.current,
			house: {
				...dataRef.current.house,
				avatar: saved.image
			}
		});
	}
	async function saveHistory(visibility, viewerIds) {
		const saved = await setHistoryVisibility({ data: {
			visibility,
			viewerIds
		} });
		replaceData({
			...dataRef.current,
			me: {
				...dataRef.current.me,
				historyVisibility: saved.visibility,
				historyViewerIds: saved.viewerIds
			}
		});
	}
	async function submitRenameAccount(accountName) {
		const saved = await renameAccount({ data: { accountName } });
		replaceData({
			...dataRef.current,
			me: {
				...dataRef.current.me,
				accountName: saved.accountName
			}
		});
	}
	return {
		loading,
		offline,
		syncing,
		error,
		setError,
		me: data.me,
		members: data.members,
		categories: data.categories,
		todos: data.todos,
		notices: data.notices,
		house: data.house,
		vapidPublicKey: data.vapidPublicKey,
		locked: data.locked,
		needsGroup: data.needsGroup,
		pendingJoin: data.pendingJoin,
		joinRequests: data.joinRequests,
		groups: data.groups,
		pending: outbox.length,
		refresh,
		submitCreate,
		submitUpdate,
		submitToggle,
		submitDelete,
		submitReact,
		submitComment,
		submitDeleteComment,
		submitCategory,
		removeCategory,
		changeRole,
		changePerms,
		saveSettings,
		changeDisabled,
		markRead,
		submitRename,
		submitDeleteAccount,
		submitSavePassword,
		submitLoadMember,
		submitDeleteMember,
		createGroup,
		askJoin,
		stopJoin,
		reviewJoin,
		saveAvatar,
		saveNotifyJoins,
		savePolicy,
		saveTheme,
		openGroup,
		submitLeaveGroup,
		saveHouseName,
		saveHouseCode,
		saveHouseAvatar,
		saveHistory,
		submitRenameAccount
	};
}
function CommentSheet({ todo, meId, isAdmin, onClose, onSend, onDelete }) {
	const [items, setItems] = (0, import_react.useState)([]);
	const [body, setBody] = (0, import_react.useState)("");
	const [image, setImage] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let alive = true;
		setLoading(true);
		listComments({ data: { todoId: todo.id } }).then((next) => {
			if (alive) setItems(next);
		}).catch((caught) => {
			if (alive) setError(errMsg(caught));
		}).finally(() => {
			if (alive) setLoading(false);
		});
		return () => {
			alive = false;
		};
	}, [todo.id]);
	async function send(event) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 flex items-end justify-center bg-ink/40 md:items-center md:p-6",
		role: "presentation",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "comment-title",
			className: "sheet-in flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-surface shadow-card md:max-w-md md:rounded-3xl",
			onClick: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 px-5 pt-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "comment-title",
							className: "text-lg font-semibold",
							children: "Bình luận"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm text-muted",
							children: todo.title
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Đóng",
						onClick: onClose,
						className: "grid size-11 place-items-center rounded-2xl hover:bg-paper",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4",
					children: [
						loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Đang mở lời nhắn…"
						}) : null,
						!loading && items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-2xl bg-paper px-4 py-6 text-center text-sm text-muted",
							children: "Chưa có lời nhắn. Nhắc, hỗ trợ hoặc góp ý cho việc này."
						}) : null,
						items.map((item) => {
							const canDelete = item.userId === meId || isAdmin;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-2xl bg-paper px-3 py-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold",
											children: item.authorName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted",
											children: formatWhen(item.createdAt)
										})]
									}),
									item.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm whitespace-pre-wrap",
										children: item.body
									}) : null,
									item.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: item.image,
										alt: "",
										loading: "lazy",
										decoding: "async",
										className: "mt-2 h-40 w-full rounded-2xl object-cover"
									}) : null,
									canDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "mt-2 text-sm text-clay",
										onClick: () => {
											onDelete(item.id).then(() => setItems((current) => current.filter((row) => row.id !== item.id))).catch((caught) => setError(errMsg(caught)));
										},
										children: "Xóa"
									}) : null
								]
							}, item.id);
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-3 border-t border-line px-5 py-4",
					onSubmit: (event) => void send(event),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-20 w-full rounded-2xl border border-line bg-surface px-3 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-sage",
							value: body,
							onChange: (event) => setBody(event.target.value),
							maxLength: 500,
							placeholder: "Nhắc, hỗ trợ hoặc góp ý…"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoField, {
							image,
							onChange: setImage,
							label: "Thêm ảnh"
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-clay",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "h-12 w-full rounded-2xl bg-sage text-base font-semibold text-surface disabled:opacity-60",
							children: busy ? "Đang gửi…" : "Gửi lời nhắn"
						})
					]
				})
			]
		})
	});
}
function handles(todo, meId) {
	return todo.userId === meId || Boolean(todo.assignAll) || (todo.assigneeIds ?? []).includes(meId);
}
function boardStats(todos, meId, range, now = /* @__PURE__ */ new Date(), custom) {
	let start = rangeStartMs(range, now);
	let end = null;
	if (custom && (custom.from || custom.to)) {
		let from = custom.from;
		let to = custom.to;
		if (from && to && from > to) {
			const swap = from;
			from = to;
			to = swap;
		}
		start = from ? vnDayStartMs(from) : null;
		end = to ? vnDayEndMs(to) : null;
	}
	const inWindow = (iso) => {
		if (!iso) return false;
		const time = new Date(iso).getTime();
		if (Number.isNaN(time)) return false;
		if (start != null && time < start) return false;
		if (end != null && time > end) return false;
		return true;
	};
	const map = /* @__PURE__ */ new Map();
	const ensure = (todo) => {
		const row = map.get(todo.userId) ?? {
			userId: todo.userId,
			displayName: todo.authorName,
			created: 0,
			completed: 0
		};
		map.set(todo.userId, row);
		return row;
	};
	let mineOpen = 0;
	let mineDone = 0;
	let minePrivateOpen = 0;
	let minePrivateDone = 0;
	for (const todo of todos) {
		const created = inWindow(todo.createdAt);
		const completed = todo.done && inWindow(todo.completedAt);
		if (handles(todo, meId)) {
			if (!todo.done && created) {
				mineOpen += 1;
				if (todo.visibility === "private") minePrivateOpen += 1;
			}
			if (completed) {
				mineDone += 1;
				if (todo.visibility === "private") minePrivateDone += 1;
			}
		}
		if (todo.visibility !== "public") continue;
		const row = ensure(todo);
		if (created) row.created += 1;
		if (completed) row.completed += 1;
	}
	return {
		family: [...map.values()].sort((a, b) => b.created - a.created || a.displayName.localeCompare(b.displayName, "vi")),
		mineOpen,
		mineDone,
		minePrivateOpen,
		minePrivateDone
	};
}
function leaders(rows, key) {
	const max = rows.reduce((n, row) => Math.max(n, row[key]), 0);
	if (max <= 0) return [];
	return rows.filter((row) => row[key] === max);
}
var TodoCard = (0, import_react.memo)(function TodoCard({ todo, meId, meRole, members, onToggle, onReact, onEdit, onComments }) {
	const today = vnToday();
	const dueTime = todo.dueTime ?? null;
	const due = dueLabel(todo.dueAt, todo.done, today, dueTime);
	const overdue = isOverdue({
		done: todo.done,
		dueAt: todo.dueAt,
		dueTime
	});
	const mine = todo.userId === meId;
	const canComplete = mine || meRole === "leader" || Boolean(todo.assignAll) || (todo.assigneeIds ?? []).includes(meId);
	const crew = todo.assignAll ? "Cả nhóm cùng làm" : (todo.assigneeIds ?? []).map((id) => members.find((member) => member.userId === id)?.displayName).filter((name) => Boolean(name)).join(", ");
	const comments = todo.commentCount ?? 0;
	const counts = /* @__PURE__ */ new Map();
	for (const reaction of todo.reactions) counts.set(reaction.emoji, (counts.get(reaction.emoji) ?? 0) + 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		id: `todo-${todo.id}`,
		className: "todo-card overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-1.5 shrink-0",
				style: { backgroundColor: todo.categoryColor ?? "var(--color-line)" },
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 text-xs text-muted",
									children: [
										todo.categoryName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-sage-soft px-2 py-0.5 font-medium text-sage",
											children: todo.categoryName
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chưa phân loại" }),
										todo.visibility === "private" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
												className: "size-3",
												"aria-hidden": "true"
											}), " Riêng tư"]
										}) : null,
										todo.visibility === "limited" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Một số người" }) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatWhen(todo.createdAt) })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: `mt-2 text-lg font-semibold leading-snug ${todo.done ? "text-muted line-through" : "text-ink"}`,
									children: todo.title
								}),
								todo.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 line-clamp-3 text-sm text-muted",
									children: todo.body
								}) : null,
								todo.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: todo.image,
									alt: "",
									loading: "lazy",
									decoding: "async",
									className: "mt-2 h-40 w-full rounded-2xl object-cover"
								}) : null,
								due ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: `mt-2 text-sm font-medium ${overdue ? "text-clay" : "text-muted"}`,
									children: due
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-ink",
									children: todo.authorName
								}),
								todo.assignAll ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: "Cả nhóm cùng làm"
								}) : null,
								!todo.assignAll && crew ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted",
									children: ["Cùng làm: ", crew]
								}) : null
							]
						}), canComplete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": todo.done ? "Mở lại việc" : "Đánh dấu xong",
							"aria-pressed": todo.done,
							onClick: () => onToggle(todo.id),
							className: `grid size-11 shrink-0 place-items-center rounded-2xl ${todo.done ? "bg-sage text-surface" : "bg-paper text-sage ring-1 ring-line"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "size-5",
								strokeWidth: 2.5
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							title: "Chỉ người tạo, người được giao hoặc nhóm trưởng đánh dấu xong",
							"aria-label": todo.done ? "Đã xong" : "Chỉ người tạo, người được giao hoặc nhóm trưởng đánh dấu xong",
							className: `grid size-11 shrink-0 place-items-center rounded-2xl ${todo.done ? "bg-sage text-surface" : "bg-paper text-muted ring-1 ring-line"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "size-5",
								strokeWidth: 2.5
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex min-w-0 flex-1 flex-wrap gap-1",
							children: REACTIONS.map((emoji) => {
								const count = counts.get(emoji) ?? 0;
								const active = todo.reactions.some((reaction) => reaction.userId === meId && reaction.emoji === emoji);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-label": `Thả ${emoji}`,
									"aria-pressed": active,
									onClick: () => onReact(todo.id, emoji),
									className: `h-9 rounded-full px-2 text-sm ${active ? "bg-sage-soft" : "bg-paper"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: emoji
									}), count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-1 text-xs text-muted",
										children: count
									}) : null]
								}, emoji);
							})
						}), mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Sửa việc",
							onClick: () => onEdit(todo),
							className: "grid size-10 shrink-0 place-items-center rounded-2xl text-muted hover:bg-paper",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-4" })
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onComments(todo),
						className: "mt-3 inline-flex h-10 items-center gap-2 rounded-2xl bg-paper px-3 text-sm text-ink",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "size-4 text-sage" }),
							"Bình luận",
							comments > 0 ? ` · ${comments}` : ""
						]
					})
				]
			})]
		})
	});
}, sameCard);
function sameCard(prev, next) {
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
var RANGES = [
	{
		id: "day",
		label: "Hôm nay"
	},
	{
		id: "week",
		label: "Tuần"
	},
	{
		id: "month",
		label: "Tháng"
	},
	{
		id: "quarter",
		label: "3 tháng"
	},
	{
		id: "all",
		label: "Tất cả"
	}
];
function TodoList({ todos, meId, meRole, members, emptyTitle, emptyBody, onToggle, onReact, onEdit, onComments }) {
	if (todos.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-3xl bg-surface px-5 py-10 text-center shadow-card ring-1 ring-line",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-lg font-semibold",
			children: emptyTitle
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: emptyBody
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: todos.map((todo) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodoCard, {
			todo,
			meId,
			meRole,
			members,
			onToggle,
			onReact,
			onEdit,
			onComments
		}, todo.id))
	});
}
function DueStrip({ todos }) {
	const today = vnToday();
	const due = todos.filter((todo) => !todo.done && todo.dueAt && todo.dueAt <= today);
	if (due.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-3xl bg-clay-soft px-4 py-3 text-sm text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "font-semibold text-clay",
			children: [due.length, " việc đến hạn hoặc quá hạn"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-1 space-y-1",
			children: due.slice(0, 3).map((todo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [todo.title, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-muted",
				children: [" · ", dueLabel(todo.dueAt, false, today, todo.dueTime ?? null)]
			})] }, todo.id))
		})]
	});
}
function FamilyChart({ data }) {
	const [charts, setCharts] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let alive = true;
		import("../_libs/recharts+[...].mjs").then((n) => n.t).then((loaded) => {
			if (alive) setCharts(loaded);
		});
		return () => {
			alive = false;
		};
	}, []);
	if (!charts) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "grid h-full place-items-center text-sm text-muted",
		children: "Đang vẽ biểu đồ…"
	});
	const { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } = charts;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
		width: "100%",
		height: "100%",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
			data,
			barGap: 4,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
					dataKey: "name",
					tick: {
						fill: "var(--color-muted)",
						fontSize: 12
					},
					interval: 0,
					tickFormatter: (value) => value.length > 8 ? `${value.slice(0, 7)}…` : value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
					allowDecimals: false,
					width: 28,
					tick: {
						fill: "var(--color-muted)",
						fontSize: 12
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { cursor: { fill: "var(--color-paper)" } }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					dataKey: "Đăng",
					fill: "var(--color-sage)",
					radius: [
						6,
						6,
						0,
						0
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					dataKey: "Xong",
					fill: "var(--color-clay)",
					radius: [
						6,
						6,
						0,
						0
					]
				})
			]
		})
	});
}
function StatsPanel({ family, seeRanking }) {
	const [range, setRange] = (0, import_react.useState)("week");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const custom = Boolean(from || to);
	const stats = boardStats(family.todos, family.me.userId, range, /* @__PURE__ */ new Date(), {
		from: from || null,
		to: to || null
	});
	const topCreated = leaders(stats.family, "created");
	const topDone = leaders(stats.family, "completed");
	const chart = stats.family.map((row) => ({
		name: row.displayName,
		Đăng: row.created,
		Xong: row.completed
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "swipe-row",
				children: RANGES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
					active: !custom && range === item.id,
					onClick: () => {
						setRange(item.id);
						setFrom("");
						setTo("");
					},
					children: item.label
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Từ ngày",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: fieldClass,
						type: "date",
						"aria-label": "Từ ngày",
						value: from,
						onChange: (event) => setFrom(event.target.value)
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Đến ngày",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: fieldClass,
						type: "date",
						"aria-label": "Đến ngày",
						value: to,
						onChange: (event) => setTo(event.target.value)
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Chọn từ ngày đến ngày để xem đúng khoảng đó. Để trống thì dùng mốc phía trên."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Công việc đang có"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-3xl font-semibold",
							children: stats.mineOpen
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: ["Riêng tư: ", stats.minePrivateOpen]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-3xl bg-sage p-4 text-surface shadow-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-sage-soft",
							children: "Công việc đã xong"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-3xl font-semibold",
							children: stats.mineDone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-sage-soft",
							children: ["Riêng tư: ", stats.minePrivateDone]
						})
					]
				})]
			}),
			seeRanking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Cả nhóm — chỉ tính việc công khai"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: "Đăng nhiều nhất: "
						}), topCreated.length ? topCreated.map((row) => `${row.displayName} (${row.created})`).join(", ") : "Chưa có"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: "Xong nhiều nhất: "
						}), topDone.length ? topDone.map((row) => `${row.displayName} (${row.completed})`).join(", ") : "Chưa có"]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Theo từng người"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 h-56",
					children: chart.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FamilyChart, { data: chart }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "grid h-full place-items-center text-sm text-muted",
						children: "Chưa có việc công khai trong kỳ này."
					})
				})]
			})] }) : null
		]
	});
}
function CategoriesPanel({ family }) {
	const [name, setName] = (0, import_react.useState)("");
	const [color, setColor] = (0, import_react.useState)(CATEGORY_COLORS[0]);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [confirmId, setConfirmId] = (0, import_react.useState)(null);
	const canManage = allowed(family.me, family.house.settings, "manageCategories");
	async function save() {
		setError(null);
		try {
			await family.submitCategory({
				id: editing?.id ?? null,
				name,
				color
			});
			setName("");
			setEditing(null);
			setColor(CATEGORY_COLORS[0]);
		} catch (caught) {
			setError(errMsg(caught));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
			onSubmit: (event) => {
				event.preventDefault();
				save();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: editing ? "Sửa danh mục" : "Thêm danh mục",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: fieldClass,
						value: name,
						onChange: (event) => setName(event.target.value),
						placeholder: "Tên danh mục",
						maxLength: 30,
						required: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: CATEGORY_COLORS.map((swatch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Chọn màu ${swatch}`,
						onClick: () => setColor(swatch),
						className: `size-11 rounded-2xl ring-2 ring-offset-2 ring-offset-surface ${color === swatch ? "ring-ink" : "ring-transparent"}`,
						style: { backgroundColor: swatch }
					}, swatch))
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-clay",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "h-11 flex-1 rounded-2xl bg-sage font-semibold text-surface",
						children: editing ? "Lưu" : "Thêm"
					}), editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-2xl px-4 text-sm text-muted",
						onClick: () => {
							setEditing(null);
							setName("");
						},
						children: "Hủy"
					}) : null]
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Chỉ nhóm trưởng hoặc nhóm phó được cấp quyền mới thêm mục."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: family.categories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-3 rounded-3xl bg-surface px-4 py-3 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "size-4 rounded-full",
						style: { backgroundColor: category.color }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 flex-1 truncate font-medium",
						children: category.name
					}),
					canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-10 rounded-xl px-2 text-sm text-sage",
						onClick: () => {
							setEditing(category);
							setName(category.name);
							setColor(category.color);
						},
						children: "Sửa"
					}), confirmId === category.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-10 rounded-xl px-2 text-sm text-clay",
						onClick: () => {
							family.removeCategory(category.id).catch((caught) => setError(errMsg(caught)));
							setConfirmId(null);
						},
						children: "Xóa hẳn"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-10 rounded-xl px-2 text-sm text-muted",
						onClick: () => setConfirmId(category.id),
						children: "Xóa"
					})] }) : null
				]
			}, category.id))
		})]
	});
}
function NoticePanel({ notices, onClose, onOpen }) {
	const [bucket, setBucket] = (0, import_react.useState)("all");
	const work = (kind) => kind === "assigned" || kind === "assigned_edit";
	const talk = (kind) => kind === "comment";
	const shown = notices.filter((notice) => bucket === "work" ? work(notice.kind) : bucket === "talk" ? talk(notice.kind) : true);
	const tabs = [
		{
			id: "all",
			label: "Tất cả",
			count: notices.length
		},
		{
			id: "work",
			label: "Việc được giao",
			count: notices.filter((notice) => work(notice.kind)).length
		},
		{
			id: "talk",
			label: "Bình luận",
			count: notices.filter((notice) => talk(notice.kind)).length
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-30 bg-ink/40",
		onClick: onClose,
		role: "presentation",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-label": "Thông báo",
			className: "absolute inset-x-0 top-0 mx-auto max-h-[70dvh] max-w-lg overflow-y-auto rounded-b-3xl bg-surface p-4 shadow-card",
			onClick: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Thông báo"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "h-10 rounded-xl px-3 text-sm text-muted",
						children: "Đóng"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "swipe-row mb-3",
					children: tabs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Chip, {
						active: bucket === item.id,
						onClick: () => setBucket(item.id),
						children: [
							item.label,
							" · ",
							item.count
						]
					}, item.id))
				}),
				shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-6 text-center text-sm text-muted",
					children: "Chưa có thông báo trong mục này."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: shown.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !notice.todoId && notice.kind !== "join_request",
						onClick: () => onOpen(notice),
						className: "w-full rounded-2xl bg-paper px-3 py-3 text-left disabled:opacity-70",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: notice.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: notice.body
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted",
								children: formatWhen(notice.createdAt)
							})
						]
					}) }, notice.id))
				})
			]
		})
	});
}
var deferred = null;
var listeners = /* @__PURE__ */ new Set();
if (typeof window !== "undefined") window.addEventListener("beforeinstallprompt", (event) => {
	event.preventDefault();
	deferred = event;
	listeners.forEach((fn) => fn());
});
function onInstallReady(listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
function canInstall() {
	return deferred != null;
}
function isStandalone() {
	if (typeof window === "undefined") return false;
	const nav = navigator;
	return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}
async function promptInstall() {
	if (!deferred) return false;
	await deferred.prompt();
	const choice = await deferred.userChoice;
	deferred = null;
	listeners.forEach((fn) => fn());
	return choice.outcome === "accepted";
}
function urlBase64ToUint8Array(base64) {
	const normalized = (base64 + "=".repeat((4 - base64.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/");
	const raw = atob(normalized);
	const out = new Uint8Array(raw.length);
	for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
	return out;
}
async function enablePush(publicKey) {
	if (typeof window === "undefined" || !("Notification" in window)) throw new Error("Máy này không hiện được thông báo.");
	if (!("serviceWorker" in navigator) || !("PushManager" in window)) throw new Error("Hãy cài app lên màn hình chính rồi bật thông báo lại.");
	if (await Notification.requestPermission() !== "granted") throw new Error("Bạn chưa cho phép thông báo.");
	if (!publicKey) throw new Error("Máy chủ chưa sẵn sàng gửi thông báo. Thử lại sau.");
	const registration = await navigator.serviceWorker.register("/sw.js");
	const json = (await registration.pushManager.getSubscription() ?? await registration.pushManager.subscribe({
		userVisibleOnly: true,
		applicationServerKey: urlBase64ToUint8Array(publicKey)
	})).toJSON();
	if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) throw new Error("Không đăng ký được thông báo trên máy này.");
	await savePushSubscription({ data: {
		endpoint: json.endpoint,
		p256dh: json.keys.p256dh,
		auth: json.keys.auth
	} });
}
var BEARER_KEY = "grok-auth.bearer-token";
async function changePassword(currentPassword, newPassword) {
	const token = typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(BEARER_KEY);
	const response = await fetch("/api/auth/change-password", {
		method: "POST",
		credentials: "include",
		headers: {
			"content-type": "application/json",
			...token ? { authorization: `Bearer ${token}` } : {}
		},
		body: JSON.stringify({
			currentPassword,
			newPassword,
			revokeOtherSessions: false
		})
	});
	const text = await response.text();
	let json = {};
	try {
		json = text ? JSON.parse(text) : {};
	} catch {
		json = {};
	}
	if (!response.ok) {
		const message = json.message ?? "";
		if (/password/i.test(message) && /invalid|incorrect|wrong/i.test(message)) throw new Error("Mật khẩu hiện tại không đúng.");
		if (/short|length/i.test(message)) throw new Error("Mật khẩu mới cần từ 8 ký tự.");
		throw new Error(message || "Không đổi được mật khẩu.");
	}
}
function GroupPanel({ family }) {
	const [view, setView] = (0, import_react.useState)("home");
	const [memberId, setMemberId] = (0, import_react.useState)(null);
	if (memberId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberView, {
		family,
		userId: memberId,
		onBack: () => setMemberId(null)
	});
	if (view === "members") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MembersPage, {
		family,
		onBack: () => setView("home"),
		onMember: setMemberId
	});
	if (view === "settings") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupSettingsView, {
		family,
		onBack: () => setView("home")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupHome, {
		family,
		onMembers: () => setView("members"),
		onSettings: () => setView("settings")
	});
}
function AccountScreen({ family, onClose }) {
	const [view, setView] = (0, import_react.useState)("menu");
	if (view === "look") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenWrap, {
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookView, { onBack: () => setView("menu") })
	});
	if (view === "profile") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenWrap, {
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountProfile, {
			family,
			onBack: () => setView("menu")
		})
	});
	if (view === "password") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenWrap, {
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordView, {
			family,
			onBack: () => setView("menu")
		})
	});
	if (view === "delete") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenWrap, {
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeleteView, {
			family,
			onBack: () => setView("menu")
		})
	});
	if (view === "notify") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenWrap, {
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotifyView, {
			family,
			onBack: () => setView("menu")
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenWrap, {
		onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountMenu, {
			family,
			onOpen: setView
		})
	});
}
function ScreenWrap({ children, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 overflow-y-auto bg-paper",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 pt-4 pb-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				className: "mb-3 text-sm font-medium text-sage",
				children: "Đóng"
			}), children]
		})
	});
}
function AccountMenu({ family, onOpen }) {
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const rows = [
		{
			id: "profile",
			label: "Sửa tài khoản",
			hint: "Họ tên và ảnh đại diện",
			icon: UserRound
		},
		{
			id: "password",
			label: "Đổi mật khẩu",
			hint: "Mật khẩu mới từ 8 ký tự",
			icon: KeyRound
		},
		{
			id: "look",
			label: "Đổi giao diện",
			hint: "Màu của riêng bạn trên máy này",
			icon: Palette
		},
		{
			id: "notify",
			label: "Cài đặt thông báo",
			hint: "Thông báo trên máy này",
			icon: Bell
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
					name: family.me.accountName || family.me.displayName,
					avatar: family.me.avatar,
					round: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Tài khoản"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: family.me.accountName || family.me.displayName
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line",
				children: rows.map((row) => {
					const Icon = row.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "border-t border-line first:border-t-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpen(row.id),
							className: "flex w-full items-center gap-3 px-4 py-3 text-left",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5 shrink-0 text-sage" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-medium",
										children: row.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm text-muted",
										children: row.hint
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-muted" })
							]
						})
					}, row.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onOpen("delete"),
				className: "flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-clay-soft font-medium text-clay",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), "Xóa tài khoản"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					lockRemember();
					signOut("/login").catch(() => setSigningOut(false));
				},
				className: "flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium ring-1 ring-line disabled:opacity-60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" }), signingOut ? "Đang thoát…" : "Đăng xuất"]
			})
		]
	});
}
function rankMember(role) {
	if (role === "leader") return 0;
	if (role === "deputy") return 1;
	return 2;
}
function sortedMembers(family) {
	return family.members.slice().sort((a, b) => {
		const rank = rankMember(a.role) - rankMember(b.role);
		if (rank !== 0) return rank;
		return a.displayName.localeCompare(b.displayName, "vi");
	});
}
function GroupHome({ family, onMembers, onSettings }) {
	const [name, setName] = (0, import_react.useState)(family.me.displayName);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [leaveAsk, setLeaveAsk] = (0, import_react.useState)(false);
	const canReview = family.me.role === "leader" || family.me.role === "deputy" && allowed(family.me, family.house.settings, "approveMembers");
	(0, import_react.useEffect)(() => {
		setName(family.me.displayName);
	}, [family.me.displayName, family.me.houseId]);
	async function saveName(event) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "flex items-center gap-3 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
					name: family.house.name || "Nhóm",
					avatar: family.house.avatar,
					round: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-lg font-semibold",
						children: family.house.name || "Nhóm"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							roleLabel(family.me.role),
							" · mã ",
							family.house.code || "—"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				onSubmit: (event) => void saveName(event),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Cách xưng hô trong nhóm này",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: fieldClass,
							value: name,
							onChange: (event) => setName(event.target.value),
							maxLength: 24,
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Tên này chỉ dùng trong nhóm hiện tại. Họ tên tài khoản nằm ở bánh răng."
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-clay",
						children: error
					}) : null,
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-sage",
						children: note
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "mt-3 h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface disabled:opacity-60",
						children: busy ? "Đang lưu…" : "Lưu xưng hô"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onMembers,
				className: "flex w-full items-center justify-between rounded-3xl bg-surface px-4 py-4 text-left shadow-card ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-semibold",
					children: "Xem thành viên"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm text-muted",
					children: "Nhóm trưởng, nhóm phó, rồi theo tên"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-sage-soft px-3 py-1 text-sm font-semibold text-sage",
					children: family.members.length
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-pressed": family.me.notifyJoins,
				onClick: () => {
					family.saveNotifyJoins(!family.me.notifyJoins).catch((caught) => setError(errMsg(caught)));
				},
				className: "flex w-full items-center justify-between rounded-3xl bg-surface px-4 py-4 text-left shadow-card ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-semibold",
					children: "Thông báo của nhóm này"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm text-muted",
					children: "Báo khi có người mới vào nhóm"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-2 py-1 text-xs font-medium ${family.me.notifyJoins ? "bg-sage-soft text-sage" : "bg-paper text-muted"}`,
					children: family.me.notifyJoins ? "Bật" : "Tắt"
				})]
			}),
			canReview && family.joinRequests.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				id: "join-requests",
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Xin vào nhóm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2",
					children: family.joinRequests.map((request) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-paper px-3 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: request.displayName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: formatWhen(request.createdAt)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void family.reviewJoin(request.id, true).catch((caught) => setError(errMsg(caught))),
									className: "h-10 flex-1 rounded-xl bg-sage text-sm font-medium text-surface",
									children: "Duyệt"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void family.reviewJoin(request.id, false).catch((caught) => setError(errMsg(caught))),
									className: "h-10 flex-1 rounded-xl bg-surface text-sm font-medium text-clay ring-1 ring-line",
									children: "Từ chối"
								})]
							})
						]
					}, request.id))
				})]
			}) : null,
			managesGroup(family.me) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onSettings,
				className: "flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" }), "Cài đặt nhóm"]
			}) : null,
			leaveAsk ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-clay-soft p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [
						"Rời nhóm ",
						family.house.name,
						"? Việc bạn đã tạo vẫn ở lại nhóm. Nếu bạn là nhóm trưởng duy nhất và nhóm còn người khác, hãy trao quyền trước."
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 flex-1 rounded-2xl bg-clay text-sm font-medium text-surface",
						onClick: () => {
							family.submitLeaveGroup().catch((caught) => {
								setError(errMsg(caught));
								setLeaveAsk(false);
							});
						},
						children: "Rời nhóm"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 flex-1 rounded-2xl bg-surface text-sm",
						onClick: () => setLeaveAsk(false),
						children: "Ở lại"
					})]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setLeaveAsk(true),
				className: "flex h-12 w-full items-center justify-center rounded-2xl bg-clay-soft font-medium text-clay",
				children: "Rời nhóm"
			})
		]
	});
}
function MembersPage({ family, onBack, onMember }) {
	const members = sortedMembers(family);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
		title: "Thành viên",
		onBack
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-2",
		children: members.map((member) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onMember(member.userId),
			className: "flex w-full items-center gap-3 rounded-3xl bg-surface px-3 py-3 text-left shadow-card ring-1 ring-line",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
					name: member.displayName,
					avatar: member.avatar,
					className: "size-10",
					round: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block font-medium",
						children: [member.displayName, member.userId === family.me.userId ? " · bạn" : ""]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-sm text-muted",
						children: [roleLabel(member.role), member.disabled ? " · đã khóa" : ""]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-muted" })
			]
		}) }, member.userId))
	})] });
}
function GroupSettingsView({ family, onBack }) {
	const [name, setName] = (0, import_react.useState)(family.house.name);
	const [code, setCode] = (0, import_react.useState)(family.house.code);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [copied, setCopied] = (0, import_react.useState)(false);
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
				title: "Cài đặt nhóm",
				onBack
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
								name: name || family.house.name,
								avatar: family.house.avatar,
								round: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm font-medium text-sage",
								children: ["Ảnh đại diện nhóm", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/*",
									className: "hidden",
									onChange: (event) => {
										const file = event.target.files?.[0];
										event.target.value = "";
										if (!file) return;
										fileToPhoto(file).then((image) => family.saveHouseAvatar(image)).then(() => setNote("Đã lưu ảnh nhóm.")).catch((caught) => setError(errMsg(caught)));
									}
								})]
							}),
							family.house.avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-sm text-muted",
								onClick: () => void family.saveHouseAvatar(null),
								children: "Bỏ ảnh"
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Tên nhóm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: fieldClass,
							value: name,
							onChange: (event) => setName(event.target.value),
							maxLength: 40
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-3 h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface",
						onClick: () => {
							setError(null);
							family.saveHouseName(name).then(() => setNote("Đã lưu tên nhóm.")).catch((caught) => setError(errMsg(caught)));
						},
						children: "Lưu tên"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Mã nhóm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: code,
									onChange: (event) => setCode(event.target.value.toUpperCase()),
									maxLength: 8
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "Tên nhóm được trùng. Mã thì không. Hai nhóm không thể dùng cùng một mã."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface",
									onClick: () => {
										setError(null);
										family.saveHouseCode(code).then(() => setNote("Đã đổi mã nhóm.")).catch((caught) => setError(errMsg(caught)));
									},
									children: "Lưu mã"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void copyCode(),
									className: "flex h-11 items-center gap-2 rounded-2xl bg-sage-soft px-4 text-sm font-medium text-sage",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), copied ? "Đã chép" : "Sao chép"]
								})]
							})
						]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-clay",
						children: error
					}) : null,
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-sage",
						children: note
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupRules, { family })
		]
	});
}
function BackBar({ title, onBack }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-3 flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: onBack,
			className: "grid size-11 place-items-center rounded-2xl bg-surface ring-1 ring-line",
			"aria-label": "Quay lại",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-5" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-lg font-semibold",
			children: title
		})]
	});
}
function GroupRules({ family }) {
	const [error, setError] = (0, import_react.useState)(null);
	const settings = family.house.settings;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Quyền trong nhóm"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Áp dụng cho thành viên. Nhóm trưởng luôn xem và làm được. Nhóm phó theo quyền bạn bật riêng cho từng người."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 space-y-2",
				children: SETTING_FIELDS.map((field) => {
					const on = settings[field.key];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-pressed": on,
						onClick: () => {
							setError(null);
							family.saveSettings({
								...settings,
								[field.key]: !on
							}).catch((caught) => setError(errMsg(caught)));
						},
						className: "flex w-full items-start justify-between gap-3 rounded-2xl bg-paper px-3 py-3 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-medium",
							children: field.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted",
							children: field.hint
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `shrink-0 rounded-full px-2 py-1 text-xs font-medium ${on ? "bg-sage-soft text-sage" : "bg-surface text-muted"}`,
							children: on ? "Bật" : "Ẩn"
						})]
					}, field.key);
				})
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-clay",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: "Cách vào nhóm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void family.savePolicy("open").catch((caught) => setError(errMsg(caught))),
						className: `w-full rounded-2xl px-3 py-3 text-left ring-1 ${family.house.joinPolicy === "open" ? "bg-sage-soft ring-sage" : "ring-line"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-medium",
							children: "Công khai"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted",
							children: "Ai có mã cũng vào được."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void family.savePolicy("approval").catch((caught) => setError(errMsg(caught))),
						className: `w-full rounded-2xl px-3 py-3 text-left ring-1 ${family.house.joinPolicy === "approval" ? "bg-sage-soft ring-sage" : "ring-line"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-medium",
							children: "Riêng tư, cần duyệt"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted",
							children: "Bạn hoặc nhóm phó được cấp quyền nhận thông báo để nhận hoặc từ chối."
						})]
					})
				]
			})
		]
	});
}
function LookView({ onBack }) {
	const [theme, setTheme] = (0, import_react.useState)(readTheme());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
			title: "Giao diện",
			onBack
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-3 text-sm text-muted",
			children: "Màu này chỉ đổi trên máy của bạn, không đổi màu của cả nhóm."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 gap-3",
			children: THEMES.map((item) => {
				const active = theme === item.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						applyTheme(item.id);
						setTheme(item.id);
					},
					className: `rounded-3xl bg-surface p-4 text-left shadow-card ring-2 ${active ? "ring-sage" : "ring-line"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `mb-3 block size-8 rounded-full ${item.pick}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: item.label
					})]
				}, item.id);
			})
		})
	] });
}
function NotifyView({ family, onBack }) {
	const [note, setNote] = (0, import_react.useState)(null);
	const [notifyOn, setNotifyOn] = (0, import_react.useState)(typeof Notification !== "undefined" && Notification.permission === "granted");
	const [installReady, setInstallReady] = (0, import_react.useState)(canInstall);
	const [installed, setInstalled] = (0, import_react.useState)(isStandalone);
	(0, import_react.useEffect)(() => onInstallReady(() => setInstallReady(canInstall())), []);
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
				title: "Thông báo",
				onBack
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-4 text-sage" }), "Thông báo trên máy"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Bật để việc mới hiện cả khi app đang tắt. Trên iPhone, hãy cài lên màn hình chính trước."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void askNotify(),
						className: "mt-3 h-11 rounded-2xl bg-sage-soft px-4 text-sm font-medium text-sage",
						children: notifyOn ? "Thông báo đang bật" : "Bật thông báo"
					}),
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: note
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-4 text-sage" }), "Cài trên điện thoại"]
					}),
					installed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm font-medium text-sage",
						children: "App đang chạy từ màn hình chính."
					}) : null,
					installReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							promptInstall().then((accepted) => {
								setInstalled(isStandalone() || accepted);
								setInstallReady(canInstall());
							});
						},
						className: "mt-3 h-11 rounded-2xl bg-sage px-4 text-sm font-medium text-surface",
						children: "Cài ứng dụng"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "Android: menu trình duyệt, rồi Cài ứng dụng. iPhone: nút Chia sẻ, rồi Thêm vào Màn hình chính."
					})
				]
			})
		]
	});
}
function AccountProfile({ family, onBack }) {
	const user = useCurrentUser();
	const loginName = emailToName(user?.primaryEmail) ?? "";
	const [name, setName] = (0, import_react.useState)(family.me.accountName || family.me.displayName);
	const [avatar, setAvatar] = (0, import_react.useState)(family.me.avatar);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onSubmit(event) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
		title: "Sửa tài khoản",
		onBack
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
		onSubmit: (event) => void onSubmit(event),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
						name: name || family.me.displayName,
						avatar,
						round: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium text-sage",
						children: ["Đổi ảnh đại diện", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: "image/*",
							className: "hidden",
							onChange: (event) => {
								const file = event.target.files?.[0];
								event.target.value = "";
								if (!file) return;
								fileToPhoto(file).then(async (image) => {
									setAvatar(image);
									await family.saveAvatar(image);
									setNote("Đã lưu ảnh đại diện.");
								}).catch((caught) => setError(errMsg(caught)));
							}
						})]
					}),
					avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm text-muted",
						onClick: () => {
							setAvatar(null);
							family.saveAvatar(null);
						},
						children: "Bỏ ảnh"
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tên đăng nhập",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: fieldClass,
					value: loginName,
					readOnly: true
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Tên đăng nhập không đổi. Cách xưng hô trong từng nhóm nằm ở mục Nhóm."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Họ và tên",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: fieldClass,
						value: name,
						onChange: (event) => setName(event.target.value),
						maxLength: 24,
						required: true
					})
				})
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-clay",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-sage",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: busy,
				className: "mt-4 h-12 w-full rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60",
				children: busy ? "Đang lưu…" : "Lưu"
			})
		]
	})] });
}
function PasswordView({ family, onBack }) {
	const [current, setCurrent] = (0, import_react.useState)("");
	const [next, setNext] = (0, import_react.useState)("");
	const [again, setAgain] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onSubmit(event) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
		title: "Đổi mật khẩu",
		onBack
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "space-y-4 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
		onSubmit: (event) => void onSubmit(event),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecretField, {
				label: "Mật khẩu hiện tại",
				value: current,
				onChange: setCurrent,
				autoComplete: "current-password",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecretField, {
				label: "Mật khẩu mới",
				value: next,
				onChange: setNext,
				autoComplete: "new-password",
				minLength: 8,
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecretField, {
				label: "Nhập lại mật khẩu mới",
				value: again,
				onChange: setAgain,
				autoComplete: "new-password",
				minLength: 8,
				required: true
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-clay",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-sage",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: busy,
				className: "h-12 w-full rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60",
				children: busy ? "Đang đổi…" : "Đổi mật khẩu"
			})
		]
	})] });
}
function DeleteView({ family, onBack }) {
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onSubmit(event) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
		title: "Xóa tài khoản",
		onBack
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
		onSubmit: (event) => void onSubmit(event),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Tài khoản ",
					family.me.displayName,
					" và các việc do bạn tạo sẽ bị xóa. Việc này không hoàn tác."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 flex items-start gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					className: "mt-1 size-4",
					checked: confirm,
					onChange: (event) => setConfirm(event.target.checked)
				}), "Tôi hiểu và muốn xóa tài khoản này."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecretField, {
					label: "Mật khẩu để xác nhận",
					value: password,
					onChange: setPassword,
					autoComplete: "current-password",
					required: true
				})
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-clay",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: busy,
				className: "mt-4 h-12 w-full rounded-2xl bg-clay font-semibold text-surface disabled:opacity-60",
				children: busy ? "Đang xóa…" : "Xóa tài khoản"
			})
		]
	})] });
}
function splitTodos(file) {
	const overdue = file.todos.filter((todo) => isOverdue(todo));
	return {
		open: file.todos.filter((todo) => !todo.done && !isOverdue(todo)),
		done: file.todos.filter((todo) => todo.done),
		overdue
	};
}
function TodoLines({ title, items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
			className: "font-semibold",
			children: [
				title,
				" (",
				items.length,
				")"
			]
		}), items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Không có."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 space-y-2",
			children: items.map((todo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: todo.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-muted",
					children: [todo.visibility === "private" ? " · riêng tư" : todo.visibility === "limited" ? " · một số người" : "", todo.dueAt ? ` · hạn ${todo.dueAt.split("-").reverse().join("/")}${todo.dueTime ? ` ${todo.dueTime}` : ""}` : ""]
				})]
			}, todo.id))
		})]
	});
}
function MemberHistory({ family, file, onBack }) {
	const [query, setQuery] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("all");
	const [range, setRange] = (0, import_react.useState)("all");
	const [visibility, setVisibility] = (0, import_react.useState)(family.me.historyVisibility);
	const [viewers, setViewers] = (0, import_react.useState)(family.me.historyViewerIds);
	const [error, setError] = (0, import_react.useState)(null);
	const [confirmId, setConfirmId] = (0, import_react.useState)(null);
	const mine = file.userId === family.me.userId;
	const canWipe = allowed(family.me, family.house.settings, "deleteHistory");
	const canDeleteOwn = family.house.settings.membersCanDeleteOwnHistory;
	const categories = family.categories;
	const now = Date.now();
	const filtered = file.todos.filter((todo) => {
		if (!todo.done) return false;
		const hay = `${todo.title} ${todo.body}`.toLowerCase();
		if (query.trim() && !hay.includes(query.trim().toLowerCase())) return false;
		if (category !== "all" && todo.categoryId !== category) return false;
		if (range !== "all") {
			const stamp = Date.parse(todo.completedAt || todo.createdAt);
			const days = range === "7" ? 7 : range === "30" ? 30 : 90;
			if (!Number.isFinite(stamp) || now - stamp > days * 864e5) return false;
		}
		return true;
	});
	function canDelete(todo) {
		if (todo.userId === family.me.userId) return canDeleteOwn || canWipe;
		return canWipe;
	}
	if (!file.historyAllowed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
		title: "Lịch sử",
		onBack
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-3xl bg-surface px-4 py-8 text-center text-sm text-muted shadow-card ring-1 ring-line",
		children: "Thành viên này đang ẩn lịch sử. Nhóm trưởng và nhóm phó được cấp quyền vẫn xem được."
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
				title: `Lịch sử · ${file.displayName}`,
				onBack
			}),
			mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: "Ai được xem lịch sử của bạn"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted",
						children: "Nhóm trưởng và nhóm phó được cấp quyền luôn xem được."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 flex flex-wrap gap-2",
						children: [
							["everyone", "Mọi người"],
							["limited", "Một số người"],
							["hidden", "Ẩn"]
						].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setVisibility(id);
								family.saveHistory(id, id === "limited" ? viewers : []).catch((caught) => setError(errMsg(caught)));
							},
							className: `h-9 rounded-full px-3 text-sm ${visibility === id ? "bg-sage text-surface" : "bg-paper ring-1 ring-line"}`,
							children: label
						}, id))
					}),
					visibility === "limited" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-1",
						children: family.members.filter((member) => member.userId !== family.me.userId).map((member) => {
							const on = viewers.includes(member.userId);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "flex w-full items-center justify-between rounded-xl px-2 py-2 text-sm",
								onClick: () => {
									const next = on ? viewers.filter((id) => id !== member.userId) : [...viewers, member.userId];
									setViewers(next);
									family.saveHistory("limited", next).catch((caught) => setError(errMsg(caught)));
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: member.displayName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: on ? "text-sage" : "text-muted",
									children: on ? "Được xem" : "Không"
								})]
							}) }, member.userId);
						})
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-3.5 left-3 size-4 text-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: `${fieldClass} pl-10`,
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Tìm trong lịch sử"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "swipe-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setCategory("all"),
					className: `h-10 shrink-0 rounded-full px-3 text-sm ${category === "all" ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`,
					children: "Mọi mục"
				}), categories.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setCategory(category === item.id ? "all" : item.id),
					className: `h-10 shrink-0 rounded-full px-3 text-sm ${category === item.id ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`,
					children: item.name
				}, item.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "swipe-row",
				children: [
					["all", "Mọi lúc"],
					["7", "7 ngày"],
					["30", "30 ngày"],
					["90", "3 tháng"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setRange(id),
					className: `h-10 shrink-0 rounded-full px-3 text-sm ${range === id ? "bg-sage text-surface" : "bg-surface ring-1 ring-line"}`,
					children: label
				}, id))
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-clay",
				children: error
			}) : null,
			filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-3xl bg-surface px-4 py-8 text-center text-sm text-muted shadow-card ring-1 ring-line",
				children: "Không có việc nào khớp."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: filtered.map((todo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-3xl bg-surface px-4 py-3 shadow-card ring-1 ring-line",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: todo.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [todo.categoryName || "Không mục", todo.completedAt ? ` · ${formatWhen(todo.completedAt)}` : ""]
						}),
						canDelete(todo) ? confirmId === todo.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-2 h-10 rounded-xl px-3 text-sm text-clay",
							onClick: () => {
								family.submitDelete(todo.id).catch((caught) => setError(errMsg(caught)));
								setConfirmId(null);
							},
							children: "Xóa hẳn khỏi lịch sử"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-2 h-10 rounded-xl px-3 text-sm text-muted",
							onClick: () => setConfirmId(todo.id),
							children: "Xóa lịch sử"
						}) : null
					]
				}, todo.id))
			})
		]
	});
}
function MemberView({ family, userId, onBack }) {
	const [file, setFile] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [confirmLeader, setConfirmLeader] = (0, import_react.useState)(false);
	const [confirmResign, setConfirmResign] = (0, import_react.useState)(false);
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	const [showHistory, setShowHistory] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let alive = true;
		family.submitLoadMember(userId).then((next) => {
			if (alive) setFile(next);
		}).catch((caught) => {
			if (alive) setError(errMsg(caught));
		});
		return () => {
			alive = false;
		};
	}, [userId]);
	async function act(work) {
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
	if (!file) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
		title: "Thành viên",
		onBack
	}), error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-clay",
		children: error
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Đang mở hồ sơ…"
	})] });
	const live = family.members.find((member) => member.userId === file.userId);
	const role = live?.role ?? file.role;
	const perms = live?.perms;
	const iAmLeader = family.me.role === "leader";
	const leaderCount = family.members.filter((member) => member.role === "leader").length;
	const other = file.userId !== family.me.userId;
	const canLock = allowed(family.me, family.house.settings, "lockMembers") && other && role !== "leader" && (role !== "deputy" || iAmLeader);
	const { open, overdue } = splitTodos(file);
	if (showHistory) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberHistory, {
		family,
		file,
		onBack: () => setShowHistory(false)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackBar, {
				title: file.displayName,
				onBack
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg font-semibold",
						children: file.displayName
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [roleLabel(role), file.disabled ? " · đã khóa" : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted",
						children: ["Tên tài khoản: ", file.accountName]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl bg-surface p-3 text-center shadow-card ring-1 ring-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-semibold",
							children: open.length
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: "Đang có"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl bg-surface p-3 text-center shadow-card ring-1 ring-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-semibold",
							children: file.doneCount
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: "Đã xong"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl bg-clay-soft p-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-semibold text-clay",
							children: overdue.length
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-clay",
							children: "Quá hạn"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodoLines, {
				title: "Đang có",
				items: open
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodoLines, {
				title: "Quá hạn",
				items: overdue
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setShowHistory(true),
				className: "flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface font-medium ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-4" }), "Lịch sử"]
			}),
			iAmLeader && !other && role === "leader" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: leaderCount <= 1 ? "Nhóm chỉ còn bạn là nhóm trưởng. Hãy trao quyền cho người khác trước, rồi bạn mới từ chức được." : "Sau khi từ chức, bạn thành thành viên thường. Không tự lấy lại quyền nhóm trưởng."
				}), leaderCount > 1 ? confirmResign ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-3 h-11 rounded-2xl bg-clay px-3 text-sm font-medium text-surface",
					onClick: () => void act(() => family.changeRole(file.userId, "member")),
					children: "Xác nhận từ chức"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-3 h-11 rounded-2xl bg-paper px-3 text-sm",
					onClick: () => setConfirmResign(true),
					children: "Từ chức nhóm trưởng"
				}) : null]
			}) : null,
			iAmLeader && other && role === "leader" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-paper px-3 py-3 text-sm text-muted",
				children: "Đây là nhóm trưởng. Bạn không thể tước quyền này. Họ chỉ mất quyền khi tự từ chức."
			}) : null,
			iAmLeader && other && role !== "leader" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					leaderCount >= 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Nhóm đã có đủ 5 nhóm trưởng."
					}) : confirmLeader ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-3xl bg-clay-soft p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: "Nếu bạn trao quyền nhóm trưởng cho tài khoản này, họ sẽ ngang quyền với bạn. Bạn không thể thu hồi. Họ chỉ mất quyền khi tự từ chức nhóm trưởng."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-2xl bg-sage px-3 text-sm font-medium text-surface",
								onClick: () => void act(() => family.changeRole(file.userId, "leader")),
								children: "Trao quyền"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-2xl bg-surface px-3 text-sm",
								onClick: () => setConfirmLeader(false),
								children: "Để sau"
							})]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-2xl bg-paper px-3 text-sm",
						onClick: () => setConfirmLeader(true),
						children: "Trao quyền nhóm trưởng"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-11 rounded-2xl bg-paper px-3 text-sm",
						onClick: () => void act(() => family.changeRole(file.userId, role === "deputy" ? "member" : "deputy")),
						children: role === "deputy" ? "Tước nhóm phó" : "Cấp làm nhóm phó"
					}),
					role === "deputy" && perms ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: "Quyền của nhóm phó"
						}), PERM_FIELDS.map((field) => {
							const on = perms[field.key];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": on,
								className: "flex w-full items-center justify-between rounded-2xl bg-paper px-3 py-3 text-left text-sm",
								onClick: () => void act(() => family.changePerms(file.userId, {
									...perms,
									[field.key]: !on
								})),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: field.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: on ? "text-sage" : "text-muted",
									children: on ? "Bật" : "Tắt"
								})]
							}, field.key);
						})]
					}) : null
				]
			}) : null,
			canLock || iAmLeader && other && role !== "leader" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [canLock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-2xl bg-paper px-3 text-sm",
					onClick: () => void act(() => family.changeDisabled(file.userId, !file.disabled)),
					children: file.disabled ? "Mở khóa" : "Khóa tài khoản"
				}) : null, iAmLeader && other ? confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-2xl bg-clay px-3 text-sm font-medium text-surface",
					onClick: () => {
						family.submitDeleteMember(file.userId).then(onBack).catch((caught) => setError(errMsg(caught)));
					},
					children: "Xóa khỏi nhóm"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-2xl bg-clay-soft px-3 text-sm text-clay",
					onClick: () => setConfirmDelete(true),
					children: "Xóa khỏi nhóm"
				}) : null]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-clay",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-sage",
				children: note
			}) : null
		]
	});
}
var STARTERS = [
	"Việc chung",
	"Mua sắm",
	"Sức khỏe",
	"Học tập",
	"Nhắc nhở"
];
function StartScreen({ family, embedded = false, onOpenGroup, onClose }) {
	const [path, setPath] = (0, import_react.useState)(family.pendingJoin && family.groups.length === 0 ? "join" : "pick");
	const [step, setStep] = (0, import_react.useState)(0);
	const [name, setName] = (0, import_react.useState)("");
	const [policy, setPolicy] = (0, import_react.useState)("approval");
	const [theme, setTheme] = (0, import_react.useState)("sage");
	const [picked, setPicked] = (0, import_react.useState)(STARTERS);
	const [code, setCode] = (0, import_react.useState)(family.pendingJoin?.code ?? "");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function finish(skipRest) {
		const groupName = name.trim() || `Nhóm của ${family.me.displayName}`.slice(0, 40);
		const nextPolicy = skipRest && step < 1 ? "approval" : policy;
		const nextTheme = skipRest && step < 2 ? "sage" : theme;
		const categories = skipRest && step < 3 ? STARTERS : picked;
		setBusy(true);
		setError(null);
		try {
			await family.createGroup({
				name: groupName,
				policy: nextPolicy,
				theme: nextTheme,
				categories
			});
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
			if ((await family.askJoin(code)).status === "joined") {
				sessionStorage.removeItem("nhaminh.pick");
				onClose?.();
			}
		} catch (caught) {
			setError(errMsg(caught));
		} finally {
			setBusy(false);
		}
	}
	async function openGroup(houseId) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-12" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "text-2xl font-semibold tracking-tight",
						children: ["Chào ", family.me.accountName || family.me.displayName]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: family.groups.length > 0 ? "Chọn một nhóm hoặc tham gia nhóm mới." : "Tạo nhóm mới hoặc vào một nhóm có sẵn."
					})] })]
				}),
				path === "pick" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						family.groups.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2",
							children: family.groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy,
								onClick: () => void openGroup(group.id),
								className: "flex w-full items-center gap-3 rounded-3xl bg-surface p-3 text-left shadow-card ring-1 ring-line disabled:opacity-60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
										name: group.name,
										avatar: group.avatar,
										className: "size-12",
										round: true
									}), group.unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[10px] font-semibold text-surface",
										children: group.unread > 9 ? "9+" : group.unread
									}) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate font-semibold",
										children: group.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm text-muted",
										children: roleLabel(group.role)
									})]
								})]
							}) }, group.id))
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPath("join"),
							className: "w-full rounded-3xl bg-sage p-4 text-left text-surface",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Tham gia nhóm mới"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-surface/80",
								children: "Nhập mã nhóm. Nhóm công khai vào ngay. Nhóm riêng tư cần được duyệt."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPath("create"),
							className: "w-full rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-line",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Tạo nhóm mới"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "Bạn sẽ là nhóm trưởng. Có thể chọn tên, màu, mục và cách vào nhóm."
							})]
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-clay",
							children: error
						}) : null
					]
				}) : null,
				path === "create" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Những mục này có thể đổi sau trong mục Nhóm."
						}),
						step === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Tên nhóm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: name,
									onChange: (event) => setName(event.target.value),
									placeholder: "Ví dụ: Lớp 10A",
									maxLength: 40
								})
							})
						}) : null,
						step === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Ai được vào nhóm?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPolicy("open"),
									className: `w-full rounded-2xl px-3 py-3 text-left ring-1 ${policy === "open" ? "bg-sage-soft ring-sage" : "ring-line"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-medium",
										children: "Nhóm công khai"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm text-muted",
										children: "Ai có mã cũng vào được ngay."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPolicy("approval"),
									className: `w-full rounded-2xl px-3 py-3 text-left ring-1 ${policy === "approval" ? "bg-sage-soft ring-sage" : "ring-line"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-medium",
										children: "Nhóm riêng tư"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm text-muted",
										children: "Nhóm trưởng hoặc nhóm phó được cấp quyền phải duyệt thì mới vào."
									})]
								})
							]
						}) : null,
						step === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid grid-cols-2 gap-3",
							children: THEMES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setTheme(item.id);
									applyTheme(item.id);
								},
								className: `h-12 rounded-2xl text-sm font-medium ring-1 ${theme === item.id ? "bg-sage text-surface ring-sage" : "bg-paper ring-line"}`,
								children: item.label
							}, item.id))
						}) : null,
						step === 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "Nhóm sẽ có những mục nào?"
							}), STARTERS.map((item) => {
								const on = picked.includes(item);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPicked((current) => on ? current.filter((name) => name !== item) : [...current, item]),
									className: `flex h-11 w-full items-center justify-between rounded-2xl px-3 text-sm ring-1 ${on ? "bg-sage-soft ring-sage" : "ring-line"}`,
									children: [item, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: on ? "Có" : "Bỏ" })]
								}, item);
							})]
						}) : null,
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-clay",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy,
								onClick: () => void finish(true),
								className: "h-12 flex-1 rounded-2xl bg-paper text-sm font-medium ring-1 ring-line disabled:opacity-60",
								children: "Bỏ qua"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy,
								onClick: () => {
									if (step < 3) setStep(step + 1);
									else finish(false);
								},
								className: "h-12 flex-1 rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60",
								children: busy ? "Đang tạo…" : step < 3 ? "Tiếp" : "Tạo nhóm"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPath("pick"),
							className: "mt-3 w-full text-sm text-muted",
							children: "Quay lại"
						})
					]
				}) : null,
				path === "join" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line",
					children: [family.pendingJoin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "Đang chờ duyệt"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted",
							children: [
								"Nhóm ",
								family.pendingJoin.name,
								" (",
								family.pendingJoin.code,
								") cần nhóm trưởng hoặc nhóm phó đồng ý. Bạn sẽ vào được ngay khi họ duyệt."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => {
								setBusy(true);
								family.stopJoin().catch((caught) => {
									setError(errMsg(caught));
									setBusy(false);
								});
							},
							className: "mt-4 h-12 w-full rounded-2xl bg-paper text-sm font-medium ring-1 ring-line",
							children: "Hủy lời xin"
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Mã nhóm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								value: code,
								onChange: (event) => setCode(event.target.value.toUpperCase()),
								placeholder: "NHA001",
								maxLength: 8
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Nhóm công khai vào ngay. Nhóm riêng tư sẽ gửi thông báo cho người duyệt."
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-clay",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void join(),
							className: "mt-4 h-12 w-full rounded-2xl bg-sage font-semibold text-surface disabled:opacity-60",
							children: busy ? "Đang gửi…" : "Vào nhóm"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPath("pick"),
						className: "mt-3 w-full text-sm text-muted",
						children: "Quay lại"
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => embedded && onClose ? onClose() : void signOut("/login"),
					className: "mt-6 w-full text-center text-sm text-muted",
					children: embedded && onClose ? "Đóng" : "Đăng xuất"
				})
			]
		})
	});
}
var TABS = [
	{
		id: "home",
		label: "Trang chủ",
		short: "Trang chủ",
		icon: House
	},
	{
		id: "mine",
		label: "Của tôi",
		short: "Tôi",
		icon: ListTodo
	},
	{
		id: "stats",
		label: "Thống kê",
		short: "Thống kê",
		icon: ChartColumn
	},
	{
		id: "categories",
		label: "Danh mục",
		short: "Mục",
		icon: Tags
	},
	{
		id: "account",
		label: "Nhóm",
		short: "Nhóm",
		icon: Users
	}
];
function FamilyApp({ userId, displayName }) {
	const family = useFamily(userId, displayName);
	const [tab, setTab] = (0, import_react.useState)("home");
	const [filter, setFilter] = (0, import_react.useState)("open");
	const [categoryId, setCategoryId] = (0, import_react.useState)("all");
	const [composer, setComposer] = (0, import_react.useState)(null);
	const [thread, setThread] = (0, import_react.useState)(null);
	const [noticesOpen, setNoticesOpen] = (0, import_react.useState)(false);
	const [focusId, setFocusId] = (0, import_react.useState)(null);
	const [seen, setSeen] = (0, import_react.useState)([]);
	const [drawer, setDrawer] = (0, import_react.useState)(false);
	const [accountOpen, setAccountOpen] = (0, import_react.useState)(false);
	const [picking, setPicking] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		try {
			if (sessionStorage.getItem("nhaminh.pick") === "1") setPicking(true);
		} catch {}
	}, []);
	const unread = family.notices.filter((notice) => !notice.read).length;
	(0, import_react.useEffect)(() => {
		if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
		const fresh = family.notices.filter((notice) => !notice.read && !seen.includes(notice.id));
		if (fresh.length === 0) return;
		setSeen((current) => [...current, ...fresh.map((notice) => notice.id)]);
		if (document.visibilityState === "hidden") for (const notice of fresh.slice(0, 3)) new Notification(notice.title, { body: notice.body });
	}, [family.notices, seen]);
	(0, import_react.useEffect)(() => {
		if (focusId == null) return;
		const timer = window.setTimeout(() => {
			const node = document.getElementById(`todo-${focusId}`);
			if (node) node.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
			else {
				const todo = family.todos.find((item) => item.id === focusId);
				if (todo) setThread(todo);
			}
			setFocusId(null);
		}, 60);
		return () => window.clearTimeout(timer);
	}, [family.todos, focusId]);
	const todayKey = vnToday();
	(0, import_react.useEffect)(() => {
		if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
		const key = `nhaminh.due.${todayKey}`;
		if (localStorage.getItem(key)) return;
		const due = family.todos.filter((todo) => !todo.done && todo.dueAt && todo.dueAt <= todayKey);
		if (due.length === 0) return;
		localStorage.setItem(key, "1");
		if (document.visibilityState === "hidden") new Notification("Việc đến hạn", { body: `${due.length} việc cần xem hôm nay` });
	}, [family.todos, todayKey]);
	const liveTodos = (0, import_react.useMemo)(() => family.todos.filter((todo) => !isArchivedDone(todo, todayKey)), [family.todos, todayKey]);
	const visible = (0, import_react.useMemo)(() => {
		const responsible = (todo) => todo.userId === userId || Boolean(todo.assignAll) || (todo.assigneeIds ?? []).includes(userId);
		return (tab === "mine" ? liveTodos.filter(responsible) : liveTodos.filter((todo) => todo.visibility === "private" ? todo.userId !== userId && responsible(todo) : true)).filter((todo) => {
			if (filter === "open" && todo.done) return false;
			if (filter === "done" && !todo.done) return false;
			if (filter === "private" && todo.visibility !== "private") return false;
			if (categoryId !== "all" && todo.categoryId !== categoryId) return false;
			return true;
		});
	}, [
		categoryId,
		filter,
		liveTodos,
		tab,
		userId
	]);
	if (family.locked) {
		const others = family.groups.filter((group) => group.id !== family.me.houseId);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-3 bg-paper px-6 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold",
					children: "Bạn đã bị khóa trong nhóm này"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Nhờ nhóm trưởng mở lại, hoặc chuyển sang nhóm khác."
				}),
				others.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => void family.openGroup(group.id),
					className: "h-12 rounded-2xl bg-surface font-medium ring-1 ring-line",
					children: ["Sang ", group.name]
				}, group.id)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						lockRemember();
						signOut("/login");
					},
					className: "h-12 rounded-2xl text-sm text-muted",
					children: "Đăng xuất"
				})
			]
		});
	}
	if (family.needsGroup) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartScreen, {
		family,
		onOpenGroup: async (id) => {
			try {
				sessionStorage.removeItem("nhaminh.pick");
			} catch {}
			setPicking(false);
			await family.openGroup(id);
		}
	});
	const showCreate = tab === "home" || tab === "mine";
	const title = TABS.find((item) => item.id === tab)?.label ?? "Trang chủ";
	const dueSource = tab === "mine" ? liveTodos.filter((todo) => todo.userId === userId) : liveTodos.filter((todo) => todo.visibility !== "private" || todo.userId !== userId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink md:grid md:grid-cols-[240px_minmax(0,1fr)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden border-r border-line bg-surface md:flex md:flex-col md:px-4 md:py-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 px-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "Nhà Mình"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: family.me.displayName
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "mt-8 space-y-1",
					children: TABS.map((item) => {
						const Icon = item.icon;
						const active = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setTab(item.id),
							className: `flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-sm font-medium ${active ? "bg-sage-soft text-sage" : "text-ink"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), item.label]
						}, item.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto flex h-16 max-w-3xl items-center gap-3 px-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Các nhóm của bạn",
								onClick: () => setDrawer(true),
								className: "grid size-11 shrink-0 place-items-center",
								children: family.me.avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: family.me.avatar,
									alt: "",
									className: "size-9 rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid size-9 place-items-center rounded-full bg-sage-soft text-sage",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-5" })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-lg font-semibold",
									children: title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-xs text-muted",
									children: family.offline ? "Đang ngoại tuyến — xem bản đã lưu" : family.syncing || family.pending ? "Đang đồng bộ" : family.house.name ? `${family.house.name} · các máy cùng nhóm thấy trong vài giây` : "Cả nhóm đều thấy việc công khai"
								})]
							}),
							family.offline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudOff, {
								className: "size-4 text-clay",
								"aria-label": "Ngoại tuyến"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Tải lại",
								onClick: () => void family.refresh(),
								className: "grid size-11 place-items-center rounded-2xl hover:bg-surface",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `size-4 ${family.syncing ? "animate-spin" : ""}` })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-label": "Thông báo",
								onClick: () => {
									setNoticesOpen(true);
									family.markRead();
								},
								className: "relative grid size-11 place-items-center rounded-2xl hover:bg-surface",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-5" }), unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute top-2 right-2 grid h-4 min-w-4 place-items-center rounded-full bg-clay px-1 text-xs font-semibold text-surface",
									children: unread > 9 ? "9+" : unread
								}) : null]
							})
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "mx-auto max-w-3xl space-y-4 px-4 pt-4 pb-28 md:pb-10",
					children: [
						family.loading && family.todos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Đang lấy việc trong nhóm…"
						}) : null,
						family.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-2xl bg-clay-soft px-3 py-2 text-sm text-clay",
							children: family.error
						}) : null,
						tab === "home" || tab === "mine" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DueStrip, { todos: dueSource }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "swipe-row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
										active: filter === "open",
										onClick: () => setFilter("open"),
										children: "Đang làm"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
										active: filter === "all",
										onClick: () => setFilter("all"),
										children: "Tất cả"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
										active: filter === "done",
										onClick: () => setFilter("done"),
										children: "Đã xong"
									}),
									tab === "mine" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
										active: filter === "private",
										onClick: () => setFilter("private"),
										children: "Riêng tư"
									}) : null,
									family.categories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
										active: categoryId === category.id,
										onClick: () => setCategoryId(categoryId === category.id ? "all" : category.id),
										children: category.name
									}, category.id))
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodoList, {
								todos: visible,
								meId: userId,
								meRole: family.me.role,
								members: family.members,
								emptyTitle: filter === "done" ? "Hôm nay chưa có việc xong" : "Không có công việc",
								emptyBody: filter === "done" ? "Việc đã xong chỉ ở trên bảng đến hết ngày. Từ hôm sau, vào Nhóm rồi mở lịch sử của từng người." : tab === "home" ? "Tạo một việc công khai để cả nhóm cùng thấy." : "Việc riêng tư chỉ mình bạn xem được. Có thể chuyển sang công khai sau.",
								onToggle: (id) => void family.submitToggle(id).catch((error) => {
									family.setError(error instanceof Error ? error.message : "Không cập nhật được");
								}),
								onReact: (id, emoji) => void family.submitReact(id, emoji),
								onEdit: (todo) => setComposer(todo),
								onComments: (todo) => setThread(todo)
							})
						] }) : null,
						tab === "stats" ? allowed(family.me, family.house.settings, "seeStats") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatsPanel, {
							family,
							seeRanking: allowed(family.me, family.house.settings, "seeRanking")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl bg-surface px-5 py-10 text-center shadow-card ring-1 ring-line",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-semibold",
								children: "Thống kê đang ẩn"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "Nhóm trưởng chưa cho vai trò của bạn xem thống kê."
							})]
						}) : null,
						tab === "categories" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoriesPanel, { family }) : null,
						tab === "account" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupPanel, { family }) : null
					]
				})]
			}),
			showCreate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setComposer("new"),
				className: "fixed right-4 bottom-24 z-20 inline-flex h-14 items-center gap-2 rounded-full bg-sage px-5 font-semibold text-surface shadow-card md:bottom-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5" }), "Việc mới"]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto grid max-w-lg grid-cols-5 px-1 py-1",
					children: TABS.map((item) => {
						const Icon = item.icon;
						const active = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setTab(item.id),
							className: `flex h-14 min-w-0 flex-col items-center justify-center gap-1 px-1 text-[11px] leading-tight font-medium ${active ? "text-sage" : "text-muted"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label })]
						}, item.id);
					})
				})
			}),
			composer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Composer, {
				categories: family.categories,
				members: family.members,
				meId: userId,
				editing: composer === "new" ? null : composer,
				canDelete: composer !== "new" && (composer.userId === userId && !composer.done || composer.done && (composer.userId === userId && family.house.settings.membersCanDeleteOwnHistory || allowed(family.me, family.house.settings, "deleteHistory")) || composer.userId !== userId && !composer.done && allowed(family.me, family.house.settings, "deleteOthers")),
				canAssign: allowed(family.me, family.house.settings, "canAssign"),
				onClose: () => setComposer(null),
				onCreate: family.submitCreate,
				onUpdate: family.submitUpdate,
				onDelete: family.submitDelete
			}) : null,
			thread ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentSheet, {
				todo: family.todos.find((item) => item.id === thread.id) ?? thread,
				meId: userId,
				isAdmin: allowed(family.me, family.house.settings, "deleteOthers"),
				onClose: () => setThread(null),
				onSend: (body, image) => family.submitComment(thread.id, body, image),
				onDelete: (id) => family.submitDeleteComment(thread.id, id)
			}) : null,
			noticesOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticePanel, {
				notices: family.notices,
				onClose: () => setNoticesOpen(false),
				onOpen: (notice) => {
					setNoticesOpen(false);
					if (notice.kind === "join_request") {
						setTab("account");
						return;
					}
					if (!notice.todoId) return;
					const todo = family.todos.find((item) => item.id === notice.todoId);
					if (!todo) return;
					setCategoryId("all");
					setFilter("all");
					setTab(todo.visibility === "private" && todo.userId === userId ? "mine" : "home");
					setFocusId(todo.id);
				}
			}) : null,
			drawer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-40",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Đóng danh sách nhóm",
					className: "absolute inset-0 bg-ink/40",
					onClick: () => setDrawer(false)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "drawer-panel absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col bg-paper shadow-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 px-2 pt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Cài đặt tài khoản",
								onClick: () => {
									setDrawer(false);
									setAccountOpen(true);
								},
								className: "grid size-11 place-items-center rounded-2xl hover:bg-surface",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Nhóm của bạn"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-3",
							children: family.groups.map((group) => {
								const current = group.id === family.me.houseId;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setDrawer(false);
										if (!current) family.openGroup(group.id);
									},
									className: `flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left ${current ? "bg-sage-soft" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
											name: group.name,
											avatar: group.avatar,
											className: "size-11",
											round: true
										}), group.unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[10px] font-semibold text-surface",
											children: group.unread > 9 ? "9+" : group.unread
										}) : null]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate font-medium",
											children: group.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-xs text-muted",
											children: [roleLabel(group.role), current ? " · đang xem" : ""]
										})]
									})]
								}) }, group.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setDrawer(false);
								setPicking(true);
							},
							className: "m-3 h-12 rounded-2xl bg-sage font-semibold text-surface",
							children: "Tham gia nhóm mới"
						})
					]
				})]
			}) : null,
			accountOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountScreen, {
				family,
				onClose: () => setAccountOpen(false)
			}) : null,
			picking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 overflow-y-auto bg-paper",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartScreen, {
					family,
					embedded: true,
					onClose: () => {
						try {
							sessionStorage.removeItem("nhaminh.pick");
						} catch {}
						setPicking(false);
					},
					onOpenGroup: async (id) => {
						try {
							sessionStorage.removeItem("nhaminh.pick");
						} catch {}
						setPicking(false);
						if (id !== family.me.houseId) await family.openGroup(id);
					}
				})
			}) : null
		]
	});
}
function HomePage() {
	const { user, isPending } = useCurrentUserState();
	const [ready, setReady] = (0, import_react.useState)(false);
	const [gate, setGate] = (0, import_react.useState)("wait");
	(0, import_react.useEffect)(() => setReady(true), []);
	const account = isAccountEmail(user?.primaryEmail);
	const name = emailToName(user?.primaryEmail) ?? user?.displayName ?? "";
	const code = account ? "" : emailToCode(user?.primaryEmail) ?? readRemember()?.code ?? "NHA001";
	(0, import_react.useEffect)(() => {
		if (!user || !isFamilyEmail(user.primaryEmail)) return;
		setGate(maySkipPassword(name, code, account) ? "app" : "password");
	}, [
		account,
		code,
		name,
		user
	]);
	if (!ready || isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boot, {});
	if (!user || !isFamilyEmail(user.primaryEmail)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (gate === "wait") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boot, {});
	if (gate === "password") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordGate, {
		name,
		code,
		account,
		onDone: () => setGate("app")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FamilyApp, {
		userId: user.id,
		displayName: user.displayName
	});
}
//#endregion
export { HomePage as component };
