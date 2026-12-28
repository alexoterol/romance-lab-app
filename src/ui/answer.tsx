import React from "react";
import { Pressable, Text, View } from "react-native";
import type { Heard } from "../core/text";
import type { Lang } from "../core/types";
import { s, Tag, Txt } from "./kit";
import { useApp } from "./store";
import { F, usePalette } from "./theme";

/** Los signos que faltan en muchos teclados. */
export const KEYS: Record<Lang, string[]> = {
  es: ["á", "é", "í", "ó", "ú", "ñ"],
  pt: ["ã", "õ", "ç", "á", "â", "é", "ê", "í", "ó", "ô", "ú"],
  it: ["à", "è", "é", "ì", "ò", "ù"],
  fr: ["é", "è", "ê", "à", "â", "ç", "î", "ô", "û", "œ"],
};
export function Accents({ lang, onKey }: { lang: Lang; onKey: (k: string) => void }) {
  const p = usePalette();
  return (
    <View style={s.wrap}>
      {KEYS[lang].map((k) => (
        <Pressable key={k} accessibilityRole="button" accessibilityLabel={k} onPress={() => onKey(k)} style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: p.sunk, alignItems: "center", justifyContent: "center" }}>
          <Txt k="sub">{k}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

export const Ask = ({ lang, label }: { lang: Lang; label: string }) => (
  <View style={{ flexDirection: "row", gap: 10, alignItems: "center", paddingTop: 8 }}>
    <Tag lang={lang} />
    <Txt soft style={{ flex: 1 }}>{label}</Txt>
  </View>
);

/** Un dictado corregido: lo que se oía, con lo fallado en color, y debajo lo que se escribió. */
export function Compared({ words }: { words: Heard[] }) {
  const { L } = useApp();
  const p = usePalette();
  const line = (side: "want" | "got") => {
    const list = words.filter((x) => x[side]);
    return list.map((x, i) => {
      const glue = i && !/['’]$/.test(list[i - 1]![side]) ? " " : "";
      const off = x.mark !== "ok";
      return (
        <React.Fragment key={i}>
          {glue}
          <Text style={!off ? undefined : side === "got" ? { textDecorationLine: "line-through" } : { color: x.mark === "accent" ? p.ok : p.bad, fontFamily: F.bold }}>{x[side]}</Text>
        </React.Fragment>
      );
    });
  };
  const wrote = words.some((x) => x.got);
  return (
    <View style={{ gap: 6 }}>
      <Txt style={{ fontSize: 21, lineHeight: 31 }}>{line("want")}</Txt>
      {wrote && words.some((x) => x.mark !== "ok") ? <Txt soft><Txt k="small" soft>{L("Escribiste: ", "You wrote: ")}</Txt>{line("got")}</Txt> : null}
    </View>
  );
}

/** Lo elegido, y si era lo bueno. */
export interface Picked { right: boolean; said: string }

export function Options({ items, answer, result, onPick, row }: { items: string[]; answer: string; result: Picked | null; onPick: (o: string) => void; /** En fila, si son cortas. */ row?: boolean }) {
  const p = usePalette();
  return (
    <View style={{ gap: 10, flexDirection: row ? "row" : "column" }}>
      {items.map((o) => {
        const good = result && o === answer;
        const bad = result && !result.right && o === result.said;
        return (
          <Pressable key={o} accessibilityRole="button" accessibilityState={{ disabled: !!result, selected: !!result && o === result.said }} disabled={!!result} onPress={() => onPick(o)}
            style={({ pressed }) => ({
              ...(row ? { flex: 1, alignItems: "center" as const } : {}), minHeight: 56, borderRadius: 10, borderWidth: 2, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 10,
              borderColor: good ? p.ok : bad ? p.bad : pressed ? p.ink : p.line,
              backgroundColor: good ? p.okBg : bad ? p.badBg : p.bg,
              opacity: result && !good && !bad ? 0.5 : 1,
            })}>
            <Txt k="sub" style={{ fontSize: 19 }}>{o}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
