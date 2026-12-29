import React, { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { CAN, UNITS, unitsById, WORDS } from "../content";
import { glossLang, wordIn } from "../core/exercises";
import { exam, EXAM_PASS, LEVEL_ORDER, placementAt, placementNext, type Question } from "../core/level";
import { dayKey, startOf } from "../core/state";
import type { Level, Sentence } from "../core/types";
import type { Props } from "../Navigation";
import { AfterAd } from "../ui/adBreak";
import { Ask, Options } from "../ui/answer";
import { Bar, Button, Icon, IconButton, LinkRow, Phrase, s, Screen, Tag, Txt } from "../ui/kit";
import { useShop } from "../ui/shop";
import { hush, say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Pregunta a pregunta, sin decir si se acertó: así no se aprende la prueba. */
export default function Check({ route, navigation }: Props<"Check">) {
  const params = route.params;
  const { lang } = params;
  const { state, st, dispatch, L, T, ui } = useApp();
  const { full } = useShop();
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const voice = useVoices();
  const [level, setLevel] = useState<Level>(params.mode === "exam" ? params.level : "A1");
  const [list, setList] = useState<Question[]>(() => (params.mode === "exam" ? exam(UNITS, WORDS, params.level, lang, st) : placementAt(UNITS, "A1", lang)));
  const [marks, setMarks] = useState<boolean[]>([]);
  /** Nivel ya terminado en la prueba de inicio. */
  const [where, setWhere] = useState<{ start: string } | { all: true } | null>(null);
  const q = list[marks.length];
  const name = LANG_NAME[lang][ui];
  const from = st.knows.find((l) => l !== lang);
  const side = (x: Sentence) => x[glossLang(lang, from, ui)];

  const heard = q?.kind === "hear" && voice(lang) ? q.sentence[lang] : null;
  useEffect(() => { if (heard) say(heard, lang, st); return () => void hush(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [heard]);

  const right = marks.filter(Boolean).length;
  const passed = params.mode === "exam" && !q && right / list.length >= EXAM_PASS;
  useEffect(() => {
    if (passed && params.mode === "exam") dispatch({ type: "exam", lang, pass: { level: params.level, day: dayKey(), score: right, total: list.length } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passed]);

  function answer(ok: boolean) {
    const now = [...marks, ok];
    if (params.mode === "exam" || now.length < list.length) { setMarks(now); return; }
    const next = placementNext(UNITS, level, list, now);
    if ("level" in next) { setLevel(next.level); setList(placementAt(UNITS, next.level, lang)); setMarks([]); }
    else { setMarks(now); setWhere(next); }
  }

  // ── Resultado de la prueba de inicio ──
  if (where) {
    const unit = "start" in where ? unitsById.get(where.start)! : UNITS.find((u) => u.level === "B2")!;
    const first = unit.n === 1;
    const go = () => { dispatch({ type: "place", lang, unit: unit.id }); navigation.popToTop(); };
    return (
      <Screen
        title={"all" in where ? L("Ya sabes casi todo lo de la ruta", "You already know most of the path") : first ? L("Empieza por el principio", "Start at the beginning") : L(`Empiezas en la unidad ${unit.n}`, `You start at unit ${unit.n}`, { pt: `Você começa na unidade ${unit.n}`, it: `Cominci dall'unità ${unit.n}`, fr: `Tu commences à l'unité ${unit.n}` })}
        footer={<Button label={L("Empezar ahí", "Start there")} onPress={go} />}
      >
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Tag lang={lang} /><Txt k="sub" style={{ flex: 1 }}>{unit.level}. {T(unit.title)}</Txt></View>
        <Txt>
          {"all" in where ? L("Te dejo en el B2, por si hay algo que afinar. Las lecturas largas y la prueba de B2 te van a servir más que las lecciones.", "I'll leave you at B2 in case there's something to polish. The long readings and the B2 test will do more for you than the lessons.")
            : first ? L("Con lo que hay en común, las primeras unidades se hacen rápido.", "With so much in common, the first units go quickly.")
            : L("Las unidades de antes siguen abiertas en la Ruta, por si alguna te suena menos de lo que creías.", "Earlier units stay open in the Path, in case one turns out shakier than you thought.")}
        </Txt>
        {!full && unit.level !== "A1" ? <Txt soft>{L("Esta unidad va gratis, para que veas cómo es tu nivel. Para las siguientes eliges tú: un solo pago, o gratis con anuncios.", "This unit is free, so you can see what your level looks like. For the ones after it, you choose: one payment, or free with ads.")}</Txt> : null}
      </Screen>
    );
  }

  // ── Resultado del examen ──
  if (!q && params.mode === "exam") {
    const units = UNITS.filter((u) => u.level === params.level);
    const missed = list.filter((_, i) => !marks[i]);
    const weak = units.filter((u) => missed.some((x) => x.kind === "cloze" && x.unit === u.id));
    const up = LEVEL_ORDER[LEVEL_ORDER.indexOf(params.level) + 1];
    const goal = up ? UNITS.findIndex((u) => u.level === up) : -1;
    const at = UNITS.findIndex((u, n) => n >= startOf(state, UNITS, lang) && !state.done[u.id]?.includes(lang));
    const jump = passed && goal > -1 && at > -1 && at < goal;
    return (
      <AfterAd>
        <Screen
          title={passed ? L(`${params.level} de ${LANG_NAME[lang].es}, superado`, `${LANG_NAME[lang].en} ${params.level}, passed`, { pt: `${params.level} de ${LANG_NAME[lang].pt}, aprovado`, it: `${params.level} di ${LANG_NAME[lang].it}, superato`, fr: `${params.level} en ${LANG_NAME[lang].fr}, réussi` }) : right / list.length >= 0.6 ? L(`${right} de ${list.length}. Casi.`, `${right} out of ${list.length}. Nearly.`, { pt: `${right} de ${list.length}. Quase.`, it: `${right} su ${list.length}. Quasi.`, fr: `${right} sur ${list.length}. Presque.` }) : L(`${right} de ${list.length}. Todavía no.`, `${right} out of ${list.length}. Not yet.`, { pt: `${right} de ${list.length}. Ainda não.`, it: `${right} su ${list.length}. Non ancora.`, fr: `${right} sur ${list.length}. Pas encore.` })}
          footer={
            <View style={{ gap: 8 }}>
              {jump ? <Button label={L(`Seguir por ${up}`, `Go on to ${up}`, { pt: `Continuar pelo ${up}`, it: `Continua con il ${up}`, fr: `Continuer avec le ${up}` })} onPress={() => { dispatch({ type: "place", lang, unit: UNITS[goal]!.id }); navigation.popToTop(); }} /> : null}
              <Button quiet={jump} label={L("Listo", "Done")} onPress={navigation.goBack} />
            </View>
          }
        >
          <Txt>{passed ? L(`${right} de ${list.length}. Con esto demuestras que ya puedes:`, `${right} out of ${list.length}. That shows you can now:`, { pt: `${right} de ${list.length}. Isso mostra que você já sabe:`, it: `${right} su ${list.length}. Così dimostri che sai già:`, fr: `${right} sur ${list.length}. Ça montre que tu sais déjà :` }) : L(`Se pasa con ${Math.ceil(EXAM_PASS * list.length)}. Repasa lo de abajo y vuelve cuando quieras: las preguntas cambian.`, `You pass with ${Math.ceil(EXAM_PASS * list.length)}. Go over what's below and come back whenever you like: the questions change.`, { pt: `Passa-se com ${Math.ceil(EXAM_PASS * list.length)}. Revise o que está abaixo e volte quando quiser: as perguntas mudam.`, it: `Si passa con ${Math.ceil(EXAM_PASS * list.length)}. Ripassa quello che c'è qui sotto e torna quando vuoi: le domande cambiano.`, fr: `Il faut ${Math.ceil(EXAM_PASS * list.length)} pour réussir. Revois ce qui suit et reviens quand tu veux : les questions changent.` })}</Txt>
          {passed ? (
            <View style={{ gap: 10 }}>{units.map((u) => <View key={u.id} style={{ flexDirection: "row", gap: 12 }}><Icon name="check" size={20} color={p.ok} /><Txt style={{ flex: 1 }}>{T(CAN[u.id]!)}</Txt></View>)}</View>
          ) : null}
          {weak.length ? (
            <View>
              <Txt k="head">{L("Unidades que repasar", "Units to go over")}</Txt>
              {weak.map((u) => <LinkRow key={u.id} title={T(u.title)} onPress={() => navigation.navigate("Unit", { id: u.id })} />)}
            </View>
          ) : null}
          {missed.length ? (
            <View style={{ gap: 8 }}>
              <Txt k="head">{L("Lo que fallaste, bien dicho", "What you missed, said right")}</Txt>
              {missed.map((x, i) => <Phrase key={i} lang={lang} text={x.kind === "cloze" ? x.drill.sentence.replace("___", x.answer) : x.kind === "word" ? x.answer : x.sentence[lang]} />)}
            </View>
          ) : null}
          <Txt k="small" soft>{L("Es una prueba de esta app sobre gramática, palabras y oído. No equivale a un título oficial.", "This is the app's own test of grammar, words and listening. It isn't an official certificate.")}</Txt>
        </Screen>
      </AfterAd>
    );
  }
  if (!q) return null;

  const body = () => {
    switch (q.kind) {
      case "cloze": {
        const [a, z] = q.drill.sentence.split("___") as [string, string];
        return (
          <>
            <Ask lang={lang} label={T(q.drill.meaning)} />
            <Text style={{ fontFamily: F.sign, fontSize: 34, lineHeight: 44, color: p.ink }}>{a}<Text style={{ color: p.soft, textDecorationLine: "underline" }}>{"      "}</Text>{z}</Text>
            <Options items={q.options} answer="" result={null} onPick={(o) => answer(o === q.answer)} />
          </>
        );
      }
      case "word":
        return (
          <>
            <Ask lang={lang} label={L(`¿Cómo se dice en ${LANG_NAME[lang].es}?`, `How do you say it in ${LANG_NAME[lang].en}?`, { pt: `Como se diz em ${LANG_NAME[lang].pt}?`, it: `Come si dice in ${LANG_NAME[lang].it}?`, fr: `Comment dit-on en ${LANG_NAME[lang].fr} ?` })} />
            <Txt k="title" style={{ fontSize: 44, lineHeight: 48 }}>{wordIn(q.word, glossLang(lang, from, ui))}</Txt>
            <Options items={q.options} answer="" result={null} onPick={(o) => answer(o === q.answer)} />
          </>
        );
      case "hear":
        return (
          <>
            <Ask lang={lang} label={heard ? L("¿Qué ha dicho?", "What did they say?") : L("¿Qué quiere decir?", "What does it mean?")} />
            {heard ? (
              <Pressable accessibilityRole="button" accessibilityLabel={L("Oír otra vez", "Hear it again")} onPress={() => say(heard, lang, st)} style={{ alignSelf: "flex-start", backgroundColor: LANG_COLOR[lang].bg, borderRadius: 10, padding: 20 }}>
                <Icon name="sound" size={44} color={LANG_COLOR[lang].fg} />
              </Pressable>
            ) : <Txt k="title" style={{ fontSize: 30, lineHeight: 36 }}>{q.sentence[lang]}</Txt>}
            <Options items={q.options.map(side)} answer="" result={null} onPick={(o) => answer(o === side(q.answer))} />
          </>
        );
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: inset.top }}>
      <View style={[s.column, { flexDirection: "row", alignItems: "center", gap: 8, height: 56, paddingLeft: 8 }]}>
        <IconButton name="close" label={L("Salir", "Leave")} onPress={navigation.goBack} />
        <Bar value={params.mode === "exam" ? marks.length / list.length : (LEVEL_ORDER.indexOf(level) * list.length + marks.length) / (LEVEL_ORDER.length * list.length)} />
      </View>
      <Screen
        top={false}
        footer={<Button quiet label={L("No lo sé", "I don't know")} onPress={() => answer(false)} />}
      >
        <View key={`${level}${marks.length}`} style={{ gap: 20 }}>{body()}</View>
        {params.mode === "placement" && !marks.length && level === "A1" ? <Txt k="small" soft>{L(`Entre cuatro y dieciséis preguntas de ${name}, y para en cuanto sepa dónde empiezas. Si no sabes una, dilo: adivinar te pondría demasiado arriba.`, `Between four and sixteen ${name} questions, and it stops as soon as it knows where you start. If you don't know one, say so: guessing would put you too high.`, { pt: `Entre quatro e dezesseis perguntas de ${name}, e para assim que souber onde você começa. Se não souber uma, diga: chutar colocaria você alto demais.`, it: `Tra quattro e sedici domande di ${name}, e si ferma appena sa da dove cominci. Se non ne sai una, dillo: tirando a indovinare finiresti troppo in alto.`, fr: `Entre quatre et seize questions de ${name}, et ça s'arrête dès qu'on sait où tu commences. Si tu ne sais pas, dis-le : deviner te placerait trop haut.` })}</Txt> : null}
      </Screen>
    </View>
  );
}
