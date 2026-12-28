import { useIsFocused } from "@react-navigation/native";
import { useMemo, useRef } from "react";
import { decksFor, itemsFor, type Deck } from "../content/decks";
import type { Cards, DeckItem } from "../core/decks";
import type { Lang } from "../core/types";
import { useApp } from "./store";

/** Las tarjetas de fábrica de una lengua. */
export function useItems(lang: Lang): DeckItem[] {
  const { st, ui } = useApp();
  return useMemo(() => itemsFor(lang, { knows: st.knows, ptVariant: st.ptVariant }, ui), [lang, st.knows, st.ptVariant, ui]);
}

/** Mientras se estudia, las pantallas de debajo no recalculan: lo hacen al volver a ellas. */
export function useCards(): Cards {
  const { state } = useApp();
  const seen = useRef(state.cards);
  if (useIsFocused()) seen.current = state.cards;
  return seen.current;
}

export function useDecks(lang: Lang): { decks: Deck[]; cards: Cards } {
  const { state } = useApp();
  const items = useItems(lang);
  const cards = useCards();
  const decks = useMemo(() => decksFor(lang, items, state.mine, state.saved, cards), [lang, items, state.mine, state.saved, cards]);
  return { decks, cards };
}
