import React, { useMemo } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import { bridges, bridgesById, WORDS, wordsById } from "../content";
import { reliability } from "../core/predict";
import { split } from "../core/text";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { Memo, Rich } from "../ui/deep";
import { Button, IconButton, Screen, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { COLUMN, F, GUTTER, LANG_NAME, usePalette } from "../ui/theme";
import { Segs } from "./Bridges";

export default function BridgeDetail({ route, navigation }: Props<"BridgeDetail">) {
  const { state, st, dispatch, L, T } = useApp();
  const p = usePalette();
  const b = bridgesById.get(route.params.id)!;
  const rel = useMemo(() => (b.kind === "ending" ? reliability(b, WORDS, bridges) : null), [b]);
  const key = `bridge:${b.id}`;
  const saved = state.saved.includes(key);
  const cell = (Math.min(useWindowDimensions().width, COLUMN) - GUTTER * 2 - 24) / 4;
  return (
    <Screen
      title={T(b.title)}
      onBack={navigation.goBack}
      right={<IconButton name="star" label={saved ? L("Quitar de guardados", "Remove from saved") : L("Guardar", "Save")} fill={saved ? p.ink : undefined} onPress={() => dispatch({ type: "toggleSaved", key })} />}
      footer={st.learning.some((l) => l !== (st.knows[0] ?? "es")) ? <Button label={L("Practicar este puente", "Practice this bridge")} onPress={() => navigation.navigate("Session", { mode: "bridge", id: b.id })} /> : undefined}
    >
      <Segs b={b} size={26} />
      <Txt>{T(b.text)}</Txt>
      {b.more.map((x, i) => <Rich key={i} text={x} />)}
      {b.exception ? <View style={{ backgroundColor: p.warnBg, borderRadius: 8, padding: 12 }}><Txt k="small">{T(b.exception)}</Txt></View> : null}
      <Memo text={b.memo} />
      <View>
        <View style={{ flexDirection: "row", gap: 8, paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: p.ink }}>
          {LANGS.map((l) => <Txt key={l} k="small" numberOfLines={1} color={p.text[l]} style={{ flex: 1, fontFamily: F.semi, fontSize: cell < 70 ? 13 : 15 }}>{LANG_NAME[l].own}</Txt>)}
        </View>
        {b.words.map((id) => {
          const w = wordsById.get(id)!;
          // La palabra más larga de la fila marca el cuerpo de letra: así ninguna se corta.
          const longest = Math.max(...LANGS.map((l) => w.forms[l].bare.length));
          const size = Math.max(11, Math.min(19, Math.floor(cell / (longest * 0.46))));
          return (
            <Pressable key={id} accessibilityRole="button" accessibilityLabel={LANGS.map((l) => w.forms[l].bare).join(", ")} onPress={() => navigation.navigate("Word", { id })}
              style={({ pressed }) => ({ flexDirection: "row", gap: 8, minHeight: 46, alignItems: "center", borderBottomWidth: 1, borderBottomColor: p.line, opacity: pressed ? 0.6 : 1 })}>
              {LANGS.map((l) => {
                const other = w.otherOrigin?.includes(l);
                const [x, y, z] = other ? [w.forms[l].bare, "", ""] : split(w.forms[l].bare, b.mark[l]);
                return (
                  <Txt key={l} numberOfLines={1} color={other ? p.soft : p.ink} style={{ flex: 1, fontFamily: F.signSoft, fontSize: size, fontStyle: other ? "italic" : "normal" }}>
                    {x}
                    <Txt color={p.text[l]} style={{ fontFamily: F.sign, fontSize: size }}>{y}</Txt>
                    {z}
                  </Txt>
                );
              })}
            </Pressable>
          );
        })}
      </View>
      {b.words.some((id) => wordsById.get(id)!.otherOrigin) ? <Txt k="small" soft>{L("En cursiva, palabras de otro origen: ahí el puente no llega.", "In italics, words with a different origin: the bridge doesn't reach them.")}</Txt> : null}
      {rel ? (
        <Txt k="small" soft>
          {L("Partiendo del español y sin contar tildes, la regla sola acierta ", "Starting from Spanish and ignoring accents, the rule alone gets ")}
          {(["pt", "it", "fr"] as const).map((l) => L(`${rel[l].hits} de ${rel[l].of} en ${LANG_NAME[l].es}`, `${rel[l].hits} of ${rel[l].of} right in ${LANG_NAME[l].en}`, { pt: `${rel[l].hits} de ${rel[l].of} em ${LANG_NAME[l].pt}`, it: `${rel[l].hits} su ${rel[l].of} in ${LANG_NAME[l].it}`, fr: `${rel[l].hits} sur ${rel[l].of} en ${LANG_NAME[l].fr}` })).join(", ")}.
        </Txt>
      ) : null}
    </Screen>
  );
}
