import React, { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { VERBS } from "../content";
import { conjugate, PRONOUNS, TENSES, withPronoun, type Tense } from "../core/conjugate";
import { LANGS, type Lang, type Text as Bi } from "../core/types";
import type { Props } from "../Navigation";
import { Chip, Icon, s, Screen, Txt } from "../ui/kit";
import { say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, usePalette } from "../ui/theme";

const NAMES: Record<Tense, Bi> = {
  pres: { es: "Presente", en: "Present" },
  past: { es: "Pasado", en: "Past" },
  impf: { es: "Imperfecto", en: "Imperfect" },
  fut: { es: "Futuro", en: "Future" },
  cond: { es: "Condicional", en: "Conditional" },
  subj: { es: "Subjuntivo", en: "Subjunctive" },
};

export default function Verb({ route, navigation }: Props<"Verb">) {
  const { L, T, st } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const [tense, setTense] = useState<Tense>("pres");
  const v = VERBS.find((x) => x.id === route.params.id)!;
  const tables = useMemo(() => Object.fromEntries(LANGS.map((l) => [l, conjugate(l, v[l])])) as Record<Lang, ReturnType<typeof conjugate>>, [v]);
  const que: Record<Lang, string> = { es: "que ", pt: "que ", it: "che ", fr: "que " };
  return (
    <Screen title={v[st.knows[0] ?? "es"].inf} onBack={navigation.goBack}>
      <View style={s.wrap}>{TENSES.map((t) => <Chip key={t} label={T(NAMES[t])} on={tense === t} onPress={() => setTense(t)} />)}</View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {LANGS.map((l) => {
          const c = LANG_COLOR[l];
          const six = tables[l][tense];
          return (
            <View key={l} style={{ flexBasis: "46%", flexGrow: 1, borderRadius: 8, overflow: "hidden", backgroundColor: p.sunk }}>
              <View style={{ backgroundColor: c.bg, paddingHorizontal: 12, paddingVertical: 8 }}>
                <Text style={{ fontFamily: F.sign, fontSize: 24, lineHeight: 28, color: c.fg }}>{v[l].inf}</Text>
              </View>
              {six.map((f, i) => (
                <Pressable key={i} accessibilityRole={voice(l) ? "button" : undefined} accessibilityLabel={withPronoun(l, i, f)} disabled={!voice(l)}
                  onPress={() => say((tense === "subj" ? que[l] : "") + withPronoun(l, i, f), l, st)}
                  style={({ pressed }) => ({ paddingHorizontal: 12, paddingVertical: 7, borderTopWidth: i ? 1 : 0, borderTopColor: p.line, opacity: pressed ? 0.5 : 1 })}>
                  <Txt k="small" soft style={{ fontSize: 13, lineHeight: 16 }}>{PRONOUNS[l][i]}</Txt>
                  <Txt style={{ fontFamily: F.signSoft, fontSize: 19, lineHeight: 23 }}>{f}</Txt>
                </Pressable>
              ))}
            </View>
          );
        })}
      </View>
      {tense === "past" ? <Txt k="small" soft>{L("Es el pasado que se usa al hablar: un verbo en español y portugués, dos en italiano y francés. Con «ser», el participio cambia con la persona: sono andata, je suis allée.", "This is the everyday spoken past: one verb in Spanish and Portuguese, two in Italian and French. With “to be”, the participle agrees: sono andata, je suis allée.")}</Txt> : null}
      {voice("it") || voice("fr") || voice("pt") ? <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Icon name="sound" size={18} color={p.soft} /><Txt k="small" soft>{L("Toca una forma para oírla.", "Tap a form to hear it.")}</Txt></View> : null}
    </Screen>
  );
}
