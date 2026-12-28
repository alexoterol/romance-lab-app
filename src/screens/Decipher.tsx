import React, { useMemo, useState } from "react";
import { Share, Text, View } from "react-native";
import { bridgesOf, PUZZLES, SENTENCES, WORDS, wordsById } from "../content";
import { askAbout, dailyPuzzle, squares } from "../core/decipher";
import { dayKey, decodedRun } from "../core/state";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { Ask, Options, type Picked } from "../ui/answer";
import { Button, LinkRow, Phrase, Screen, Txt } from "../ui/kit";
import { say } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

/** Una frase al día en una lengua hermana, para descubrir cuánto se entiende ya. */
export default function Decipher({ navigation }: Props<"Decipher">) {
  const { state, st, dispatch, L, T, ui } = useApp();
  const p = usePalette();
  const [day] = useState(() => dayKey());
  const { n, puzzle, lang } = useMemo(() => dailyPuzzle(PUZZLES, day, st, wordsById), [day, st]);
  const sentence = SENTENCES[puzzle.s]!;
  const from = st.knows.find((l) => l !== lang) ?? null;
  const [asks] = useState(() => askAbout(puzzle, lang, from, wordsById, WORDS, st, sentence));
  const [marks, setMarks] = useState(state.decoded[day] ?? "");
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<Picked | null>(null);
  const ask = asks[marks.length];
  const over = !ask && !result;
  const own = LANG_NAME[lang];
  const studied = st.learning.includes(lang);

  /** La frase, con la palabra que se pregunta pintada. */
  const drawn = (() => {
    const text = sentence[lang];
    const now = result ? asks[marks.length - 1] : ask;
    const at = now ? ([...text.matchAll(/[\p{L}\d-]+/gu)].find((m) => m[0].toLowerCase() === now.shown)?.index ?? -1) : -1;
    const base = { fontFamily: F.sign, fontSize: 36, lineHeight: 46, color: p.ink } as const;
    if (at < 0 || !now) return <Text style={base}>{text}</Text>;
    const end = at + now.shown.length;
    return <Text style={base}>{text.slice(0, at)}<Text style={{ backgroundColor: LANG_COLOR[lang].bg, color: LANG_COLOR[lang].fg }}>{text.slice(at, end)}</Text>{text.slice(end)}</Text>;
  })();

  const pick = (o: string) => {
    if (!ask) return;
    const right = o === ask.answer;
    setResult({ right, said: o });
    const next = marks + (right ? (hint ? "1" : "2") : "0");
    setMarks(next);
    if (next.length === asks.length) dispatch({ type: "decoded", day, marks: next });
  };
  const word = (result ? asks[marks.length - 1] : ask)?.word;
  const bridge = word && bridgesOf(word.id).find((b) => b.kind === "sound" && !word.otherOrigin?.includes(lang));

  if (over) {
    const got = [...marks].filter((x) => x !== "0").length;
    const run = decodedRun(state);
    const share = () => {
      const message = `Descifra ${n}, ${own[ui]}\n${squares(marks)}\n${L(`Entendí ${got} de ${marks.length} palabras${studied ? "" : ` sin haber estudiado ${own.es}`}.`, `I understood ${got} of ${marks.length} words${studied ? "" : ` without ever studying ${own.en}`}.`)}\nRomanica`;
      void Share.share({ message }).catch(() => undefined);
    };
    return (
      <Screen
        title={L(`Entendiste ${got} de ${marks.length}`, `You got ${got} of ${marks.length}`)}
        onBack={navigation.goBack}
        footer={<Button label={L("Compartir el resultado", "Share the result")} onPress={share} />}
      >
        <Txt style={{ fontSize: 34, lineHeight: 42 }} accessibilityLabel={L(`${got} de ${marks.length}`, `${got} of ${marks.length}`)}>{squares(marks)}</Txt>
        {!studied && got ? <Txt>{L(`Y no has estudiado ${own.es}. Eso es lo que comparten estas lenguas.`, `And you haven't studied ${own.en}. That's how much these languages share.`)}</Txt> : null}
        <View style={{ gap: 4 }}>
          {LANGS.map((l) => <Phrase key={l} lang={l} text={sentence[l]} big={l === lang} />)}
          {ui === "en" ? <Txt soft style={{ paddingLeft: 40 }}>{sentence.en}</Txt> : null}
        </View>
        <View>
          <Txt k="head">{L("Las palabras", "The words")}</Txt>
          {asks.map((a) => <LinkRow key={a.word.id} title={a.word.forms[lang].full} detail={a.answer} onPress={() => navigation.navigate("Word", { id: a.word.id })} />)}
        </View>
        <Txt k="small" soft>{run > 1 ? L(`${run} días descifrando. `, `${run} days deciphering. `) : ""}{L("Mañana, otra frase.", "Another sentence tomorrow.")}</Txt>
      </Screen>
    );
  }
  return (
    <Screen
      onBack={navigation.goBack}
      right={<Txt soft style={{ paddingTop: 10, paddingRight: 10 }}>{L(`Descifra ${n}`, `Decipher ${n}`)}</Txt>}
      footer={result ? <Button label={marks.length === asks.length ? L("Ver la frase entera", "See the whole sentence") : L("Seguir", "Continue")} onPress={() => { setResult(null); setHint(false); if (marks.length === asks.length && st.autoplay) say(sentence[lang], lang, st); }} /> : undefined}
    >
      <Ask lang={lang} label={studied ? L("Sin diccionario: ¿qué significa lo marcado?", "No dictionary: what does the marked word mean?") : L(`Nunca has estudiado ${own.es}. ¿Qué significa lo marcado?`, `You've never studied ${own.en}. What does the marked word mean?`)} />
      {drawn}
      {word ? <Options key={word.id} items={(result ? asks[marks.length - 1]! : ask!).options} answer={(result ? asks[marks.length - 1]! : ask!).answer} result={result} onPick={pick} /> : null}
      {word && (hint || result) ? (
        <View style={{ gap: 4 }}>
          {LANGS.filter((l) => l !== lang && (result || l !== from)).map((l) => <Phrase key={l} lang={l} text={word.forms[l].full} />)}
          {bridge ? <Txt k="small" soft>{T(bridge.text)}</Txt> : null}
        </View>
      ) : null}
      {!hint && !result ? <Button quiet label={L("Pista: ver las otras lenguas", "Clue: see the other languages")} onPress={() => setHint(true)} /> : null}
      <Txt style={{ fontSize: 24, lineHeight: 30 }}>{squares(marks)}</Txt>
    </Screen>
  );
}
