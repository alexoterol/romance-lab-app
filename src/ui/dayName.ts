import type { UiLang } from "../core/types";

/** «27 de diciembre», a partir de «2026-12-27». */
export function dayName(day: string, ui: UiLang): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString(ui, { day: "numeric", month: "long" });
}
