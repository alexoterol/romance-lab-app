import React from "react";
import { Pressable, View } from "react-native";
import { unitsById, wordsById } from "../content";
import { formOf } from "../core/exercises";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { Button, Phrase, s, Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { F, LANG_NAME, usePalette } from "../ui/theme";

export default function Unit({ route, navigation }: Props<"Unit">) {
  const { state, st, L, T, ui } = useApp();
  const p = usePalette();
  const u = unitsById.get(route.params.id);
  if (!u) return <Screen title={L("Esta unidad no existe", "This unit doesn't exist")} onBack={navigation.goBack} />;
  const pending = st.learning.filter((l) => !state.done[u.id]?.includes(l));
  const list = pending.length ? pending : st.learning;
  return (
    <Screen
      title={T(u.title)}
      onBack={navigation.goBack}
      footer={
        <View style={{ flexDirection: "row", gap: 8 }}>
          {list.map((l, i) => (
            <Button
              key={l}
              quiet={i > 0}
              style={{ flex: 1, paddingHorizontal: 8 }}
              label={pending.length ? LANG_NAME[l].own : L(`Repetir ${LANG_NAME[l].own}`, `Redo ${LANG_NAME[l].own}`)}
              onPress={() => navigation.navigate("Session", { mode: "lesson", unit: u.id, lang: l })}
            />
          ))}
        </View>
      }
    >
      <Txt>{T(u.intro)}</Txt>
      {u.rows.map((r) => (
        <View key={r.id} style={{ gap: 10, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 20, marginTop: 4 }}>
          <Txt k="head">{T(r.title)}</Txt>
          <View style={{ gap: 6 }}>
            {LANGS.map((l) => (
              <View key={l} style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
                <Tag lang={l} />
                <Txt style={{ flex: 1, fontFamily: F.signSoft, fontSize: 19, lineHeight: 23 }}>{r.forms[l]}</Txt>
              </View>
            ))}
          </View>
          <Txt>{T(r.text)}</Txt>
          {r.watch ? <View style={{ backgroundColor: p.warnBg, borderRadius: 8, padding: 12 }}><Txt k="small">{T(r.watch)}</Txt></View> : null}
          <View style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 }}>
            {LANGS.map((l) => <Phrase key={l} lang={l} text={r.example[l]} />)}
            {ui === "en" ? <Txt k="small" soft>{r.example.en}</Txt> : null}
          </View>
        </View>
      ))}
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
