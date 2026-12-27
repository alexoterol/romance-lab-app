import React from "react";
import { View } from "react-native";
import { DIALOGUES } from "../content";
import type { Props } from "../Navigation";
import { LinkRow, Screen } from "../ui/kit";
import { useApp } from "../ui/store";

export default function Dialogues({ navigation }: Props<"Dialogues">) {
  const { L, T } = useApp();
  return (
    <Screen title={L("Diálogos", "Dialogues")} onBack={navigation.goBack}>
      <View>{DIALOGUES.map((d) => <LinkRow key={d.id} title={T(d.title)} detail={`${d.level}. ${T(d.place)}`} onPress={() => navigation.navigate("Dialogue", { id: d.id })} />)}</View>
    </Screen>
  );
}
