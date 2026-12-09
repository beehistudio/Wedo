import { useEffect } from "react";
import { applyTheme, readTheme } from "@/lib/family/theme";

export function ThemeBoot() {
  useEffect(() => {
    applyTheme(readTheme());
  }, []);
  return null;
}
