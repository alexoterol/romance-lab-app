import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bridgesById, bridgesOf, FALSE_FRIENDS, library, unitsById, WORDS, wordsById } from "../content";
import { bridgeGame, formOf, friendGame, isRight, lesson, ratingFor, review, whichGame, type Step } from "../core/exercises";
import { lessonCards } from "../core/state";
import { check, type Verdict } from "../core/text";
import { LANGS, type Lang, type Word } from "../core/types";
import type { Props } from "../Navigation";
import { Band, Bar, Button, cutForm, Icon, IconButton, Phrase, s, Screen, Tag, Txt, WordWall } from "../ui/kit";
import { hush, say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

const KEYS: Record<Lang, string[]> = {
  es: ["á", "é", "í", "ó", "ú", "ñ"],
  pt: ["ã", "õ", "ç", "á", "â", "é", "ê", "í", "ó", "ô", "ú"],
  it: ["à", "è", "é", "ì", "ò", "ù"],
  fr: ["é", "è", "ê", "à", "â", "ç", "î", "ô", "û", "œ"],
};

interface Result { right: boolean; verdict: Verdict; answer: string; said: string }
interface Miss { step: Step; answer: string }

export default function Session({ route, navigation }: Props<"Session">) {
  const { state, st, dispatch, L } = useApp();
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const voice = useVoices();
  const params = route.params;

  const [steps, setSteps] = useState<Step[]>(() => {
    switch (params.mode) {
      case "lesson": return lesson(unitsById.get(params.unit)!, params.lang, wordsById, WORDS, st);
      case "review": return review(state, library);
      case "which": return whichGame(WORDS, st);
      case "friends": return friendGame(FALSE_FRIENDS, st);
      case "bridge": return bridgeGame(bridgesById.get(params.id)!, wordsById, st);
    }
  });
  const [i, setI] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [text, setText] = useState("");
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [misses, setMisses] = useState<Miss[]>([]);
  const repeated = useRef(new Set<string>());
  const step = steps[i];

  // Las tarjetas de la lección existen antes de la primera respuesta, para poder ponerles nota.
  useEffect(() => {
    if (params.mode === "lesson") dispatch({ type: "addCards", cards: lessonCards(unitsById.get(params.unit)!, params.lang, wordsById) });
    return () => void hush();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!step && params.mode === "lesson") dispatch({ type: "finishLesson", unit: params.unit, lang: params.lang });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  const spoken = step?.kind === "choose" && step.listen && voice(step.lang) ? step.answer : null;
  useEffect(() => {
    if (spoken && step) say(spoken, step.lang, st);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.id, spoken]);

  function settle(said: string, answer: string, verdict: Verdict) {
    if (!step || result) return;
    const right = isRight(verdict);
    const first = !repeated.current.has(step.id);
    if (Platform.OS !== "web") void Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => undefined);
    if (first) {
      setScore((x) => ({ right: x.right + (right ? 1 : 0), total: x.total + 1 }));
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
    const loud = step.kind === "choose" || step.kind === "type" || step.kind === "bridge" ? answer : step.kind === "cloze" ? step.drill.sentence.replace("___", answer) : null;
    if (loud && st.autoplay) say(loud, step.lang, st);
  }

  function advance() {
    setResult(null);
    setText("");
    setI((n) => n + 1);
  }

  if (!steps.length)
    return (
      <Screen title={L("Nada pendiente", "Nothing due")} onBack={navigation.goBack} footer={<Button label={L("Volver", "Back")} onPress={navigation.goBack} />}>
        <Txt soft>{L("Haz una lección para estrenar palabras, o guarda alguna desde el diccionario.", "Do a lesson to pick up new words, or add some from the dictionary.")}</Txt>
      </Screen>
    );
  if (!step) return <Summary score={score} misses={misses} onDone={navigation.goBack} mode={params.mode} />;

  const passive = step.kind === "row" || step.kind === "meet";
  const kb = Platform.OS === "ios" ? "padding" : undefined;

  return (
    <KeyboardAvoidingView behavior={kb} style={{ flex: 1, backgroundColor: p.bg, paddingTop: inset.top }}>
      <View style={[s.column, { flexDirection: "row", alignItems: "center", gap: 8, height: 56, paddingLeft: 8 }]}>
        <IconButton name="close" label={L("Salir", "Leave")} onPress={navigation.goBack} />
        <Bar value={i / steps.length} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}>
        <Body step={step} result={result} text={text} setText={setText} settle={settle} />
      </ScrollView>
      <Footer step={step} result={result} text={text} passive={passive} onNext={advance} settle={settle} bottom={Math.max(inset.bottom, 12)} />
    </KeyboardAvoidingView>
  );
}

type Settle = (said: string, answer: string, v: Verdict) => void;
interface BodyProps { step: Step; result: Result | null; text: string; setText: (t: string) => void; settle: Settle }

const formsOf = (w: Word, st: ReturnType<typeof useApp>["st"]) => ({ es: w.forms.es, pt: formOf(w, "pt", st), it: w.forms.it, fr: w.forms.fr });
const inLang = (lang: Lang, L: (a: string, b: string) => string) => L(`en ${LANG_NAME[lang].es}`, `in ${LANG_NAME[lang].en}`);

function Body({ step, result, text, setText, settle }: BodyProps) {
  const { st, L, T, ui } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const from = st.knows[0];

  switch (step.kind) {
    case "row": {
      const r = step.row;
      const others = LANGS.filter((l) => l !== step.lang);
      return (
        <View>
          <View style={[s.column, { gap: 12, paddingBottom: 20 }]}>
            <Txt k="title">{T(r.title)}</Txt>
            <Txt>{T(r.text)}</Txt>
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
              {from ? <Phrase lang={from} text={r.example[from]} /> : <Txt k="small" soft>{ui === "en" ? r.example.en : r.example.es}</Txt>}
            </View>
            {r.watch ? <View style={{ backgroundColor: p.warnBg, borderRadius: 8, padding: 12 }}><Txt k="small">{T(r.watch)}</Txt></View> : null}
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
              <Txt soft>{ui === "en" ? w.en : T({ es: `La aprendes ${inLang(step.lang, L)}`, en: "" })}</Txt>
            </View>
            <WordWall word={w} bridge={b} size={34} />
            {b ? <View style={[s.column, { paddingTop: 16 }]}><Txt>{T(b.text)}</Txt></View> : null}
          </View>
        );
      }
      return (
        <View>
          <View style={[s.column, { paddingBottom: 16, gap: 4 }]}>
            <Txt k="title">{L("Palabras nuevas", "New words")}</Txt>
            {voice(step.lang) ? <Txt soft>{L("Tócalas para oírlas.", "Tap to hear them.")}</Txt> : null}
          </View>
          {step.words.map((w) => {
            const f = formOf(w, step.lang, st);
            const b = bridgesOf(w.id)[0];
            const gloss = from ? w.forms[from].full : ui === "en" ? w.en : w.forms.es.full;
            return (
              <View key={w.id} style={{ borderBottomWidth: 2, borderBottomColor: p.bg }}>
                <Band lang={step.lang} text={f.full} size={30} note={gloss} cut={b && !w.otherOrigin?.includes(step.lang) ? cutForm(f, b.mark[step.lang]) : undefined} />
              </View>
            );
          })}
        </View>
      );

    case "choose": {
      const w = step.word;
      const ear = !!step.listen && voice(step.lang);
      const prompt = from ? w.forms[from].full : ui === "en" ? w.en : w.forms.es.full;
      const pick = (o: string) => settle(o, step.answer, o === step.answer ? { kind: "exact" } : sisterOf(o, step.lang, w, st));
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={ear ? L("¿Qué oyes?", "What do you hear?") : L(`¿Cómo se dice ${inLang(step.lang, L)}?`, `How do you say it ${inLang(step.lang, L)}?`)} />
          {ear ? (
            <Pressable accessibilityRole="button" accessibilityLabel={L("Oír otra vez", "Hear it again")} onPress={() => say(step.answer, step.lang, st)}
              style={{ alignSelf: "flex-start", backgroundColor: LANG_COLOR[step.lang].bg, borderRadius: 10, padding: 20 }}>
              <Icon name="sound" size={44} color={LANG_COLOR[step.lang].fg} />
            </Pressable>
          ) : (
            <Txt k="title" style={{ fontSize: 44, lineHeight: 48 }}>{prompt}</Txt>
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
          <Ask lang={step.lang} label={L(`Cruza el puente al ${LANG_NAME[step.lang].es}`, `Cross the bridge to ${LANG_NAME[step.lang].en}`)} />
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
      const prompt = from ? w.forms[from].full : ui === "en" ? w.en : w.forms.es.full;
      return (
        <View style={[s.column, { gap: 20 }]}>
          <Ask lang={step.lang} label={L(`Escríbelo ${inLang(step.lang, L)}${w.pos === "n" ? ", con su artículo" : ""}`, `Write it ${inLang(step.lang, L)}${w.pos === "n" ? ", with its article" : ""}`)} />
          <Txt k="title" style={{ fontSize: 44, lineHeight: 48 }}>{prompt}</Txt>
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
            onSubmitEditing={() => { if (text.trim() && !result) settle(text, formOf(w, step.lang, st).full, check(text, step.lang, formsOf(w, st), altForms(w, step.lang))); }}
            style={{ borderWidth: 2, borderColor: result ? (result.right ? p.ok : p.bad) : p.ink, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14, fontFamily: F.semi, fontSize: 22, color: p.ink }}
          />
          {!result ? (
            <View style={s.wrap}>
              {KEYS[step.lang].map((k) => (
                <Pressable key={k} accessibilityRole="button" accessibilityLabel={k} onPress={() => setText(text + k)} style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: p.sunk, alignItems: "center", justifyContent: "center" }}>
                  <Txt k="sub">{k}</Txt>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      );
    }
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

const altForms = (w: Word, lang: Lang) => (lang === "pt" && w.ptPT ? [w.ptPT.full, w.forms.pt.full] : []);
function sisterOf(o: string, lang: Lang, w: Word, st: ReturnType<typeof useApp>["st"]): Verdict {
  const f = formsOf(w, st);
  // Si dos hermanas comparten la forma, culpa a la que está aprendiendo.
  const order = [...st.learning, ...LANGS];
  const hit = order.find((l) => l !== lang && (f[l].full === o || f[l].bare === o));
  return hit ? { kind: "sister", lang: hit } : { kind: "wrong" };
}

const Ask = ({ lang, label }: { lang: Lang; label: string }) => (
  <View style={{ flexDirection: "row", gap: 10, alignItems: "center", paddingTop: 8 }}>
    <Tag lang={lang} />
    <Txt soft style={{ flex: 1 }}>{label}</Txt>
  </View>
);

export function SegBox({ lang, text, size = 24 }: { lang: Lang; text: string; size?: number }) {
  const c = LANG_COLOR[lang];
  return (
    <View style={{ backgroundColor: c.bg, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 }}>
      <Text style={{ fontFamily: F.sign, fontSize: size, lineHeight: size * 1.2, color: c.fg }}>{text}</Text>
    </View>
  );
}

function Options({ items, answer, result, onPick }: { items: string[]; answer: string; result: Result | null; onPick: (o: string) => void }) {
  const p = usePalette();
  return (
    <View style={{ gap: 10 }}>
      {items.map((o) => {
        const good = result && o === answer;
        const bad = result && !result.right && o === result.said;
        return (
          <Pressable key={o} accessibilityRole="button" accessibilityState={{ disabled: !!result, selected: !!result && o === result.said }} disabled={!!result} onPress={() => onPick(o)}
            style={({ pressed }) => ({
              minHeight: 56, borderRadius: 10, borderWidth: 2, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 10,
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

function Footer({ step, result, text, passive, onNext, settle, bottom }: { step: Step; result: Result | null; text: string; passive: boolean; onNext: () => void; settle: Settle; bottom: number }) {
  const { st, L, T, ui } = useApp();
  const p = usePalette();
  const pad = { paddingTop: 14, paddingBottom: bottom };
  if (passive)
    return <View style={[pad, { borderTopWidth: 1, borderTopColor: p.line }]}><View style={s.column}><Button label={L("Seguir", "Continue")} onPress={onNext} /></View></View>;
  if (!result) {
    if (step.kind !== "type") return null;
    const w = step.word;
    return (
      <View style={[pad, { borderTopWidth: 1, borderTopColor: p.line }]}>
        <View style={[s.column, { flexDirection: "row", gap: 8 }]}>
          <Button quiet label={L("No lo sé", "I don't know")} style={{ flex: 1 }} onPress={() => settle("", formOf(w, step.lang, st).full, { kind: "wrong" })} />
          <Button label={L("Comprobar", "Check")} style={{ flex: 1 }} disabled={!text.trim()} onPress={() => settle(text, formOf(w, step.lang, st).full, check(text, step.lang, formsOf(w, st), altForms(w, step.lang)))} />
        </View>
      </View>
    );
  }
  const v = result.verdict;
  const own = LANG_NAME[step.lang][ui];
  const head =
    v.kind === "exact" ? L("Correcto", "Correct")
    : v.kind === "accent" ? L(`Bien. Con su tilde: ${result.answer}`, `Right. With its accent: ${result.answer}`)
    : v.kind === "article" ? L(`La palabra es esa. Completa: ${result.answer}`, `That's the word. In full: ${result.answer}`)
    : v.kind === "typo" ? L(`Casi: ${result.answer}`, `Almost: ${result.answer}`)
    : v.kind === "sister" ? L(`Eso es ${LANG_NAME[v.lang].es}. En ${own}: ${result.answer}`, `That's ${LANG_NAME[v.lang].en}. In ${own}: ${result.answer}`)
    : L(`Es ${result.answer}`, `It's ${result.answer}`);
  let why = "";
  if (step.kind === "cloze") why = T(step.drill.why);
  else if (step.kind === "friend")
    why = L(`Para decir «${step.friend.looksLike.es}» usa ${step.friend.instead}.`, `For “${step.friend.looksLike.en}”, say ${step.friend.instead}.`);
  else if (step.kind === "choose" || step.kind === "type" || step.kind === "which" || step.kind === "bridge") {
    const w = step.word;
    const b = step.kind === "bridge" ? undefined : bridgesOf(w.id).find((x) => x.kind === "sound");
    if (step.kind === "which") why = ui === "en" ? w.en : w.forms.es.full;
    else if (b && !w.otherOrigin?.includes(step.lang)) why = LANGS.map((l) => formOf(w, l, st).bare).join(", ");
    else if (w.otherOrigin?.includes(step.lang)) why = L("Aquí no hay puente: viene de otra palabra.", "No bridge here: it comes from a different word.");
  }
  return (
    <View accessibilityLiveRegion="polite" style={[pad, { backgroundColor: result.right ? p.okBg : p.badBg }]}>
      <View style={[s.column, { gap: 10 }]}>
        <Txt k="sub" color={result.right ? p.ok : p.bad} style={{ fontSize: 19, lineHeight: 25 }}>{head}</Txt>
        {why ? <Txt k="small">{why}</Txt> : null}
        <Button label={L("Seguir", "Continue")} onPress={onNext} />
      </View>
    </View>
  );
}

function Summary({ score, misses, onDone, mode }: { score: { right: number; total: number }; misses: Miss[]; onDone: () => void; mode: string }) {
  const { L, st, ui, T } = useApp();
  const p = usePalette();
  const label = (m: Miss) =>
    m.step.kind === "cloze" ? m.step.drill.sentence.replace("___", m.answer)
    : m.step.kind === "friend" ? `${m.step.friend.word}: ${T(m.step.friend.means)}`
    : m.step.kind === "which" ? `${m.step.word.forms[m.step.lang].bare}: ${LANG_NAME[m.step.lang][ui]}`
    : m.answer;
  return (
    <Screen
      title={mode === "lesson" ? L("Lección terminada", "Lesson complete") : L("Sesión terminada", "Session complete")}
      footer={<Button label={L("Listo", "Done")} onPress={onDone} />}
    >
      <Txt>
        {score.total
          ? L(`Acertaste ${score.right} de ${score.total} a la primera.`, `You got ${score.right} of ${score.total} right first time.`)
          : ""}
      </Txt>
      {misses.length ? (
        <View style={{ gap: 8 }}>
          <Txt k="head">{L("Para fijarte", "Worth another look")}</Txt>
          {misses.map((m) => <Phrase key={m.step.id} lang={m.step.lang} text={label(m)} />)}
        </View>
      ) : null}
      {mode === "lesson" ? (
        <Txt soft>{L(`Las palabras nuevas irán apareciendo en Repasar, hasta ${st.dailyNew} al día.`, `The new words will show up in Review, up to ${st.dailyNew} a day.`)}</Txt>
      ) : null}
      <View style={{ height: 1, backgroundColor: p.bg }} />
    </Screen>
  );
}
