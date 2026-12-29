import React from "react";
import { View } from "react-native";
import { FALSE_FRIENDS } from "../content";
import type { Props } from "../Navigation";
import { Rich } from "../ui/deep";
import { Button, Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { F, usePalette } from "../ui/theme";

export default function FalseFriends({ navigation }: Props<"FalseFriends">) {
  const { st, L, T } = useApp();
  const p = usePalette();
  const list = FALSE_FRIENDS.filter((f) => st.learning.includes(f.lang)).sort((a, b) => st.learning.indexOf(a.lang) - st.learning.indexOf(b.lang));
  return (
    <Screen title={L("Falsos amigos", "False friends")} onBack={navigation.goBack} footer={<Button label={L("Jugar", "Play")} onPress={() => navigation.navigate("Session", { mode: "friends" })} />}>
      <Txt soft>{L("Se parecen a una palabra que ya conoces y quieren decir otra cosa.", "They look like a word you already know and mean something else.")}</Txt>
      <View>
        {list.map((f) => (
          <View key={f.id} style={{ flexDirection: "row", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: p.line }}>
            <Tag lang={f.lang} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt style={{ fontFamily: F.sign, fontSize: 24, lineHeight: 28 }}>{f.word}</Txt>
              <Txt k="small">{L(`Significa ${T(f.means)}.`, `It means ${T(f.means)}.`, { pt: `Significa ${T(f.means)}.`, it: `Significa ${T(f.means)}.`, fr: `Ça veut dire ${T(f.means)}.` })}</Txt>
              <Txt k="small" soft>{L(`Para «${T(f.looksLike)}», di ${f.instead}.`, `For “${T(f.looksLike)}”, say ${f.instead}.`, { pt: `Para «${T(f.looksLike)}», diga ${f.instead}.`, it: `Per «${T(f.looksLike)}», di' ${f.instead}.`, fr: `Pour « ${T(f.looksLike)} », dis ${f.instead}.` })}</Txt>
              <Rich k="small" text={f.memo} style={{ marginTop: 4 }} />
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
