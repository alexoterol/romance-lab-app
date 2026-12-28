import React from "react";
import { View } from "react-native";
import { DIALOGUES } from "../content";
import type { Props } from "../Navigation";
import { LEVELS } from "../content/deckList";
import { freeLevel } from "../core/access";
import { LinkRow, Screen, Tag, Txt } from "../ui/kit";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";

export default function Dialogues({ navigation }: Props<"Dialogues">) {
  const { L, T, state } = useApp();
  const { full } = useShop();
  return (
    <Screen title={L("Diálogos", "Dialogues")} onBack={navigation.goBack}>
      <Txt soft>{L("Óyelos, contesta y después haz de una de las dos personas.", "Listen, answer, then play one of the two people.")}</Txt>
      {LEVELS.map((l) => (
        <View key={l.id} style={{ marginTop: 8 }}>
          <Txt k="head">{T(l.title)}</Txt>
          {DIALOGUES.filter((d) => d.level === l.level).map((d) => (
            <LinkRow key={d.id} title={T(d.title)} detail={T(d.place)} locked={!full && !freeLevel(d.level)} onPress={() => navigation.navigate("Dialogue", { id: d.id })}
              right={state.heard[d.id]?.length ? <View style={{ flexDirection: "row", gap: 4 }}>{state.heard[d.id]!.map((x) => <Tag key={x} lang={x} />)}</View> : undefined} />
          ))}
        </View>
      ))}
    </Screen>
  );
}
