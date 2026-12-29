import { useIsFocused, useNavigation } from "@react-navigation/native";
import { useMemo } from "react";
import { linesFor } from "../content/aloud";
import { DIALOGUES, PUZZLES, READINGS, UNITS, wordsById } from "../content";
import { freeLevel, freeUnit } from "../core/access";
import { BATCH, countLines } from "../core/aloud";
import { dailyPuzzle, type Daily } from "../core/decipher";
import { countDue, dayKey, deckDue, nextLesson, startOf, type NextLesson } from "../core/state";
import type { Lang, Level, Text } from "../core/types";
import { pausedAt } from "./paused";
import { useShop } from "./shop";
import { useApp } from "./store";
import { LANG_NAME } from "./theme";

const RANK: Record<Level, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };
/** Segundos por tarjeta, y minutos de lo demás. */
const PER_CARD = 9;
const LESSON_MIN = 6;
const READ_MIN = 4;
const ALOUD_MIN = 2;
/** Con menos frases estudiadas, todavía no merece la pena ofrecerlo. */
const ENOUGH = 3;

export interface Next { label: string; go: () => void }

/** Lo que toca hoy y por qué orden. Es un hook porque depende de lo comprado y del progreso. */
export function usePlan() {
  const nav = useNavigation();
  const { state, st, L, ui } = useApp();
  const { full } = useShop();
  const day = dayKey();

  return useMemo(() => {
    const done = state.plan.day === day ? state.plan.done : [];
    const words = countDue(state);
    const decks = deckDue(state).length;
    const lesson: NextLesson | null = nextLesson(state, UNITS, (u, l) => full || freeUnit(u, l, state));
    // Una lección a medias va primero, y sus palabras sin estrenar no son un repaso.
    const open = !!lesson && !!pausedAt(`${lesson.unit.id}:${lesson.lang}:${lesson.part}`, day);
    const cards = words.review + (open ? 0 : words.fresh);
    const due = cards + decks;
    /** Hay más lecciones, pero son de pago. */
    const locked = !full && !lesson && !!nextLesson(state, UNITS);

    const lang: Lang = lesson?.lang ?? st.learning[0]!;
    const top = RANK[lesson?.unit.level ?? "B2"];
    const fits = (x: { level: Level }) => RANK[x.level] <= top && (full || freeLevel(x.level));
    const reading = READINGS.find((r) => fits(r) && !state.heard[`read:${r.id}`]?.includes(lang));
    const dialogue = DIALOGUES.find((d) => fits(d) && !state.heard[d.id]?.includes(lang));
    // Un día se lee y otro se escucha.
    const turn = Number(day.slice(-2)) % 2 === 0;
    const text: { kind: "Reading" | "Dialogue"; id: string; title: Text } | null =
      reading && (turn || !dialogue) ? { kind: "Reading", id: reading.id, title: reading.title } : dialogue ? { kind: "Dialogue", id: dialogue.id, title: dialogue.title } : null;
    const daily: Daily = dailyPuzzle(PUZZLES, day, st, wordsById);

    // Hablar toca en la lengua con más frases esperando.
    const aloud = st.learning.map((l) => ({ lang: l, ...countLines(linesFor(state, l), state.spoken) })).filter((x) => x.total >= ENOUGH).sort((a, b) => b.due - a.due)[0] ?? null;
    const said = Object.values(state.days[day] ?? {}).reduce((a, x) => a + (x?.said ?? 0), 0);

    const minutes = {
      review: Math.max(1, Math.round((due * PER_CARD) / 60)),
      lesson: LESSON_MIN,
      extra: READ_MIN,
      aloud: ALOUD_MIN,
    };
    const left = {
      review: due > 0,
      lesson: !!lesson && (open || !done.includes("lesson")),
      extra: !!text && !done.includes("extra"),
    };
    const total = (left.review ? minutes.review : 0) + (left.lesson ? minutes.lesson : 0) + (left.extra ? minutes.extra : 0) + (state.decoded[day] ? 0 : 1) + (aloud?.due && !said ? ALOUD_MIN : 0);
    /** Una unidad de antes de donde empezó: lo de después es de pago. */
    const behind = !!lesson && UNITS.indexOf(lesson.unit) < startOf(state, UNITS, lesson.lang);

    const goReview = () => (cards ? nav.navigate("Session", { mode: "review" }) : nav.navigate("Study", { deck: "due" }));
    const goLesson = () => lesson && nav.navigate("Session", { mode: "lesson", unit: lesson.unit.id, lang: lesson.lang, part: lesson.part });
    const goText = () => { if (text) { if (text.kind === "Reading") nav.navigate("Reading", { id: text.id, lang }); else nav.navigate("Dialogue", { id: text.id, lang }); } };
    const label = {
      review: L(`Repasar ${due} ${due === 1 ? "tarjeta" : "tarjetas"}`, `Review ${due} ${due === 1 ? "card" : "cards"}`, { pt: `Revisar ${due} ${due === 1 ? "cartão" : "cartões"}`, it: `Ripassa ${due} ${due === 1 ? "scheda" : "schede"}`, fr: `Réviser ${due} ${due === 1 ? "carte" : "cartes"}` }),
      lesson: open ? L("Seguir la lección", "Go on with the lesson") : lesson ? L(`Lección de ${LANG_NAME[lesson.lang].es}`, `${LANG_NAME[lesson.lang].en} lesson`, { pt: `Lição de ${LANG_NAME[lesson.lang].pt}`, it: `Lezione di ${LANG_NAME[lesson.lang].it}`, fr: `Leçon en ${LANG_NAME[lesson.lang].fr}` }) : "",
      extra: text?.kind === "Reading" ? L("Leer un texto", "Read a text") : L("Oír un diálogo", "Hear a dialogue"),
    };
    /** El siguiente paso del plan, para encadenarlos sin volver a la portada. */
    const next: Next | null = open ? { label: label.lesson, go: goLesson } : left.review ? { label: label.review, go: goReview } : left.lesson ? { label: label.lesson, go: goLesson } : left.extra ? { label: label.extra, go: goText } : null;
    return { due, lesson, locked, behind, open, lang, text, daily, aloud: aloud && { lang: aloud.lang, n: Math.min(BATCH, aloud.due || aloud.total), due: aloud.due }, said, minutes, left, total, done, next, label, goReview, goLesson, goText, ready: !left.review && !left.lesson };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, st, full, day, ui, nav, useIsFocused()]);
}
