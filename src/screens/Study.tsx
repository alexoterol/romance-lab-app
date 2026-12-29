import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useState } from "react";
import { Image, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { decksFor, itemsFor, itemsOfMine } from "../content/decks";
import { answerFlip, buildDeck, dirsOf, flipsFor, outlook, type DeckItem, type Flip } from "../core/decks";
import { tomorrow } from "../core/remind";
import { grade, isStubborn, Rating, type Grade } from "../core/srs";
import { deckDue, type AppState } from "../core/state";
import type { Props } from "../Navigation";
import { AfterAd } from "../ui/adBreak";
import { Memo, OwnHook, Rich } from "../ui/deep";
import { Echo } from "../ui/echo";
import { Button, Icon, IconButton, Phrase, s, Screen, Tag, Txt, Unsaved } from "../ui/kit";
import { mediaUrl } from "../ui/media";
import { Report } from "../ui/report";
import { hear, quiet } from "../ui/sound";
import { useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { usePlan, type Next } from "../ui/usePlan";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

interface Past { queue: Flip[]; cards: AppState["cards"]; days: AppState["days"]; tally: Tally }
interface Tally { done: number; first: number; fresh: number; missed: DeckItem[] }
const NONE: Tally = { done: 0, first: 0, fresh: 0, missed: [] };

export default function Study({ route, navigation }: Props<"Study">) {
  const { state, st, dispatch, ui, L } = useApp();
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const voice = useVoices();
  const params = route.params;
  const plan = usePlan();

  const make = (): Flip[] => {
    if (!("lang" in params)) {
      const items = [...st.learning.flatMap((l) => itemsFor(l, st, ui)), ...state.mine.flatMap(itemsOfMine)];
      return flipsFor(deckDue(state), items);
    }
    const deck = decksFor(params.lang, itemsFor(params.lang, st, ui), state.mine, state.saved, state.cards).find((d) => d.id === params.deck);
    return deck ? buildDeck(deck.items, state.cards, dirsOf(st.deckDir), st.deckNew) : [];
  };
  const [queue, setQueue] = useState<Flip[]>(make);
  const [total, setTotal] = useState(queue.length);
  const [open, setOpen] = useState(false);
  /** El instante en que se da la vuelta: los días del botón y los que se guardan salen de la misma cuenta. */
  const [at, setAt] = useState(() => new Date());
  const [turn, setTurn] = useState(0);
  const [tally, setTally] = useState<Tally>(NONE);
  const [past, setPast] = useState<Past[]>([]);
  const head = queue[0];
  /** Hay algo que oír: una voz instalada o la grabación del mazo. */
  const sounds = (x: DeckItem) => voice(x.lang) || !!x.media?.audio;
  const ear = !!head && head.dir === "read" && !head.item.one && st.deckEar && sounds(head.item);

  useEffect(() => quiet, []);
  useEffect(() => {
    // Un hueco no se lee antes de contestar.
    if (head?.dir === "read" && !head.item.one && (st.autoplay || ear)) void hear(head.item, st);
    else quiet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  const flip = () => {
    if (!head || open) return;
    setAt(new Date());
    setOpen(true);
    if ((head.dir === "recall" || head.item.one) && st.autoplay) void hear(head.item, st, { example: head.item.one });
  };
  const next = useMemo(() => (head ? outlook(head, at, st.retention) : null), [head, at, st.retention]);

  function rate(r: Grade) {
    if (!head) return;
    const res = answerFlip(queue, r);
    setPast((x) => [...x.slice(-19), { queue, cards: state.cards, days: state.days, tally }]);
    if (res.grade) dispatch({ type: "answer", lang: head.item.lang, ok: res.grade !== Rating.Again && !head.missed, cardId: head.card.id, card: head.card, rating: res.grade, now: at });
    if (Platform.OS !== "web") void Haptics.selectionAsync().catch(() => undefined);
    const lost = r === Rating.Again && !tally.missed.includes(head.item);
    const out = res.queue.length < queue.length;
    setTally({
      done: tally.done + (out ? 1 : 0),
      first: tally.first + (out && !head.missed ? 1 : 0),
      fresh: tally.fresh + (out && head.learning ? 1 : 0),
      missed: lost ? [...tally.missed, head.item] : tally.missed,
    });
    // La que vuelve en esta sesión lleva ya su nota: si no, los botones dirían unos días que no son.
    const now = res.grade ? grade(head.card, res.grade, at, st.retention) : null;
    setQueue(now ? res.queue.map((f) => (f.card.id === head.card.id ? { ...f, card: now } : f)) : res.queue);
    setOpen(false);
    setTurn((n) => n + 1);
  }
  function undo() {
    const last = past[past.length - 1];
    if (!last) return;
    dispatch({ type: "undo", cards: last.cards, days: last.days });
    setQueue(last.queue);
    setTally(last.tally);
    setPast(past.slice(0, -1));
    setOpen(false);
    setTurn((n) => n + 1);
  }
  function again() {
    const q = make();
    setQueue(q);
    setTotal(q.length);
    setTally(NONE);
    setPast([]);
    setTurn((n) => n + 1);
  }

  const fromPlan = params.deck === "due";
  useEffect(() => { if (!head && fromPlan && tally.done) dispatch({ type: "tick", item: "review" }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [!head]);
  const after: Next | null = fromPlan && plan.next ? { ...plan.next, go: () => { navigation.popToTop(); plan.next!.go(); } } : null;

  if (!head) {
    const end = <Done tally={tally} next={after} more={make().length} onMore={again} onUndo={past.length ? undo : undefined} onDone={navigation.goBack} onWord={(id) => navigation.navigate("Word", { id })} />;
    return tally.done ? <AfterAd>{end}</AfterAd> : end;
  }

  const x = head.item;
  const c = LANG_COLOR[x.lang];
  const own = LANG_NAME[x.lang][ui];
  const read = head.dir === "read";
  const hiddenText = ear && !open;
  const noteKey = x.kind === "word" ? x.ref : `${x.kind}:${x.ref}`;
  const left = { fresh: queue.filter((f) => f.learning && !f.missed && f.step === 0).length, back: queue.filter((f) => f.missed || f.step === 1).length };
  const review = queue.length - left.fresh - left.back;

  const context = !open && !hiddenText && x.vague?.includes(head.dir) ? x.example : undefined;
  const face = (
    <View style={{ backgroundColor: c.bg }}>
      <Pressable accessibilityRole="button" accessibilityLabel={hiddenText ? L("Oír otra vez", "Hear it again") : `${own}: ${x.target}`} disabled={!sounds(x) && open} onPress={() => (hiddenText || open ? void hear(x, st, { example: x.one }) : flip())}>
        <View style={[s.column, { minHeight: open && !read ? 120 : 220, justifyContent: "center", paddingTop: 20, paddingBottom: 8 }]}>
          {hiddenText ? <Icon name="sound" size={72} color={c.fg} /> : <Text style={{ fontFamily: F.sign, color: c.fg, ...sizeOf(x.target) }}>{x.target}</Text>}
          {context && read ? <Text style={{ fontFamily: F.body, fontSize: 18, lineHeight: 25, color: c.fg, marginTop: 8 }}>{context.target}</Text> : null}
        </View>
      </Pressable>
      {x.one && !open ? <View style={{ height: 14 }} /> : sounds(x) ? (
        <View style={[s.column, { flexDirection: "row", gap: 20, paddingBottom: 12 }]}>
          <Say label={L("Oír", "Listen")} color={c.fg} onPress={() => void hear(x, st, { example: x.one })} />
          <Say label={L("Despacio", "Slowly")} color={c.fg} onPress={() => void hear(x, st, { example: x.one, slow: true })} />
        </View>
      ) : (
        <View style={[s.column, { paddingBottom: 14 }]}><Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 19, color: c.fg }}>{L(`Tu aparato no tiene voz para ${own}. Se instala en sus ajustes de texto a voz.`, `Your device has no voice for ${own}. You can install one in its text-to-speech settings.`, { pt: `Seu aparelho não tem voz para ${own}. Ela se instala nos ajustes de texto para fala.`, it: `Il tuo dispositivo non ha una voce per: ${own}. Si installa nelle impostazioni di sintesi vocale.`, fr: `Ton appareil n'a pas de voix pour : ${own}. Elle s'installe dans les réglages de synthèse vocale.` })}</Text></View>
      )}
    </View>
  );
  const meaning = (
    <>
      {x.gloss ? <Text style={{ fontFamily: F.sign, color: p.ink, ...sizeOf(x.gloss) }}>{x.gloss}</Text> : null}
      {x.media?.image ? <Picture key={x.media.image} deck={x.media.deck} file={x.media.image} label={x.gloss || L("Imagen del mazo", "Deck image")} /> : null}
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: inset.top }}>
      <View style={[s.column, { flexDirection: "row", alignItems: "center", gap: 8, height: 56, paddingHorizontal: 8 }]}>
        <IconButton name="close" label={L("Salir", "Leave")} onPress={navigation.goBack} />
        <Txt k="small" soft style={{ flex: 1 }} numberOfLines={1} accessibilityLabel={L(`${left.fresh} nuevas, ${left.back} por repetir, ${review} de repaso`, `${left.fresh} new, ${left.back} to repeat, ${review} to review`, { pt: `${left.fresh} novos, ${left.back} por repetir, ${review} de revisão`, it: `${left.fresh} nuove, ${left.back} da ripetere, ${review} di ripasso`, fr: `${left.fresh} nouvelles, ${left.back} à répéter, ${review} à réviser` })}>
          {[left.fresh ? L(`${left.fresh} nuevas`, `${left.fresh} new`, { pt: `${left.fresh} novos`, it: `${left.fresh} nuove`, fr: `${left.fresh} nouvelles` }) : "", left.back ? L(`${left.back} por repetir`, `${left.back} to repeat`, { pt: `${left.back} por repetir`, it: `${left.back} da ripetere`, fr: `${left.back} à répéter` }) : "", review ? L(`${review} de repaso`, `${review} review`, { pt: `${review} de revisão`, it: `${review} di ripasso`, fr: `${review} à réviser` }) : ""].filter(Boolean).join("  ·  ")}
        </Txt>
        {past.length ? <IconButton name="undo" label={L("Deshacer", "Undo")} onPress={undo} /> : null}
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {read ? face : (
          <Pressable onPress={flip} disabled={open} accessibilityRole={open ? undefined : "button"}>
            <View style={[s.column, { minHeight: open ? 0 : 220, justifyContent: "center", gap: 14, paddingVertical: 20 }]}>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Tag lang={x.lang} /><Txt soft>{L(`Dilo en ${own}, en voz alta`, `Say it in ${own}, out loud`, { pt: `Diga em ${own}, em voz alta`, it: `Dillo in ${own}, ad alta voce`, fr: `Dis-le en ${own}, à voix haute` })}</Txt></View>
              {meaning}
              {context ? <Txt>{context.gloss}</Txt> : null}
            </View>
          </Pressable>
        )}
        {!open && read ? (
          <Pressable onPress={flip} accessibilityElementsHidden importantForAccessibility="no" style={{ flex: 1 }}>
            <View style={[s.column, { paddingTop: 20 }]}><Txt soft>{x.one ? L("¿Qué falta en el hueco? Dilo antes de darle la vuelta.", "What goes in the gap? Say it before flipping.") : hiddenText ? L("¿Qué oíste? Contesta para ti antes de darle la vuelta.", "What did you hear? Answer to yourself before flipping.") : L("¿Qué significa? Contesta para ti antes de darle la vuelta.", "What does it mean? Answer to yourself before flipping.")}</Txt></View>
          </Pressable>
        ) : null}
        {open ? (
          <>
            {!read ? face : null}
            <View style={[s.column, { gap: 16, paddingTop: 20 }]}>
              {read ? meaning : null}
              {x.hint ? <Txt soft style={{ marginTop: read ? -8 : 0 }}>{x.hint}</Txt> : null}
              {x.example ? (
                <View style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 }}>
                  <Phrase lang={x.lang} text={x.example.target} big onHear={x.media?.exampleAudio ? () => void hear(x, st, { example: true }) : undefined} />
                  {x.example.gloss ? <Txt k="small" soft style={{ paddingLeft: 40 }}>{x.example.gloss}</Txt> : null}
                </View>
              ) : null}
              {state.notes[noteKey] && !isStubborn(head.card) ? <Memo title={L("Tu gancho", "Your hook")} text={{ es: state.notes[noteKey]!, en: state.notes[noteKey]! }} /> : null}
              {x.hooks?.map((h, i) => <Rich key={i} text={h} />)}
              {isStubborn(head.card) ? (
                <View style={{ borderWidth: 1.5, borderColor: p.ink, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, gap: 8 }}>
                  <Txt k="sub">{L("Esta se te resiste", "This one won't stick")}</Txt>
                  <Txt k="small">{L("Repetirla igual no la va a salvar. Invéntale una imagen absurda y escríbela.", "Repeating it the same way won't save it. Make up an absurd picture for it and write it down.")}</Txt>
                  <OwnHook key={noteKey} word={noteKey} />
                </View>
              ) : null}
              {!read && !x.one ? <Echo text={x.target.replace(/\s*\([^)]*\)/g, "")} lang={x.lang} quietly /> : null}
              {x.kind !== "mine" ? <Report lang={x.lang} text={[x.target, x.example?.target].filter(Boolean).join("\n")} where={`${x.kind}:${x.ref}`} /> : null}
            </View>
          </>
        ) : null}
      </ScrollView>
      <View style={{ borderTopWidth: 1, borderTopColor: p.line, paddingTop: 12, paddingBottom: Math.max(inset.bottom, 12) }}>
        <View style={s.column}>
          {!open ? <Button label={L("Dar la vuelta", "Flip")} onPress={flip} /> : (
            <View style={{ flexDirection: "row", gap: 6 }}>
              {grades(head, L).map(([r, label]) => {
                const bg = r === Rating.Again ? p.badBg : r === Rating.Good ? p.okBg : p.sunk;
                const when = gap(next![r], L);
                return (
                  <Pressable key={r} accessibilityRole="button" accessibilityLabel={`${label}, ${when}`} onPress={() => rate(r)}
                    style={({ pressed }) => ({ flex: 1, minHeight: 60, borderRadius: 10, backgroundColor: bg, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.6 : 1 })}>
                    <Txt k="small" numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontFamily: F.bold, textAlign: "center" }}>{label}</Txt>
                    <Txt numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 13, lineHeight: 17 }}>{when}</Txt>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </View>
      <View accessibilityElementsHidden style={{ position: "absolute", top: inset.top + 54, left: 0, height: 2, width: `${Math.min(100, Math.round((tally.done / (total || 1)) * 100))}%`, backgroundColor: p.ink }} />
    </View>
  );
}

/** Una tarjeta que se estrena no se puntúa todavía: o ya sale, o aún no. */
function grades(f: Flip, L: ReturnType<typeof useApp>["L"]): [Grade, string][] {
  if (f.learning) return [[Rating.Again, L("Aún no", "Not yet")], [Rating.Good, L("La sé", "Got it")], ...(f.step === 0 && !f.missed ? [[Rating.Easy, L("Ya la sabía", "Knew it already")] as [Grade, string]] : [])];
  if (f.missed) return [[Rating.Again, L("Aún no", "Not yet")], [Rating.Good, L("La sé", "Got it")]];
  return [[Rating.Again, L("Otra vez", "Again")], [Rating.Hard, L("Difícil", "Hard")], [Rating.Good, L("Bien", "Good")], [Rating.Easy, L("Fácil", "Easy")]];
}

const Say = ({ label, color, onPress }: { label: string; color: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ flexDirection: "row", gap: 8, alignItems: "center", minHeight: 44, opacity: pressed ? 0.6 : 1 })}>
    <Icon name="sound" size={22} color={color} />
    <Text style={{ fontFamily: F.semi, fontSize: 16, color }}>{label}</Text>
  </Pressable>
);

/** Una palabra va grande como un rótulo; una frase, lo justo para leerse de un vistazo. */
const sizeOf = (t: string) => { const n = t.length <= 14 ? 52 : t.length <= 28 ? 40 : t.length <= 60 ? 32 : t.length <= 140 ? 26 : 20; return { fontSize: n, lineHeight: Math.round(n * (n > 20 ? 1.15 : 1.35)) }; };

function Picture({ deck, file, label }: { deck: string; file: string; label: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let on = true;
    mediaUrl(deck, file).then((u) => on && setUrl(u)).catch(() => undefined);
    return () => { on = false; };
  }, [deck, file]);
  return url ? <Image source={{ uri: url }} accessibilityLabel={label} resizeMode="contain" style={{ width: "100%", height: 200 }} /> : null;
}

function gap(days: number | null, L: ReturnType<typeof useApp>["L"]): string {
  if (days === null) return L("en un rato", "in a bit");
  if (days < 31) return days === 1 ? L("1 día", "1 day") : L(`${days} días`, `${days} days`, { pt: `${days} dias`, it: `${days} giorni`, fr: `${days} jours` });
  const n = days < 365 ? days / 30.4 : days / 365;
  const t = n < 10 ? n.toFixed(1).replace(/\.0$/, "") : String(Math.round(n));
  return days < 365 ? L(`${t.replace(".", ",")} ${t === "1" ? "mes" : "meses"}`, `${t} ${t === "1" ? "month" : "months"}`, { pt: `${t.replace(".", ",")} ${t === "1" ? "mês" : "meses"}`, it: `${t.replace(".", ",")} ${t === "1" ? "mese" : "mesi"}`, fr: `${t.replace(".", ",")} mois` }) : L(`${t.replace(".", ",")} ${t === "1" ? "año" : "años"}`, `${t} ${t === "1" ? "year" : "years"}`, { pt: `${t.replace(".", ",")} ${t === "1" ? "ano" : "anos"}`, it: `${t.replace(".", ",")} ${t === "1" ? "anno" : "anni"}`, fr: `${t.replace(".", ",")} ${t === "1" ? "an" : "ans"}` });
}

function Done({ tally, next, more, onMore, onUndo, onDone, onWord }: { tally: Tally; next: Next | null; more: number; onMore: () => void; onUndo?: () => void; onDone: () => void; onWord: (id: string) => void }) {
  const { state, st, L } = useApp();
  const p = usePalette();
  const later = tomorrow(state);
  if (!tally.done)
    return (
      <Screen title={L("Nada por hoy", "Nothing for today")} onBack={onDone} footer={<Button label={L("Volver", "Back")} onPress={onDone} />}>
        <Txt soft>{L("Lo que estudiaste vuelve cuando estés a punto de olvidarlo. Adelantarlo sirve de poco.", "What you studied comes back when you're about to forget it. Doing it early helps little.")}</Txt>
      </Screen>
    );
  return (
    <Screen
      title={L("Hecho", "Done")}
      right={onUndo ? <IconButton name="undo" label={L("Deshacer", "Undo")} onPress={onUndo} /> : undefined}
      footer={
        next ? (
          <View style={{ gap: 8 }}>
            <Button label={next.label} onPress={next.go} />
            <Button quiet label={L("Dejarlo por hoy", "That's it for today")} onPress={onDone} />
          </View>
        ) : (
          <View style={{ flexDirection: "row", gap: 8 }}>
            {more ? <Button quiet style={{ flex: 1 }} label={L("Otra tanda", "Another round")} onPress={onMore} /> : null}
            <Button style={{ flex: 1 }} label={L("Listo", "Done")} onPress={onDone} />
          </View>
        )
      }
    >
      <Unsaved />
      <Txt>
        {L(`${tally.done} ${tally.done === 1 ? "tarjeta" : "tarjetas"}, ${tally.first} a la primera.`, `${tally.done} ${tally.done === 1 ? "card" : "cards"}, ${tally.first} right first time.`, { pt: `${tally.done} ${tally.done === 1 ? "cartão" : "cartões"}, ${tally.first} de primeira.`, it: `${tally.done} ${tally.done === 1 ? "scheda" : "schede"}, ${tally.first} al primo colpo.`, fr: `${tally.done} ${tally.done === 1 ? "carte" : "cartes"}, ${tally.first} du premier coup.` })}
        {tally.fresh ? L(` ${tally.fresh} ${tally.fresh === 1 ? "es nueva" : "son nuevas"}.`, ` ${tally.fresh} new.`, { pt: ` ${tally.fresh} ${tally.fresh === 1 ? "é novo" : "são novos"}.`, it: ` ${tally.fresh} ${tally.fresh === 1 ? "è nuova" : "sono nuove"}.`, fr: ` ${tally.fresh} ${tally.fresh === 1 ? "nouvelle" : "nouvelles"}.` }) : ""}
      </Txt>
      {later ? <Txt soft>{L(`Mañana ${later === 1 ? "vuelve una" : `vuelven ${later}`}.`, `${later} ${later === 1 ? "comes" : "come"} back tomorrow.`, { pt: `Amanhã ${later === 1 ? "volta um" : `voltam ${later}`}.`, it: `Domani ${later === 1 ? "ne torna una" : `ne tornano ${later}`}.`, fr: `Demain, ${later === 1 ? "une revient" : `${later} reviennent`}.` })}</Txt> : null}
      {tally.missed.length ? (
        <View style={{ gap: 4 }}>
          <Txt k="head">{L("Dales otra mirada", "Give these another look")}</Txt>
          {tally.missed.slice(0, 12).map((x) => (
            <View key={`${x.kind}${x.ref}${x.lang}`} style={{ borderBottomWidth: 1, borderBottomColor: p.line, paddingVertical: 6 }}>
              <Phrase lang={x.lang} text={x.target} big onHear={x.media?.audio ? () => void hear(x, st) : undefined} />
              {x.gloss ? <Txt k="small" soft style={{ paddingLeft: 40 }}>{x.gloss}</Txt> : null}
              {x.kind === "word" ? <Txt k="small" accessibilityRole="link" onPress={() => onWord(x.ref)} style={{ paddingLeft: 40, paddingVertical: 8, textDecorationLine: "underline" }}>{L("Ver en las cuatro lenguas", "See it in all four languages")}</Txt> : null}
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
