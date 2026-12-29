import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { IDIOMS } from "../content";
import { IDIOM_GROUPS } from "../content/deckList";
import { FREE_IDIOMS } from "../core/access";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { Rich } from "../ui/deep";
import { Button, Chip, Phrase, s, Screen, Txt } from "../ui/kit";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";
import { LANG_NAME, usePalette } from "../ui/theme";

export default function Expressions({ navigation }: Props<"Expressions">) {
  const { L, T, st, ui } = useApp();
  const { full } = useShop();
  const p = usePalette();
  const [group, setGroup] = useState(IDIOM_GROUPS[0]!.id);
  const [open, setOpen] = useState<string | null>(null);
  /** Quien solo habla inglés parte del inglés y ve las cuatro. */
  const known = st.knows[0];
  const first = st.learning.find((l) => l !== known) ?? "it";
  const all = IDIOMS.filter((x) => x.group === group);
  const free = full || group === FREE_IDIOMS;
  const list = free ? all : all.slice(0, 2);
  return (
    <Screen title={L("Expresiones", "Expressions")} onBack={navigation.goBack}
      footer={!free ? <Button label={L(`Desbloquear las ${IDIOMS.length} expresiones`, `Unlock all ${IDIOMS.length} expressions`, { pt: `Desbloquear as ${IDIOMS.length} expressões`, it: `Sblocca le ${IDIOMS.length} espressioni`, fr: `Débloquer les ${IDIOMS.length} expressions` })} onPress={() => navigation.navigate("Paywall")} /> : <Button label={L(`Estudiarlas en ${LANG_NAME[first].es}`, `Study them in ${LANG_NAME[first].en}`, { pt: `Estudar em ${LANG_NAME[first].pt}`, it: `Studiale in ${LANG_NAME[first].it}`, fr: `Les étudier en ${LANG_NAME[first].fr}` })} onPress={() => navigation.navigate("Deck", { id: `x-${group}`, lang: first })} />}>
      <Txt soft>{L("Dicen lo mismo y cada lengua lo pinta a su manera. Piensa cómo lo dirían las otras antes de tocar.", "They say the same thing, and each language paints its own picture. Guess how the others put it before you tap.")}</Txt>
      <View style={s.wrap}>{IDIOM_GROUPS.map((g) => <Chip key={g.id} label={T(g.title)} on={g.id === group} onPress={() => { setGroup(g.id); setOpen(null); }} />)}</View>
      <View>
        {list.map((x) => {
          const on = open === x.id;
          return (
            <View key={x.id} style={{ borderBottomWidth: 1, borderBottomColor: p.line }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? null : x.id)} style={({ pressed }) => ({ paddingVertical: 14, opacity: pressed ? 0.6 : 1 })}>
                <Txt k="sub">{x[known ?? ui]}</Txt>
                <Txt k="small" soft>{T(x.means)}</Txt>
              </Pressable>
              {on ? (
                <View style={{ gap: 4, paddingBottom: 16 }}>
                  {LANGS.filter((l) => l !== known).map((l) => <Phrase key={l} lang={l} text={x[l]} big />)}
                  {ui === "en" && known ? <Txt soft style={{ paddingLeft: 40 }}>{x.en}</Txt> : null}
                  <Rich k="small" text={x.note} style={{ marginTop: 8 }} />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      {free ? null : <Txt soft>{L(`Hay ${all.length - list.length} más en este grupo.`, `There are ${all.length - list.length} more in this group.`, { pt: `Há mais ${all.length - list.length} neste grupo.`, it: `Ce ne sono altre ${all.length - list.length} in questo gruppo.`, fr: `Il y en a ${all.length - list.length} de plus dans ce groupe.` })}</Txt>}
    </Screen>
  );
}
