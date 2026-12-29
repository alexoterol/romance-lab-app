import { useNavigation } from "@react-navigation/native";
import React from "react";
import { View } from "react-native";
import { CAN, UNITS, wordsById } from "../content";
import { formOf } from "../core/exercises";
import { canDo } from "../core/level";
import { isSolid, isStubborn, State } from "../core/srs";
import { milestones } from "../core/milestones";
import { copyDue, dayKey, effort, startOf, streakOf } from "../core/state";
import type { Lang } from "../core/types";
import { Disclosure } from "../ui/deep";
import { Bar, Icon, IconButton, LinkRow, Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

export default function Progress() {
  const nav = useNavigation();
  const { state, st, L, T } = useApp();
  const p = usePalette();
  const { run, rest, used } = streakOf(state.days);
  const goals = milestones(state, UNITS);
  const reached = goals.filter((x) => x.now >= x.goal).length;
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 13 + i);
    return { d, log: state.days[dayKey(d)] ?? {} };
  });
  const max = Math.max(10, ...days.map(({ log }) => st.learning.reduce((a, l) => a + effort(log[l]), 0)));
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
      {copyDue(state) ? <LinkRow title={L("Guarda una copia de tu progreso", "Save a copy of your progress")} detail={L("Por si pierdes el teléfono o lo cambias", "In case you lose your phone or switch")} onPress={() => nav.navigate("Settings")} /> : null}
      {any ? (
        <View style={{ gap: 8 }}>
          <Txt k="head">{run > 0 ? L(`${run} ${run === 1 ? "día" : "días"} en marcha`, `${run} ${run === 1 ? "day" : "days"} going`, { pt: `${run} ${run === 1 ? "dia" : "dias seguidos"}`, it: `${run} ${run === 1 ? "giorno" : "giorni"} di fila`, fr: `${run} ${run === 1 ? "jour" : "jours"} de suite` }) : L("Últimas dos semanas", "Last two weeks")}</Txt>
          <View accessibilityLabel={L("Respuestas y frases dichas por día en las últimas dos semanas", "Answers and sentences said per day over the last two weeks")} style={{ flexDirection: "row", gap: 4, height: 110, alignItems: "flex-end" }}>
            {days.map(({ d, log }) => (
              <View key={dayKey(d)} style={{ flex: 1, justifyContent: "flex-end", height: 110 }}>
                {st.learning.map((l) => <View key={l} style={{ height: (effort(log[l]) / max) * 106, backgroundColor: LANG_COLOR[l].bg }} />)}
                <View style={{ height: 2, backgroundColor: p.line }} />
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Txt k="small" soft>{L("Hace dos semanas", "Two weeks ago")}</Txt>
            <Txt k="small" soft>{L("Hoy", "Today")}</Txt>
          </View>
          {run > 1 && (rest || used) ? (
            <Txt k="small" soft>{[
              used ? L(`${used === 1 ? "Faltaste un día y la racha sigue" : "Faltaste dos días y la racha sigue"}.`, `You missed ${used === 1 ? "a day" : "two days"} and your streak lives on.`, { pt: `${used === 1 ? "Você faltou um dia e a sequência continua" : "Você faltou dois dias e a sequência continua"}.`, it: `${used === 1 ? "Hai saltato un giorno e la serie continua" : "Hai saltato due giorni e la serie continua"}.`, fr: `${used === 1 ? "Tu as manqué un jour et ta série continue" : "Tu as manqué deux jours et ta série continue"}.` }) : "",
              rest ? L(`Te ${rest === 1 ? "queda un día libre" : `quedan ${rest} días libres`}: se gana uno por cada siete.`, `You have ${rest} ${rest === 1 ? "day" : "days"} off left: you earn one for every seven.`, { pt: `${rest === 1 ? "Resta um dia livre" : `Restam ${rest} dias livres`}: ganha-se um a cada sete.`, it: `${rest === 1 ? "Ti resta un giorno libero" : `Ti restano ${rest} giorni liberi`}: se ne guadagna uno ogni sette.`, fr: `Il te reste ${rest} ${rest === 1 ? "jour libre" : "jours libres"} : on en gagne un tous les sept.` }) : "",
            ].filter(Boolean).join(" ")}</Txt>
          ) : null}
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
        const clear = Object.entries(state.spoken).filter(([id, x]) => x[0] === 2 && id.endsWith(`:${l}`)).length;
        const can = canDo(UNITS, state.done, l, CAN);
        const passes = [...(state.exams[l] ?? [])].sort((x, y) => (x.level < y.level ? -1 : 1));
        const from = startOf(state, UNITS, l);
        const line = (x: (typeof can)[number]) => <View key={x.es} style={{ flexDirection: "row", gap: 10 }}><Icon name="check" size={20} color={p.text[l]} /><Txt style={{ flex: 1 }}>{T(x)}</Txt></View>;
        return (
          <View key={l} style={{ gap: 8, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Tag lang={l} /><Txt k="sub">{LANG_NAME[l].own}</Txt></View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Bar value={(from + UNITS.slice(from).filter((u) => state.done[u.id]?.includes(l)).length) / UNITS.length} color={LANG_COLOR[l].bg} />
              <Txt k="small">{L(`${units} ${units === 1 ? "unidad hecha" : "unidades hechas"}`, `${units} ${units === 1 ? "unit" : "units"} done`, { pt: `${units} ${units === 1 ? "unidade feita" : "unidades feitas"}`, it: `${units} ${units === 1 ? "unità fatta" : "unità fatte"}`, fr: `${units} ${units === 1 ? "unité faite" : "unités faites"}` })}</Txt>
            </View>
            {passes.length ? <Txt k="sub">{L(`Superado: ${passes.map((x) => `${x.level} (${x.score} de ${x.total})`).join(", ")}`, `Passed: ${passes.map((x) => `${x.level} (${x.score} of ${x.total})`).join(", ")}`, { pt: `Aprovado: ${passes.map((x) => `${x.level} (${x.score} de ${x.total})`).join(", ")}`, it: `Superato: ${passes.map((x) => `${x.level} (${x.score} su ${x.total})`).join(", ")}`, fr: `Réussi : ${passes.map((x) => `${x.level} (${x.score} sur ${x.total})`).join(", ")}` })}</Txt> : null}
            {can.length ? (
              <View style={{ gap: 8 }}>
                <Txt k="small" soft>{L("Ya puedes:", "You can now:")}</Txt>
                {can.slice(0, 3).map(line)}
                {can.length > 3 ? <Disclosure label={L(`Y ${can.length - 3} cosas más`, `And ${can.length - 3} more`, { pt: `E mais ${can.length - 3} coisas`, it: `E altre ${can.length - 3} cose`, fr: `Et ${can.length - 3} choses de plus` })}>{can.slice(3).map(line)}</Disclosure> : null}
              </View>
            ) : null}
            <Txt k="small" soft>
              {mine.length
                ? [
                    words ? L(`${words} ${words === 1 ? "palabra empezada" : "palabras empezadas"}`, `${words} ${words === 1 ? "word" : "words"} started`, { pt: `${words} ${words === 1 ? "palavra começada" : "palavras começadas"}`, it: `${words} ${words === 1 ? "parola iniziata" : "parole iniziate"}`, fr: `${words} ${words === 1 ? "mot commencé" : "mots commencés"}` }) : "",
                    solid ? L(`${solid} ${solid === 1 ? "tarjeta que aguanta" : "tarjetas que aguantan"} tres semanas`, `${solid} ${solid === 1 ? "card holds" : "cards hold"} for three weeks`, { pt: `${solid} ${solid === 1 ? "cartão que aguenta" : "cartões que aguentam"} três semanas`, it: `${solid} ${solid === 1 ? "scheda che regge" : "schede che reggono"} tre settimane`, fr: `${solid} ${solid === 1 ? "carte qui tient" : "cartes qui tiennent"} trois semaines` }) : "",
                    clear ? L(`${clear} ${clear === 1 ? "frase dicha" : "frases dichas"} con claridad`, `${clear} ${clear === 1 ? "sentence" : "sentences"} said clearly`, { pt: `${clear} ${clear === 1 ? "frase dita" : "frases ditas"} com clareza`, it: `${clear} ${clear === 1 ? "frase detta" : "frasi dette"} con chiarezza`, fr: `${clear} ${clear === 1 ? "phrase dite" : "phrases dites"} clairement` }) : "",
                    a !== null ? L(`aciertas el ${a} %`, `${a}% right`, { pt: `você acerta ${a} %`, it: `indovini il ${a} %`, fr: `${a} % de réussite` }) : "",
                  ].filter(Boolean).join(", ") + "."
                : L("Sin empezar", "Not started")}
            </Txt>
          </View>
        );
      })}
      <View>
        <Disclosure label={L(`Hitos: ${reached} de ${goals.length}`, `Milestones: ${reached} of ${goals.length}`, { pt: `Marcos: ${reached} de ${goals.length}`, it: `Traguardi: ${reached} su ${goals.length}`, fr: `Étapes : ${reached} sur ${goals.length}` })}>
          {goals.map((x) => (
            <View key={x.id} style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              {x.now >= x.goal ? <Icon name="check" size={20} color={p.ok} /> : <View style={{ width: 20 }} />}
              <Txt soft={x.now < x.goal} style={{ flex: 1 }}>{T(x.title)}</Txt>
              {x.now < x.goal && x.goal > 1 ? <Txt k="small" soft>{L(`${x.now} de ${x.goal}`, `${x.now} of ${x.goal}`, { pt: `${x.now} de ${x.goal}`, it: `${x.now} su ${x.goal}`, fr: `${x.now} sur ${x.goal}` })}</Txt> : null}
            </View>
          ))}
        </Disclosure>
      </View>
      {mix.length ? (
        <View style={{ gap: 8, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
          <Txt k="head">{L("Lo que se te cruza", "What gets crossed")}</Txt>
          {mix.map(([k, n]) => {
            const [a, b] = k.split(">") as [Lang, Lang];
            return (
              <View key={k} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                <Tag lang={a} /><Tag lang={b} />
                <Txt k="small" style={{ flex: 1 }}>
                  {L(`Buscabas ${LANG_NAME[a].es} y salió ${LANG_NAME[b].es} ${n === 1 ? "una vez" : `${n} veces`}`, `You wanted ${LANG_NAME[a].en} and got ${LANG_NAME[b].en} ${n === 1 ? "once" : `${n} times`}`, { pt: `Você procurava ${LANG_NAME[a].pt} e saiu ${LANG_NAME[b].pt} ${n === 1 ? "uma vez" : `${n} vezes`}`, it: `Cercavi ${LANG_NAME[a].it} e ti è uscito ${LANG_NAME[b].it} ${n === 1 ? "una volta" : `${n} volte`}`, fr: `Tu visais ${LANG_NAME[a].own} et c'est ${LANG_NAME[b].own} qui est sorti, ${n} fois` })}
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
            return <LinkRow key={c.id} left={<Tag lang={c.lang} />} title={formOf(w, c.lang, st).full} detail={L(`${c.lapses} fallos`, `${c.lapses} misses`, { pt: `${c.lapses} erros`, it: `${c.lapses} errori`, fr: `${c.lapses} erreurs` })} onPress={() => nav.navigate("Word", { id: w.id })} />;
          })}
          <Txt k="sub" accessibilityRole="link" onPress={() => nav.navigate("Guide", { id: "rebeldes" })} style={{ textDecorationLine: "underline", paddingVertical: 8 }}>{L("Qué hacer con ellas", "What to do about them")}</Txt>
        </View>
      ) : null}
    </Screen>
  );
}
