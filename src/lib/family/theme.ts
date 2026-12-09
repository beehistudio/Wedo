export const THEME_KEY = "nhaminh.theme";

export const THEMES = [
  { id: "sage", label: "Xanh lá", pick: "pick-sage" },
  { id: "sea", label: "Biển nhạt", pick: "pick-sea" },
  { id: "sand", label: "Cát ấm", pick: "pick-sand" },
  { id: "bloom", label: "Hồng nhẹ", pick: "pick-bloom" },
  { id: "dark", label: "Tối", pick: "pick-dark" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export function isThemeId(value: string | null): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

export function readTheme(): ThemeId {
  if (typeof window === "undefined") return "sage";
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return isThemeId(raw) ? raw : "sage";
  } catch {
    return "sage";
  }
}

export function applyTheme(id: ThemeId) {
  const root = document.documentElement;
  if (id === "sage") delete root.dataset.theme;
  else root.dataset.theme = id;
  root.style.colorScheme = id === "dark" ? "dark" : "light";
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    /* private mode */
  }
}
