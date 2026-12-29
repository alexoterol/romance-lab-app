import React from "react";
import { View } from "react-native";
import { bridgesOf, examplesOf, hooksOf, VERBS, wordsById } from "../content";
import { cardId, isSolid, newCard, State } from "../core/srs";
import { LANGS } from "../core/types";
import type { Props } from "../Navigation";
import { OwnHook, Rich } from "../ui/deep";
import { Button, IconButton, LinkRow, Phrase, Screen, Tag, Txt, WordWall } from "../ui/kit";
import { useApp } from "../ui/store";
import { LANG_NAME, usePalette } from "../ui/theme";

export default function Word({ route, navigation }: Props<"Word">) {
  const { state, st, dispatch, L, T, ui } = useApp();
  const p = usePalette();
  const w = wordsById.get(route.params.id)!;
  const bs = bridgesOf(w.id);
  const ex = examplesOf(w.id);
  const verb = VERBS.find((v) => v.id === w.id);
  const key = `word:${w.id}`;
  const saved = state.saved.includes(key);
  const hooks = hooksOf(w.id, LANGS);
  const missing = st.learning.filter((l) => !state.cards[cardId("word", w.id, l)]);
  return (
    <Screen
      onBack={navigation.goBack}
      right={<IconButton name="star" label={saved ? L("Quitar de guardados", "Remove from saved") : L("Guardar", "Save")} fill={saved ? p.ink : undefined} onPress={() => dispatch({ type: "toggleSaved", key })} />}
      hero={<View style={{ marginBottom: 20 }}><WordWall word={w} bridge={bs[0]} size={40} /></View>}
      footer={
        missing.length ? (
          <Button label={L("Añadir a mis repasos", "Add to my reviews")} onPress={() => dispatch({ type: "addCards", cards: missing.map((l) => newCard("word", w.id, l)) })} />
        ) : undefined
      }
    >
      {ui === "en" ? <Txt k="head">{w.en}</Txt> : null}
      {w.latin ? <Txt soft>{L("Del latín", "From Latin")} <Txt soft style={{ fontStyle: "italic" }}>{w.latin}</Txt>{w.otherOrigin ? L(`, salvo en ${w.otherOrigin.map((l) => LANG_NAME[l].es).join(" y ")}`, `, except in ${w.otherOrigin.map((l) => LANG_NAME[l].en).join(" and ")}`, { pt: `, exceto em ${w.otherOrigin.map((l) => LANG_NAME[l].pt).join(" e ")}`, it: `, tranne in ${w.otherOrigin.map((l) => LANG_NAME[l].it).join(" e ")}`, fr: `, sauf en ${w.otherOrigin.map((l) => LANG_NAME[l].fr).join(" et ")}` }) : ""}.</Txt> : null}
      {w.ptPT ? <Txt soft>{L(`En Portugal se dice ${w.ptPT.full}; en Brasil, ${w.forms.pt.full}.`, `Portugal says ${w.ptPT.full}; Brazil says ${w.forms.pt.full}.`, { pt: `Em Portugal se diz ${w.ptPT.full}; no Brasil, ${w.forms.pt.full}.`, it: `In Portogallo si dice ${w.ptPT.full}; in Brasile, ${w.forms.pt.full}.`, fr: `Au Portugal on dit ${w.ptPT.full} ; au Brésil, ${w.forms.pt.full}.` })}</Txt> : null}

      {!missing.length ? (
        <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
          {st.learning.map((l) => {
            const c = state.cards[cardId("word", w.id, l)]!;
            const label = c.state === State.New ? L("nueva", "new") : isSolid(c) ? L("firme", "solid") : L("en repaso", "in review");
            return <View key={l} style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Tag lang={l} /><Txt k="small">{label}</Txt></View>;
          })}
        </View>
      ) : null}

      <View style={{ borderWidth: 1.5, borderColor: p.ink, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, gap: 10 }}>
        <Txt k="sub">{L("Para recordarla", "To remember it")}</Txt>
        {hooks.map((h, i) => <Rich key={i} text={h.text} />)}
        {!hooks.length ? <Txt soft>{bs.length ? L("Esta palabra se recuerda por su puente: míralo abajo.", "This word is remembered by its bridge: see below.") : L("Se parecen lo bastante para que baste con compararlas.", "They're close enough that comparing them does the job.")}</Txt> : null}
        <OwnHook word={w.id} />
      </View>

      {bs.length || verb ? (
        <View>
          {verb ? <LinkRow title={L("Ver la conjugación", "See the conjugation")} detail={LANGS.map((l) => verb[l].inf).join(", ")} onPress={() => navigation.navigate("Verb", { id: verb.id })} /> : null}
          {bs.map((b) => <LinkRow key={b.id} title={T(b.title)} detail={LANGS.map((l) => b.seg[l]).join("   ")} onPress={() => navigation.push("BridgeDetail", { id: b.id })} />)}
        </View>
      ) : null}

      {ex.length ? <Txt k="head" style={{ marginTop: 8 }}>{L("En una frase", "In a sentence")}</Txt> : null}
      {ex.map((e, i) => (
        <View key={i} style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 }}>
          {LANGS.map((l) => <Phrase key={l} lang={l} text={e[l]} />)}
          {ui === "en" ? <Txt k="small" soft>{e.en}</Txt> : null}
        </View>
      ))}
    </Screen>
  );
}
