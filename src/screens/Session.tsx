import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bridgesById, bridgesOf, examplesOf, FALSE_FRIENDS, guidesById, hooksOf, isVague, library, unitsById, WORDS, wordsById } from "../content";
import { adviceFor } from "../core/advice";
import { bridgeGame, formOf, friendGame, glossLang, isRight, lesson, ratingFor, review, swapArticle, tilesOf, whichGame, wordIn, type Step } from "../core/exercises";
import { tomorrow } from "../core/remind";
import { dayKey, lessonCards } from "../core/state";
import { concerns } from "../core/rich";
import { check, dictation, type Verdict } from "../core/text";
import { LANGS, type Lang, type Rich as RichText, type Unit, type Word } from "../core/types";
import type { Props } from "../Navigation";
import { AfterAd } from "../ui/adBreak";
import { Accents, Ask, Compared, Options } from "../ui/answer";
import { Depth, Disclosure, Memo, pairFor, Recap, Rich } from "../ui/deep";
import { Echo } from "../ui/echo";
import { Band, Bar, Button, cutForm, Icon, IconButton, KEYBOARD, LinkRow, Phrase, s, Screen, Tag, Txt, Unsaved, WordWall } from "../ui/kit";
import { pause, pausedAt, unpause } from "../ui/paused";
import { RemindCard } from "../ui/RemindCard";
import { Report } from "../ui/report";
import { hush, say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { usePlan, type Next } from "../ui/usePlan";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

interface Result { right: boolean; verdict: Verdict; answer: string; said: string }
interface Miss { step: Step; answer: string }
const NO_TRACE = { sister: 0, article: 0, words: 0, bridgeless: 0, total: 0 };

export default function Session({ route, navigation }: Props<"Session">) {
  const { state, st, dispatch, L } = useApp();
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const voice = useVoices();
  const params = route.params;

  const plan = usePlan();
  const part = params.mode === "lesson" ? params.part ?? 1 : 1;
  const key = params.mode === "lesson" ? `${params.unit}:${params.lang}:${part}` : null;
  const [back] = useState(() => (key ? pausedAt(key, dayKey()) : null));

  const [steps, setSteps] = useState<Step[]>(() => {
    if (back) return back.steps;
    switch (params.mode) {
      case "lesson": return lesson(unitsById.get(params.unit)!, params.lang, wordsById, WORDS, st, Math.random, part);
      case "review": return review(state, library);
      case "which": return whichGame(WORDS, st);
      case "friends": return friendGame(FALSE_FRIENDS, st);
      case "bridge": return bridgeGame(bridgesById.get(params.id)!, wordsById, st);
    }
  });
  const [i, setI] = useState(back?.i ?? 0);
  const [result, setResult] = useState<Result | null>(null);
  const [text, setText] = useState("");
  /** Fichas puestas, por su sitio en la bandeja. */
  const [built, setBuilt] = useState<number[]>([]);
  const [score, setScore] = useState(back?.score ?? { right: 0, total: 0 });
  const [misses, setMisses] = useState<Miss[]>(back?.misses ?? []);
  const [trace, setTrace] = useState(NO_TRACE);
  const repeated = useRef(new Set<string>(back?.repeated));
  const step = steps[i];

  // Las tarjetas de la lección existen antes de la primera respuesta, para poder ponerles nota.
  useEffect(() => {
    if (params.mode === "lesson") {
      // La primera mitad estrena solo lo suyo; la segunda, también las palabras que no salen en ninguna.
      const mine = new Set(steps.flatMap((x) => ("cardId" in x && x.cardId ? [x.cardId] : [])));
      dispatch({ type: "addCards", cards: lessonCards(unitsById.get(params.unit)!, params.lang, wordsById).filter((c) => part === 2 || mine.has(c.id)) });
    }
    return () => void hush();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (step || !steps.length) return;
    if (params.mode === "lesson") dispatch({ type: "finishLesson", unit: params.unit, lang: params.lang, part });
    if (params.mode === "review") dispatch({ type: "tick", item: "review" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  // Salir a medias no obliga a empezar otra vez.
  useEffect(() => {
    if (!key) return;
    // Lo ya contestado no se vuelve a preguntar: contaría dos veces.
    const at = result ? i + 1 : i;
    if (step && at > 0) pause({ key, day: dayKey(), steps, i: at, score, misses, repeated: [...repeated.current] });
    else if (!step) unpause(key);
  }, [key, step, steps, i, result, score, misses]);
  const byEar = step?.kind === "order" && !!step.ear && voice(step.lang);
  const spoken = step?.kind === "choose" && step.listen && voice(step.lang) ? step.answer : step?.kind === "order" && byEar ? step.sentence[step.lang] : null;
  useEffect(() => {
    if (spoken && step) say(spoken, step.lang, st);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.id, spoken]);

  function settle(said: string, answer: string, verdict: Verdict) {
    if (!step || result) return;
    const right = isRight(verdict);
    // El acertijo va antes de aprender nada: ni suma, ni resta, ni vuelve.
    if (step.kind === "riddle") {
      setResult({ right, verdict, answer, said });
      return;
    }
    const first = !repeated.current.has(step.id);
    if (Platform.OS !== "web") void Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => undefined);
    if (first) {
      setScore((x) => ({ right: x.right + (right ? 1 : 0), total: x.total + 1 }));
      const word = !right && "word" in step ? step.word : null;
      setTrace((x) => ({
        sister: x.sister + (verdict.kind === "sister" ? 1 : 0),
        article: x.article + (verdict.kind === "article" || verdict.kind === "gender" ? 1 : 0),
        words: x.words + (word ? 1 : 0),
        bridgeless: x.bridgeless + (word && (word.otherOrigin?.includes(step.lang) || !bridgesOf(word.id).length) ? 1 : 0),
        total: x.total + 1,
      }));
      dispatch({
        type: "answer", lang: step.lang, ok: right,
        ...("cardId" in step && step.cardId ? { cardId: step.cardId, rating: ratingFor(verdict) } : {}),
        ...(verdict.kind === "sister" ? { mixup: verdict.lang } : {}),
      });
    }
    if (!right) {
      if (first) setMisses((m) => (m.some((x) => x.answer === answer && x.step.lang === step.lang) ? m : [...m, { step, answer }]));
      // Lo fallado vuelve al final, una vez y sin nota.
      if (first && params.mode !== "which") {
        const again = { ...step, id: `${step.id}r` } as Step;
        repeated.current.add(again.id);
        setSteps((q) => [...q, again]);
      }
    }
    setResult({ right, verdict, answer, said });
    const loud = step.kind === "choose" || step.kind === "type" || step.kind === "bridge" ? answer : step.kind === "cloze" ? step.drill.sentence.replace("___", answer) : step.kind === "order" ? step.sentence[step.lang] : null;
    if (loud && st.autoplay) say(loud, step.lang, st);
  }

  function advance() {
    setResult(null);
    setText("");
    setBuilt([]);
    setI((n) => n + 1);
  }

  const typed = step?.kind === "type" || byEar;
  const canCheck = typed ? !!text.trim() : built.length > 0;
  function submit() {
    if (!step || result || !canCheck) return;
    if (step.kind === "type") settle(text, formOf(step.word, step.lang, st).full, check(text, step.lang, formsOf(step.word, st), altForms(step.word, step.lang)));
    if (step.kind !== "order") return;
    const want = step.sentence[step.lang];
    if (byEar) {
      const d = dictation(want, text);
      settle(text, want, { kind: d.words.every((x) => x.mark === "ok") ? "exact" : d.right === d.total && d.words.length === d.total ? "accent" : d.right / d.total >= 0.7 ? "typo" : "wrong" });
      return;
    }
    const got = built.map((n) => step.tiles[n]).join(" ");
    settle(got, want, { kind: got === tilesOf(want).join(" ") ? "exact" : "wrong" });
  }
  const skip = () => step && settle("", step.kind === "type" ? formOf(step.word, step.lang, st).full : step.kind === "order" ? step.sentence[step.lang] : "", { kind: "wrong" });

  if (!steps.length)
    return (
      <Screen title={L("Nada pendiente", "Nothing due")} onBack={navigation.goBack} footer={<Button label={L("Volver", "Back")} onPress={navigation.goBack} />}>
        <Txt soft>{L("Haz una lección para estrenar palabras, o guarda alguna desde el diccionario.", "Do a lesson to pick up new words, or add some from the dictionary.")}</Txt>
      </Screen>
    );
  if (!step) {
    // Lo siguiente se abre en lugar de esta pantalla, para que «atrás» lleve siempre a la portada.
    const again: Next | null =
      params.mode === "lesson" && part === 1 ? { label: L("Seguir con la segunda parte", "Go on to part two"), go: () => navigation.replace("Session", { ...params, part: 2 }) }
      : params.mode === "lesson" || params.mode === "review" ? plan.next && { ...plan.next, go: () => { navigation.popToTop(); plan.next!.go(); } }
      : null;
    return <AfterAd><Summary score={score} misses={misses} onDone={navigation.goBack} next={again} mode={params.mode} unit={params.mode === "lesson" && part === 2 ? unitsById.get(params.unit) : undefined} lang={params.mode === "lesson" ? params.lang : undefined} advice={adviceFor(trace)} onGuide={(id) => navigation.replace("Guide", { id })}
      onAloud={params.mode === "lesson" ? () => navigation.replace("Aloud", { lang: params.lang, unit: params.unit }) : undefined} /></AfterAd>;
  }

  const passive = step.kind === "row" || step.kind === "meet" || step.kind === "speak";

  return (
    <KeyboardAvoidingView behavior={KEYBOARD} style={{ flex: 1, backgroundColor: p.bg, paddingTop: inset.top }}>
      <View style={[s.column, { flexDirection: "row", alignItems: "center", gap: 8, height: 56, paddingLeft: 8 }]}>
        <IconButton name="close" label={L("Salir", "Leave")} onPress={navigation.goBack} />
        <Bar value={i / steps.length} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}>
        <Body key={step.id} step={step} result={result} text={text} setText={setText} built={built} setBuilt={setBuilt} byEar={byEar} settle={settle} onSubmit={submit} />
      </ScrollView>
      <Footer step={step} result={result} passive={passive} byEar={byEar} onNext={advance} canCheck={canCheck} onCheck={submit} onSkip={skip} bottom={Math.max(inset.bottom, 12)} />
    </KeyboardAvoidingView>
  );
}

type Settle = (said: string, answer: string, v: Verdict) => void;
interface BodyProps {
  step: Step; result: Result | null; text: string; setText: (t: string) => void; built: number[]; setBuilt: (n: number[]) => void;
  byEar: boolean; settle: Settle; onSubmit: () => void;
}

const formsOf = (w: Word, st: ReturnType<typeof useApp>["st"]) => ({ es: w.forms.es, pt: formOf(w, "pt", st), it: w.forms.it, fr: w.forms.fr });
const inLang = (lang: Lang, L: ReturnType<typeof useApp>["L"]) => L(`en ${LANG_NAME[lang].es}`, `in ${LANG_NAME[lang].en}`, { pt: `em ${LANG_NAME[lang].pt}`, it: `in ${LANG_NAME[lang].it}`, fr: `en ${LANG_NAME[lang].fr}` });

function Body({ step, result, text, setText, built, setBuilt, byEar, settle, onSubmit }: BodyProps) {
  const { st, L, T, ui } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const from = st.knows[0];

  switch (step.kind) {
    case "riddle": {
      const right = T(step.answer);
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={L("Antes de empezar, una apuesta. No cuenta para la nota.", "Before we start, take a guess. It doesn't count.")} />
          <Rich text={step.riddle.q} style={{ fontSize: 24, lineHeight: 34 }} />
          <Options items={step.options.map(T)} answer={right} result={result} onPick={(o) => settle(o, right, { kind: o === right ? "exact" : "wrong" })} />
        </View>
      );
    }
    case "row": {
      const r = step.row;
      const others = LANGS.filter((l) => l !== step.lang);
      return (
        <View>
          <View style={[s.column, { gap: 12, paddingBottom: 20 }]}>
            <Txt k="title">{T(r.title)}</Txt>
            <Rich text={r.text} />
          </View>
          <Band lang={step.lang} text={r.forms[step.lang]} size={30} speak={r.forms[step.lang].replace(/[()/…]/g, ", ")} />
          <View style={[s.column, { gap: 8, paddingVertical: 16 }]}>
            {others.map((l) => (
              <View key={l} style={{ flexDirection: "row", gap: 12 }}>
                <Tag lang={l} />
                <Txt style={{ flex: 1, fontFamily: F.signSoft, fontSize: 18, lineHeight: 22 }}>{r.forms[l]}</Txt>
              </View>
            ))}
          </View>
          <View style={[s.column, { gap: 10 }]}>
            <View style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 }}>
              <Phrase lang={step.lang} text={r.example[step.lang]} big />
              {from ? <Phrase lang={from} text={r.example[from]} /> : <Txt k="small" soft>{r.example[glossLang(step.lang, from, ui)]}</Txt>}
            </View>
            {r.watch ? <View style={{ backgroundColor: p.warnBg, borderRadius: 8, padding: 12 }}><Txt k="small">{T(r.watch)}</Txt></View> : null}
            <Disclosure key={r.id} label={L("El truco y la explicación completa", "The trick and the full explanation")}>
              <Memo text={r.tips[step.lang] ?? r.memo} />
              <Depth row={r} langs={pairFor(from, step.lang)} />
            </Disclosure>
          </View>
        </View>
      );
    }
    case "meet":
      if (step.words.length === 1) {
        const w = step.words[0]!;
        const b = bridgesOf(w.id)[0];
        return (
          <View>
            <View style={[s.column, { paddingBottom: 16, gap: 4 }]}>
              <Txt k="title">{L("Palabra nueva", "New word")}</Txt>
              <Txt soft>{L(`La aprendes ${inLang(step.lang, L)}`, w.en, { pt: `Você a aprende ${inLang(step.lang, L)}`, it: `La impari ${inLang(step.lang, L)}`, fr: `Tu l'apprends ${inLang(step.lang, L)}` })}</Txt>
            </View>
            <WordWall word={w} bridge={b} size={34} />
            <View style={[s.column, { paddingTop: 16, gap: 14 }]}>
              {b ? <Txt>{T(b.text)}</Txt> : null}
              <Hooks word={w} lang={step.lang} />
            </View>
          </View>
        );
      }
      return (
        <View>
          <View style={[s.column, { paddingBottom: 16, gap: 4 }]}>
            <Txt k="title">{L("Palabras nuevas", "New words")}</Txt>
            <Txt soft>
              {[voice(step.lang) ? L("Tócalas para oírlas.", "Tap to hear them.") : "", step.words.some((w) => bridgesOf(w.id).length && !w.otherOrigin?.includes(step.lang)) ? L("Lo resaltado es lo que cambia siempre igual entre las cuatro.", "The highlighted part changes the same way across all four.") : ""].filter(Boolean).join(" ")}
            </Txt>
          </View>
          {step.words.map((w) => {
            const f = formOf(w, step.lang, st);
            const b = bridgesOf(w.id)[0];
            const gloss = wordIn(w, glossLang(step.lang, from, ui));
            return (
              <View key={w.id} style={{ borderBottomWidth: 2, borderBottomColor: p.bg }}>
                <Band lang={step.lang} text={f.full} size={30} note={gloss} cut={b && !w.otherOrigin?.includes(step.lang) ? cutForm(f, b.mark[step.lang]) : undefined} />
                {hooksOf(w.id, [step.lang]).length ? <View style={[s.column, { paddingVertical: 10 }]}>{hooksOf(w.id, [step.lang]).map((h, i) => <Rich key={i} k="small" text={h.text} />)}</View> : null}
              </View>
            );
          })}
        </View>
      );

    case "choose": {
      const w = step.word;
      const ear = !!step.listen && voice(step.lang);
      const prompt = wordIn(w, glossLang(step.lang, from, ui));
      const pick = (o: string) => settle(o, step.answer, o === step.answer ? { kind: "exact" } : sisterOf(o, step.lang, w, st));
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={ear ? L("¿Qué oyes?", "What do you hear?") : L(`¿Cómo se dice ${inLang(step.lang, L)}?`, `How do you say it ${inLang(step.lang, L)}?`, { pt: `Como se diz ${inLang(step.lang, L)}?`, it: `Come si dice ${inLang(step.lang, L)}?`, fr: `Comment dit-on ${inLang(step.lang, L)} ?` })} />
          {ear ? (
            <Pressable accessibilityRole="button" accessibilityLabel={L("Oír otra vez", "Hear it again")} onPress={() => say(step.answer, step.lang, st)}
              style={{ alignSelf: "flex-start", backgroundColor: LANG_COLOR[step.lang].bg, borderRadius: 10, padding: 20 }}>
              <Icon name="sound" size={44} color={LANG_COLOR[step.lang].fg} />
            </Pressable>
          ) : (
            <View style={{ gap: 6 }}>
              <Txt k="title" style={{ fontSize: 44, lineHeight: 48 }}>{prompt}</Txt>
              <Context word={w} from={from} />
            </View>
          )}
          <Options items={step.options} answer={step.answer} result={result} onPick={pick} />
        </View>
      );
    }
    case "bridge": {
      const b = step.bridge;
      const w = step.word;
      const pick = (o: string) => settle(o, step.answer, o === step.answer ? { kind: "exact" } : sisterOf(o, step.lang, w, st));
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={L(`Cruza el puente al ${LANG_NAME[step.lang].es}`, `Cross the bridge to ${LANG_NAME[step.lang].en}`, { pt: `Atravesse a ponte para o ${LANG_NAME[step.lang].pt}`, it: `Attraversa il ponte: ${LANG_NAME[step.lang].it}`, fr: `Traverse le pont : ${LANG_NAME[step.lang].fr}` })} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <SegBox lang={step.from} text={b.seg[step.from]} />
            <Icon name="next" size={20} color={p.soft} />
            <SegBox lang={step.lang} text={b.seg[step.lang]} />
          </View>
          <Txt k="title" style={{ fontSize: 44, lineHeight: 48 }}>{w.forms[step.from].bare}</Txt>
          <Options items={step.options} answer={step.answer} result={result} onPick={pick} />
        </View>
      );
    }
    case "cloze": {
      const d = step.drill;
      const [a, z] = d.sentence.split("___") as [string, string];
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={T(d.meaning)} />
          <Text style={{ fontFamily: F.sign, fontSize: 34, lineHeight: 44, color: p.ink }}>
            {a}
            <Text style={{ color: result ? (result.right ? p.ok : p.bad) : p.soft, textDecorationLine: "underline" }}>{result ? d.answer : "      "}</Text>
            {z}
          </Text>
          <Options items={step.options} answer={d.answer} result={result} onPick={(o) => settle(o, d.answer, { kind: o === d.answer ? "exact" : "wrong" })} />
        </View>
      );
    }
    case "type": {
      const w = step.word;
      const prompt = wordIn(w, glossLang(step.lang, from, ui));
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={L(`Escríbelo ${inLang(step.lang, L)}${w.pos === "n" ? ", con su artículo" : ""}`, `Write it ${inLang(step.lang, L)}${w.pos === "n" ? ", with its article" : ""}`, { pt: `Escreva ${inLang(step.lang, L)}${w.pos === "n" ? ", com o artigo" : ""}`, it: `Scrivilo ${inLang(step.lang, L)}${w.pos === "n" ? ", con il suo articolo" : ""}`, fr: `Écris-le ${inLang(step.lang, L)}${w.pos === "n" ? ", avec son article" : ""}` })} />
          <View style={{ gap: 6 }}>
            <Txt k="title" style={{ fontSize: 44, lineHeight: 48 }}>{prompt}</Txt>
            <Context word={w} from={from} />
          </View>
          <TextInput
            key={step.id}
            value={text}
            onChangeText={setText}
            editable={!result}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            accessibilityLabel={L("Tu respuesta", "Your answer")}
            onSubmitEditing={onSubmit}
            style={{ borderWidth: 2, borderColor: result ? (result.right ? p.ok : p.bad) : p.ink, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14, fontFamily: F.semi, fontSize: 22, color: p.ink }}
          />
          {!result ? <Accents lang={step.lang} onKey={(k) => setText(text + k)} /> : null}
        </View>
      );
    }
    case "order": {
      const x = step.sentence;
      const known = x[glossLang(step.lang, from, ui)];
      if (byEar)
        return (
          <View style={[s.column, { gap: 20 }]}>
            <Ask lang={step.lang} label={L("Escribe lo que oyes", "Write what you hear")} />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={L("Oír otra vez", "Hear it again")} onPress={() => say(x[step.lang], step.lang, st)} style={{ backgroundColor: LANG_COLOR[step.lang].bg, borderRadius: 10, padding: 20 }}>
                <Icon name="sound" size={36} color={LANG_COLOR[step.lang].fg} />
              </Pressable>
              <Button quiet label={L("Despacio", "Slowly")} onPress={() => say(x[step.lang], step.lang, st, undefined, true)} />
            </View>
            {result ? (
              <View style={{ gap: 8 }}><Compared words={dictation(x[step.lang], text).words} /><Txt soft>{known}</Txt></View>
            ) : (
              <>
                <TextInput value={text} onChangeText={setText} multiline autoCapitalize="none" autoCorrect={false} spellCheck={false} accessibilityLabel={L("Lo que oyes", "What you hear")}
                  style={{ borderWidth: 2, borderColor: p.ink, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14, minHeight: 84, textAlignVertical: "top", fontFamily: F.semi, fontSize: 20, lineHeight: 28, color: p.ink }} />
                <Accents lang={step.lang} onKey={(k) => setText(text + k)} />
              </>
            )}
          </View>
        );
      const tile = (n: number, on: boolean) => (
        <Pressable key={n} accessibilityRole="button" disabled={!!result} onPress={() => setBuilt(on ? built.filter((y) => y !== n) : [...built, n])}
          style={({ pressed }) => ({ minHeight: 48, justifyContent: "center", borderRadius: 8, borderWidth: 2, paddingHorizontal: 14, borderColor: p.line, backgroundColor: on ? LANG_COLOR[step.lang].bg : p.bg, opacity: pressed ? 0.7 : 1, ...(on ? { borderColor: LANG_COLOR[step.lang].bg } : {}) })}>
          <Txt k="sub" color={on ? LANG_COLOR[step.lang].fg : p.ink} style={{ fontSize: 19 }}>{step.tiles[n]}</Txt>
        </Pressable>
      );
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={L(`Monta la frase ${inLang(step.lang, L)}. Sobra una ficha.`, `Build the sentence ${inLang(step.lang, L)}. One tile doesn't belong.`, { pt: `Monte a frase ${inLang(step.lang, L)}. Sobra uma peça.`, it: `Componi la frase ${inLang(step.lang, L)}. Avanza una tessera.`, fr: `Construis la phrase ${inLang(step.lang, L)}. Il y a un mot en trop.` })} />
          <Txt k="title" style={{ fontSize: 30, lineHeight: 36 }}>{known}</Txt>
          <View style={[s.wrap, { minHeight: 112, alignContent: "flex-start", borderBottomWidth: 2, borderBottomColor: p.line, paddingBottom: 10 }]}>{built.map((n) => tile(n, true))}</View>
          {result ? null : <View style={s.wrap}>{step.tiles.map((_, n) => (built.includes(n) ? null : tile(n, false)))}</View>}
        </View>
      );
    }
    case "speak":
      return <Speak step={step} />;
    case "which": {
      const right = step.lang;
      return (
        <View>
          <View style={[s.column, { gap: 16, paddingBottom: 24 }]}>
            <Txt soft>{L("¿Qué lengua es?", "Which language is it?")}</Txt>
            <Txt k="title" style={{ fontSize: 54, lineHeight: 58 }}>{step.word.forms[right].bare}</Txt>
          </View>
          {step.options.map((l) => {
            const c = LANG_COLOR[l];
            const shown = !!result;
            return (
              <Pressable key={l} accessibilityRole="button" disabled={shown} onPress={() => settle(l, LANG_NAME[right][ui], l === right ? { kind: "exact" } : { kind: "wrong" })}
                style={({ pressed }) => ({ backgroundColor: c.bg, opacity: shown && l !== right ? 0.35 : pressed ? 0.8 : 1 })}>
                <View style={[s.column, { flexDirection: "row", alignItems: "center", minHeight: 64, gap: 12 }]}>
                  <Text style={{ flex: 1, fontFamily: F.sign, fontSize: 26, color: c.fg }}>{shown ? step.word.forms[l].bare : LANG_NAME[l].own}</Text>
                  {shown && l === right ? <Icon name="check" color={c.fg} size={28} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      );
    }
    case "friend": {
      const f = step.friend;
      const right = T(f.means);
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={L("¿Qué significa?", "What does it mean?")} />
          <Txt k="title" style={{ fontSize: 48, lineHeight: 52 }}>{f.word}</Txt>
          <Options items={step.options.map(T)} answer={right} result={result} onPick={(o) => settle(o, right, { kind: o === right ? "exact" : "wrong" })} />
        </View>
      );
    }
  }
}

/** Primero se intenta de memoria, después se mira y al final se compara. */
function Speak({ step }: { step: Extract<Step, { kind: "speak" }> }) {
  const { st, L, ui } = useApp();
  const [shown, setShown] = useState(false);
  const from = st.knows[0];
  const x = step.sentence;
  return (
    <View style={[s.column, { gap: 20 }]}>
      <Ask lang={step.lang} label={L(`Dilo en voz alta ${inLang(step.lang, L)}. No lleva nota.`, `Say it out loud ${inLang(step.lang, L)}. It isn't graded.`, { pt: `Diga em voz alta ${inLang(step.lang, L)}. Não vale nota.`, it: `Dilla ad alta voce ${inLang(step.lang, L)}. Non c'è voto.`, fr: `Dis-le à voix haute ${inLang(step.lang, L)}. Ce n'est pas noté.` })} />
      <Txt k="title" style={{ fontSize: 34, lineHeight: 40 }}>{x[glossLang(step.lang, from, ui)]}</Txt>
      {shown ? (
        <>
          <Phrase lang={step.lang} text={x[step.lang]} big />
          <Echo text={x[step.lang]} lang={step.lang} />
        </>
      ) : (
        <Button quiet label={L("Ya lo dije: ver cómo es", "I've said it: show me")} onPress={() => { setShown(true); if (st.autoplay) say(x[step.lang], step.lang, st); }} />
      )}
    </View>
  );
}

/** Si la palabra de la pregunta tiene dos sentidos, una frase aclara cuál se pide. */
function Context({ word, from }: { word: Word; from?: Lang }) {
  const e = from && isVague(word, from) ? examplesOf(word.id)[0] : undefined;
  return e && from ? <Txt soft>{e[from]}</Txt> : null;
}

/** Lo que ayuda a retener una palabra: el gancho propio, si lo hay, y los de la app. */
function Hooks({ word, lang }: { word: Word; lang: Lang }) {
  const { state, L } = useApp();
  const own = state.notes[word.id];
  return (
    <>
      {own ? <Memo title={L("Tu gancho", "Your hook")} text={{ es: own, en: own }} /> : null}
      {hooksOf(word.id, [lang]).map((h, i) => <Memo key={i} text={h.text} />)}
    </>
  );
}

const altForms = (w: Word, lang: Lang) => (lang === "pt" && w.ptPT ? [w.ptPT.full, w.forms.pt.full] : []);
function sisterOf(o: string, lang: Lang, w: Word, st: ReturnType<typeof useApp>["st"]): Verdict {
  const f = formsOf(w, st);
  if (swapArticle(f[lang], lang) === o) return { kind: "gender" };
  // Si dos hermanas comparten la forma, culpa a la que está aprendiendo.
  const order = [...st.learning, ...LANGS];
  const hit = order.find((l) => l !== lang && (f[l].full === o || f[l].bare === o));
  return hit ? { kind: "sister", lang: hit } : { kind: "wrong" };
}

function SegBox({ lang, text, size = 24 }: { lang: Lang; text: string; size?: number }) {
  const c = LANG_COLOR[lang];
  return (
    <View style={{ backgroundColor: c.bg, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 }}>
      <Text style={{ fontFamily: F.sign, fontSize: size, lineHeight: size * 1.2, color: c.fg }}>{text}</Text>
    </View>
  );
}

function Footer({ step, result, passive, byEar, onNext, canCheck, onCheck, onSkip, bottom }: {
  step: Step; result: Result | null; passive: boolean; byEar: boolean; onNext: () => void; canCheck: boolean; onCheck: () => void; onSkip: () => void; bottom: number;
}) {
  const { state, st, L, T, ui } = useApp();
  const p = usePalette();
  const pad = { paddingTop: 14, paddingBottom: bottom };
  if (passive)
    return <View style={[pad, { borderTopWidth: 1, borderTopColor: p.line }]}><View style={s.column}><Button label={L("Seguir", "Continue")} onPress={onNext} /></View></View>;
  if (!result) {
    if (step.kind !== "type" && step.kind !== "order") return null;
    return (
      <View style={[pad, { borderTopWidth: 1, borderTopColor: p.line }]}>
        <View style={[s.column, { flexDirection: "row", gap: 8 }]}>
          <Button quiet label={L("No lo sé", "I don't know")} style={{ flex: 1 }} onPress={onSkip} />
          <Button label={L("Comprobar", "Check")} style={{ flex: 1 }} disabled={!canCheck} onPress={onCheck} />
        </View>
      </View>
    );
  }
  const v = result.verdict;
  const own = LANG_NAME[step.lang][ui];
  const head =
    step.kind === "riddle" ? (result.right ? L("Lo dedujiste", "You worked it out") : L(`Era ${result.answer}`, `It was ${result.answer}`, { pt: `Era ${result.answer}`, it: `Era ${result.answer}`, fr: `C'était ${result.answer}` }))
    : v.kind === "exact" ? L("Correcto", "Correct")
    : step.kind === "order" && !byEar ? L("Se dice así:", "It goes like this:")
    : byEar ? (v.kind === "accent" ? L("Bien, salvo alguna tilde", "Right, bar an accent") : v.kind === "typo" ? L("Casi entera", "Nearly all of it") : L("Compárala con lo que escribiste", "Compare it with what you wrote"))
    : v.kind === "gender" ? L(`La palabra sí, el artículo no: ${result.answer}`, `Right word, wrong article: ${result.answer}`, { pt: `A palavra sim, o artigo não: ${result.answer}`, it: `La parola sì, l'articolo no: ${result.answer}`, fr: `Le bon mot, pas le bon article : ${result.answer}` })
    : v.kind === "accent" ? L(`Bien. Con su tilde: ${result.answer}`, `Right. With its accent: ${result.answer}`, { pt: `Certo. Com o acento: ${result.answer}`, it: `Bene. Con il suo accento: ${result.answer}`, fr: `Bien. Avec son accent : ${result.answer}` })
    : v.kind === "article" ? L(`La palabra es esa. Completa: ${result.answer}`, `That's the word. In full: ${result.answer}`, { pt: `A palavra é essa. Completa: ${result.answer}`, it: `La parola è quella. Completa: ${result.answer}`, fr: `C'est bien ce mot. En entier : ${result.answer}` })
    : v.kind === "typo" ? L(`Casi: ${result.answer}`, `Almost: ${result.answer}`, { pt: `Quase: ${result.answer}`, it: `Quasi: ${result.answer}`, fr: `Presque : ${result.answer}` })
    : v.kind === "sister" ? L(`Eso es ${LANG_NAME[v.lang].es}. En ${own}: ${result.answer}`, `That's ${LANG_NAME[v.lang].en}. In ${own}: ${result.answer}`, { pt: `Isso é ${LANG_NAME[v.lang].pt}. Em ${own}: ${result.answer}`, it: `Quello è ${LANG_NAME[v.lang].it}. In ${own}: ${result.answer}`, fr: `Ça, c'est de l'autre langue : ${LANG_NAME[v.lang].fr}. En ${own} : ${result.answer}` })
    : L(`Es ${result.answer}`, `It's ${result.answer}`, { pt: `É ${result.answer}`, it: `È ${result.answer}`, fr: `C'est ${result.answer}` });
  let why = "";
  // Lo largo va aparte: lleva formas de otras lenguas en color.
  const deep: RichText[] = [];
  if (step.kind === "riddle") deep.push(step.riddle.why);
  if (step.kind === "friend") deep.push(step.friend.memo);
  if (!result.right && "word" in step && step.kind !== "which") {
    const own = state.notes[step.word.id];
    if (own) deep.push({ es: own, en: own });
    deep.push(...hooksOf(step.word.id, [step.lang]).map((h) => h.text));
  }
  if (step.kind === "cloze") why = T(step.drill.why);
  else if (step.kind === "order") why = byEar || result.right ? "" : result.answer;
  else if (step.kind === "choose" && step.listen) why = wordIn(step.word, glossLang(step.lang, st.knows[0], ui));
  else if (step.kind === "friend")
    why = L(`Para decir «${step.friend.looksLike.es}» usa ${step.friend.instead}.`, `For “${step.friend.looksLike.en}”, say ${step.friend.instead}.`, { pt: `Para dizer «${T(step.friend.looksLike)}», use ${step.friend.instead}.`, it: `Per dire «${T(step.friend.looksLike)}» usa ${step.friend.instead}.`, fr: `Pour dire « ${T(step.friend.looksLike)} », utilise ${step.friend.instead}.` });
  else if (step.kind === "choose" || step.kind === "type" || step.kind === "which" || step.kind === "bridge") {
    const w = step.word;
    const b = step.kind === "bridge" ? undefined : bridgesOf(w.id).find((x) => x.kind === "sound");
    if (step.kind === "which") why = wordIn(w, glossLang(step.lang, undefined, ui));
    // Cada forma sale con el color de su lengua y suena al tocarla.
    else if (b && !w.otherOrigin?.includes(step.lang)) { const row = LANGS.map((l) => `{${l} ${formOf(w, l, st).bare}}`).join(", "); deep.unshift({ es: row, en: row }); }
    else if (w.otherOrigin?.includes(step.lang) && !deep.length) why = L("Aquí no hay puente: viene de otra palabra.", "No bridge here: it comes from a different word.");
  }
  return (
    <View accessibilityLiveRegion="polite" style={[pad, { backgroundColor: result.right ? p.okBg : step.kind === "riddle" ? p.sunk : p.badBg }]}>
      <View style={[s.column, { gap: 10 }]}>
        <Txt k="sub" color={result.right ? p.ok : step.kind === "riddle" ? p.ink : p.bad} style={{ fontSize: 19, lineHeight: 25 }}>{head}</Txt>
        {why ? <Txt k="small">{why}</Txt> : null}
        {deep.map((x, i) => <Rich key={i} k="small" text={x} />)}
        {step.kind === "cloze" || step.kind === "order" ? <Report lang={step.lang} text={step.kind === "cloze" ? step.drill.sentence.replace("___", step.drill.answer) : step.sentence[step.lang]} where={step.kind === "cloze" ? step.drill.id : "frase"} /> : null}
        <Button label={L("Seguir", "Continue")} onPress={onNext} />
      </View>
    </View>
  );
}

function Summary({ score, misses, onDone, next, mode, unit, lang, advice, onGuide, onAloud }: { score: { right: number; total: number }; misses: Miss[]; onDone: () => void; next: Next | null; mode: string; unit?: Unit; lang?: Lang; advice: string | null; onGuide: (id: string) => void; onAloud?: () => void }) {
  const { L, ui, T, state } = useApp();
  const later = tomorrow(state);
  const guide = advice ? guidesById.get(advice) : undefined;
  const p = usePalette();
  const label = (m: Miss) =>
    m.step.kind === "cloze" ? m.step.drill.sentence.replace("___", m.answer)
    : m.step.kind === "friend" ? `${m.step.friend.word}: ${T(m.step.friend.means)}`
    : m.step.kind === "which" ? `${m.step.word.forms[m.step.lang].bare}: ${LANG_NAME[m.step.lang][ui]}`
    : m.answer;
  return (
    <Screen
      title={mode === "lesson" ? L("Lección terminada", "Lesson complete") : L("Sesión terminada", "Session complete")}
      footer={next ? <View style={{ gap: 8 }}><Button label={next.label} onPress={next.go} /><Button quiet label={L("Dejarlo por hoy", "That's it for today")} onPress={onDone} /></View> : <Button label={L("Listo", "Done")} onPress={onDone} />}
    >
      <Unsaved />
      <Txt>
        {score.total
          ? L(`Acertaste ${score.right} de ${score.total} a la primera.`, `You got ${score.right} of ${score.total} right first time.`, { pt: `Você acertou ${score.right} de ${score.total} de primeira.`, it: `Ne hai indovinate ${score.right} su ${score.total} al primo colpo.`, fr: `Tu en as réussi ${score.right} sur ${score.total} du premier coup.` })
          : ""}
      </Txt>
      {misses.length ? (
        <View style={{ gap: 8 }}>
          <Txt k="head">{L("Para repasar", "Worth another look")}</Txt>
          {misses.map((m) => <Phrase key={m.step.id} lang={m.step.lang} text={label(m)} />)}
        </View>
      ) : null}
      {onAloud ? <LinkRow title={L("Dilas en voz alta", "Say them out loud")} detail={L("Las frases de esta lección, un par de minutos", "This lesson's sentences, a couple of minutes")} onPress={onAloud} /> : null}
      {guide ? (
        <View>
          <Txt k="head">{L("Por lo que fallaste, te conviene", "Given what you missed, try")}</Txt>
          <LinkRow title={T(guide.title)} detail={T(guide.lead)} onPress={() => onGuide(guide.id)} />
        </View>
      ) : null}
      {unit ? (
        <>
          <View>
            <Txt k="head" style={{ marginBottom: 4 }}>{L("Lo que te llevas", "What to take with you")}</Txt>
            <Recap items={lang ? unit.recap.filter((x) => concerns(x.es, lang)) : unit.recap} />
          </View>
          <Memo title={L("Reto fuera de la app", "Challenge outside the app")} text={unit.mission} />
        </>
      ) : null}
      {(mode === "lesson" || mode === "review") && later ? (
        <Txt soft>{L(`Mañana ${later === 1 ? "vuelve una tarjeta" : `vuelven ${later} tarjetas`}, justo antes de que se te ${later === 1 ? "olvide" : "olviden"}.`, `${later} ${later === 1 ? "card comes" : "cards come"} back tomorrow, just before you'd forget ${later === 1 ? "it" : "them"}.`, { pt: `Amanhã ${later === 1 ? "volta um cartão" : `voltam ${later} cartões`}, logo antes de você esquecer.`, it: `Domani ${later === 1 ? "torna una scheda" : `tornano ${later} schede`}, appena prima che tu ${later === 1 ? "la dimentichi" : "le dimentichi"}.`, fr: `Demain, ${later} ${later === 1 ? "carte revient" : "cartes reviennent"}, juste avant que tu ${later === 1 ? "l'oublies" : "les oublies"}.` })}</Txt>
      ) : null}
      {mode === "lesson" ? <RemindCard /> : null}
      <View style={{ height: 1, backgroundColor: p.bg }} />
    </Screen>
  );
}
