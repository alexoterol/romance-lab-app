import React, { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { DIALOGUES } from "../content";
import { LANGS, type Lang } from "../core/types";
import type { Props } from "../Navigation";
import { Button, Chip, s, Screen, Txt } from "../ui/kit";
import { hush, say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

export default function Dialogue({ route, navigation }: Props<"Dialogue">) {
  const { st, L, T, ui, dispatch } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const d = DIALOGUES.find((x) => x.id === route.params.id)!;
  const [lang, setLang] = useState<Lang>(st.learning[0] ?? "it");
  const [help, setHelp] = useState<number[]>([]);
  const [playing, setPlaying] = useState(-1);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const run = useRef(0);
  const known = st.knows.find((l) => l !== lang);

  const stop = () => { run.current++; hush(); setPlaying(-1); };
  useEffect(() => stop, [lang]);
  function play(i: number, id: number) {
    if (id !== run.current) return;
    const line = d.lines[i];
    if (!line) { setPlaying(-1); return; }
    setPlaying(i);
    say(line.s[lang], lang, st, () => play(i + 1, id));
  }
  return (
    <Screen
      title={T(d.title)}
      onBack={navigation.goBack}
      footer={voice(lang) ? <Button label={playing >= 0 ? L("Parar", "Stop") : L("Oír el diálogo", "Play the dialogue")} onPress={() => { if (playing >= 0) stop(); else { const id = ++run.current; play(0, id); } }} /> : undefined}
    >
      <View style={s.wrap}>{LANGS.map((l) => <Chip key={l} lang={l} on={l === lang} label={LANG_NAME[l].own} onPress={() => { setLang(l); setPicks({}); }} />)}</View>
      <Txt soft>{T(d.place)}. {L("Toca una línea para ver qué dice.", "Tap a line to see what it means.")}</Txt>
      <View style={{ gap: 10 }}>
        {d.lines.map((x, i) => {
          const c = LANG_COLOR[lang];
          const mine = x.who === "B";
          return (
            <Pressable key={i} accessibilityRole="button" onPress={() => setHelp((h) => (h.includes(i) ? h.filter((n) => n !== i) : [...h, i]))}
              style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "88%", backgroundColor: mine ? c.bg : p.sunk, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 2, borderColor: playing === i ? p.ink : "transparent" }}>
              <Txt color={mine ? c.fg : p.ink} style={{ fontFamily: F.semi }}>{x.s[lang]}</Txt>
              {help.includes(i) ? <Txt k="small" color={mine ? c.fg : p.soft} style={{ marginTop: 4 }}>{known ? x.s[known] : ui === "en" ? x.s.en : x.s.es}</Txt> : null}
            </Pressable>
          );
        })}
      </View>
      <Txt k="head" style={{ marginTop: 12 }}>{L("¿Lo entendiste?", "Did you get it?")}</Txt>
      {d.questions.map((q, i) => {
        const got = picks[i];
        return (
          <View key={i} style={{ gap: 8 }}>
            <Txt k="sub">{T(q.q)}</Txt>
            {q.options.map((o, j) => {
              const shown = got !== undefined;
              const good = shown && j === q.answer;
              const bad = shown && j === got && j !== q.answer;
              return (
                <Pressable key={j} accessibilityRole="button" disabled={shown}
                  onPress={() => { setPicks({ ...picks, [i]: j }); if (Object.keys(picks).length + 1 === d.questions.length) dispatch({ type: "heard", id: d.id, lang }); if (st.learning.includes(lang)) dispatch({ type: "answer", lang, ok: j === q.answer }); }}
                  style={{ minHeight: 48, justifyContent: "center", borderWidth: 2, borderRadius: 10, paddingHorizontal: 14, borderColor: good ? p.ok : bad ? p.bad : p.line, backgroundColor: good ? p.okBg : bad ? p.badBg : p.bg }}>
                  <Txt>{T(o)}</Txt>
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </Screen>
  );
}
