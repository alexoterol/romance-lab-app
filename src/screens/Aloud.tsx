import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, AccessibilityInfo, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { linesFor } from "../content/aloud";
import { soundGuide } from "../content/soundTips";
import { countLines, queueOf, type Line } from "../core/aloud";
import { bare, missed, wordsOf, type Clarity, type Mark } from "../core/spoken";
import type { Lang } from "../core/types";
import type { Props } from "../Navigation";
import { EchoTrouble, Heard, Tips, useCompare, useEcho, type Take } from "../ui/echo";
import { Bar, Button, Icon, IconButton, LinkRow, Phrase, s, Screen, Tag, Txt, Unsaved } from "../ui/kit";
import { quiet } from "../ui/sound";
import { say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";
import { usePlan } from "../ui/usePlan";

/** Decir en voz alta lo que ya se ha estudiado. Sin lengua, primero se elige. */
export default function Aloud({ route, navigation }: Props<"Aloud">) {
  const { state, st, L } = useApp();
  const { unit } = route.params ?? {};
  const [lang, setLang] = useState<Lang | null>(route.params?.lang ?? null);
  const [round, setRound] = useState(0);
  const counts = useMemo(() => st.learning.map((l) => ({ l, n: countLines(linesFor(state, l), state.spoken) })).filter((x) => x.n.total), [state, st.learning]);
  // La cola se fija al empezar: lo que se va diciendo no la cambia.
  const queue = useMemo(() => {
    if (!lang) return [];
    const lines = linesFor(state, lang, unit);
    const due = queueOf(lines, state.spoken);
    // Si no toca ninguna pero se piden, se da otra vuelta por las más antiguas.
    return due.length ? due : queueOf(lines, state.spoken, new Date(), undefined, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, unit, round]);

  if (lang && queue.length) return <Run key={`${lang}${round}`} queue={queue} lang={lang} onDone={navigation.goBack} onMore={() => setRound((n) => n + 1)} onGuide={() => navigation.navigate("Guide", { id: soundGuide(lang) })} />;
  if (lang || !counts.length)
    return (
      <Screen title={L("Todavía no hay frases", "No sentences yet")} onBack={navigation.goBack} footer={<Button label={L("Volver", "Back")} onPress={navigation.goBack} />}>
        <Txt soft>{L("Aquí salen las frases de las lecciones y las tarjetas que ya has estudiado. Haz una lección y vuelve.", "This is where sentences from the lessons and cards you've studied show up. Do a lesson and come back.")}</Txt>
      </Screen>
    );
  return (
    <Screen title={L("En voz alta", "Out loud")} onBack={navigation.goBack}>
      <Txt soft>{L("Frases que ya has estudiado, para decirlas hasta que salgan solas.", "Sentences you've already studied, to say until they come out by themselves.")}</Txt>
      <View>
        {counts.map(({ l, n }) => <LinkRow key={l} left={<Tag lang={l} />} title={LANG_NAME[l].own} onPress={() => setLang(l)}
          detail={L(`${n.clear} de ${n.total} dichas con claridad`, `${n.clear} of ${n.total} said clearly`, { pt: `${n.clear} de ${n.total} ditas com clareza`, it: `${n.clear} su ${n.total} dette con chiarezza`, fr: `${n.clear} sur ${n.total} dites clairement` })} />)}
      </View>
    </Screen>
  );
}

interface Best { clarity: Clarity; missed: number[] }
interface Done { line: Line; clarity: Clarity; missed: number[] }

function Run({ queue, lang, onDone, onMore, onGuide }: { queue: Line[]; lang: Lang; onDone: () => void; onMore: () => void; onGuide: () => void }) {
  const { state, st, L, dispatch } = useApp();
  const p = usePalette();
  const inset = useSafeAreaInsets();
  const voice = useVoices();
  const [i, setI] = useState(0);
  const [log, setLog] = useState<Done[]>([]);
  const [tries, setTries] = useState(0);
  const [best, setBest] = useState<Best | null>(null);
  const line = queue[i];
  const text = line?.text ?? "";

  const both = useCompare(text, lang);
  const e = useEcho(text, lang, (x: Take) => {
    setTries((n) => n + 1);
    if (!x.heard) return;
    const now = { clarity: x.heard.clarity, missed: missed(x.heard) };
    setBest((was) => (was && was.clarity >= now.clarity ? was : now));
    if (Platform.OS !== "web") void Haptics.notificationAsync(now.clarity === 2 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  });
  const { take, phase } = e;
  const heard = take?.heard ?? null;
  const idle = phase === "idle";

  /** Se apunta el mejor intento, salvo que quien habla diga otra cosa. */
  const settle = (own?: Clarity): Done | null => {
    const x: Best | null = own !== undefined ? { clarity: own, missed: [] } : best;
    if (!line || !x || !tries) return null;
    dispatch({ type: "spoke", lang, id: line.id, clarity: x.clarity, tries, missed: x.missed });
    return { line, ...x };
  };
  const next = (own?: Clarity) => {
    quiet();
    const x = settle(own);
    if (x) setLog((was) => [...was, x]);
    setTries(0);
    setBest(null);
    setI(i + 1);
  };
  // Salir a medias no pierde lo que ya se dijo.
  const leave = useRef(settle);
  leave.current = settle;
  useEffect(() => () => { leave.current(); }, []);

  if (!line) return <End log={log} lang={lang} onDone={onDone} onMore={onMore} onGuide={onGuide} />;

  const before = !take && !tries ? state.spoken[line.id]?.[3] ?? [] : [];
  // Si no se entendió nada, no hay nada que señalar: marcarlas todas solo desanima.
  const words = heard?.words.some((w) => w.mark === "ok") ? heard.words : wordsOf(text).map((x, n): { text: string; mark: Mark | null } => ({ text: x, mark: before.includes(n) ? "lost" : null }));
  const c = LANG_COLOR[lang];
  const own = LANG_NAME[lang];
  const enough = heard?.clarity === 2 || tries >= 3;

  return (
    <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: inset.top }}>
      <View style={[s.column, { flexDirection: "row", alignItems: "center", gap: 8, height: 56, paddingLeft: 8 }]}>
        <IconButton name="close" label={L("Salir", "Leave")} onPress={onDone} />
        <Bar value={(i + (take ? 1 : 0)) / queue.length} color={c.bg} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}>
        <View style={{ backgroundColor: c.bg }}>
          <View style={[s.column, { gap: 8, paddingVertical: 24 }]}>
            <Text style={{ fontFamily: F.semi, fontSize: 13, lineHeight: 16, color: c.fg }}>{own.own}</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 8, rowGap: 4 }}>
              {words.map((w, n) => <Word key={n} text={w.text} mark={w.mark} lang={lang} onPress={voice(lang) && bare(w.text) ? () => { quiet(); say(bare(w.text), lang, st); } : undefined} />)}
            </View>
          </View>
        </View>
        <View style={[s.column, { gap: 16, paddingTop: 16 }]}>
          <Txt soft>{line.gloss}</Txt>
          <View style={s.wrap}>
            {voice(lang) ? (
              <>
                <Button quiet label={L("Oírla", "Hear it")} onPress={() => { quiet(); say(text, lang, st); }} />
                <Button quiet label={L("Despacio", "Slowly")} onPress={() => { quiet(); say(text, lang, st, undefined, true); }} />
              </>
            ) : <Txt k="small" soft>{L(`Tu teléfono no tiene voz de ${own.es}, así que no hay modelo que oír. Se instala en sus ajustes de texto a voz.`, `Your phone has no ${own.en} voice, so there's no model to hear. You can install one in its text-to-speech settings.`, { pt: `Seu celular não tem voz de ${own.pt}, então não há modelo para ouvir. Ela se instala nos ajustes de texto para fala.`, it: `Il tuo telefono non ha una voce in ${own.it}, quindi non c'è un modello da ascoltare. Si installa nelle impostazioni di sintesi vocale.`, fr: `Ton téléphone n'a pas de voix en ${own.fr}, il n'y a donc pas de modèle à écouter. Elle s'installe dans les réglages de synthèse vocale.` })}</Txt>}
            {take?.uri && idle ? <Button quiet label={L("Comparar", "Compare")} onPress={() => both(take.uri!)} /> : null}
          </View>
          {before.length ? <Txt k="small" soft>{L("La última vez no se entendió lo marcado.", "Last time, the marked part didn't come through.")}</Txt> : null}
          {heard && idle ? <Heard x={heard} lang={lang} /> : null}
          {take && !heard && idle ? (
            <View style={{ gap: 6 }}>
              <Txt k="sub">{L("¿Se parece?", "Does it sound alike?")}</Txt>
              <Txt k="small" soft>{L("Compárate con el modelo. Primero el ritmo, después cada sonido.", "Compare yourself with the model. First the rhythm, then each sound.")}</Txt>
              <Tips words={wordsOf(text)} lang={lang} />
            </View>
          ) : null}
          <EchoTrouble e={e} lang={lang} />
          {e.way?.kind === "fetch" && !take && idle ? (
            <View style={{ backgroundColor: p.sunk, borderRadius: 8, padding: 14, gap: 10 }}>
              <Txt k="small">{e.fetching
                ? L(`Bajando el ${own.es}. Mientras tanto, grábate y compárate.`, `Downloading ${own.en}. Meanwhile, record yourself and compare.`, { pt: `Baixando o ${own.pt}. Enquanto isso, grave e compare.`, it: `Download di ${own.it} in corso. Intanto registrati e confrontati.`, fr: `Téléchargement en cours : ${own.fr}. En attendant, enregistre-toi et compare.` })
                : L(`Tu teléfono puede decirte qué palabras entiende si bajas el ${own.es}. Se baja una vez y funciona sin conexión.`, `Your phone can tell you which words it understands if you download ${own.en}. It downloads once and works offline.`, { pt: `Seu celular pode dizer que palavras entende se você baixar o ${own.pt}. Baixa uma vez só e funciona sem conexão.`, it: `Il tuo telefono può dirti quali parole capisce se scarichi la lingua: ${own.it}. Si scarica una volta e funziona senza connessione.`, fr: `Ton téléphone peut te dire quels mots il comprend si tu télécharges la langue : ${own.fr}. Un seul téléchargement, et ça marche hors connexion.` })}</Txt>
              {e.fetching ? null : <Button quiet label={L(`Bajar el ${own.es}`, `Download ${own.en}`, { pt: `Baixar o ${own.pt}`, it: `Scarica: ${own.it}`, fr: `Télécharger : ${own.fr}` })} onPress={() => void e.fetch()} />}
            </View>
          ) : null}
        </View>
      </ScrollView>
      <View style={{ borderTopWidth: 1, borderTopColor: p.line, paddingTop: 14, paddingBottom: Math.max(inset.bottom, 12) }}>
        <View style={[s.column, { gap: 6 }]}>
          {take && idle ? (
            <>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {heard ? (
                  <>
                    <Button quiet={enough} label={L("Repetirla", "Say it again")} style={{ flex: 1 }} onPress={() => void e.start()} />
                    <Button quiet={!enough} label={L("Seguir", "Continue")} style={{ flex: 1 }} onPress={() => next()} />
                  </>
                ) : (
                  <>
                    <Button quiet label={L("Aún no", "Not yet")} style={{ flex: 1 }} onPress={() => next(1)} />
                    <Button label={L("Se parece", "It does")} style={{ flex: 1 }} onPress={() => next(2)} />
                  </>
                )}
              </View>
              {heard?.clarity === 2 ? null : <Quiet label={heard ? L("La dije bien: oyó mal", "I said it right: it misheard") : L("Grabar otra vez", "Record again")} onPress={() => (heard ? next(2) : void e.start())} />}
            </>
          ) : (
            <>
              <Mic lang={lang} phase={e.way ? phase : "wait"} level={e.level} onStart={() => void e.start()} onStop={e.stop} />
              {/* Se esconde sin quitarse: el micrófono tiene que seguir bajo el dedo que va a pararlo. */}
              <View style={{ opacity: idle ? 1 : 0 }} pointerEvents={idle ? "auto" : "none"} accessibilityElementsHidden={!idle} importantForAccessibility={idle ? "auto" : "no-hide-descendants"}>
                <Quiet label={tries ? L("Seguir", "Continue") : L("Saltarla", "Skip it")} onPress={() => next()} />
                {i === 0 ? <Txt soft style={{ fontSize: 13, lineHeight: 17, textAlign: "center" }}>{L("La grabación no sale del teléfono y se borra al seguir.", "The recording never leaves your phone and is deleted when you move on.")}</Txt> : null}
              </View>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const Quiet = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", opacity: pressed ? 0.5 : 1 })}>
    <Txt k="small" style={{ textAlign: "center", textDecorationLine: "underline" }}>{label}</Txt>
  </Pressable>
);

/** Lo que no se entendió se vuelve a pintar al revés, como la letra de un puente. Lo que casi, va subrayado. */
function Word({ text, mark, lang, onPress }: { text: string; mark: Mark | null; lang: Lang; onPress?: () => void }) {
  const { L } = useApp();
  const c = LANG_COLOR[lang];
  const lost = mark === "lost";
  return (
    <Text onPress={onPress} suppressHighlighting accessibilityRole={onPress ? "button" : undefined} accessibilityLanguage={lang}
      accessibilityLabel={`${bare(text) || text}${lost ? L(", no se entendió", ", not caught") : mark === "near" ? L(", casi", ", nearly") : ""}`}
      style={{ fontFamily: F.sign, fontSize: 36, lineHeight: 44, color: lost ? c.hiFg : c.fg, backgroundColor: lost ? c.hiBg : undefined, paddingHorizontal: lost ? 5 : 0, textDecorationLine: mark === "near" ? "underline" : "none" }}>
      {text}
    </Text>
  );
}

const SIZE = 80;
/** El aro crece con la voz: es la única señal de que el micrófono oye algo. */
function Mic({ lang, phase, level, onStart, onStop }: { lang: Lang; phase: "idle" | "wait" | "on" | "end"; level: number; onStart: () => void; onStop: () => void }) {
  const { L } = useApp();
  const p = usePalette();
  const c = LANG_COLOR[lang];
  const ring = useRef(new Animated.Value(1)).current;
  const [calm, setCalm] = useState(false);
  useEffect(() => { void AccessibilityInfo.isReduceMotionEnabled().then(setCalm).catch(() => undefined); }, []);
  const on = phase === "on";
  useEffect(() => {
    const to = on ? 1.12 + (calm ? 0 : level * 0.35) : 1;
    if (calm) ring.setValue(to);
    else Animated.timing(ring, { toValue: to, duration: 120, useNativeDriver: Platform.OS !== "web" }).start();
  }, [calm, level, on, ring]);
  const busy = phase === "wait" || phase === "end";
  return (
    <View style={{ alignItems: "center", gap: 14, paddingTop: 10 }}>
      <View style={{ width: SIZE, height: SIZE }}>
        <Animated.View style={{ position: "absolute", width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: c.bg, opacity: on ? 0.3 : 0, transform: [{ scale: ring }] }} />
        <Pressable accessibilityRole="button" accessibilityLabel={on ? L("Parar", "Stop") : L("Grabar", "Record")} accessibilityState={{ busy, disabled: busy }} disabled={busy} onPress={on ? onStop : onStart}
          style={({ pressed }) => ({ width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.85 : 1 })}>
          {busy ? <ActivityIndicator color={c.fg} /> : on ? <View style={{ width: 24, height: 24, borderRadius: 4, backgroundColor: c.fg }} /> : <Icon name="mic" size={38} color={c.fg} />}
        </Pressable>
      </View>
      <Txt k="small" color={p.soft} accessibilityLiveRegion="polite" style={{ textAlign: "center" }}>
        {on ? L("Te escucho. Toca al acabar.", "Listening. Tap when you're done.") : busy ? L("Un momento…", "One moment…") : L("Toca y léela en voz alta", "Tap and read it out loud")}
      </Txt>
    </View>
  );
}

function End({ log, lang, onDone, onMore, onGuide }: { log: Done[]; lang: Lang; onDone: () => void; onMore: () => void; onGuide: () => void }) {
  const { state, L } = useApp();
  const plan = usePlan();
  const again = log.filter((x) => x.clarity < 2);
  const clear = log.length - again.length;
  const left = countLines(linesFor(state, lang), state.spoken).due;
  return (
    <Screen
      title={log.length ? L("Dichas en voz alta", "Said out loud") : L("Hasta luego", "See you later")}
      footer={
        <View style={{ gap: 8 }}>
          {left ? <Button label={L("Decir otras", "Say some more")} onPress={onMore} /> : plan.next ? <Button label={plan.next.label} onPress={() => { onDone(); plan.next!.go(); }} /> : null}
          <Button quiet={!!left || !!plan.next} label={L("Listo", "Done")} onPress={onDone} />
        </View>
      }
    >
      <Unsaved />
      <Txt>{log.length
        ? L(`Dijiste ${log.length} ${log.length === 1 ? "frase" : "frases"}, y ${clear} ${clear === 1 ? "salió clara" : "salieron claras"}.`, `You said ${log.length} ${log.length === 1 ? "sentence" : "sentences"}, and ${clear} came out clearly.`, { pt: `Você disse ${log.length} ${log.length === 1 ? "frase" : "frases"}, e ${clear} ${clear === 1 ? "saiu clara" : "saíram claras"}.`, it: `Hai detto ${log.length} ${log.length === 1 ? "frase" : "frasi"}, e ${clear} ${clear === 1 ? "è uscita chiara" : "sono uscite chiare"}.`, fr: `Tu as dit ${log.length} ${log.length === 1 ? "phrase" : "phrases"}, dont ${clear} ${clear === 1 ? "claire" : "claires"}.` })
        : L("No dijiste ninguna. Aquí seguirán cuando tengas un rato y nadie mirando.", "You didn't say any. They'll be here when you have a minute and nobody's watching.")}</Txt>
      {again.length ? (
        <View style={{ gap: 8 }}>
          <Txt k="head">{L("Para repetir", "To say again")}</Txt>
          {again.map((x) => <Phrase key={x.line.id} lang={lang} text={x.line.text} />)}
          <Txt k="small" soft>{L("Serán las primeras la próxima vez.", "They'll come first next time.")}</Txt>
          <LinkRow title={L(`Cómo suena el ${LANG_NAME[lang].es}`, `How ${LANG_NAME[lang].en} sounds`, { pt: `Como soa o ${LANG_NAME[lang].pt}`, it: `Come suona: ${LANG_NAME[lang].it}`, fr: `La prononciation : ${LANG_NAME[lang].fr}` })} detail={L("De la letra al sonido, con palabras para oír", "From letter to sound, with words to listen to")} onPress={onGuide} />
        </View>
      ) : null}
    </Screen>
  );
}
