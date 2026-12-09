import { rangeStartMs, vnDayEndMs, vnDayStartMs } from "./format";
import type { RangeKey, Todo } from "./types";

export type PersonStat = {
  userId: string;
  displayName: string;
  created: number;
  completed: number;
};

export type BoardStats = {
  family: PersonStat[];
  mineOpen: number;
  mineDone: number;
  minePrivateOpen: number;
  minePrivateDone: number;
};

export type StatWindow = { from: string | null; to: string | null };

function handles(todo: Todo, meId: string): boolean {
  return todo.userId === meId || Boolean(todo.assignAll) || (todo.assigneeIds ?? []).includes(meId);
}

export function boardStats(
  todos: Todo[],
  meId: string,
  range: RangeKey,
  now = new Date(),
  custom?: StatWindow,
): BoardStats {
  let start = rangeStartMs(range, now);
  let end: number | null = null;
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

  const inWindow = (iso: string | null) => {
    if (!iso) return false;
    const time = new Date(iso).getTime();
    if (Number.isNaN(time)) return false;
    if (start != null && time < start) return false;
    if (end != null && time > end) return false;
    return true;
  };

  const map = new Map<string, PersonStat>();
  const ensure = (todo: Todo) => {
    const row = map.get(todo.userId) ?? {
      userId: todo.userId,
      displayName: todo.authorName,
      created: 0,
      completed: 0,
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

  const family = [...map.values()].sort((a, b) => b.created - a.created || a.displayName.localeCompare(b.displayName, "vi"));
  return { family, mineOpen, mineDone, minePrivateOpen, minePrivateDone };
}

export function leaders(rows: PersonStat[], key: "created" | "completed"): PersonStat[] {
  const max = rows.reduce((n, row) => Math.max(n, row[key]), 0);
  if (max <= 0) return [];
  return rows.filter((row) => row[key] === max);
}
