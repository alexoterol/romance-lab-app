import React, { useRef } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { formOf } from "../core/exercises";
import { split } from "../core/text";
import { LANGS, type Bridge, type Lang, type Word, type WordForm } from "../core/types";
import { say, useVoices } from "./speech";
import { useApp } from "./store";
import { COLUMN, F, GUTTER, LANG_COLOR, LANG_NAME, usePalette } from "./theme";

// ── Texto ──────────────────────────────────────────────────────────────────
type Kind = "title" | "head" | "sub" | "body" | "small" | "sign";
const SIZE: Record<Kind, TextStyle> = {
  title: { fontFamily: F.sign, fontSize: 36, lineHeight: 38 },
  head: { fontFamily: F.sign, fontSize: 24, lineHeight: 27 },
  sub: { fontFamily: F.bold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: F.body, fontSize: 17, lineHeight: 25 },
  small: { fontFamily: F.body, fontSize: 15, lineHeight: 21 },
  sign: { fontFamily: F.sign, fontSize: 30, lineHeight: 34 },
};

export function Txt({ k = "body", soft, color, style, ...rest }: TextProps & { k?: Kind; soft?: boolean; color?: string }) {
  const p = usePalette();
  const heading = k === "title" || k === "head";
  return <Text accessibilityRole={heading ? "header" : undefined} {...rest} style={[SIZE[k], { color: color ?? (soft ? p.soft : p.ink) }, style]} />;
}

// ── Iconos ─────────────────────────────────────────────────────────────────
const PATHS = {
  today: "M4 11.5 12 4l8 7.5M6.5 10v9.5h11V10",
  cards: "M8.5 4H19v12.5H8.5V4ZM5 7.5V20h10.5",
  undo: "M8 5 4 9l4 4M4 9h9.5a5 5 0 0 1 0 10H11",
  plus: "M12 5v14M5 12h14",
  path: "M6 20c0-4 12-3 12-8s-12-3-12-8",
  bridge: "M3 17h18M5 17V9M19 17V9M5 9c2 5 12 5 14 0M9.5 17v-4.6M14.5 17v-4.6",
  explore: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM20 20l-4.8-4.8",
  progress: "M5 20v-6M12 20V5M19 20v-10",
  sound: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11",
  back: "M14.5 5 8 12l6.5 7",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7",
  next: "M9.5 5 16 12l-6.5 7",
  gear: "M4 7h10M18 7h2M4 17h2M10 17h10M16 9.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM8 19.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13v-9Z",
  mic: "M12 4a2.5 2.5 0 0 0-2.5 2.5v5a2.5 2.5 0 0 0 5 0v-5A2.5 2.5 0 0 0 12 4ZM6.5 11a5.5 5.5 0 0 0 11 0M12 16.5V20",
  star: "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9 12 4Z",
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, color, fill }: { name: IconName; size?: number; color?: string; fill?: string }) {
  const p = usePalette();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={PATHS[name]} stroke={color ?? p.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill={fill ?? "none"} />
    </Svg>
  );
}

// ── Botones ────────────────────────────────────────────────────────────────
export function Button({ label, onPress, quiet, disabled, style }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        quiet ? { borderColor: p.line, borderWidth: 1.5 } : { backgroundColor: disabled ? p.line : p.ink },
        { opacity: pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Txt k="sub" color={quiet ? p.ink : disabled ? p.soft : p.onInk} style={{ textAlign: "center" }}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function IconButton({ name, label, onPress, color, fill }: { name: IconName; label: string; onPress: () => void; color?: string; fill?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.iconButton, { opacity: pressed ? 0.5 : 1 }]}>
      <Icon name={name} color={color} fill={fill} />
    </Pressable>
  );
}

export function Chip({ label, on, onPress, lang }: { label: string; on?: boolean; onPress: () => void; lang?: Lang }) {
  const p = usePalette();
  const c = lang ? LANG_COLOR[lang] : { bg: p.ink, fg: p.onInk };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      onPress={onPress}
      style={[s.chip, on ? { backgroundColor: c.bg, borderColor: c.bg } : { borderColor: p.line }]}
    >
      <Txt k="small" color={on ? c.fg : p.ink} style={{ fontFamily: F.semi }}>
        {label}
      </Txt>
    </Pressable>
  );
}

// ── Estructura ─────────────────────────────────────────────────────────────
/** Con la pantalla de borde a borde, Android tampoco encoge la vista al salir el teclado. */
export const KEYBOARD = Platform.OS === "web" ? undefined : "padding";

/** Pantalla con cabecera propia. `hero` llega de borde a borde, debajo de la cabecera. */
export function Screen({ title, onBack, right, hero, children, footer, top = true, follow }: {
  /** Baja sola al crecer: para una conversación. */
  follow?: boolean;
  title?: string; onBack?: () => void; right?: React.ReactNode; hero?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; top?: boolean;
}) {
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const { L } = useApp();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  return (
    <KeyboardAvoidingView behavior={KEYBOARD} style={{ flex: 1, backgroundColor: p.bg, paddingTop: top ? inset.top : 0 }}>
      <ScrollView ref={scroll} onContentSizeChange={() => { if (follow) scroll.current?.scrollToEnd({ animated: true }); }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: footer ? 24 : 48 }}>
        {(onBack || right) && (
          <View style={[s.column, s.header]}>
            {onBack ? <IconButton name="back" label={L("Volver", "Back")} onPress={onBack} /> : <View style={s.iconButton} />}
            <View style={{ flexDirection: "row" }}>{right}</View>
          </View>
        )}
        {title ? (
          <View style={[s.column, { paddingTop: onBack || right ? 4 : 20, paddingBottom: 16 }]}>
            <Txt k="title">{title}</Txt>
          </View>
        ) : null}
        {hero}
        <View style={[s.column, { gap: 16 }]}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={{ borderTopWidth: 1, borderTopColor: p.line, backgroundColor: p.bg, paddingBottom: Math.max(inset.bottom, 12), paddingTop: 12 }}>
          <View style={s.column}>{footer}</View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

/** Una de dos o tres vistas de lo mismo. */
export function Tabs<K extends string>({ items, on, onPick }: { items: readonly (readonly [K, string])[]; on: K; onPick: (k: K) => void }) {
  const p = usePalette();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: p.line }}>
      {items.map(([id, label]) => (
        <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on === id }} onPress={() => onPick(id)}
          style={{ flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: on === id ? p.ink : "transparent" }}>
          <Txt k="sub" color={on === id ? p.ink : p.soft} numberOfLines={1} style={{ fontSize: 16 }}>{label}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

/** Las lenguas en una sola fila, quepan como quepan. `all` añade una opción para verlas juntas. */
export function LangRow({ langs, on, onPick, all }: { langs: readonly Lang[]; on: Lang | "all" | null; onPick: (l: Lang) => void; all?: { label: string; onPress: () => void } }) {
  const p = usePalette();
  const chip = (key: string, label: string, sel: boolean, press: () => void, c: { bg: string; fg: string }) => (
    <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: sel }} onPress={press}
      style={{ flex: 1, maxWidth: 150, minHeight: 44, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 2, alignItems: "center", justifyContent: "center", backgroundColor: sel ? c.bg : undefined, borderColor: sel ? c.bg : p.line }}>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontFamily: F.semi, fontSize: langs.length + (all ? 1 : 0) > 3 ? 14 : 15, color: sel ? c.fg : p.ink }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {langs.map((l) => chip(l, LANG_NAME[l].own, on === l, () => onPick(l), LANG_COLOR[l]))}
      {all ? chip("all", all.label, on === "all", all.onPress, { bg: p.ink, fg: p.onInk }) : null}
    </View>
  );
}

/** Una pregunta de elegir una entre varias, con su explicación debajo de cada opción. */
export function Choice({ title, detail, on, onPress }: { title: string; detail?: string; on: boolean; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={onPress} style={{ borderWidth: 2, borderColor: on ? p.ink : p.line, borderRadius: 10, padding: 16 }}>
      <Txt k="sub">{title}</Txt>
      {detail ? <Txt k="small" soft>{detail}</Txt> : null}
    </Pressable>
  );
}

export function LinkRow({ title, detail, onPress, left, right, locked }: { title: string; detail?: string; onPress: () => void; left?: React.ReactNode; right?: React.ReactNode; locked?: boolean }) {
  const p = usePalette();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.linkRow, { borderBottomColor: p.line, opacity: pressed ? 0.6 : 1 }]}>
      {left}
      <View style={{ flex: 1 }}>
        <Txt k="sub">{title}</Txt>
        {detail ? <Txt k="small" soft>{detail}</Txt> : null}
      </View>
      {right}
      <Icon name={locked ? "lock" : "next"} size={20} color={p.soft} />
    </Pressable>
  );
}

// ── Las placas ─────────────────────────────────────────────────────────────
/** Palabra con el segmento del puente invertido, como una letra vuelta a pintar. */
export function Marked({ word, cut, lang, size = 30, color }: { word: string; cut?: [string, string, string]; lang: Lang; size?: number; color?: string }) {
  const c = LANG_COLOR[lang];
  const [a, b, z] = cut ?? [word, "", ""];
  const base: TextStyle = { fontFamily: F.sign, fontSize: size, lineHeight: size * 1.18, color: color ?? c.fg };
  return (
    <Text style={base}>
      {a}
      {b ? <Text style={{ backgroundColor: c.hiBg, color: c.hiFg }}>{b}</Text> : null}
      {z}
    </Text>
  );
}

/** Una banda de color de lado a lado: una lengua, una palabra. Tócala y suena. */
export function Band({ lang, text, cut, size = 34, speak, note, dim, onPress, slim }: {
  lang: Lang; text: string; cut?: [string, string, string]; size?: number; speak?: string; note?: string; dim?: boolean; onPress?: () => void;
  /** En una línea, con el nombre de la lengua al final. */
  slim?: boolean;
}) {
  const c = LANG_COLOR[lang];
  const { st, L, ui } = useApp();
  const voice = useVoices();
  const can = voice(lang);
  const press = onPress ?? (can ? () => say(speak ?? text, lang, st) : undefined);
  return (
    <Pressable
      accessibilityRole={press ? "button" : undefined}
      accessibilityLabel={`${LANG_NAME[lang][ui]}: ${text}${note ? `, ${note}` : ""}`}
      accessibilityHint={can && !onPress ? L("Toca para oírlo", "Tap to hear it") : undefined}
      onPress={press}
      disabled={!press}
      style={({ pressed }) => [{ backgroundColor: c.bg, opacity: dim ? 0.55 : pressed ? 0.88 : 1 }]}
    >
      {slim ? (
        <View style={[s.column, { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 46 }]}>
          <View style={{ flex: 1 }}><Marked word={text} cut={cut} lang={lang} size={size} /></View>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: c.fg }}>{LANG_NAME[lang].own}</Text>
          {can && !onPress ? <Icon name="sound" size={18} color={c.fg} /> : null}
        </View>
      ) : (
        <View style={[s.column, s.band]}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 13, lineHeight: 16, color: c.fg }}>
              {LANG_NAME[lang].own}
              {note ? `, ${note}` : ""}
            </Text>
            <Marked word={text} cut={cut} lang={lang} size={size} />
          </View>
          {can && !onPress ? <Icon name="sound" size={22} color={c.fg} /> : null}
        </View>
      )}
    </Pressable>
  );
}

/** Las cuatro formas de una palabra, una encima de otra, con el puente marcado. */
export function WordWall({ word, bridge, size, only, slim }: { word: Word; bridge?: Bridge; size?: number; only?: Lang[]; slim?: boolean }) {
  const { st, L } = useApp();
  return (
    <View>
      {(only ?? LANGS).map((l) => {
        const f = formOf(word, l, st);
        const other = word.otherOrigin?.includes(l);
        const hidden = f.gender && f.article === "l'" ? (f.gender === "m" ? L("masculino", "masculine") : L("femenino", "feminine")) : undefined;
        return (
          <Band
            key={l}
            lang={l}
            text={f.full}
            size={size}
            slim={slim}
            cut={bridge && !other ? cutForm(f, bridge.mark[l]) : undefined}
            note={bridge && other ? L("otro origen", "different origin") : hidden}
          />
        );
      })}
    </View>
  );
}

/** El puente se busca en la palabra sin artículo, para no marcar la l de «la». */
export function cutForm(f: WordForm, mark: string): [string, string, string] {
  const [x, y, z] = split(f.bare, mark);
  return [f.full.slice(0, f.full.length - f.bare.length) + x, y, z];
}

/** Cuadradito con el código de la lengua. */
export function Tag({ lang, done = true }: { lang: Lang; done?: boolean }) {
  const p = usePalette();
  const c = LANG_COLOR[lang];
  return (
    <View style={[s.tag, done ? { backgroundColor: c.bg, borderColor: c.bg } : { borderColor: p.line }]}>
      <Text style={{ fontFamily: F.bold, fontSize: 13, lineHeight: 16, color: done ? c.fg : p.soft }}>{lang}</Text>
    </View>
  );
}

/** Frase en una lengua, con su altavoz. */
/** `onHear` sustituye a la voz del teléfono, por ejemplo con una grabación. */
export function Phrase({ lang, text, big, onHear }: { lang: Lang; text: string; big?: boolean; onHear?: () => void }) {
  const { st, L } = useApp();
  const voice = useVoices();
  const p = usePalette();
  const can = !!onHear || voice(lang);
  return (
    <Pressable
      accessibilityRole={can ? "button" : undefined}
      accessibilityLabel={`${lang}: ${text}`}
      accessibilityHint={can ? L("Toca para oírlo", "Tap to hear it") : undefined}
      disabled={!can}
      onPress={onHear ?? (() => say(text, lang, st))}
      style={({ pressed }) => ({ flexDirection: "row", gap: 12, alignItems: "flex-start", opacity: pressed ? 0.6 : 1, paddingVertical: 4 })}
    >
      <Tag lang={lang} />
      <Txt k={big ? "sub" : "body"} style={{ flex: 1 }}>{text}</Txt>
      {can ? <Icon name="sound" size={20} color={p.soft} /> : null}
    </Pressable>
  );
}

/** Aviso en una caja. `quiet` es para lo que conviene saber sin que sea un fallo. */
export function Notice({ text, quiet }: { text: string; quiet?: boolean }) {
  const p = usePalette();
  return <View style={{ backgroundColor: quiet ? p.warnBg : p.badBg, borderRadius: 8, padding: 12 }}><Txt k="small" accessibilityLiveRegion="polite">{text}</Txt></View>;
}

/** Solo aparece si el aparato se ha quedado sin sitio. */
export function Unsaved() {
  const { unsaved, L } = useApp();
  return unsaved ? <Notice text={L("No queda sitio para guardar lo último que hiciste. Borra un mazo grande o libera espacio, o se perderá al cerrar la app.", "There's no room to save your latest work. Delete a large deck or free up space, or it'll be lost when you close the app.")} /> : null;
}

export function Bar({ value, color }: { value: number; color?: string }) {
  const p = usePalette();
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: p.sunk, overflow: "hidden", flex: 1 }}>
      <View style={{ height: 8, width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, backgroundColor: color ?? p.ink }} />
    </View>
  );
}

export const Dot = ({ color, size = 10 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 10 10"><Circle cx={5} cy={5} r={5} fill={color} /></Svg>
);

export const s = StyleSheet.create({
  column: { width: "100%", maxWidth: COLUMN, alignSelf: "center", paddingHorizontal: GUTTER },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 10, height: 52 },
  iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  button: { minHeight: 52, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 13, justifyContent: "center" },
  chip: { minHeight: 44, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 16, justifyContent: "center" },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, borderBottomWidth: 1, minHeight: 60 },
  band: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  tag: { width: 28, height: 22, borderRadius: 4, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
