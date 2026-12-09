const VN = "Asia/Ho_Chi_Minh";

export function vnToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: VN,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function completedDay(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return vnToday(date);
}

/** Done items stay on the board only through the day they were finished (Vietnam time). */
export function isArchivedDone(
  todo: { done: boolean; completedAt: string | null },
  today = vnToday(),
): boolean {
  if (!todo.done) return false;
  const day = completedDay(todo.completedAt);
  if (!day) return true;
  return day < today;
}

export function formatWhen(iso: string, now = Date.now()): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  const diff = now - time;
  const min = Math.round(diff / 60000);
  if (min < 1) return "Vừa xong";
  if (min < 60) return `${min} phút trước`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} giờ trước`;
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: VN,
    day: "numeric",
    month: "short",
  }).format(time);
}

export function isOverdue(
  todo: { done: boolean; dueAt: string | null; dueTime?: string | null },
  now = new Date(),
): boolean {
  if (todo.done || !todo.dueAt) return false;
  const today = vnToday(now);
  if (!todo.dueTime) return todo.dueAt < today;
  if (todo.dueAt < today) return true;
  if (todo.dueAt > today) return false;
  const nowHm = new Intl.DateTimeFormat("en-GB", {
    timeZone: VN,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return nowHm > todo.dueTime;
}

export function dueLabel(
  dueAt: string | null,
  done: boolean,
  today = vnToday(),
  dueTime: string | null = null,
  now = new Date(),
): string | null {
  if (!dueAt) return null;
  const clock = dueTime ? ` ${dueTime}` : "";
  const pretty = dueAt.split("-").reverse().join("/");
  if (done) return `Hạn ${pretty}${clock}`;
  if (isOverdue({ done, dueAt, dueTime }, now)) return dueTime ? `Quá hạn ${dueTime}` : "Quá hạn";
  if (dueAt === today) return dueTime ? `Hôm nay ${dueTime}` : "Hôm nay";
  const tomorrow = addDays(today, 1);
  if (dueAt === tomorrow) return dueTime ? `Ngày mai ${dueTime}` : "Ngày mai";
  return `Hạn ${pretty}${clock}`;
}

function addDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${dt.getUTCFullYear()}-${mm}-${dd}`;
}

export function vnDayStartMs(ymd: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const time = new Date(`${ymd}T00:00:00+07:00`).getTime();
  return Number.isNaN(time) ? null : time;
}

export function vnDayEndMs(ymd: string): number | null {
  const start = vnDayStartMs(ymd);
  if (start == null) return null;
  return start + 24 * 60 * 60 * 1000 - 1;
}

export function rangeStartMs(range: "day" | "week" | "month" | "quarter" | "all", now = new Date()): number | null {
  if (range === "all") return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: VN,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const y = Number(get("year"));
  const m = Number(get("month"));
  const d = Number(get("day"));
  const wd = get("weekday");
  const pad = (n: number) => String(n).padStart(2, "0");
  const midnight = new Date(`${y}-${pad(m)}-${pad(d)}T00:00:00+07:00`).getTime();
  if (range === "day") return midnight;
  if (range === "week") {
    const offset: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
    return midnight - (offset[wd] ?? 0) * 86400000;
  }
  if (range === "month") return new Date(`${y}-${pad(m)}-01T00:00:00+07:00`).getTime();
  let month = m - 3;
  let year = y;
  while (month <= 0) {
    month += 12;
    year -= 1;
  }
  return new Date(`${year}-${pad(month)}-${pad(Math.min(d, 28))}T00:00:00+07:00`).getTime();
}
