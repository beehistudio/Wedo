/** Map a family display name plus house code to a stable internal email. */
export const FAMILY_EMAIL_DOMAIN = "nhaminh.family";
export const DEMO_HOUSE_CODE = "NHA001";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeCode(code: string): string | null {
  const cleaned = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.length < 4 || cleaned.length > 8) return null;
  return cleaned;
}

export function makeHouseCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) out += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  return out;
}

function toHex(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

function hexToString(local: string): string | null {
  if (!/^[0-9a-f]+$/i.test(local) || local.length % 2 !== 0) return null;
  const bytes = new Uint8Array(local.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(local.slice(i * 2, i * 2 + 2), 16);
  }
  return new TextDecoder().decode(bytes);
}

export function isFamilyEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.toLowerCase().endsWith(`@${FAMILY_EMAIL_DOMAIN}`);
}

export function decodeEmailKey(email: string | null | undefined): string | null {
  if (!isFamilyEmail(email) || !email) return null;
  const local = email.slice(0, email.lastIndexOf("@"));
  return hexToString(local);
}

export function nameToEmail(name: string, houseCode: string): string {
  const code = normalizeCode(houseCode);
  if (!code) throw new Error("Mã nhóm không hợp lệ");
  return `${toHex(`${code}\n${name.trim().toLowerCase()}`)}@${FAMILY_EMAIL_DOMAIN}`;
}

export function emailToName(email: string | null | undefined): string | null {
  const decoded = decodeEmailKey(email);
  if (!decoded) return null;
  const split = decoded.indexOf("\n");
  return split >= 0 ? decoded.slice(split + 1) : decoded;
}

export function emailToCode(email: string | null | undefined): string | null {
  const decoded = decodeEmailKey(email);
  if (!decoded || decoded.startsWith("acct\n")) return null;
  const split = decoded.indexOf("\n");
  if (split <= 0) return null;
  return decoded.slice(0, split);
}

export function isAccountEmail(email: string | null | undefined): boolean {
  const decoded = decodeEmailKey(email);
  return Boolean(decoded?.startsWith("acct\n"));
}

export function accountToEmail(login: string): string {
  const cleaned = cleanName(login);
  if (!cleaned) throw new Error("Tên đăng nhập từ 2 đến 24 ký tự.");
  return `${toHex(`acct\n${cleaned.toLowerCase()}`)}@${FAMILY_EMAIL_DOMAIN}`;
}

export function cleanName(name: string): string | null {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (trimmed.length < 2 || trimmed.length > 24) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .'-]*$/u.test(trimmed)) return null;
  return trimmed;
}

export function cleanHouseName(name: string): string | null {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (trimmed.length < 2 || trimmed.length > 40) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .'-]*$/u.test(trimmed)) return null;
  return trimmed;
}
