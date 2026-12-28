import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { VERBS } from "../content";
import { FREE_VERBS } from "../core/access";
import { stripAccents } from "../core/text";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { LinkRow, Screen, Txt } from "../ui/kit";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";
import { F, usePalette } from "../ui/theme";

const plain = (s: string) => stripAccents(s.toLowerCase().trim());

export default function Verbs({ navigation }: Props<"Verbs">) {
  const { L, st, ui } = useApp();
  const { full } = useShop();
  const p = usePalette();
  const [find, setFind] = useState("");
  const from = st.knows[0] ?? "es";
  const q = plain(find);
  const list = VERBS.map((v, i) => ({ v, i })).filter(({ v }) => !q || [...LANGS.map((l) => v[l].inf), v.en].some((x) => plain(x).includes(q)));
  return (
    <Screen title={L("Verbos", "Verbs")} onBack={navigation.goBack}>
      <TextInput value={find} onChangeText={setFind} autoCapitalize="none" autoCorrect={false} placeholder={L("Busca un verbo en cualquier lengua", "Find a verb in any language")} placeholderTextColor={p.soft} accessibilityLabel={L("Buscar un verbo", "Find a verb")}
        style={{ borderWidth: 2, borderColor: p.line, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.body, fontSize: 17, color: p.ink }} />
      <Txt k="small" soft>{L("Van del más usado al menos usado.", "Listed from most used to least used.")}</Txt>
      <View style={{ marginTop: -8 }}>
        {list.map(({ v, i }) => (
          <LinkRow key={v.id} locked={!full && i >= FREE_VERBS} title={ui === "en" && from !== "es" ? v.en : v[from].inf} detail={LANGS.filter((l) => l !== from).map((l) => v[l].inf).join(", ")} onPress={() => navigation.navigate("Verb", { id: v.id })} />
        ))}
        {list.length ? null : <Txt soft>{L("Ese no está entre los que se conjugan aquí. Prueba en el Diccionario.", "That one isn't conjugated here. Try the Dictionary.")}</Txt>}
      </View>
    </Screen>
  );
}
