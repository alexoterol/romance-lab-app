import { useNavigation } from "@react-navigation/native";
import React, { useMemo } from "react";
import { View } from "react-native";
import { bridgesOf, UNITS, WORDS } from "../content";
import { countDue, dayKey, nextLesson, streak } from "../core/state";
import { Button, Screen, Tag, Txt, WordWall } from "../ui/kit";
import { useApp } from "../ui/store";
import { LANG_NAME, usePalette } from "../ui/theme";

/** La palabra del día sale de las que tienen un puente de sonido y étimo latino. */
const POOL = WORDS.filter((w) => w.latin && !w.otherOrigin && bridgesOf(w.id).some((b) => b.kind === "sound"));

export default function Today() {
  const nav = useNavigation();
  const { state, st, L, T, ui } = useApp();
  const p = usePalette();
  const today = dayKey();
  const word = useMemo(() => {
    const [y, m, d] = today.split("-").map(Number) as [number, number, number];
    return POOL[(Math.floor(Date.UTC(y, m - 1, d) / 864e5) * 17) % POOL.length]!;
  }, [today]);
  const bridge = bridgesOf(word.id).find((b) => b.kind === "sound")!;
  const due = countDue(state);
  const cards = due.review + due.fresh;
  const next = nextLesson(state, UNITS);
  const run = streak(state.days);
  const done = Object.values(state.days[today] ?? {}).reduce((a, x) => a + (x?.n ?? 0), 0);

  const lesson = next ? (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <Tag lang={next.lang} />
        <Txt k="sub" style={{ flex: 1 }}>{T(next.unit.title)}</Txt>
      </View>
      <Button
        quiet={cards > 0}
        label={L(`Lección ${next.unit.n} de ${LANG_NAME[next.lang].es}`, `${LANG_NAME[next.lang].en}, lesson ${next.unit.n}`)}
        onPress={() => nav.navigate("Session", { mode: "lesson", unit: next.unit.id, lang: next.lang })}
      />
    </View>
  ) : (
    <Txt soft>{L("Terminaste las catorce unidades. Los repasos mantienen lo aprendido, y los diálogos lo ponen a prueba.", "You've finished all fourteen units. Reviews keep it alive and the dialogues put it to the test.")}</Txt>
  );

  return (
    <Screen
      hero={
        <View style={{ marginBottom: 24 }}>
          <WordWall word={word} bridge={bridge} size={46} />
        </View>
      }
    >
      <View style={{ gap: 6 }}>
        <Txt>
          {L("Del latín", "From Latin")} <Txt style={{ fontStyle: "italic" }}>{word.latin}</Txt>. {T(bridge.text)}
        </Txt>
        <Txt k="sub" accessibilityRole="link" onPress={() => nav.navigate("BridgeDetail", { id: bridge.id })} style={{ textDecorationLine: "underline", paddingVertical: 8 }}>
          {L("Más palabras con este puente", "More words on this bridge")}
        </Txt>
      </View>

      <View style={{ height: 1, backgroundColor: p.line }} />

      {cards > 0 ? (
        <View style={{ gap: 10 }}>
          <Txt k="head">{L("Te toca repasar", "Time to review")}</Txt>
          <Txt soft>
            {[
              due.review ? L(`${due.review} de días anteriores`, `${due.review} from earlier days`) : "",
              due.fresh ? L(`${due.fresh} ${due.fresh === 1 ? "nueva" : "nuevas"}`, `${due.fresh} new`) : "",
            ].filter(Boolean).join(L(" y ", " and "))}
          </Txt>
          <Button label={L("Repasar", "Review")} onPress={() => nav.navigate("Session", { mode: "review" })} />
        </View>
      ) : null}
      <View style={{ gap: 10 }}>
        <Txt k="head">{next ? L("Siguiente lección", "Next lesson") : L("Ruta completa", "Path complete")}</Txt>
        {lesson}
      </View>
      {run > 0 || done > 0 ? (
        <Txt k="small" soft>
          {done > 0 ? L(`Hoy llevas ${done} ${done === 1 ? "respuesta" : "respuestas"}. `, `${done} ${done === 1 ? "answer" : "answers"} today. `) : ""}
          {run > 1 ? L(`${run} días seguidos.`, `${run} days in a row.`) : ""}
        </Txt>
      ) : null}
      {st.learning.length > 1 && st.staggered && !Object.keys(state.done).length ? (
        <Txt k="small" soft>
          {L(
            `Empiezas solo con ${LANG_NAME[st.learning[0]!][ui]}. ${LANG_NAME[st.learning[1]!].own} se suma cuando lleves dos lecciones.`,
            `You start with ${LANG_NAME[st.learning[0]!][ui]} only. ${LANG_NAME[st.learning[1]!].en} joins in after two lessons.`
          )}
        </Txt>
      ) : null}
    </Screen>
  );
}
