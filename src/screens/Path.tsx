import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Pressable, View } from "react-native";
import { UNITS } from "../content";
import { nextLesson } from "../core/state";
import { Screen, Tag, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { F, usePalette } from "../ui/theme";

export default function Path() {
  const nav = useNavigation();
  const { state, st, L, T } = useApp();
  const p = usePalette();
  const next = nextLesson(state, UNITS);
  let level = "";
  return (
    <Screen title={L("Ruta", "Path")}>
      <View>
        {UNITS.map((u) => {
          const head = u.level !== level;
          level = u.level;
          const now = next?.unit.id === u.id;
          return (
            <View key={u.id}>
              {head ? <Txt k="head" style={{ marginTop: u.n === 1 ? 0 : 28, marginBottom: 4 }}>{L("Nivel", "Level")} {u.level}</Txt> : null}
              <Pressable
                accessibilityRole="button"
                onPress={() => nav.navigate("Unit", { id: u.id })}
                style={({ pressed }) => ({ flexDirection: "row", gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: p.line, opacity: pressed ? 0.6 : 1, alignItems: "center" })}
              >
                <Txt k="head" color={now ? p.ink : p.soft} style={{ width: 30, fontFamily: F.sign }}>{u.n}</Txt>
                <View style={{ flex: 1 }}>
                  <Txt k="sub">{T(u.title)}</Txt>
                  {now ? <Txt k="small" soft>{L("Aquí sigues", "You're here")}</Txt> : null}
                </View>
                <View style={{ flexDirection: "row", gap: 4 }}>
                  {st.learning.map((l) => <Tag key={l} lang={l} done={!!state.done[u.id]?.includes(l)} />)}
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
