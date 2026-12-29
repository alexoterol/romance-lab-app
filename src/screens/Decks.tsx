import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { deckIsFree, type Deck, type DeckGroup } from "../content/decks";
import { countDeck, dirsOf } from "../core/decks";
import { deckDue } from "../core/state";
import type { Lang } from "../core/types";
import type { Tabs } from "../Navigation";
import { Bar, Button, Icon, LangRow, LinkRow, Screen, Tabs as Shelves, Txt, Unsaved } from "../ui/kit";
import { useShop } from "../ui/shop";
import { useApp } from "../ui/store";
import { LANG_COLOR, usePalette } from "../ui/theme";
import { useDecks } from "../ui/useDecks";

type Shelf = "level" | "phrase" | "theme" | "mine";

export default function Decks() {
  const nav = useNavigation();
  const { state, st, L } = useApp();
  const [pick, setPick] = useState<Lang | null>(null);
  const [shelf, setShelf] = useState<Shelf>("level");
  const mine = useRoute<RouteProp<Tabs, "Decks">>().params;
  useEffect(() => { if (mine) { setPick(mine.mine); setShelf("mine"); } }, [mine]);
  const lang = pick && st.learning.includes(pick) ? pick : st.learning[0]!;
  const { decks, cards } = useDecks(lang);
  const { full } = useShop();
  // `cards` solo cambia al volver aquí: contar cien mazos en cada respuesta frenaría los botones.
  const due = useMemo(() => deckDue({ ...state, cards }).length, [state.settings, cards]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = useMemo(() => new Map(decks.map((d) => [d.id, countDeck(d.items, cards, dirsOf(st.deckDir))])), [decks, cards, st.deckDir]);
  const of = (...g: DeckGroup[]) => decks.filter((d) => g.includes(d.group));

  const row = (d: Deck) => <DeckRow key={d.id} deck={d} locked={!full && !deckIsFree(d.id, state.mine)} count={counts.get(d.id)!} onPress={() => nav.navigate("Deck", { id: d.id, lang })} />;
  return (
    <Screen title={L("Mazos", "Decks")}>
      <Unsaved />
      {due ? (
        <Button label={L(`Repasar lo de hoy (${due})`, `Review what's due (${due})`, { pt: `Revisar o de hoje (${due})`, it: `Ripassa quello di oggi (${due})`, fr: `Réviser pour aujourd'hui (${due})` })} onPress={() => nav.navigate("Study", { deck: "due" })} />
      ) : (
        <Txt soft>{L("Tarjetas de dos caras. Lee o escucha, contesta para ti y dales la vuelta: la app decide cuándo vuelve cada una.", "Two-sided cards. Read or listen, answer to yourself and flip: the app decides when each one comes back.")}</Txt>
      )}
      {st.learning.length > 1 ? (
        <LangRow langs={st.learning} on={lang} onPick={setPick} />
      ) : null}
      <Shelves on={shelf} onPick={setShelf} items={[["level", L("Niveles", "Levels")], ["phrase", L("Frases", "Phrases")], ["theme", L("Temas", "Topics")], ["mine", L("Míos", "Mine")]]} />
      <View style={{ marginTop: -16 }}>
        {shelf === "level" ? [...of("hard"), ...of("level"), ...of("own")].map(row) : shelf === "phrase" ? [...of("phrase").map(row), <Txt key="idioms" k="head" style={{ marginTop: 32 }}>{L("Expresiones", "Expressions")}</Txt>, ...of("idiom").map(row)] : shelf === "theme" ? of("theme").map(row) : [...of("saved"), ...of("mine")].map(row)}
      </View>
      {shelf === "mine" ? (
        <View style={{ gap: 12 }}>
          <Txt soft>{L("Trae tus mazos de Anki con sus audios, o haz uno con lo que te encuentres por ahí.", "Bring your Anki decks with their audio, or build one from what you come across.")}</Txt>
          {full ? <Button label={L("Traer un mazo de Anki", "Bring a deck from Anki")} onPress={() => nav.navigate("AnkiImport", { lang })} />
            : <LinkRow locked title={L("Traer un mazo de Anki", "Bring a deck from Anki")} detail={L("Con sus audios, sus imágenes y tu progreso", "With its audio, images and your progress")} onPress={() => nav.navigate("Paywall")} />}
          <Button quiet={full} label={L("Crear un mazo", "Create a deck")} onPress={() => nav.navigate("DeckEdit", { lang })} />
        </View>
      ) : null}
    </Screen>
  );
}

function DeckRow({ deck, locked, count, onPress }: { deck: Deck; locked: boolean; count: ReturnType<typeof countDeck>; onPress: () => void }) {
  const { L, T } = useApp();
  const p = usePalette();
  const n = `${count.total} ${count.total === 1 ? L("tarjeta", "card") : L("tarjetas", "cards")}`;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ paddingVertical: 14, gap: 8, borderBottomWidth: 1, borderBottomColor: p.line, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <View style={{ flex: 1 }}>
          <Txt k="sub">{T(deck.title)}</Txt>
          {deck.note ? <Txt k="small" soft>{T(deck.note)}</Txt> : null}
          <Txt k="small" soft>
            {[n, count.seen ? L(`${count.seen} ${count.seen === 1 ? "vista" : "vistas"}`, `${count.seen} seen`, { pt: `${count.seen} ${count.seen === 1 ? "visto" : "vistos"}`, it: `${count.seen} ${count.seen === 1 ? "vista" : "viste"}`, fr: `${count.seen} ${count.seen === 1 ? "vue" : "vues"}` }) : "", count.due ? L(`${count.due} para hoy`, `${count.due} due`, { pt: `${count.due} para hoje`, it: `${count.due} per oggi`, fr: `${count.due} pour aujourd'hui` }) : ""].filter(Boolean).join(", ")}
          </Txt>
        </View>
        <Icon name={locked ? "lock" : "next"} size={20} color={p.soft} />
      </View>
      {count.seen ? <View style={{ flexDirection: "row" }}><Bar value={count.seen / count.total} color={LANG_COLOR[deck.lang].bg} /></View> : null}
    </Pressable>
  );
}
