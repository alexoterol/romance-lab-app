import React, { useEffect, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { readingsById } from "../content";
import { glossLang } from "../core/exercises";
import { LANGS, type Lang, type Sentence } from "../core/types";
import type { Props } from "../Navigation";
import { Disclosure, Quiz, Recap } from "../ui/deep";
import { Echo } from "../ui/echo";
import { Button, Chip, IconButton, LangRow, Phrase, s, Screen, Tag, Txt } from "../ui/kit";
import { Report } from "../ui/report";
import { hush, say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

/** Alguien toma la palabra: raya de diálogo, o su nombre en un chat. */
const TURN = /^(—|\p{Lu}{2,}: )/u;
/** La raya del diálogo no se pronuncia. */
const aloud = (x: string) => x.replace(/^[—«“"¶\s]+/, "").replace(/[★☆]+/g, "").replace(/ — /g, ", ").trim();

export default function Reading({ route, navigation }: Props<"Reading">) {
  const { st, L, T, ui, dispatch } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const r = readingsById.get(route.params.id)!;
  const [lang, setLang] = useState<Lang>(route.params.lang ?? st.learning[0] ?? "it");
  /** La frase tocada y la que suena, contando desde el principio del texto. */
  const [open, setOpen] = useState(-1);
  const [playing, setPlaying] = useState(-1);
  const [hidden, setHidden] = useState(false);
  const run = useRef(0);
  const known = st.knows.find((l) => l !== lang);
  const gloss = (x: Sentence) => x[glossLang(lang, known, ui)];
  const all = r.paras.flat();
  const others = st.learning.filter((l) => l !== lang && l !== known);

  const stop = () => { run.current++; hush(); setPlaying(-1); };
  useEffect(() => stop, [lang]);
  function play(i: number, id: number, last = all.length - 1) {
    if (id !== run.current) return;
    const x = all[i];
    if (!x || i > last) { setPlaying(-1); return; }
    setPlaying(i);
    say(aloud(x[lang]), lang, st, () => play(i + 1, id, last));
  }
  const start = (i: number, last?: number) => { hush(); const id = ++run.current; play(i, id, last); };

  let n = 0;
  return (
    <Screen
      title={T(r.title)}
      onBack={navigation.goBack}
      footer={voice(lang) ? <Button label={playing >= 0 ? L("Parar", "Stop") : L("Oír el texto", "Hear the text")} onPress={() => (playing >= 0 ? stop() : start(0))} /> : undefined}
    >
      <LangRow langs={LANGS} on={lang} onPick={(l) => { setLang(l); setOpen(-1); }} />
      <Txt soft>{r.level}. {T(r.lead)}. {L("Toca una frase para ver qué dice.", "Tap a sentence to see what it says.")}</Txt>
      {voice(lang) ? (
        <View style={s.wrap}>
          <Chip label={L("Leer", "Read")} on={!hidden} onPress={() => setHidden(false)} />
          <Chip label={L("Solo oír", "Listen only")} on={hidden} onPress={() => { setHidden(true); setOpen(-1); }} />
        </View>
      ) : null}
      {hidden ? (
        <View style={{ backgroundColor: p.sunk, borderRadius: 12, padding: 20, gap: 8 }}>
          <Txt k="sub">{playing >= 0 ? L(`Frase ${playing + 1} de ${all.length}`, `Sentence ${playing + 1} of ${all.length}`, { pt: `Frase ${playing + 1} de ${all.length}`, it: `Frase ${playing + 1} di ${all.length}`, fr: `Phrase ${playing + 1} sur ${all.length}` }) : L("El texto está escondido", "The text is hidden")}</Txt>
          <Txt soft>{L("Óyelo entero, contesta a las preguntas y después destápalo.", "Listen to all of it, answer the questions, then uncover it.")}</Txt>
        </View>
      ) : (
        <View style={{ gap: 18 }}>
          {r.paras.map((para, i) => {
            const from = n;
            n += para.length;
            const at = open >= from && open < from + para.length ? open : -1;
            return (
              <View key={i} style={{ gap: 10 }}>
                <Txt style={{ fontSize: 19, lineHeight: 31 }}>
                  {para.map((x, j) => {
                    const k = from + j;
                    const on = k === open;
                    return (
                      <React.Fragment key={j}>
                      {j ? (TURN.test(x.es) ? "\n" : " ") : ""}
                      <Text onPress={() => setOpen(on ? -1 : k)} suppressHighlighting
                        style={on ? { backgroundColor: LANG_COLOR[lang].bg, color: LANG_COLOR[lang].fg } : k === playing ? { color: p.text[lang], fontFamily: F.semi } : undefined}>
                        {x[lang]}
                      </Text>
                      </React.Fragment>
                    );
                  })}
                </Txt>
                {at >= 0 ? (
                  <View style={{ backgroundColor: p.sunk, borderRadius: 10, paddingLeft: 14, paddingRight: 6, paddingVertical: 8 }}>
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    <View style={{ flex: 1, gap: 6, paddingVertical: 4 }}>
                      <Txt>{gloss(all[at]!)}</Txt>
                      {others.map((l) => (
                        <View key={l} style={{ flexDirection: "row", gap: 10 }}><Tag lang={l} /><Txt k="small" style={{ flex: 1 }}>{all[at]![l]}</Txt></View>
                      ))}
                    </View>
                    {voice(lang) ? <IconButton name="sound" label={L("Oír esta frase", "Hear this sentence")} onPress={() => start(at, at)} /> : null}
                  </View>
                  <View style={{ gap: 4, paddingRight: 8, paddingTop: 4 }}>
                    <Echo key={at} text={aloud(all[at]![lang])} lang={lang} quietly />
                    <Report lang={lang} text={all[at]![lang]} where={`${r.id}.${at + 1}`} />
                  </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}

      <Txt k="head" style={{ marginTop: 12 }}>{L("¿Lo entendiste?", "Did you get it?")}</Txt>
      <Quiz key={`quiz-${lang}`} questions={r.questions} lang={lang} onDone={() => dispatch({ type: "heard", id: `read:${r.id}`, lang })} />

      {voice(lang) ? (
        <View style={{ gap: 8, marginTop: 12 }}>
          <Txt k="head">{L("Escríbelo de oído", "Write it by ear")}</Txt>
          <Txt soft>{L("Cinco frases de este texto. Es lo que más enseña a separar las palabras cuando alguien habla.", "Five sentences from this text. Nothing teaches you to pick words out of speech faster.")}</Txt>
          <Button quiet label={L("Hacer el dictado", "Take the dictation")} onPress={() => { stop(); navigation.navigate("Dictation", { id: r.id, lang }); }} />
        </View>
      ) : null}

      <Txt k="head" style={{ marginTop: 12 }}>{L("Al releerlo, fíjate", "On a second read, notice")}</Txt>
      <View style={{ marginTop: -8 }}><Recap items={r.notes} /></View>

      <Txt k="head" style={{ marginTop: 12 }}>{L("Para quedarte", "Worth keeping")}</Txt>
      <View style={{ marginTop: -8 }}>
        {r.keys.map((k) => (
          <View key={k.es} style={{ borderBottomWidth: 1, borderBottomColor: p.line, paddingVertical: 8 }}>
            <Phrase lang={lang} text={k[lang]} big />
            <Txt k="small" soft style={{ paddingLeft: 40 }}>{gloss(k)}</Txt>
          </View>
        ))}
      </View>
      {st.learning.includes(lang) ? <Button quiet label={L("Estudiarlas en tarjetas", "Study them as cards")} onPress={() => navigation.navigate("Deck", { id: `r-${r.id}`, lang })} /> : null}

      <Txt k="head" style={{ marginTop: 12 }}>{L("Ahora tú", "Your turn")}</Txt>
      <Txt>{T(r.task)}</Txt>
      <Draft key={`draft-${lang}`} id={`read:${r.id}:${lang}`} label={L(`Escribe aquí en ${LANG_NAME[lang].es}`, `Write here in ${LANG_NAME[lang].en}`, { pt: `Escreva aqui em ${LANG_NAME[lang].pt}`, it: `Scrivi qui in ${LANG_NAME[lang].it}`, fr: `Écris ici en ${LANG_NAME[lang].fr}` })} />
      <Disclosure label={L("Comparar con un ejemplo", "Compare with an example")}>
        <View style={{ gap: 4 }}>
          <Txt k="small" soft>{L("Es una manera de decirlo, no la única. Busca una cosa que te gustaría robarle.", "It's one way to say it, not the only one. Look for one thing you'd like to steal.")}</Txt>
          {r.model.map((x, i) => (
            <View key={i}>
              <Phrase lang={lang} text={x[lang]} />
              <Txt k="small" soft style={{ paddingLeft: 40, paddingBottom: 6 }}>{gloss(x)}</Txt>
            </View>
          ))}
        </View>
      </Disclosure>
    </Screen>
  );
}

/** Lo escrito se guarda solo, al salir del campo o de la pantalla. */
function Draft({ id, label }: { id: string; label: string }) {
  const { state, dispatch } = useApp();
  const p = usePalette();
  const [text, setText] = useState(state.notes[id] ?? "");
  const last = useRef({ text, saved: text });
  last.current.text = text;
  const save = () => {
    const x = last.current;
    if (x.text.trim() !== x.saved.trim()) { x.saved = x.text; dispatch({ type: "note", word: id, text: x.text }); }
  };
  useEffect(() => save, []);
  return (
    <TextInput
      value={text} onChangeText={setText} onBlur={save} multiline maxLength={3000}
      placeholder={label} placeholderTextColor={p.soft} accessibilityLabel={label} textAlignVertical="top"
      autoCorrect={false} spellCheck={false}
      style={{ backgroundColor: p.sunk, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, minHeight: 132, fontFamily: F.body, fontSize: 17, lineHeight: 25, color: p.ink }}
    />
  );
}
