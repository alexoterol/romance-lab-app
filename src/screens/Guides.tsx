import React from "react";
import { View } from "react-native";
import { GUIDES } from "../content";
import type { Props } from "../Navigation";
import { LinkRow, Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";

export default function Guides({ route, navigation }: Props<"Guides">) {
  const { L, T, st } = useApp();
  const { group } = route.params;
  const rank = (l?: string) => { const i = st.learning.indexOf(l as never); return i === -1 ? 9 : i; };
  const list = GUIDES.filter((g) => g.group === group).sort((a, b) => (group === "sounds" ? rank(a.lang) - rank(b.lang) : 0));
  const memory = group === "memory";
  return (
    <Screen title={memory ? L("Taller de memoria", "Memory workshop") : L("Cómo suenan", "How they sound")} onBack={navigation.goBack}>
      <Txt soft>
        {memory
          ? L("Qué hacer para que las palabras se queden. Cada técnica acaba con algo que puedes hacer ahora mismo.", "What to do so words stay with you. Each technique ends with something you can do right now.")
          : L("Letras, sonidos y dónde cae el acento. Toca las palabras para oírlas.", "Letters, sounds and where the stress falls. Tap the words to hear them.")}
      </Txt>
      <View>
        {list.map((g) => (
          <LinkRow key={g.id} left={g.lang ? <Tag lang={g.lang} /> : undefined} title={T(g.title)} detail={T(g.lead)} onPress={() => navigation.navigate("Guide", { id: g.id })} />
        ))}
      </View>
    </Screen>
  );
}
