import React from "react";
import { View } from "react-native";
import { READINGS } from "../content";
import { LEVELS } from "../content/deckList";
import type { Props } from "../Navigation";
import { LinkRow, Screen, Tag, Txt } from "../ui/kit";
import { freeLevel } from "../core/access";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";

/** A unas 90 palabras por minuto, que es como se lee en una lengua que se está aprendiendo. */
const minutes = (r: (typeof READINGS)[number]) => Math.max(1, Math.round(r.paras.flat().reduce((n, x) => n + x.es.split(/\s+/).length, 0) / 90));

export default function Readings({ navigation }: Props<"Readings">) {
  const { L, T, state } = useApp();
  const { full } = useShop();
  return (
    <Screen title={L("Lecturas", "Readings")} onBack={navigation.goBack}>
      <Txt soft>{L("El mismo texto en las cuatro lenguas. Léelo de corrido, toca lo que se resista y contesta al final.", "The same text in all four languages. Read it straight through, tap whatever holds out and answer at the end.")}</Txt>
      {LEVELS.map((l) => (
        <View key={l.id} style={{ marginTop: 8 }}>
          <Txt k="head">{T(l.title)}</Txt>
          {READINGS.filter((r) => r.level === l.level).map((r) => (
            <LinkRow key={r.id} title={T(r.title)} detail={`${T(r.lead)}. ${minutes(r)}\u00a0min`} locked={!full && !freeLevel(r.level)} onPress={() => navigation.navigate("Reading", { id: r.id })}
              right={state.heard[`read:${r.id}`]?.length ? <View style={{ flexDirection: "row", gap: 4 }}>{state.heard[`read:${r.id}`]!.map((x) => <Tag key={x} lang={x} />)}</View> : undefined} />
          ))}
        </View>
      ))}
    </Screen>
  );
}
