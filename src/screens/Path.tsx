import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { UNITS } from "../content";
import { LEVELS } from "../content/deckList";
import { freeUnit } from "../core/access";
import { startOf } from "../core/state";
import type { Lang, Unit } from "../core/types";
import { Chip, Icon, s, Screen, Txt } from "../ui/kit";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";
import { usePlan } from "../ui/usePlan";

/** Lo que lleva cada lengua de una unidad: vacío, a medias o entero. */
function Mark({ lang, fill }: { lang: Lang; fill: 0 | 1 | 2 }) {
  const p = usePalette();
  const c = LANG_COLOR[lang];
  const { L, ui } = useApp();
  return (
    <View accessible accessibilityLabel={`${LANG_NAME[lang][ui]}: ${fill === 2 ? L("hecha", "done") : fill ? L("a medias", "half done") : L("sin hacer", "not started")}`}
      style={{ width: 28, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: fill ? c.bg : p.line, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
      {fill ? <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: fill === 2 ? 28 : 13, backgroundColor: c.bg }} /> : null}
      <Txt style={{ fontFamily: F.bold, fontSize: 13, lineHeight: 16, color: fill === 2 ? c.fg : fill ? p.ink : p.soft }}>{lang}</Txt>
    </View>
  );
}

export default function Path() {
  const nav = useNavigation();
  const { state, st, L, T } = useApp();
  const { full } = useShop();
  const p = usePalette();
  const { lesson } = usePlan();
  const here = lesson?.unit.level ?? "A1";
  /** Los niveles que se abren a mano. El actual está abierto siempre. */
  const [open, setOpen] = useState<string[]>([]);
  const fill = (u: Unit, l: Lang): 0 | 1 | 2 => (state.done[u.id]?.includes(l) ? 2 : state.half.includes(`${u.id}:${l}`) ? 1 : 0);
  const passed = (l: Lang, level: string) => state.exams[l]?.some((x) => x.level === level);

  return (
    <Screen title={L("Ruta", "Path")}>
      {LEVELS.map((lv) => {
        const units = UNITS.filter((u) => u.level === lv.level);
        const on = lv.level === here || open.includes(lv.id);
        const done = st.learning.map((l) => [l, units.filter((u) => fill(u, l) === 2).length] as const);
        return (
          <View key={lv.id}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} disabled={lv.level === here} onPress={() => setOpen((x) => (on ? x.filter((y) => y !== lv.id) : [...x, lv.id]))}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: p.ink }}>
              <View style={{ flex: 1 }}>
                <Txt k="head">{T(lv.title)}</Txt>
                <Txt k="small" soft>{T(lv.can)}</Txt>
                <Txt k="small" soft>{done.some(([, n]) => n) ? L("Hechas: ", "Done: ") + done.filter(([, n]) => n).map(([l, n]) => L(`${LANG_NAME[l].es}, ${n} de ${units.length}`, `${LANG_NAME[l].en}, ${n} of ${units.length}`, { pt: `${LANG_NAME[l].pt}, ${n} de ${units.length}`, it: `${LANG_NAME[l].it}, ${n} su ${units.length}`, fr: `${LANG_NAME[l].fr}, ${n} sur ${units.length}` })).join("; ") : L(`${units.length} unidades`, `${units.length} units`, { pt: `${units.length} unidades`, it: `${units.length} unità`, fr: `${units.length} unités` })}</Txt>
              </View>
              {!full && lv.level !== "A1" ? <Icon name="lock" size={20} color={p.soft} /> : null}
              {lv.level === here ? null : <View style={{ transform: [{ rotate: on ? "-90deg" : "90deg" }] }}><Icon name="next" size={20} color={p.soft} /></View>}
            </Pressable>
            {on ? (
              <>
                {units.map((u) => {
                  const now = lesson?.unit.id === u.id;
                  const starts = st.learning.filter((l) => state.placed[l] === u.id && startOf(state, UNITS, l) > 0);
                  const shut = !full && !st.learning.some((l) => freeUnit(u, l, state));
                  return (
                    <Pressable key={u.id} accessibilityRole="button" onPress={() => nav.navigate("Unit", { id: u.id })}
                      style={({ pressed }) => ({ flexDirection: "row", gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: p.line, opacity: pressed ? 0.6 : 1, alignItems: "center" })}>
                      <Txt k="head" color={now ? p.ink : p.soft} style={{ width: 30, fontFamily: F.sign }}>{u.n}</Txt>
                      <View style={{ flex: 1 }}>
                        <Txt k="sub">{T(u.title)}</Txt>
                        {now ? <Txt k="small" soft>{L("Aquí sigues", "You're here")}</Txt> : starts.length ? <Txt k="small" soft>{L(`Empiezas aquí en ${starts.map((l) => LANG_NAME[l].es).join(" y ")}`, `You start here in ${starts.map((l) => LANG_NAME[l].en).join(" and ")}`, { pt: `Você começa aqui em ${starts.map((l) => LANG_NAME[l].pt).join(" e ")}`, it: `Cominci qui in ${starts.map((l) => LANG_NAME[l].it).join(" e ")}`, fr: `Tu commences ici en ${starts.map((l) => LANG_NAME[l].fr).join(" et ")}` })}</Txt> : null}
                      </View>
                      {shut ? <Icon name="lock" size={18} color={p.soft} /> : <View style={{ flexDirection: "row", gap: 4 }}>{st.learning.map((l) => <Mark key={l} lang={l} fill={fill(u, l)} />)}</View>}
                    </Pressable>
                  );
                })}
                <View style={{ gap: 8, paddingVertical: 14 }}>
                  <Txt k="sub">{L(`Prueba de ${lv.level}`, `${lv.level} test`, { pt: `Prova de ${lv.level}`, it: `Prova di ${lv.level}`, fr: `Test de ${lv.level}` })}</Txt>
                  <Txt k="small" soft>{L("Veinte preguntas para comprobar que dominas el nivel, o para saltártelo si ya lo sabes.", "Twenty questions to check you've got the level down, or to skip it if you already know it.")}</Txt>
                  <View style={s.wrap}>{st.learning.map((l) => <Chip key={l} lang={l} on={passed(l, lv.level)} label={passed(l, lv.level) ? L(`${LANG_NAME[l].own}, superada`, `${LANG_NAME[l].own}, passed`, { pt: `${LANG_NAME[l].own}, aprovado`, it: `${LANG_NAME[l].own}, superata`, fr: `${LANG_NAME[l].own}, réussi` }) : LANG_NAME[l].own} onPress={() => nav.navigate("Check", { mode: "exam", lang: l, level: lv.level })} />)}</View>
                </View>
              </>
            ) : null}
          </View>
        );
      })}
      <View style={{ gap: 8, marginTop: 8 }}>
        <Txt k="head">{L("Encontrar mi nivel", "Find my level")}</Txt>
        <Txt k="small" soft>{L("Dos minutos de preguntas para empezar por la unidad que te toca.", "Two minutes of questions, so you start at the right unit.")}</Txt>
        <View style={s.wrap}>{st.learning.map((l) => <Chip key={l} lang={l} label={LANG_NAME[l].own} onPress={() => nav.navigate("Check", { mode: "placement", lang: l })} />)}</View>
      </View>
    </Screen>
  );
}
