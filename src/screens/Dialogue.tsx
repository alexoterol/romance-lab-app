import React, { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { DIALOGUES } from "../content";
import { glossLang } from "../core/exercises";
import { LANGS, type Lang } from "../core/types";
import type { Props } from "../Navigation";
import { Quiz, Recap } from "../ui/deep";
import { Echo } from "../ui/echo";
import { Button, Chip, LangRow, s, Screen, Tabs, Txt } from "../ui/kit";
import { Report } from "../ui/report";
import { hush, say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, usePalette } from "../ui/theme";

export default function Dialogue({ route, navigation }: Props<"Dialogue">) {
  const { st, L, T, ui, dispatch } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const d = DIALOGUES.find((x) => x.id === route.params.id)!;
  const [lang, setLang] = useState<Lang>(route.params.lang ?? st.learning[0] ?? "it");
  const [help, setHelp] = useState<number[]>([]);
  const [playing, setPlaying] = useState(-1);
  const run = useRef(0);
  const [mode, setMode] = useState<"read" | "act">("read");
  /** Papel elegido, línea por la que va y si ya se ve lo que tocaba decir. */
  const [role, setRole] = useState<"A" | "B">("B");
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(false);
  const known = st.knows.find((l) => l !== lang);

  const stop = () => { run.current++; hush(); setPlaying(-1); };
  useEffect(() => stop, [lang, mode]);
  const restart = () => { setAt(0); setShown(false); };
  function play(i: number, id: number) {
    if (id !== run.current) return;
    const line = d.lines[i];
    if (!line) { setPlaying(-1); return; }
    setPlaying(i);
    say(line.s[lang], lang, st, () => play(i + 1, id));
  }
  const gloss = (x: (typeof d.lines)[number]["s"]) => x[glossLang(lang, known, ui)];
  // Al interpretar, la otra persona habla sola en cuanto le toca.
  const cue = mode === "act" ? d.lines[at] : undefined;
  const theirs = cue && cue.who !== role ? cue.s[lang] : null;
  useEffect(() => { if (theirs) say(theirs, lang, st); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [theirs, at]);

  const top = (
    <>
      <LangRow langs={LANGS} on={lang} onPick={(l) => { setLang(l); restart(); }} />
      <Tabs on={mode} onPick={(m) => { setMode(m); restart(); }} items={[["read", L("Leer y oír", "Read and hear")], ["act", L("Interpretar", "Act it out")]]} />
    </>
  );
  if (mode === "act") {
    const end = at >= d.lines.length;
    const mine = cue?.who === role;
    return (
      <Screen
        title={T(d.title)}
        onBack={navigation.goBack}
        follow={at > 0}
        footer={end ? <Button label={L("Otra vez, con el otro papel", "Again, in the other role")} onPress={() => { setRole(role === "A" ? "B" : "A"); restart(); }} />
          : mine && !shown ? <Button label={L("Ya lo dije", "I've said it")} onPress={() => { setShown(true); if (st.autoplay) say(cue!.s[lang], lang, st); }} />
          : <Button label={L("Seguir", "Continue")} onPress={() => { hush(); setShown(false); setAt(at + 1); if (at + 1 === d.lines.length) dispatch({ type: "heard", id: d.id, lang }); }} />}
      >
        {top}
        <Txt soft>{T(d.place)}. {L("Haces de una de las dos personas. Cuando te toque, dilo en voz alta antes de mirar.", "You play one of the two people. When it's your turn, say it out loud before you look.")}</Txt>
        {at === 0 ? <View style={s.wrap}><Chip label={L("Empiezo yo", "I speak first")} on={role === d.lines[0]!.who} onPress={() => { setRole(d.lines[0]!.who); setShown(false); }} /><Chip label={L("Empieza la otra persona", "They speak first")} on={role !== d.lines[0]!.who} onPress={() => { setRole(d.lines[0]!.who === "A" ? "B" : "A"); setShown(false); }} /></View> : null}
        <View style={{ gap: 10 }}>
          {d.lines.slice(0, at + 1).map((x, i) => {
            const me = x.who === role;
            const c = LANG_COLOR[lang];
            const hidden = me && i === at && !shown;
            return (
              <View key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "88%", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 2, borderColor: hidden ? c.bg : "transparent", backgroundColor: hidden ? p.bg : me ? c.bg : p.sunk }}>
                {hidden ? <Txt k="small" soft>{L("Te toca decir:", "Your line:")}</Txt> : null}
                <Txt color={hidden ? p.ink : me ? c.fg : p.ink} style={{ fontFamily: F.semi }}>{hidden ? gloss(x.s) : x.s[lang]}</Txt>
              </View>
            );
          })}
        </View>
        {mine && shown ? <Echo key={at} text={cue!.s[lang]} lang={lang} quietly /> : null}
        {end ? <Txt>{L("Hecho. Con el otro papel vas a oír lo que acabas de decir, y al revés.", "Done. In the other role you'll hear what you just said, and the other way round.")}</Txt> : null}
      </Screen>
    );
  }
  return (
    <Screen
      title={T(d.title)}
      onBack={navigation.goBack}
      footer={voice(lang) ? <Button label={playing >= 0 ? L("Parar", "Stop") : L("Oír el diálogo", "Play the dialogue")} onPress={() => { if (playing >= 0) stop(); else { const id = ++run.current; play(0, id); } }} /> : undefined}
    >
      {top}
      <Txt soft>{T(d.place)}. {L("Toca una línea para ver qué dice.", "Tap a line to see what it means.")}</Txt>
      <View style={{ gap: 10 }}>
        {d.lines.map((x, i) => {
          const c = LANG_COLOR[lang];
          const mine = x.who === "B";
          return (
            <Pressable key={i} accessibilityRole="button" onPress={() => setHelp((h) => (h.includes(i) ? h.filter((n) => n !== i) : [...h, i]))}
              style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "88%", backgroundColor: mine ? c.bg : p.sunk, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 2, borderColor: playing === i ? p.ink : "transparent" }}>
              <Txt color={mine ? c.fg : p.ink} style={{ fontFamily: F.semi }}>{x.s[lang]}</Txt>
              {help.includes(i) ? <Txt k="small" color={mine ? c.fg : p.soft} style={{ marginTop: 4 }}>{gloss(x.s)}</Txt> : null}
            </Pressable>
          );
        })}
      </View>
      {help.length ? <Report lang={lang} text={d.lines[help[help.length - 1]!]!.s[lang]} where={`${d.id}.${help[help.length - 1]! + 1}`} /> : null}
      <Txt k="head" style={{ marginTop: 12 }}>{L("¿Lo entendiste?", "Did you get it?")}</Txt>
      <Quiz key={`quiz-${lang}`} questions={d.questions} lang={lang} onDone={() => dispatch({ type: "heard", id: d.id, lang })} />
      <Txt k="head" style={{ marginTop: 12 }}>{L("Al releerlo, fíjate", "On a second read, notice")}</Txt>
      <View style={{ marginTop: -8 }}><Recap items={d.notes} /></View>
    </Screen>
  );
}
