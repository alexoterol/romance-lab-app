import React, { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bridgesById, WORDS } from "../content";
import { formOf } from "../core/exercises";
import { stripAccents, tidy } from "../core/text";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { Chip, IconButton, LinkRow, s, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { F, usePalette } from "../ui/theme";

const THEMES: [string, string, string][] = [
  ["gente", "Gente", "People"], ["casa", "Casa", "Home"], ["comida", "Comida", "Food"], ["cuerpo", "Cuerpo", "Body"],
  ["ciudad", "Ciudad", "City"], ["naturaleza", "Naturaleza", "Nature"], ["tiempo", "Tiempo", "Time"], ["trabajo", "Estudio y trabajo", "Study and work"],
  ["verbos", "Verbos", "Verbs"], ["adjetivos", "Adjetivos", "Adjectives"], ["abstracto", "Ideas", "Ideas"], ["basicos", "Básicas", "Basics"], ["cultas", "Cognados", "Cognates"],
];
const flat = (x: string) => stripAccents(tidy(x));

export default function Dictionary({ route, navigation }: Props<"Dictionary">) {
  const { state, st, L, T } = useApp();
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const only = !!route.params?.saved;
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState<string | null>(null);
  const index = useMemo(() => WORDS.map((w) => [w, flat([...LANGS.map((l) => w.forms[l].full), w.ptPT?.full ?? "", w.en].join(" | "))] as const), []);
  const list = useMemo(() => {
    const k = flat(q);
    return index
      .filter(([w, hay]) => (!only || state.saved.includes(`word:${w.id}`)) && (!theme || w.theme === theme) && (!k || hay.includes(k)))
      // Primero las que empiezan por lo buscado.
      .sort(([a], [b]) => (k ? Number(LANGS.some((l) => flat(b.forms[l].bare).startsWith(k))) - Number(LANGS.some((l) => flat(a.forms[l].bare).startsWith(k))) : 0) || flat(a.forms.es.bare).localeCompare(flat(b.forms.es.bare)))
      .map(([w]) => w);
  }, [q, theme, index, only, state.saved]);
  const savedBridges = only ? state.saved.filter((k) => k.startsWith("bridge:")).map((k) => bridgesById.get(k.slice(7))).filter((b) => !!b) : [];
  const from = st.knows[0] ?? "es";
  const rest = LANGS.filter((l) => l !== from);

  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: inset.top }}>
      <View style={[s.column, s.header]}><IconButton name="back" label={L("Volver", "Back")} onPress={navigation.goBack} /></View>
      <FlatList
        data={list}
        keyExtractor={(w) => w.id}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={16}
        ListHeaderComponent={
          <View style={{ gap: 14, paddingBottom: 8 }}>
            <View style={[s.column, { gap: 14 }]}>
              <Txt k="title">{only ? L("Guardado", "Saved") : L("Diccionario", "Dictionary")}</Txt>
              {!only ? (
                <TextInput value={q} onChangeText={setQ} autoCapitalize="none" autoCorrect={false}
                  placeholder={L("Busca en cualquiera de las cuatro", "Search in any of the four")} placeholderTextColor={p.soft} accessibilityLabel={L("Buscar", "Search")}
                  style={{ borderWidth: 2, borderColor: p.ink, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, fontFamily: F.semi, fontSize: 18, color: p.ink }} />
              ) : null}
              {savedBridges.map((b) => <LinkRow key={b!.id} title={T(b!.title)} detail={LANGS.map((l) => b!.seg[l]).join("   ")} onPress={() => navigation.navigate("BridgeDetail", { id: b!.id })} />)}
            </View>
            {!only ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
                {THEMES.map(([id, es, en]) => <Chip key={id} label={L(es, en)} on={theme === id} onPress={() => setTheme(theme === id ? null : id)} />)}
              </ScrollView>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          savedBridges.length ? undefined : (
            <View style={s.column}>
              <Txt soft>{only ? L("Todavía no has guardado nada. Toca la estrella en una palabra o en un puente.", "Nothing saved yet. Tap the star on a word or a bridge.") : L("Ninguna palabra coincide. Prueba en otra lengua o quita el tema.", "No matches. Try another language or clear the topic.")}</Txt>
            </View>
          )
        }
        renderItem={({ item: w }) => (
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate("Word", { id: w.id })} style={({ pressed }) => [s.column, { opacity: pressed ? 0.6 : 1 }]}>
            <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: p.line }}>
              <Txt k="sub">{formOf(w, from, st).full}</Txt>
              <Txt k="small" numberOfLines={2}>
                {rest.map((l, i) => <Txt key={l} k="small" color={p.text[l]}>{(i ? "   " : "") + formOf(w, l, st).full}</Txt>)}
              </Txt>
            </View>
          </Pressable>
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}
