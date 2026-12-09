import { CATEGORY_COLORS, REACTIONS, type TodoDraft, type Visibility } from "./types";

const COLOR_SET = new Set<string>(CATEGORY_COLORS);
const REACTION_SET = new Set<string>(REACTIONS);

export function parseDraft(input: TodoDraft): TodoDraft {
  const title = input.title.trim();
  if (title.length < 1 || title.length > 120) {
    throw new Error("Tiêu đề từ 1 đến 120 ký tự");
  }
  const body = (input.body ?? "").trim();
  if (body.length > 2000) throw new Error("Nội dung quá dài");
  const visibility: Visibility =
    input.visibility === "private" || input.visibility === "limited" ? input.visibility : "public";
  if (input.visibility !== "public" && input.visibility !== "private" && input.visibility !== "limited") {
    throw new Error("Chế độ không hợp lệ");
  }
  let dueAt: string | null = null;
  if (input.dueAt) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dueAt)) throw new Error("Ngày không hợp lệ");
    dueAt = input.dueAt;
  }
  const dueTime = parseDueTime(input.dueTime, dueAt);
  const image = parseImage(input.image);
  const assignAll = input.assignAll === true;
  const assigneeIds = assignAll
    ? []
    : [...new Set((input.assigneeIds ?? []).filter((id) => typeof id === "string" && id.length > 0 && id.length <= 80))].slice(0, 40);
  const audienceIds =
    visibility === "limited"
      ? [...new Set((input.audienceIds ?? []).filter((id) => typeof id === "string" && id.length > 0 && id.length <= 80))].slice(0, 40)
      : [];
  if (visibility === "limited" && audienceIds.length === 0) {
    throw new Error("Chọn ít nhất một người được xem.");
  }
  let categoryId: number | null = null;
  if (input.categoryId != null && input.categoryId !== 0) {
    const n = Number(input.categoryId);
    if (!Number.isInteger(n) || n <= 0) throw new Error("Danh mục không hợp lệ");
    categoryId = n;
  }
  return { title, body, categoryId, visibility, dueAt, dueTime, image, assignAll, assigneeIds, audienceIds };
}

export function parseDueTime(value: unknown, dueAt: string | null): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") throw new Error("Giờ không hợp lệ");
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (!match) throw new Error("Giờ không hợp lệ");
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) throw new Error("Giờ không hợp lệ");
  if (!dueAt) throw new Error("Chọn ngày khi đã chọn giờ.");
  return `${match[1]}:${match[2]}`;
}

export function parseImage(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !value.startsWith("data:image/jpeg;base64,")) {
    throw new Error("Ảnh không hợp lệ");
  }
  if (value.length > 200_000) throw new Error("Ảnh quá lớn. Hãy chọn ảnh nhỏ hơn.");
  return value;
}

export function parseComment(input: { todoId: number; body?: string; image?: string | null }): {
  todoId: number;
  body: string;
  image: string | null;
} {
  const todoId = Number(input.todoId);
  if (!Number.isInteger(todoId) || todoId <= 0) throw new Error("Việc không hợp lệ");
  const body = (input.body ?? "").trim();
  if (body.length > 500) throw new Error("Bình luận tối đa 500 ký tự.");
  const image = parseImage(input.image);
  if (!body && !image) throw new Error("Viết một câu hoặc thêm ảnh.");
  return { todoId, body, image };
}

export function parseColor(color: string): string {
  const value = color.trim().toLowerCase();
  if (!COLOR_SET.has(value)) throw new Error("Màu không hợp lệ");
  return value;
}

export function parseEmoji(emoji: string): string {
  if (!REACTION_SET.has(emoji)) throw new Error("Cảm xúc không hợp lệ");
  return emoji;
}

export function parseCategoryName(name: string): string {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (trimmed.length < 1 || trimmed.length > 30) {
    throw new Error("Tên danh mục từ 1 đến 30 ký tự");
  }
  return trimmed;
}
