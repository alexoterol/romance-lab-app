import React from "react";
import { View } from "react-native";
import { VERBS } from "../content";
import type { Props } from "../Navigation";
import { LinkRow, Screen } from "../ui/kit";
import { useApp } from "../ui/store";
import { LANGS } from "../core/types";

export default function Verbs({ navigation }: Props<"Verbs">) {
  const { L, st, ui } = useApp();
  const from = st.knows[0] ?? "es";
  return (
    <Screen title={L("Verbos", "Verbs")} onBack={navigation.goBack}>
      <View>
        {VERBS.map((v) => (
          <LinkRow key={v.id} title={ui === "en" && from !== "es" ? v.en : v[from].inf} detail={LANGS.filter((l) => l !== from).map((l) => v[l].inf).join(", ")} onPress={() => navigation.navigate("Verb", { id: v.id })} />
        ))}
      </View>
    </Screen>
  );
}
