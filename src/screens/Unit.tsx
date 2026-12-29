import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { CAN, unitsById, wordsById } from "../content";
import { freeUnit } from "../core/access";
import { formOf } from "../core/exercises";
import { LANGS, type Lang } from "../core/types";
import type { Props } from "../Navigation";
import { Depth, Disclosure, Memo, pairFor, Recap, Rich } from "../ui/deep";
import { Button, Icon, LangRow, LinkRow, Phrase, s, Screen, Tag, Txt } from "../ui/kit";
import { Report } from "../ui/report";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";
import { F, LANG_NAME, usePalette } from "../ui/theme";

export default function Unit({ route, navigation }: Props<"Unit">) {
  const { state, st, L, T, ui } = useApp();
  const { full } = useShop();
  const p = usePalette();
  const u = unitsById.get(route.params.id);
  const pending = st.learning.filter((l) => !state.done[route.params.id]?.includes(l));
  const [focus, setFocus] = useState<Lang | "all">(pending[0] ?? st.learning[0]!);
  if (!u) return <Screen title={L("Esta unidad no existe", "This unit doesn't exist")} onBack={navigation.goBack} />;
  // Un solo botón, para la lengua elegida arriba. Con «Todas», la que toca.
  const target = focus === "all" ? pending[0] ?? st.learning[0]! : focus;
  const open = full || freeUnit(u, target, state);
  const was = !!state.done[u.id]?.includes(target);
  const half = state.half.includes(`${u.id}:${target}`);
  /** Sin comprar se ve el primer patrón entero, para saber qué se compra. */
  const rows = open ? u.rows : u.rows.slice(0, 1);
  const langs = focus === "all" ? LANGS : pairFor(st.knows[0], focus);
  return (
    <Screen
      title={T(u.title)}
      onBack={navigation.goBack}
      footer={
        open ? (
          <Button
            label={was ? L(`Repetir en ${LANG_NAME[target].es}`, `Redo in ${LANG_NAME[target].en}`, { pt: `Repetir em ${LANG_NAME[target].pt}`, it: `Ripeti in ${LANG_NAME[target].it}`, fr: `Refaire en ${LANG_NAME[target].fr}` }) : half ? L(`Segunda parte, en ${LANG_NAME[target].es}`, `Part two, in ${LANG_NAME[target].en}`, { pt: `Segunda parte, em ${LANG_NAME[target].pt}`, it: `Seconda parte, in ${LANG_NAME[target].it}`, fr: `Deuxième partie, en ${LANG_NAME[target].fr}` }) : L(`Practicar en ${LANG_NAME[target].es}`, `Practice in ${LANG_NAME[target].en}`, { pt: `Praticar em ${LANG_NAME[target].pt}`, it: `Esercitati in ${LANG_NAME[target].it}`, fr: `S'entraîner en ${LANG_NAME[target].fr}` })}
            onPress={() => navigation.navigate("Session", { mode: "lesson", unit: u.id, lang: target, part: half && !was ? 2 : 1 })}
          />
        ) : <Button label={L("Desbloquear esta unidad y las demás", "Unlock this unit and the rest")} onPress={() => navigation.navigate("Paywall")} />
      }
    >
      <Txt>{T(u.intro)}</Txt>
      <View style={{ flexDirection: "row", gap: 10 }}><Icon name="check" size={20} /><Txt k="small" style={{ flex: 1 }}>{L("Al terminar podrás: ", "By the end you can: ")}{((x) => x.charAt(0).toLowerCase() + x.slice(1))(T(CAN[u.id]!))}.</Txt></View>
      <LangRow langs={st.learning} on={focus} onPick={setFocus} all={{ label: L("Todas", "All"), onPress: () => setFocus("all") }} />
      {rows.map((r, i) => (
        <View key={r.id} style={{ gap: 14, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 20, marginTop: 4 }}>
          <Txt k="head">{T(r.title)}</Txt>
          <View style={{ gap: 6 }}>
            {LANGS.map((l) => (
              <View key={l} style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
                <Tag lang={l} />
                <Txt style={{ flex: 1, fontFamily: F.signSoft, fontSize: 19, lineHeight: 23 }}>{r.forms[l]}</Txt>
              </View>
            ))}
          </View>
          <Rich text={r.text} />
          {r.watch ? <View style={{ backgroundColor: p.warnBg, borderRadius: 8, padding: 12 }}><Txt k="small">{T(r.watch)}</Txt></View> : null}
          <View style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 }}>
            {LANGS.map((l) => <Phrase key={l} lang={l} text={r.example[l]} />)}
            {ui === "en" ? <Txt k="small" soft>{r.example.en}</Txt> : null}
            <Report lang={target} text={r.example[target]} where={r.id} />
          </View>
          <Disclosure open={i === 0} label={L("La explicación completa", "The full explanation")}>
            <Depth row={r} langs={langs} />
          </Disclosure>
          {focus === "all" ? (
            <>
              <Memo text={r.memo} />
              {st.learning.map((l) => (r.tips[l] ? <Memo key={l} title={L(`Para el ${LANG_NAME[l].es}`, `For ${LANG_NAME[l].en}`, { pt: `Para o ${LANG_NAME[l].pt}`, it: `Per la lingua: ${LANG_NAME[l].it}`, fr: `Pour cette langue : ${LANG_NAME[l].fr}` })} text={r.tips[l]} /> : null))}
            </>
          ) : (
            <Memo text={r.tips[focus] ?? r.memo} />
          )}
        </View>
      ))}
      {open ? (
        <>
          <Txt k="head" style={{ marginTop: 16 }}>{L("Lo que te llevas", "What to take with you")}</Txt>
          <View style={{ marginTop: -8 }}><Recap items={u.recap} /></View>
          <Memo title={L("Reto fuera de la app", "Challenge outside the app")} text={u.mission} />
          {was || half ? <LinkRow left={<Tag lang={target} />} title={L("Decir sus frases en voz alta", "Say its sentences out loud")} detail={L("Las que ya viste en la lección", "The ones you've seen in the lesson")} onPress={() => navigation.navigate("Aloud", { lang: target, unit: u.id })} /> : null}
        </>
      ) : (
        <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
          <Txt k="head">{L("También en esta unidad", "Also in this unit")}</Txt>
          {u.rows.slice(1).map((r) => <Txt key={r.id}>{T(r.title)}</Txt>)}
        </View>
      )}
      <Txt k="head" style={{ marginTop: 12 }}>{L("Palabras de la unidad", "Words in this unit")}</Txt>
      <View style={s.wrap}>
        {u.words.map((id) => {
          const w = wordsById.get(id)!;
          return (
            <Pressable key={id} accessibilityRole="button" onPress={() => navigation.navigate("Word", { id })} style={{ borderWidth: 1.5, borderColor: p.line, borderRadius: 8, paddingHorizontal: 12, minHeight: 44, justifyContent: "center" }}>
              <Txt k="small">{formOf(w, st.knows[0] ?? st.learning[0]!, st).full}</Txt>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
