import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from "expo-audio";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Linking, Platform, Text, View } from "react-native";
import { tipsFor } from "../content/soundTips";
import { bare, understood, type Understood } from "../core/spoken";
import type { Lang } from "../core/types";
import { Rich } from "./deep";
import { Bar, Button, Notice, Txt } from "./kit";
import { fetchLang, giveUpOn, listen, LONGEST, recognizer, wayFor, type Listening, type Trouble, type Way } from "./listen";
import { dropTake } from "./media";
import { playTake, quiet } from "./sound";
import { say, useVoices } from "./speech";
import { useApp } from "./store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "./theme";

/** Una toma. `heard` falta si el teléfono no comprueba esa lengua: entonces juzga el oído. */
export interface Take { uri: string | null; heard: Understood | null }
const OPTIONS = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };
/** En decibelios por debajo del máximo. Una voz normal queda muy por encima. */
const SILENCE = -45;
const speaker = () => setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => undefined);

/**
 * Grabarse una frase y, si el teléfono sabe hacerlo sin conexión, averiguar qué
 * palabras se entendieron. La grabación se borra al salir o antes de hacer otra.
 */
export function useEcho(text: string, lang: Lang, onTake?: (x: Take) => void) {
  const { st } = useApp();
  const recorder = useAudioRecorder(OPTIONS);
  const [way, setWay] = useState<Way | null>(null);
  const [phase, setPhase] = useState<"idle" | "wait" | "on" | "end">("idle");
  const [level, setLevel] = useState(0);
  const [take, setTake] = useState<Take | null>(null);
  const [trouble, setTrouble] = useState<Trouble | "denied" | null>(null);
  const [asked, setAsked] = useState(false);
  const now = useRef<Listening | null>(null);
  /** Sube al cancelar: así, un permiso que se concede tarde no arranca nada. */
  const turn = useRef(0);
  const kept = useRef<string | null>(null);
  const done = useRef(onTake);
  done.current = onTake;

  const { ptVariant, marks } = st;
  const look = useCallback(() => wayFor(lang, { ptVariant, marks }), [lang, ptVariant, marks]);
  // Se vuelve a mirar con cada frase, por si ya terminó de bajar la lengua.
  useEffect(() => {
    let live = true;
    void look().then((x) => { if (live) setWay(x); });
    return () => { live = false; };
  }, [look, text]);

  const drop = useCallback(() => {
    if (kept.current) dropTake(kept.current);
    kept.current = null;
    setTake(null);
  }, []);
  const cancel = useCallback(() => {
    turn.current++;
    now.current?.cancel();
    now.current = null;
    setPhase("idle");
    setLevel(0);
  }, []);
  // Otra frase, salir de la pantalla o dejar la app: se para y se borra.
  useEffect(() => {
    setTrouble(null);
    const sub = AppState.addEventListener("change", (x) => { if (x === "background") cancel(); });
    return () => { sub.remove(); cancel(); quiet(); drop(); };
  }, [text, cancel, drop]);

  /** Con la grabadora de siempre, sin saber qué se dijo. */
  function record(onUri: (uri: string) => void, onTrouble: (x: Trouble) => void): Listening {
    let over = false;
    let since = 0;
    let loud = -Infinity;
    let uri: string | null = null;
    let poll: ReturnType<typeof setInterval> | undefined;
    let limit: ReturnType<typeof setTimeout> | undefined;
    const finish = async (keep: boolean) => {
      if (over) return;
      over = true;
      clearInterval(poll);
      clearTimeout(limit);
      const long = since ? Date.now() - since : 0;
      try { if (since) { await recorder.stop(); uri = recorder.uri ?? uri; } } catch { /* Al salir de la pantalla, la grabadora ya no existe. */ }
      await speaker();
      const mute = Number.isFinite(loud) && loud < SILENCE;
      if (keep && uri && long > 400 && !mute) return onUri(uri);
      if (uri) dropTake(uri);
      if (keep) onTrouble("silence");
    };
    void (async () => {
      try {
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        if (over) return void speaker();
        recorder.record();
        since = Date.now();
        uri = recorder.uri;
        setPhase("on");
        limit = setTimeout(() => void finish(true), LONGEST);
        poll = setInterval(() => {
          const { metering } = recorder.getStatus();
          if (typeof metering !== "number") return;
          loud = Math.max(loud, metering);
          setLevel(Math.max(0, Math.min(1, 1 + metering / 50)));
        }, 100);
      } catch {
        if (over) return;
        over = true;
        clearInterval(poll);
        clearTimeout(limit);
        onTrouble("mic");
      }
    })();
    return { stop: () => void finish(true), cancel: () => void finish(false) };
  }

  async function start() {
    if (now.current || phase !== "idle") return;
    quiet();
    // Antes de grabar, no después: iOS escribe la toma nueva en el mismo archivo.
    drop();
    setTrouble(null);
    setPhase("wait");
    const mine = ++turn.current;
    const { granted } = await AudioModule.requestRecordingPermissionsAsync().catch(() => ({ granted: false }));
    if (mine !== turn.current) return;
    let over = false;
    const end = () => { over = true; now.current = null; setPhase("idle"); setLevel(0); };
    const got = (x: Take) => { end(); void speaker(); kept.current = x.uri; setTake(x); done.current?.(x); };
    const fail = (x: Trouble | "denied") => {
      end();
      if (x === "offline" && way?.kind === "words") { giveUpOn(way.locale); setWay({ kind: "ear" }); }
      void speaker();
      setTrouble(x);
    };
    if (!granted) return fail("denied");
    const ears = way?.kind === "words" && recognizer
      ? listen(recognizer, way.locale, { onStart: () => setPhase("on"), onLevel: setLevel, onHeard: (uri, guesses) => got({ uri, heard: understood(text, guesses, lang) }), onTrouble: fail })
      : record((uri) => got({ uri, heard: null }), fail);
    if (!over) now.current = ears;
  }
  const stop = () => { if (now.current) { setPhase("end"); now.current.stop(); } };
  async function fetch() {
    if (way?.kind !== "fetch") return;
    setAsked(true);
    if (await fetchLang(way.locale)) setWay(await look());
  }
  return { way, phase, level, take, trouble, start, stop, drop, fetch, fetching: asked && way?.kind === "fetch" };
}
export type EchoState = ReturnType<typeof useEcho>;

/** Primero el modelo y después uno mismo. */
export function useCompare(text: string, lang: Lang) {
  const { st } = useApp();
  const voice = useVoices();
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  return (uri: string) => (voice(lang) ? say(text, lang, st, () => live.current && playTake(uri)) : playTake(uri));
}

/** Lo que entendió el teléfono, con palabras: el color nunca va solo. */
export function Heard({ x, lang }: { x: Understood; lang: Lang }) {
  const { L } = useApp();
  const p = usePalette();
  const list = (m: "lost" | "near") => x.words.filter((w) => w.mark === m).map((w) => bare(w.text)).join(", ");
  const lost = list("lost");
  const near = list("near");
  const some = x.words.some((w) => w.mark === "ok");
  return (
    <View accessibilityLiveRegion="polite" style={{ gap: 6 }}>
      <Txt k="sub" color={x.clarity === 2 ? p.ok : p.ink} style={{ fontSize: 19, lineHeight: 25 }}>
        {x.clarity === 2 ? L("Se entendió todo", "All of it came through") : x.clarity === 1 ? L("Se entendió una parte", "Part of it came through") : L("Tu teléfono no la entendió", "Your phone couldn't follow it")}
      </Txt>
      {x.clarity === 2 ? null : (
        <>
          <Txt k="small" soft>{x.heard ? L(`Oyó: «${x.heard}»`, `It heard: “${x.heard}”`, { pt: `Ouviu: «${x.heard}»`, it: `Ha sentito: «${x.heard}»`, fr: `Il a entendu : « ${x.heard} »` }) : L("Oyó tu voz, pero ninguna palabra.", "It heard your voice, but no words.")}</Txt>
          {some && lost ? <Txt k="small">{L("No se entendió: ", "Not caught: ")}<Text style={{ fontFamily: F.bold }}>{lost}</Text></Txt> : null}
          {some && near ? <Txt k="small">{L("Casi: ", "Nearly: ")}<Text style={{ fontFamily: F.bold }}>{near}</Text></Txt> : null}
          <Tips words={x.words.filter((w) => w.mark && w.mark !== "ok").map((w) => w.text)} lang={lang} />
        </>
      )}
    </View>
  );
}

/** Cómo suena lo que falló, según la guía de cada lengua. */
export function Tips({ words, lang }: { words: string[]; lang: Lang }) {
  const p = usePalette();
  const tips = tipsFor(words, lang);
  if (!tips.length) return null;
  return (
    <View style={{ backgroundColor: p.sunk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, gap: 8, marginTop: 4 }}>
      {tips.map((x) => (
        <View key={x.spell}>
          <Txt k="small"><Text style={{ fontFamily: F.bold, color: p.text[lang] }}>{x.word}</Text>{`  ${x.spell}`}</Txt>
          <Rich k="small" text={x.sound} />
        </View>
      ))}
    </View>
  );
}

/** Lo que haya fallado al grabar, y qué hacer. */
export function EchoTrouble({ e, lang }: { e: EchoState; lang: Lang }) {
  const { L } = useApp();
  if (!e.trouble || e.phase !== "idle") return null;
  if (e.trouble !== "denied")
    return (
      <Txt k="small" soft accessibilityLiveRegion="polite">
        {e.trouble === "silence" ? L("No se oyó nada. Prueba otra vez, un poco más cerca del teléfono.", "Nothing came through. Try again, a little closer to the phone.")
          : e.trouble === "mic" ? L("El micrófono se cortó. Mira que ninguna otra app lo esté usando y prueba otra vez.", "The microphone cut out. Check that no other app is using it and try again.")
          : L(`Tu teléfono no puede comprobar el ${LANG_NAME[lang].es} sin conexión. Grábate y compárate de oído.`, `Your phone can't check ${LANG_NAME[lang].en} offline. Record yourself and compare by ear.`, { pt: `Seu celular não consegue verificar ${LANG_NAME[lang].pt} sem conexão. Grave e compare de ouvido.`, it: `Il tuo telefono non può controllare questa lingua senza connessione (${LANG_NAME[lang].it}). Registrati e confrontati a orecchio.`, fr: `Ton téléphone ne peut pas vérifier cette langue hors connexion (${LANG_NAME[lang].fr}). Enregistre-toi et compare à l'oreille.` })}
      </Txt>
    );
  return (
    <View style={{ gap: 8 }}>
      <Notice quiet text={L("Sin permiso para el micrófono no te puedes grabar. La grabación no sale del teléfono.", "Without microphone access you can't record yourself. The recording never leaves your phone.")} />
      {Platform.OS !== "web" ? <Button quiet label={L("Abrir los permisos", "Open permissions")} onPress={() => void Linking.openSettings().catch(() => undefined)} /> : null}
    </View>
  );
}

/** Grábate y compárate, dentro de otra pantalla. */
export function Echo({ text, lang, quietly }: { text: string; lang: Lang; /** Botones discretos, si no es lo principal de la pantalla. */ quietly?: boolean }) {
  const { L } = useApp();
  const both = useCompare(text, lang);
  // Si el teléfono no dice nada, lo primero es oírse.
  const e = useEcho(text, lang, (x) => { if (!x.heard && x.uri) both(x.uri); });
  const { take, phase } = e;
  const on = phase === "on" || phase === "end";
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <Button quiet={quietly || !!take} disabled={phase === "wait" || phase === "end"} label={on ? L("Parar", "Stop") : take ? L("Grabar otra vez", "Record again") : L("Grábate", "Record yourself")} onPress={() => (on ? e.stop() : void e.start())} />
        {take?.uri && !on ? <Button quiet label={L("Comparar", "Compare")} onPress={() => both(take.uri!)} /> : null}
      </View>
      {on ? (
        <View style={{ gap: 8 }}>
          <Txt k="small" soft accessibilityLiveRegion="polite">{L("Grabando. Dilo entero, sin prisa.", "Recording. Say the whole thing, no rush.")}</Txt>
          <View style={{ flexDirection: "row" }}><Bar value={e.level} color={LANG_COLOR[lang].bg} /></View>
        </View>
      ) : null}
      {take && !on ? (take.heard ? <Heard x={take.heard} lang={lang} /> : <Txt k="small" soft>{L("Primero suena el modelo y después tú. Fíjate en una sola cosa y repite.", "The model plays first, then you. Pick one thing to fix and go again.")}</Txt>) : null}
      <EchoTrouble e={e} lang={lang} />
    </View>
  );
}
