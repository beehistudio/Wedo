import type { GroupSettings, DeputyPerms, Role } from "./types";

export const DEFAULT_DEPUTY_PERMS: DeputyPerms = {
  deleteOthers: true,
  deleteHistory: true,
  manageCategories: true,
  lockMembers: false,
  seeStats: true,
  seeRanking: true,
  seeOthers: true,
  canAssign: true,
  seeLimited: false,
  approveMembers: true,
  seeHistory: true,
};

export const DEFAULT_GROUP_SETTINGS: GroupSettings = {
  membersSeeStats: true,
  membersSeeRanking: true,
  membersSeeOthers: true,
  membersCanAssign: true,
  membersSeeLimited: false,
  announceJoins: true,
  membersCanDeleteOwnHistory: false,
};

export const PERM_FIELDS: { key: keyof DeputyPerms; label: string }[] = [
  { key: "deleteOthers", label: "Xóa việc của người khác" },
  { key: "deleteHistory", label: "Xóa lịch sử" },
  { key: "manageCategories", label: "Tạo và sửa mục" },
  { key: "lockMembers", label: "Khóa thành viên" },
  { key: "seeStats", label: "Xem thống kê" },
  { key: "seeRanking", label: "Xem bảng xếp hạng" },
  { key: "seeOthers", label: "Xem bài đăng của người khác" },
  { key: "canAssign", label: "Giao việc" },
  { key: "seeLimited", label: "Xem việc chỉ chia cho một số người" },
  { key: "approveMembers", label: "Duyệt người xin vào nhóm" },
  { key: "seeHistory", label: "Xem lịch sử thành viên đã ẩn" },
];

export const SETTING_FIELDS: { key: keyof GroupSettings; label: string; hint: string }[] = [
  { key: "membersSeeStats", label: "Thành viên xem thống kê", hint: "Tắt thì thành viên không mở được tab Thống kê." },
  { key: "membersSeeRanking", label: "Thành viên xem bảng xếp hạng", hint: "Ẩn phần ai đăng nhiều và ai xong nhiều." },
  { key: "membersSeeOthers", label: "Thành viên xem bài của người khác", hint: "Tắt thì mỗi người chỉ thấy việc của mình và việc được giao." },
  { key: "membersCanAssign", label: "Thành viên được giao việc", hint: "Tắt thì chỉ nhóm trưởng và nhóm phó được phép mới giao được." },
  { key: "membersSeeLimited", label: "Thành viên xem việc giới hạn", hint: "Việc chỉ chia cho một số người. Nhóm trưởng luôn xem được." },
  {
    key: "announceJoins",
    label: "Báo cả nhóm khi có người mới",
    hint: "Tắt thì không gửi thông báo cho mọi người khi có thành viên vào nhóm.",
  },
  {
    key: "membersCanDeleteOwnHistory",
    label: "Thành viên được xóa lịch sử của mình",
    hint: "Bật thì mỗi người xóa được việc đã xong của chính họ.",
  },
];

export function managesGroup(person: { role: Role; perms?: DeputyPerms }): boolean {
  if (person.role === "leader") return true;
  if (person.role !== "deputy" || !person.perms) return false;
  return (
    person.perms.manageCategories ||
    person.perms.lockMembers ||
    person.perms.approveMembers ||
    person.perms.deleteOthers ||
    person.perms.deleteHistory
  );
}

export function roleLabel(role: Role | string): string {
  if (role === "leader" || role === "admin") return "Nhóm trưởng";
  if (role === "deputy") return "Nhóm phó";
  return "Thành viên";
}

export function normalizeRole(role: string | null | undefined): Role {
  if (role === "leader" || role === "admin") return "leader";
  if (role === "deputy") return "deputy";
  return "member";
}

function readObject(value: unknown): Record<string, unknown> {
  let raw = value;
  if (typeof value === "string") {
    try {
      raw = JSON.parse(value) as unknown;
    } catch {
      return {};
    }
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, unknown>;
}

export function parsePerms(value: unknown): DeputyPerms {
  const raw = readObject(value);
  const next = { ...DEFAULT_DEPUTY_PERMS };
  for (const key of Object.keys(next) as (keyof DeputyPerms)[]) {
    if (typeof raw[key] === "boolean") next[key] = raw[key];
  }
  return next;
}

export function parseSettings(value: unknown): GroupSettings {
  const raw = readObject(value);
  const next = { ...DEFAULT_GROUP_SETTINGS };
  for (const key of Object.keys(next) as (keyof GroupSettings)[]) {
    if (typeof raw[key] === "boolean") next[key] = raw[key];
  }
  return next;
}

export function allowed(
  person: { role: Role; perms?: DeputyPerms },
  settings: GroupSettings,
  key: keyof DeputyPerms,
): boolean {
  if (person.role === "leader") return true;
  if (person.role === "deputy") return Boolean(person.perms?.[key]);
  if (key === "seeStats") return settings.membersSeeStats;
  if (key === "seeRanking") return settings.membersSeeStats && settings.membersSeeRanking;
  if (key === "seeOthers") return settings.membersSeeOthers;
  if (key === "canAssign") return settings.membersCanAssign;
  if (key === "seeLimited") return settings.membersSeeLimited;
  return false;
}
