import { useNavigation } from "@react-navigation/native";
import React, { useMemo, useState } from "react";
import { Pressable, Text, TextInput, useWindowDimensions, View } from "react-native";
import { bridges, WORDS } from "../content";
import { predict } from "../core/predict";
import { stripAccents } from "../core/text";
import { LANGS, type Bridge, type Lang } from "../core/types";
import { Band, Chip, s, Screen, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { COLUMN, F, GUTTER, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

/** Cuatro celdas pegadas: ch, it, tt, it. */
export function Segs({ b, size: most = 22 }: { b: Bridge; size?: number }) {
  const cell = (Math.min(useWindowDimensions().width, COLUMN) - GUTTER * 2) / 4 - 10;
  const size = Math.max(12, Math.min(most, Math.floor(cell / (Math.max(...LANGS.map((l) => b.seg[l].length)) * 0.48))));
  return (
    <View style={{ flexDirection: "row", borderRadius: 6, overflow: "hidden" }}>
      {LANGS.map((l) => (
        <View key={l} style={{ flex: 1, backgroundColor: LANG_COLOR[l].bg, paddingVertical: 8, paddingHorizontal: 4, alignItems: "center" }}>
          <Text numberOfLines={1} style={{ fontFamily: F.sign, fontSize: size, lineHeight: most * 1.2, color: LANG_COLOR[l].fg }}>{b.seg[l]}</Text>
        </View>
      ))}
    </View>
  );
}

function Tryout() {
  const { L, st, T } = useApp();
  const p = usePalette();
  const [from, setFrom] = useState<Lang>(st.knows[0] ?? "es");
  const [q, setQ] = useState(from === "es" ? "identificación" : "");
  const res = useMemo(() => {
    const flat = stripAccents(q.trim().toLowerCase());
    if (flat.length < 3) return null;
    const known = WORDS.find((w) => stripAccents(w.forms[from].bare.toLowerCase()) === flat);
    if (known) return { known, pred: null };
    const pred = predict(q, from, bridges);
    return { known: null, pred };
  }, [q, from]);
  const forms = res?.known ? LANGS.map((l) => [l, res.known!.forms[l].full] as const) : res?.pred ? LANGS.map((l) => [l, res.pred!.forms[l]] as const) : null;
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={[s.column, { gap: 12, paddingBottom: 16 }]}>
        <Txt>{L("Escribe una palabra larga en una lengua que sepas y mira cómo sería en las otras.", "Type a long word in a language you know and see what it would be in the others.")}</Txt>
        {st.knows.length > 1 ? <View style={s.wrap}>{st.knows.map((l) => <Chip key={l} lang={l} on={from === l} label={LANG_NAME[l].own} onPress={() => setFrom(l)} />)}</View> : null}
        {!st.knows.length ? <View style={s.wrap}>{LANGS.map((l) => <Chip key={l} lang={l} on={from === l} label={LANG_NAME[l].own} onPress={() => setFrom(l)} />)}</View> : null}
        <TextInput
          value={q}
          onChangeText={setQ}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={L("comunicación, turista, posible…", "comunicación, turista, posible…")}
          placeholderTextColor={p.soft}
          accessibilityLabel={L("Palabra", "Word")}
          style={{ borderWidth: 2, borderColor: p.ink, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, fontFamily: F.semi, fontSize: 20, color: p.ink }}
        />
      </View>
      {forms ? (
        <>
          {forms.filter(([l]) => l !== from).map(([l, f]) => <Band key={l} lang={l} text={f} size={30} />)}
          <View style={[s.column, { paddingTop: 12 }]}>
            <Txt k="small" soft>
              {res!.known
                ? L("Está en el diccionario.", "It's in the dictionary.")
                : L(`Es una predicción con el puente «${T(res!.pred!.bridge.title)}». Suele acertar en portugués y fallar algo más en italiano y francés, sobre todo en letras dobles y tildes.`, `A prediction using the “${T(res!.pred!.bridge.title)}” bridge. It's usually right in Portuguese and slips a bit more in Italian and French, mainly on double letters and accents.`, { pt: `É uma previsão com a ponte «${T(res!.pred!.bridge.title)}». Costuma acertar em português e errar um pouco mais em italiano e francês, sobretudo em letras duplas e acentos.`, it: `È una previsione con il ponte «${T(res!.pred!.bridge.title)}». Di solito indovina in portoghese e sbaglia un po' di più in italiano e francese, soprattutto nelle doppie e negli accenti.`, fr: `C'est une prédiction avec le pont « ${T(res!.pred!.bridge.title)} ». Elle tombe souvent juste en portugais et se trompe un peu plus en italien et en français, surtout sur les lettres doubles et les accents.` })}
            </Txt>
          </View>
        </>
      ) : q.trim().length >= 3 ? (
        <View style={s.column}>
          <Txt k="small" soft>{L("Ninguna terminación conocida encaja. Prueba con palabras en -ción, -dad, -ista, -oso o -ble.", "No known ending fits. Try words ending in -ción, -dad, -ista, -oso or -ble.")}</Txt>
        </View>
      ) : null}
    </View>
  );
}

export default function Bridges() {
  const nav = useNavigation();
  const { L, T } = useApp();
  const p = usePalette();
  const list = (kind: Bridge["kind"]) =>
    bridges.filter((b) => b.kind === kind).map((b) => (
      <Pressable key={b.id} accessibilityRole="button" onPress={() => nav.navigate("BridgeDetail", { id: b.id })}
        style={({ pressed }) => ({ gap: 10, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: p.line, opacity: pressed ? 0.6 : 1 })}>
        <Txt k="sub">{T(b.title)}</Txt>
        <Segs b={b} />
      </Pressable>
    ));
  return (
    <Screen title={L("Puentes", "Bridges")} onBack={nav.goBack} hero={<Tryout />}>
      <Txt k="head" style={{ marginTop: 16 }}>{L("Cambios de sonido", "Sound changes")}</Txt>
      <Txt soft style={{ marginTop: -8 }}>{L("El latín se gastó de cuatro maneras, siempre las mismas.", "Latin wore down in four ways, always the same ones.")}</Txt>
      <View>{list("sound")}</View>
      <Txt k="head" style={{ marginTop: 16 }}>{L("Terminaciones", "Endings")}</Txt>
      <Txt soft style={{ marginTop: -8 }}>{L("Las palabras cultas se traducen casi solas.", "Learned words nearly translate themselves.")}</Txt>
      <View>{list("ending")}</View>
    </Screen>
  );
}
