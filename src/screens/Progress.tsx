import { useNavigation } from "@react-navigation/native";
import React from "react";
import { View } from "react-native";
import { CAN, UNITS, wordsById } from "../content";
import { formOf } from "../core/exercises";
import { canDo } from "../core/level";
import { isSolid, isStubborn, State } from "../core/srs";
import { dayKey, startOf, streak } from "../core/state";
import type { Lang } from "../core/types";
import { Disclosure } from "../ui/deep";
import { Bar, Icon, IconButton, LinkRow, Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

export default function Progress() {
  const nav = useNavigation();
  const { state, st, L, T } = useApp();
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
  /** Falladas cuatro veces o más después de aprendidas. */
  const stubborn = cards.filter((c) => c.kind === "word" && isStubborn(c) && st.learning.includes(c.lang) && wordsById.has(c.ref)).sort((a, b) => b.lapses - a.lapses).slice(0, 5);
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
        const words = new Set(mine.filter((c) => c.kind === "word").map((c) => c.ref)).size;
        const can = canDo(UNITS, state.done, l, CAN);
        const passes = [...(state.exams[l] ?? [])].sort((x, y) => (x.level < y.level ? -1 : 1));
        const from = startOf(state, UNITS, l);
        const line = (x: (typeof can)[number]) => <View key={x.es} style={{ flexDirection: "row", gap: 10 }}><Icon name="check" size={20} color={p.text[l]} /><Txt style={{ flex: 1 }}>{T(x)}</Txt></View>;
        return (
          <View key={l} style={{ gap: 8, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Tag lang={l} /><Txt k="sub">{LANG_NAME[l].own}</Txt></View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Bar value={(from + UNITS.slice(from).filter((u) => state.done[u.id]?.includes(l)).length) / UNITS.length} color={LANG_COLOR[l].bg} />
              <Txt k="small">{L(`${units} ${units === 1 ? "unidad hecha" : "unidades hechas"}`, `${units} ${units === 1 ? "unit" : "units"} done`)}</Txt>
            </View>
            {passes.length ? <Txt k="sub">{L(`Superado: ${passes.map((x) => `${x.level} (${x.score} de ${x.total})`).join(", ")}`, `Passed: ${passes.map((x) => `${x.level} (${x.score} of ${x.total})`).join(", ")}`)}</Txt> : null}
            {can.length ? (
              <View style={{ gap: 8 }}>
                <Txt k="small" soft>{L("Ya puedes:", "You can now:")}</Txt>
                {can.slice(0, 3).map(line)}
                {can.length > 3 ? <Disclosure label={L(`Y ${can.length - 3} cosas más`, `And ${can.length - 3} more`)}>{can.slice(3).map(line)}</Disclosure> : null}
              </View>
            ) : null}
            <Txt k="small" soft>
              {mine.length
                ? [
                    words ? L(`${words} ${words === 1 ? "palabra empezada" : "palabras empezadas"}`, `${words} ${words === 1 ? "word" : "words"} started`) : "",
                    solid ? L(`${solid} ${solid === 1 ? "tarjeta que aguanta" : "tarjetas que aguantan"} tres semanas`, `${solid} ${solid === 1 ? "card holds" : "cards hold"} for three weeks`) : "",
                    a !== null ? L(`aciertas el ${a} %`, `${a}% right`) : "",
                  ].filter(Boolean).join(", ") + "."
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
      {stubborn.length ? (
        <View style={{ gap: 4, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
          <Txt k="head">{L("Las que se te resisten", "The ones that won't stick")}</Txt>
          <Txt soft>{L("Abre una y escríbele un gancho. Repetirla igual no la va a salvar.", "Open one and write it a hook. Repeating it the same way won't save it.")}</Txt>
          {stubborn.map((c) => {
            const w = wordsById.get(c.ref)!;
            return <LinkRow key={c.id} left={<Tag lang={c.lang} />} title={formOf(w, c.lang, st).full} detail={L(`${c.lapses} fallos`, `${c.lapses} misses`)} onPress={() => nav.navigate("Word", { id: w.id })} />;
          })}
          <Txt k="sub" accessibilityRole="link" onPress={() => nav.navigate("Guide", { id: "rebeldes" })} style={{ textDecorationLine: "underline", paddingVertical: 8 }}>{L("Qué hacer con ellas", "What to do about them")}</Txt>
        </View>
      ) : null}
    </Screen>
  );
}
