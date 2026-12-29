import { useColorScheme } from "react-native";
import type { Lang, UiLang } from "../core/types";

/**
 * Los colores salen de las placas de calle: cerámica amarilla, azulejo verde,
 * rojo pompeyano y esmalte azul. Son lo único con color en la app; el resto es
 * blanco y tinta, para que un color signifique siempre una lengua.
 */
export const LANG_COLOR: Record<Lang, { bg: string; fg: string; hiBg: string; hiFg: string }> = {
  es: { bg: "#FFC629", fg: "#1E1A26", hiBg: "#1E1A26", hiFg: "#FFC629" },
  pt: { bg: "#08734F", fg: "#FFFFFF", hiBg: "#FFFFFF", hiFg: "#08734F" },
  it: { bg: "#C9342A", fg: "#FFFFFF", hiBg: "#FFFFFF", hiFg: "#C9342A" },
  fr: { bg: "#2440B3", fg: "#FFFFFF", hiBg: "#FFFFFF", hiFg: "#2440B3" },
};

export interface Palette {
  bg: string;
  sunk: string;
  line: string;
  ink: string;
  soft: string;
  onInk: string;
  /** Color de cada lengua cuando es texto sobre el fondo. */
  text: Record<Lang, string>;
  ok: string;
  okBg: string;
  bad: string;
  badBg: string;
  warnBg: string;
}

const light: Palette = {
  bg: "#FFFFFF", sunk: "#F1F1F4", line: "#D9D8E0", ink: "#1E1A26", soft: "#5F5A6B", onInk: "#FFFFFF",
  text: { es: "#8A6100", pt: "#08734F", it: "#C02E25", fr: "#2440B3" },
  ok: "#08734F", okBg: "#DDF3E9", bad: "#B3261E", badBg: "#FBE3E0", warnBg: "#FFF0C2",
};
const dark: Palette = {
  bg: "#1A1722", sunk: "#262231", line: "#3E394C", ink: "#F6F4FA", soft: "#B4AEC2", onInk: "#1A1722",
  text: { es: "#FFC629", pt: "#5FD0A6", it: "#FF8F85", fr: "#9DB0FF" },
  ok: "#7FE0B9", okBg: "#133D2F", bad: "#FFA79F", badBg: "#4A1F1C", warnBg: "#453612",
};

export const usePalette = (): Palette => (useColorScheme() === "dark" ? dark : light);

export const F = {
  body: "SofiaSans_400Regular",
  semi: "SofiaSans_600SemiBold",
  bold: "SofiaSans_700Bold",
  sign: "SofiaSansCondensed_800ExtraBold",
  signSoft: "SofiaSansCondensed_600SemiBold",
} as const;

/** Ancho máximo de lectura: en tableta y web la columna se queda centrada. */
export const COLUMN = 640;
export const GUTTER = 20;

export const LANG_NAME: Record<Lang, Record<UiLang | "own", string>> = {
  es: { es: "español", en: "Spanish", pt: "espanhol", it: "spagnolo", fr: "espagnol", own: "Español" },
  pt: { es: "portugués", en: "Portuguese", pt: "português", it: "portoghese", fr: "portugais", own: "Português" },
  it: { es: "italiano", en: "Italian", pt: "italiano", it: "italiano", fr: "italien", own: "Italiano" },
  fr: { es: "francés", en: "French", pt: "francês", it: "francese", fr: "français", own: "Français" },
};
/** El nombre de cada lengua de la app, en su propia lengua. */
export const UI_NAME: Record<UiLang, string> = { es: LANG_NAME.es.own, en: "English", pt: LANG_NAME.pt.own, it: LANG_NAME.it.own, fr: LANG_NAME.fr.own };
