import React, { useMemo, useState } from "react";
import { TextInput, View } from "react-native";
import { parseAnki, toLines } from "../core/anki";
import type { MyCard } from "../core/state";
import type { Props } from "../Navigation";
import { Button, Chip, s, Screen, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { F, LANG_NAME, usePalette } from "../ui/theme";

const MAX = 20_000;

export default function DeckEdit({ route, navigation }: Props<"DeckEdit">) {
  const { state, st, dispatch, L, ui } = useApp();
  const p = usePalette();
  const was = state.mine.find((d) => d.id === route.params.id);
  const [name, setName] = useState(was?.name ?? route.params.name ?? "");
  const [lang, setLang] = useState(was?.lang ?? route.params.lang);
  const [text, setText] = useState(was ? toLines(was.cards) : route.params.text ?? "");
  const [swap, setSwap] = useState(false);
  const { notes, skipped } = useMemo(() => {
    // Lo que escribe la propia app va siempre con «=».
    const r = parseAnki(text, was ? "=" : undefined);
    return { skipped: r.skipped, notes: swap ? r.notes.map((n) => ({ ...n, front: n.back, back: n.front })) : r.notes };
  }, [text, swap, was]);
  const max = Math.min(notes.length, MAX);
  const box = { borderWidth: 1.5, borderColor: p.line, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.body, fontSize: 17, color: p.ink } as const;

  const save = () => {
    const id = was?.id ?? `m${Date.now().toString(36)}`;
    // La tarjeta que conserva una cara conserva su historia, sus audios y su imagen.
    const pool = new Map<string, MyCard[]>();
    for (const c of was?.cards ?? []) for (const k of [`${c.front}\t${c.back}`, c.front]) pool.set(k, [...(pool.get(k) ?? []), c]);
    const used = new Set<string>();
    const old = (k: string) => pool.get(k)?.find((c) => !used.has(c.id));
    const taken = new Set(was?.cards.map((c) => c.id));
    let n = 0;
    const fresh = () => { let k: string; do k = (n++).toString(36); while (taken.has(k)); return k; };
    const cards = notes.slice(0, max).map((x): MyCard => {
      const c = old(`${x.front}\t${x.back}`) ?? old(x.front);
      if (!c) return { id: fresh(), ...x };
      used.add(c.id);
      const { example, exampleBack, exampleAudio, ...rest } = c;
      return { ...rest, ...x, ...(x.example && x.example === example ? { ...(exampleBack ? { exampleBack } : {}), ...(exampleAudio ? { exampleAudio } : {}) } : {}) };
    });
    dispatch({ type: "deck", deck: { id, name: name.trim(), lang, cards } });
    if (was) navigation.goBack();
    else navigation.replace("Deck", { id, lang });
  };

  const own = LANG_NAME[lang][ui];
  return (
    <Screen
      title={was ? L("Corregir el mazo", "Edit the deck") : L("Un mazo tuyo", "A deck of your own")}
      onBack={navigation.goBack}
      footer={<Button label={notes.length ? L(`Guardar ${max} ${notes.length === 1 ? "tarjeta" : "tarjetas"}`, `Save ${max} ${notes.length === 1 ? "card" : "cards"}`, { pt: `Salvar ${max} ${notes.length === 1 ? "cartão" : "cartões"}`, it: `Salva ${max} ${notes.length === 1 ? "scheda" : "schede"}`, fr: `Enregistrer ${max} ${notes.length === 1 ? "carte" : "cartes"}` }) : L("Guardar", "Save")} disabled={!name.trim() || !notes.length} onPress={save} />}
    >
      <TextInput value={name} onChangeText={setName} maxLength={60} placeholder={L("Nombre del mazo", "Deck name")} placeholderTextColor={p.soft} accessibilityLabel={L("Nombre del mazo", "Deck name")} style={box} />
      {!was && st.learning.length > 1 ? <View style={s.wrap}>{st.learning.map((l) => <Chip key={l} lang={l} label={LANG_NAME[l].own} on={l === lang} onPress={() => setLang(l)} />)}</View> : null}
      <Txt soft>
        {L(`Una tarjeta por línea: ${own}, un signo igual y lo que significa. Si quieres, otro igual y una frase de ejemplo.`, `One card per line: ${own}, an equals sign and what it means. If you like, another equals sign and an example sentence.`, { pt: `Um cartão por linha: ${own}, um sinal de igual e o que significa. Se quiser, outro igual e uma frase de exemplo.`, it: `Una scheda per riga: ${own}, un segno uguale e cosa significa. Se vuoi, un altro uguale e una frase d'esempio.`, fr: `Une carte par ligne : ${own}, un signe égal et le sens. Si tu veux, un autre égal et une phrase d'exemple.` })}
      </Txt>
      <TextInput
        value={text.length > 2e5 ? "" : text}
        editable={text.length <= 2e5}
        onChangeText={setText}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        textAlignVertical="top"
        placeholder={text.length > 2e5 ? L("Archivo cargado", "File loaded") : EXAMPLE[lang]}
        placeholderTextColor={p.soft}
        accessibilityLabel={L("Tarjetas", "Cards")}
        style={[box, { minHeight: 170, maxHeight: 320, lineHeight: 25 }]}
      />
      {notes.length ? (
        <View style={{ gap: 8 }}>
          <Txt k="sub">{L("Así quedan", "How they look")}</Txt>
          {notes.slice(0, 3).map((n, i) => (
            <View key={i} style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 }}>
              <Txt k="sub" color={p.text[lang]}>{n.front}</Txt>
              <Txt k="small">{n.back}</Txt>
              {n.example ? <Txt k="small" soft>{n.example}</Txt> : null}
            </View>
          ))}
          <View style={s.wrap}><Chip label={L("Dar la vuelta a las caras", "Swap the sides")} on={swap} onPress={() => setSwap(!swap)} /></View>
          {skipped ? <Txt k="small" soft>{L(`${skipped} ${skipped === 1 ? "línea se salta" : "líneas se saltan"}: les falta una cara o están repetidas.`, `${skipped} ${skipped === 1 ? "line is" : "lines are"} skipped: missing a side or repeated.`, { pt: `${skipped} ${skipped === 1 ? "linha é pulada" : "linhas são puladas"}: falta um lado ou estão repetidas.`, it: `${skipped} ${skipped === 1 ? "riga saltata" : "righe saltate"}: manca un lato o sono ripetute.`, fr: `${skipped} ${skipped === 1 ? "ligne ignorée" : "lignes ignorées"} : il manque une face ou elles sont en double.` })}</Txt> : null}
          {notes.length > max ? <Txt k="small" soft>{L(`Caben ${max} por mazo. Reparte el resto en otro.`, `This deck holds ${max}. Put the rest in another one.`, { pt: `Cabem ${max} por baralho. Coloque o resto em outro.`, it: `Ce ne stanno ${max} per mazzo. Metti il resto in un altro.`, fr: `Un paquet en contient ${max}. Mets le reste dans un autre.` })}</Txt> : null}
        </View>
      ) : null}
    </Screen>
  );
}

const EXAMPLE = {
  es: "la madrugada = the small hours\nmenos mal = thank goodness",
  pt: "bom dia = buenos días\na chuva = la lluvia = Adoro a chuva.",
  it: "buongiorno = buenos días\nla pioggia = la lluvia = Adoro la pioggia.",
  fr: "bonjour = buenos días\nla pluie = la lluvia = J'adore la pluie.",
};
