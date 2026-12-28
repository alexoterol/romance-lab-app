import React, { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, useWindowDimensions, View, type TextProps } from "react-native";
import { parseRich } from "../core/rich";
import { LANGS, type GrammarRow, type Lang, type Rich as RichText, type TableRow, type Text as PlainText } from "../core/types";
import { Icon, Phrase, Tag, Txt } from "./kit";
import { say, useVoices } from "./speech";
import { useApp } from "./store";
import { COLUMN, F, usePalette } from "./theme";

/** Un sufijo como «-gem» no debe partirse por el guion: U+FEFF lo impide sin verse, también en Android. */
const whole = (s: string) => s.replace(/(^|[\s(])-(?=[^\s\d-])/g, "$1-\uFEFF");

/** Texto con formas citadas: cada una sale con el color de su lengua y suena al tocarla. */
export function Rich({ text, k, soft, style }: { text: RichText; k?: "body" | "small"; soft?: boolean; style?: TextProps["style"] }) {
  const { T, st } = useApp();
  const p = usePalette();
  const voice = useVoices();
  return (
    <Txt k={k} soft={soft} style={style}>
      {parseRich(T(text)).map((x, i) => {
        switch (x.kind) {
          case "text":
            return x.text;
          case "bold":
            return <Text key={i} style={{ fontFamily: F.bold }}>{x.text}</Text>;
          case "form": {
            const can = voice(x.lang);
            return (
              <Text key={i} onPress={can ? () => say(x.text, x.lang, st) : undefined} suppressHighlighting={!can} style={{ fontFamily: F.semi, color: p.text[x.lang] }}>
                {whole(x.text)}
              </Text>
            );
          }
          case "aside":
            return (
              <Text key={i} style={x.code === "no" ? { textDecorationLine: "line-through", color: p.soft } : { fontStyle: "italic" }}>
                {x.text}
              </Text>
            );
        }
      })}
    </Txt>
  );
}

/** Truco para recordar: recuadro de tinta, para que no se confunda con los ejemplos ni con los avisos. */
export function Memo({ text, title }: { text: RichText; title?: string }) {
  const p = usePalette();
  const { L } = useApp();
  return (
    <View style={{ borderWidth: 1.5, borderColor: p.ink, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, gap: 4 }}>
      <Txt k="small" style={{ fontFamily: F.bold }}>{title ?? L("Para recordarlo", "To remember it")}</Txt>
      <Rich text={text} />
    </View>
  );
}

/** Dos lenguas en columnas; cuatro, en columnas si caben y si no en cuadrícula. */
export function CompareTable({ rows, langs }: { rows: TableRow[]; langs: readonly Lang[] }) {
  const { T, st } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const wide = Math.min(useWindowDimensions().width, COLUMN) >= 600;
  const columns = langs.length <= 2 || wide;
  const cell = (r: TableRow, l: Lang) => (
    <Pressable
      key={l}
      accessibilityRole={voice(l) ? "button" : undefined}
      accessibilityLabel={`${l}: ${r.forms[l]}`}
      disabled={!voice(l)}
      onPress={() => say(r.forms[l].replace(/\s*\/\s*/g, ", ").replace(/[()]/g, ""), l, st)}
      style={({ pressed }) => ({ ...(columns ? { flex: 1.35 } : { width: "50%", paddingRight: 10 }), opacity: pressed ? 0.5 : 1 })}
    >
      <Txt color={p.text[l]} style={{ fontFamily: F.signSoft, fontSize: 18, lineHeight: 23 }}>{whole(r.forms[l])}</Txt>
    </Pressable>
  );
  return (
    <View>
      {columns ? (
        <View style={{ flexDirection: "row", gap: 12, paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: p.ink }}>
          <View style={{ flex: 1 }} />
          {langs.map((l) => <View key={l} style={{ flex: 1.35 }}><Tag lang={l} /></View>)}
        </View>
      ) : null}
      {rows.map((r, i) => (
        <View key={i} style={{ borderTopWidth: columns && i === 0 ? 0 : 1, borderTopColor: p.line, paddingVertical: 9, ...(columns ? { flexDirection: "row", gap: 12 } : { gap: 4 }) }}>
          <Txt k="small" soft style={columns ? { flex: 1, paddingTop: 2 } : undefined}>{T(r.label)}</Txt>
          {columns ? langs.map((l) => cell(r, l)) : <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 2 }}>{langs.map((l) => cell(r, l))}</View>}
        </View>
      ))}
    </View>
  );
}

/** La explicación larga de un patrón: párrafos, tabla y más frases. */
export function Depth({ row, langs }: { row: GrammarRow; langs: readonly Lang[] }) {
  const p = usePalette();
  const { ui } = useApp();
  return (
    <View style={{ gap: 14 }}>
      {row.more.map((x, i) => <Rich key={i} text={x} />)}
      <CompareTable rows={row.table} langs={langs} />
      {row.examples.map((e, i) => (
        <View key={i} style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 }}>
          {langs.map((l) => <Phrase key={l} lang={l} text={e[l]} />)}
          {ui === "en" ? <Txt k="small" soft>{e.en}</Txt> : null}
        </View>
      ))}
    </View>
  );
}

export function Disclosure({ open: initially = false, label, children }: { open?: boolean; label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(initially);
  const p = usePalette();
  return (
    <View style={{ gap: 14 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((x) => !x)}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48, borderTopWidth: 1, borderBottomWidth: open ? 0 : 1, borderColor: p.line, opacity: pressed ? 0.6 : 1 })}>
        <Txt k="sub">{label}</Txt>
        <View style={{ transform: [{ rotate: open ? "-90deg" : "90deg" }] }}><Icon name="next" size={20} color={p.soft} /></View>
      </Pressable>
      {open ? children : null}
    </View>
  );
}

/** Preguntas de comprensión sobre un texto. Avisa cuando están todas contestadas. */
export function Quiz({ questions, lang, onDone }: { questions: { q: PlainText; options: PlainText[]; answer: number }[]; lang: Lang; onDone: () => void }) {
  const { T, st, dispatch } = useApp();
  const p = usePalette();
  const [picks, setPicks] = useState<Record<number, number>>({});
  const pick = (i: number, j: number) => {
    const now = { ...picks, [i]: j };
    setPicks(now);
    if (Object.keys(now).length === questions.length) onDone();
    if (st.learning.includes(lang)) dispatch({ type: "answer", lang, ok: j === questions[i]!.answer });
  };
  return (
    <>
      {questions.map((q, i) => {
        const got = picks[i];
        const shown = got !== undefined;
        return (
          <View key={i} style={{ gap: 8 }}>
            <Txt k="sub">{T(q.q)}</Txt>
            {q.options.map((o, j) => {
              const good = shown && j === q.answer;
              const bad = shown && j === got && !good;
              return (
                <Pressable key={j} accessibilityRole="button" accessibilityState={{ disabled: shown, selected: j === got }} disabled={shown} onPress={() => pick(i, j)}
                  style={{ minHeight: 48, justifyContent: "center", borderWidth: 2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderColor: good ? p.ok : bad ? p.bad : p.line, backgroundColor: good ? p.okBg : bad ? p.badBg : p.bg }}>
                  <Txt>{T(o)}</Txt>
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </>
  );
}

/** Lista de frases que hay que llevarse. */
export function Recap({ items }: { items: RichText[] }) {
  const p = usePalette();
  return (
    <View>
      {items.map((x, i) => (
        <View key={i} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: p.line }}>
          <Rich text={x} />
        </View>
      ))}
    </View>
  );
}

/** Lenguas que se comparan al explicar: la que ya habla y la que estudia. */
export const pairFor = (from: Lang | undefined, target: Lang): Lang[] => (from && from !== target ? LANGS.filter((l) => l === from || l === target) : [target]);

/** El gancho propio se guarda al salir del campo, sin botón. */
export function OwnHook({ word }: { word: string }) {
  const { state, dispatch, L } = useApp();
  const p = usePalette();
  const [text, setText] = useState(state.notes[word] ?? "");
  const last = useRef({ text, saved: text });
  last.current.text = text;
  const save = () => {
    const x = last.current;
    if (x.text.trim() !== x.saved.trim()) { x.saved = x.text; dispatch({ type: "note", word, text: x.text }); }
  };
  // El botón «atrás» de Android cierra el teclado sin quitar el foco: se guarda también al irse.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => save, []);
  return (
    <TextInput
      value={text}
      onChangeText={setText}
      onBlur={save}
      onSubmitEditing={save}
      multiline
      submitBehavior="blurAndSubmit"
      maxLength={280}
      placeholder={L("Escribe tu propio gancho", "Write your own hook")}
      placeholderTextColor={p.soft}
      accessibilityLabel={L("Tu gancho para esta palabra", "Your hook for this word")}
      style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, fontFamily: F.body, fontSize: 17, lineHeight: 24, color: p.ink }}
    />
  );
}
