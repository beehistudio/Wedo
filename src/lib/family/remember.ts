import { DEMO_HOUSE_CODE, normalizeCode } from "./names";

const KEY = "nhaminh.remember";
const PASS_OK = "nhaminh.passOk";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export type Remember = { name: string; code: string; until: number; account?: boolean };

export function readRemember(): Remember | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Remember>;
    if (!parsed || typeof parsed.name !== "string") return null;
    const account = Boolean(parsed.account);
    const code = account ? "" : (normalizeCode(typeof parsed.code === "string" ? parsed.code : "") ?? DEMO_HOUSE_CODE);
    return { name: parsed.name, code, until: Number(parsed.until) || 0, account };
  } catch {
    return null;
  }
}

export function writeRemember(name: string, code: string, account = false) {
  const value: Remember = {
    name,
    code: account ? "" : (normalizeCode(code) ?? DEMO_HOUSE_CODE),
    until: Date.now() + WEEK_MS,
    account,
  };
  localStorage.setItem(KEY, JSON.stringify(value));
  sessionStorage.setItem(PASS_OK, "1");
}

export function clearRemember() {
  localStorage.removeItem(KEY);
  sessionStorage.setItem(PASS_OK, "1");
}

export function lockRemember() {
  const current = readRemember();
  try {
    sessionStorage.removeItem(PASS_OK);
  } catch {
    /* ignore */
  }
  if (!current) return;
  localStorage.setItem(KEY, JSON.stringify({ name: current.name, code: current.code, until: 0, account: current.account }));
}

export function maySkipPassword(name: string, code: string, account = false): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (sessionStorage.getItem(PASS_OK) === "1") return true;
  } catch {
    /* ignore */
  }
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
