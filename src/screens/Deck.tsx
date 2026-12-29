import React, { useEffect, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fileName } from "../core/files";
import { toAnki } from "../core/anki";
import { deckIsFree } from "../content/decks";
import { countDeck, dirsOf, SITTING, type DeckItem } from "../core/decks";
import { cardId, isSolid, State } from "../core/srs";
import type { Props } from "../Navigation";
import { Disclosure } from "../ui/deep";
import { Bar, Button, Chip, Icon, IconButton, s, Screen, Tag, Txt } from "../ui/kit";
import { saveText } from "../ui/files";
import { dropMedia } from "../ui/media";
import { hear, quiet } from "../ui/sound";
import { useVoices } from "../ui/speech";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";
import { LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";
import { useDecks } from "../ui/useDecks";

/** Las que se enseñan de un mazo cerrado. */
const PEEK = 5;

export default function Deck({ route, navigation }: Props<"Deck">) {
  const { id, lang } = route.params;
  const { state, st, dispatch, L, T, ui } = useApp();
  const { full } = useShop();
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const voice = useVoices();
  const { decks, cards } = useDecks(lang);
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  useEffect(() => quiet, []);
  const deck = decks.find((d) => d.id === id);
  if (!deck)
    return <Screen title={L("Mazo vacío", "Empty deck")} onBack={navigation.goBack}><Txt soft>{L("Aquí ya no queda ninguna tarjeta.", "There are no cards left here.")}</Txt></Screen>;

  const shut = !full && !deckIsFree(id, state.mine) && deck.items.length > PEEK;
  const dirs = dirsOf(st.deckDir);
  const n = countDeck(deck.items, cards, dirs);
  const due = Math.min(n.due, SITTING);
  const fresh = n.due < SITTING ? Math.min(n.fresh, st.deckNew) : 0;
  const set = (patch: Partial<typeof st>) => dispatch({ type: "settings", patch });
  const share = () => {
    const name = `RomanicaLang ${LANG_NAME[lang][ui]}: ${T(deck.title)}`;
    const text = toAnki(name, deck.items.map((x) => ({ front: x.target, back: x.hint ? `${x.gloss} (${x.hint})` : x.gloss, ...(x.example ? { example: [x.example.target, x.example.gloss].filter(Boolean).join("\n") } : {}) })), `romanica ${lang}`);
    saveText(fileName(name, "txt"), text)
      .then((ok) => setNote(ok ? L("En Anki: Archivo, Importar, y elige ese archivo.", "In Anki: File, Import, and choose that file.") : L("Este aparato no deja compartir archivos.", "This device can't share files.")))
      .catch(() => setNote(L("No se pudo crear el archivo.", "Couldn't create the file.")));
  };

  const head = (
    <View style={[s.column, { gap: 16, paddingBottom: 20 }]}>
      <View style={{ gap: 8 }}>
        <Tag lang={lang} />
        <Txt k="title">{T(deck.title)}</Txt>
        {deck.note ? <Txt soft>{T(deck.note)}</Txt> : null}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Bar value={n.seen / (n.total || 1)} color={LANG_COLOR[lang].bg} />
        <Txt k="small">{L(`${n.seen} de ${n.total} vistas`, `${n.seen} of ${n.total} seen`, { pt: `${n.seen} de ${n.total} vistos`, it: `${n.seen} su ${n.total} viste`, fr: `${n.seen} sur ${n.total} vues` })}</Txt>
      </View>
      {shut ? <Button label={L("Desbloquear este mazo y los demás", "Unlock this deck and the rest")} onPress={() => navigation.navigate("Paywall")} /> : (
      <Button
        disabled={!due && !fresh}
        label={due || fresh ? [due ? L(`Repasar ${due}`, `Review ${due}`, { pt: `Revisar ${due}`, it: `Ripassa ${due}`, fr: `Réviser ${due}` }) : "", fresh ? L(`${due ? "y aprender" : "Aprender"} ${fresh} ${fresh === 1 ? "nueva" : "nuevas"}`, `${due ? "and learn" : "Learn"} ${fresh} new`, { pt: `${due ? "e aprender" : "Aprender"} ${fresh} ${fresh === 1 ? "novo" : "novos"}`, it: `${due ? "e impara" : "Impara"} ${fresh} ${fresh === 1 ? "nuova" : "nuove"}`, fr: `${due ? "et apprendre" : "Apprendre"} ${fresh} ${fresh === 1 ? "nouvelle" : "nouvelles"}` }) : ""].filter(Boolean).join(" ") : L("Nada por hoy", "Nothing for today")}
        onPress={() => navigation.navigate("Study", { deck: id, lang })}
      />
      )}
      {n.due >= SITTING ? <Txt k="small" soft>{L("Tienes muchas atrasadas. Hoy no se estrenan nuevas: primero lo pendiente.", "You have a big backlog. No new ones today: clear what's due first.")}</Txt> : null}
      <Disclosure label={L("Cómo quieres estudiar", "How you want to study")}>
        <View style={{ gap: 8 }}>
          <Txt k="sub">{L("Qué practicas", "What you practice")}</Txt>
          <View style={s.wrap}>
            <Chip label={L("Entender", "Understanding")} on={st.deckDir === "read"} onPress={() => set({ deckDir: "read" })} />
            <Chip label={L("Decir", "Saying")} on={st.deckDir === "recall"} onPress={() => set({ deckDir: "recall" })} />
            <Chip label={L("Las dos", "Both")} on={st.deckDir === "both"} onPress={() => set({ deckDir: "both" })} />
          </View>
          <Txt k="small" soft>
            {st.deckDir === "read" ? L(`Ves ${LANG_NAME[lang].es} y recuerdas qué significa.`, `You see ${LANG_NAME[lang].en} and recall what it means.`, { pt: `Você vê ${LANG_NAME[lang].pt} e lembra o que significa.`, it: `Vedi ${LANG_NAME[lang].it} e ricordi cosa significa.`, fr: `Tu vois la phrase en ${LANG_NAME[lang].fr} et tu retrouves ce qu'elle veut dire.` })
              : st.deckDir === "recall" ? L(`Ves tu lengua y lo dices en ${LANG_NAME[lang].es}. Cuesta más y es lo que hace falta para hablar.`, `You see your language and say it in ${LANG_NAME[lang].en}. Harder, and what speaking needs.`, { pt: `Você vê a sua língua e diz em ${LANG_NAME[lang].pt}. É mais difícil, e é o que falar exige.`, it: `Vedi la tua lingua e lo dici in ${LANG_NAME[lang].it}. È più difficile, ed è quello che serve per parlare.`, fr: `Tu vois ta langue et tu le dis en ${LANG_NAME[lang].fr}. C'est plus dur, et c'est ce qu'il faut pour parler.` })
              : L("Primero la entiendes y, cuando aguanta unos días, toca decirla. Nunca las dos caras el mismo día.", "First you understand it and, once it holds for a few days, you say it. Never both sides on the same day.")}
          </Txt>
        </View>
        {st.deckDir !== "recall" && (voice(lang) || deck.items.some((x) => x.media?.audio)) ? (
          <View style={{ gap: 8 }}>
            <Txt k="sub">{L("Al entender", "When understanding")}</Txt>
            <View style={s.wrap}>
              <Chip label={L("Leer y oír", "Read and listen")} on={!st.deckEar} onPress={() => set({ deckEar: false })} />
              <Chip label={L("Solo oír", "Listen only")} on={st.deckEar} onPress={() => set({ deckEar: true })} />
            </View>
          </View>
        ) : null}
        <View style={{ gap: 8 }}>
          <Txt k="sub">{L("Nuevas cada vez", "New ones each time")}</Txt>
          <View style={s.wrap}>{[5, 10, 20, 30].map((x) => <Chip key={x} label={String(x)} on={st.deckNew === x} onPress={() => set({ deckNew: x })} />)}</View>
          <Txt k="small" soft>{L("Cada tarjeta nueva te traerá varios repasos en las semanas siguientes. Con diez al día vas sobrado.", "Every new card brings several reviews in the weeks that follow. Ten a day is plenty.")}</Txt>
        </View>
        {!shut ? <Button quiet label={L("Llevar a Anki", "Send to Anki")} onPress={share} /> : null}
      </Disclosure>
      {deck.group === "mine" ? <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {deck.group === "mine" && deck.items.length <= 1500 && deck.items.every((x) => x.gloss) ? <Button quiet label={L("Corregir el mazo", "Edit the deck")} onPress={() => navigation.navigate("DeckEdit", { lang, id })} /> : null}
        {deck.group === "mine" && !sure ? <Button quiet label={L("Borrar", "Delete")} onPress={() => setSure(true)} /> : null}
      </View> : null}
      {note ? <Txt k="small" accessibilityLiveRegion="polite">{note}</Txt> : null}
      {sure ? (
        <View style={{ gap: 10 }}>
          <Txt>{L("Se borran el mazo y lo que llevabas aprendido de él. No se puede deshacer.", "This deletes the deck and everything you'd learned from it. It can't be undone.")}</Txt>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button quiet style={{ flex: 1 }} label={L("Cancelar", "Cancel")} onPress={() => setSure(false)} />
            <Button style={{ flex: 1 }} label={L("Borrar el mazo", "Delete the deck")} onPress={() => { navigation.goBack(); dispatch({ type: "dropDeck", id }); dropMedia(id).catch(() => undefined); }} />
          </View>
        </View>
      ) : null}
      <Txt k="head" style={{ marginBottom: -8 }}>{L("Lo que hay dentro", "What's inside")}</Txt>
    </View>
  );

  const status = (x: DeckItem) => {
    const known = dirs.map((d) => cards[cardId(x.kind, x.ref, x.lang, d)]).filter((c) => c && c.state !== State.New);
    return known.length ? (known.every((c) => isSolid(c!)) ? "solid" : "seen") : null;
  };
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: inset.top }}>
      <View style={[s.column, s.header]}><IconButton name="back" label={L("Volver", "Back")} onPress={navigation.goBack} /></View>
      <FlatList
        data={shut ? deck.items.slice(0, PEEK) : deck.items}
        ListFooterComponent={shut ? <View style={[s.column, { paddingTop: 14 }]}><Txt soft>{L(`Y ${deck.items.length - PEEK} más.`, `And ${deck.items.length - PEEK} more.`, { pt: `E mais ${deck.items.length - PEEK}.`, it: `E altre ${deck.items.length - PEEK}.`, fr: `Et ${deck.items.length - PEEK} de plus.` })}</Txt></View> : undefined}
        keyExtractor={(x) => `${x.kind}:${x.ref}`}
        initialNumToRender={12}
        ListHeaderComponent={head}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item: x }) => {
          const on = status(x);
          const can = voice(lang) || !!x.media?.audio;
          return (
            <Pressable accessibilityRole={can ? "button" : undefined} accessibilityHint={can ? L("Toca para oírlo", "Tap to hear it") : undefined} disabled={!can} onPress={() => void hear(x, st)} style={({ pressed }) => [s.column, { opacity: pressed ? 0.6 : 1 }]}>
              <View style={{ flexDirection: "row", gap: 12, alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: p.line }}>
                <View style={{ flex: 1 }}>
                  <Txt k="sub" color={p.text[lang]}>{x.target}</Txt>
                  <Txt k="small" soft>{x.gloss}</Txt>
                </View>
                {on ? <Txt k="small" soft>{on === "solid" ? L("firme", "solid") : L("vista", "seen")}</Txt> : null}
                {can ? <Icon name="sound" size={20} color={p.soft} /> : null}
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
