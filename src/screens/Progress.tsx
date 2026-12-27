import { useNavigation } from "@react-navigation/native";
import React from "react";
import { View } from "react-native";
import { UNITS } from "../content";
import { isSolid, State } from "../core/srs";
import { dayKey, streak } from "../core/state";
import type { Lang } from "../core/types";
import { Bar, IconButton, Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

export default function Progress() {
  const nav = useNavigation();
  const { state, st, L } = useApp();
  const p = usePalette();
  const run = streak(state.days);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 13 + i);
    return { d, log: state.days[dayKey(d)] ?? {} };
  });
  const max = Math.max(10, ...days.map(({ log }) => st.learning.reduce((a, l) => a + (log[l]?.n ?? 0), 0)));
  const any = days.some(({ log }) => Object.keys(log).length);
  const cards = Object.values(state.cards);
  const mix = Object.entries(state.mixups).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const acc = (l: Lang) => {
    const t = Object.values(state.days).reduce((a, x) => ({ n: a.n + (x[l]?.n ?? 0), ok: a.ok + (x[l]?.ok ?? 0) }), { n: 0, ok: 0 });
    return t.n ? Math.round((t.ok / t.n) * 100) : null;
  };
  return (
    <Screen title={L("Progreso", "Progress")} right={<IconButton name="gear" label={L("Ajustes", "Settings")} onPress={() => nav.navigate("Settings")} />}>
      {any ? (
        <View style={{ gap: 8 }}>
          <Txt k="head">{run > 0 ? L(`${run} ${run === 1 ? "día" : "días"} en marcha`, `${run} ${run === 1 ? "day" : "days"} going`) : L("Últimas dos semanas", "Last two weeks")}</Txt>
          <View accessibilityLabel={L("Respuestas por día en las últimas dos semanas", "Answers per day over the last two weeks")} style={{ flexDirection: "row", gap: 4, height: 110, alignItems: "flex-end" }}>
            {days.map(({ d, log }) => (
              <View key={dayKey(d)} style={{ flex: 1, justifyContent: "flex-end", height: 110 }}>
                {st.learning.map((l) => <View key={l} style={{ height: ((log[l]?.n ?? 0) / max) * 106, backgroundColor: LANG_COLOR[l].bg }} />)}
                <View style={{ height: 2, backgroundColor: p.line }} />
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Txt k="small" soft>{L("Hace dos semanas", "Two weeks ago")}</Txt>
            <Txt k="small" soft>{L("Hoy", "Today")}</Txt>
          </View>
        </View>
      ) : (
        <Txt soft>{L("Aquí verás qué recuerdas en cada lengua y cuáles se te cruzan. Haz la primera lección para empezar.", "This is where you'll see what you remember in each language and which ones get crossed. Do your first lesson to begin.")}</Txt>
      )}
      {st.learning.map((l) => {
        const mine = cards.filter((c) => c.lang === l && c.state !== State.New);
        const solid = mine.filter(isSolid).length;
        const units = UNITS.filter((u) => state.done[u.id]?.includes(l)).length;
        const a = acc(l);
        return (
          <View key={l} style={{ gap: 8, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Tag lang={l} /><Txt k="sub">{LANG_NAME[l].own}</Txt></View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Bar value={units / UNITS.length} color={LANG_COLOR[l].bg} />
              <Txt k="small">{L(`${units} de ${UNITS.length} unidades`, `${units} of ${UNITS.length} units`)}</Txt>
            </View>
            <Txt k="small" soft>
              {mine.length
                ? L(`${mine.length} tarjetas vistas, ${solid} firmes`, `${mine.length} cards seen, ${solid} solid`) + (a !== null ? L(`. Aciertas el ${a} %.`, `. ${a}% right.`) : ".")
                : L("Sin empezar", "Not started")}
            </Txt>
          </View>
        );
      })}
      {mix.length ? (
        <View style={{ gap: 8, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
          <Txt k="head">{L("Lo que se te cruza", "What gets crossed")}</Txt>
          {mix.map(([k, n]) => {
            const [a, b] = k.split(">") as [Lang, Lang];
            return (
              <View key={k} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                <Tag lang={a} /><Tag lang={b} />
                <Txt k="small" style={{ flex: 1 }}>
                  {L(`Buscabas ${LANG_NAME[a].es} y salió ${LANG_NAME[b].es} ${n === 1 ? "una vez" : `${n} veces`}`, `You wanted ${LANG_NAME[a].en} and got ${LANG_NAME[b].en} ${n === 1 ? "once" : `${n} times`}`)}
                </Txt>
              </View>
            );
          })}
          <Txt k="sub" accessibilityRole="link" onPress={() => nav.navigate("Session", { mode: "which" })} style={{ textDecorationLine: "underline", paddingVertical: 8 }}>{L("Entrenar a distinguirlas", "Practice telling them apart")}</Txt>
        </View>
      ) : null}
    </Screen>
  );
}
