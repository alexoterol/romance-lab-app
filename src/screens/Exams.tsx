import React from "react";
import { Linking, Platform, View, type TextProps } from "react-native";
import { EXAMS } from "../content";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { usePalette } from "../ui/theme";

/** En web es un enlace de verdad; en el teléfono lo abre el sistema. */
const link = (url: string): TextProps =>
  Platform.OS === "web"
    ? ({ href: url, hrefAttrs: { target: "_blank", rel: "noopener" } } as TextProps)
    : { onPress: () => void Linking.openURL(url).catch(() => undefined) };

export default function Exams({ navigation }: Props<"Exams">) {
  const { st, L, T } = useApp();
  const p = usePalette();
  const order = [...st.learning, ...LANGS.filter((l) => !st.learning.includes(l))];
  const list = [...EXAMS].sort((a, b) => order.indexOf(a.lang) - order.indexOf(b.lang));
  return (
    <Screen title={L("Exámenes oficiales", "Official exams")} onBack={navigation.goBack}>
      <Txt soft>{L("Datos consultados en diciembre de 2026. Confirma fechas y precios en la web de cada examen.", "Checked in December 2026. Confirm dates and prices on each exam's website.")}</Txt>
      {list.map((e) => (
        <View key={e.id} style={{ gap: 6, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Tag lang={e.lang} /><Txt k="head">{e.name}</Txt></View>
          <Txt k="small" soft>{e.by}</Txt>
          <Txt><Txt k="sub">{L("Niveles: ", "Levels: ")}</Txt>{e.levels}</Txt>
          <Txt><Txt k="sub">{L("Validez: ", "Validity: ")}</Txt>{T(e.validity)}</Txt>
          <Txt>{T(e.note)}</Txt>
          <Txt k="small" accessibilityRole="link" style={{ textDecorationLine: "underline", paddingVertical: 6 }} {...link(e.source)}>{L("Fuente", "Source")}</Txt>
        </View>
      ))}
    </Screen>
  );
}
