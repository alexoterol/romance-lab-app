import React from "react";
import { Linking, Pressable, View } from "react-native";
import { guidesById } from "../content";
import type { Props } from "../Navigation";
import { Memo, Rich } from "../ui/deep";
import { Screen, Txt } from "../ui/kit";
import { say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, usePalette } from "../ui/theme";

export default function Guide({ route, navigation }: Props<"Guide">) {
  const { L, T, st } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const g = guidesById.get(route.params.id);
  if (!g) return <Screen title={L("Esta guía no existe", "This guide doesn't exist")} onBack={navigation.goBack} />;
  return (
    <Screen title={T(g.title)} onBack={navigation.goBack}>
      <Txt k="sub" style={{ fontSize: 19, lineHeight: 26 }}>{T(g.lead)}</Txt>
      {g.sections.map((x, i) => (
        <View key={i} style={{ gap: 14, marginTop: x.title ? 12 : 0 }}>
          {x.title ? <Txt k="head">{T(x.title)}</Txt> : null}
          {x.body.map((b, j) => <Rich key={j} text={b} />)}
          {x.sounds && g.lang ? (
            <View>
              {x.sounds.map((row) => (
                <View key={row.spell} style={{ borderTopWidth: 1, borderTopColor: p.line, paddingVertical: 10, gap: 8 }}>
                  <View style={{ flexDirection: "row", gap: 12, alignItems: "baseline" }}>
                    <Txt color={p.text[g.lang!]} style={{ width: 92, fontFamily: F.sign, fontSize: 24, lineHeight: 28 }}>{row.spell}</Txt>
                    <View style={{ flex: 1 }}><Rich text={row.sound} /></View>
                  </View>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, paddingLeft: 104 }}>
                    {row.say.map((w) => (
                      <Pressable key={w} accessibilityRole={voice(g.lang!) ? "button" : undefined} disabled={!voice(g.lang!)} onPress={() => say(w, g.lang!, st)}
                        style={({ pressed }) => ({ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 12, minHeight: 40, justifyContent: "center", opacity: pressed ? 0.5 : 1 })}>
                        <Txt style={{ fontFamily: F.semi }}>{w}</Txt>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ))}
      {g.now ? <Memo title={L("Ahora mismo", "Right now")} text={g.now} /> : null}
      {g.sources ? (
        <View style={{ gap: 2 }}>
          <Txt k="small" soft>{L("De dónde sale esto", "Where this comes from")}</Txt>
          {g.sources.map((x) => (
            <Txt key={x.url} k="small" accessibilityRole="link" onPress={() => void Linking.openURL(x.url)} style={{ textDecorationLine: "underline", paddingVertical: 6 }}>{x.label}</Txt>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
