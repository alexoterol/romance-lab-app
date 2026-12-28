import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from "expo-audio";
import React, { useEffect, useRef, useState } from "react";
import { Linking, Platform, View } from "react-native";
import type { Lang } from "../core/types";
import { Button, Notice, Txt } from "./kit";
import { dropTake } from "./media";
import { playTake, quiet } from "./sound";
import { say, useVoices } from "./speech";
import { useApp } from "./store";

/** Nadie tarda más en decir una frase, y así no se queda grabando por olvido. */
const LONGEST = 15_000;

/**
 * Grábate y compárate. La grabación se borra al salir o al hacer otra. La app
 * no pone nota: juzga tu oído.
 */
export function Echo({ text, lang, quietly }: { text: string; lang: Lang; /** Botones discretos, si no es lo principal de la pantalla. */ quietly?: boolean }) {
  const { L, st } = useApp();
  const voice = useVoices();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [on, setOn] = useState(false);
  const [take, setTake] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const live = useRef(true);
  /** El archivo que se está grabando, por si se sale a medias. */
  const file = useRef<string | null>(null);

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      clearTimeout(timer.current);
      quiet();
      if (file.current) dropTake(file.current);
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => undefined);
    };
  }, []);
  // Otra frase, otra toma o salir de la pantalla: lo grabado se borra.
  useEffect(() => setTake(null), [text]);
  useEffect(() => (take ? () => dropTake(take) : undefined), [take]);

  const both = (uri: string) => (voice(lang) ? say(text, lang, st, () => live.current && playTake(uri)) : playTake(uri));

  async function stop() {
    clearTimeout(timer.current);
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    } catch { /* Ya estaba parado. */ }
    if (!live.current) return;
    setOn(false);
    file.current = null;
    if (recorder.uri) { setTake(recorder.uri); both(recorder.uri); }
  }
  async function start() {
    quiet();
    try {
      const { granted } = await AudioModule.requestRecordingPermissionsAsync();
      if (!live.current) return;
      if (!granted) { setDenied(true); return; }
      setDenied(false);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      file.current = recorder.uri;
      recorder.record();
      setOn(true);
      timer.current = setTimeout(() => void stop(), LONGEST);
    } catch {
      setOn(false);
      setDenied(true);
    }
  }

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <Button quiet={quietly || !!take} label={on ? L("Parar y comparar", "Stop and compare") : take ? L("Grabar otra vez", "Record again") : L("Grábate", "Record yourself")} onPress={() => void (on ? stop() : start())} />
        {take && !on ? <Button quiet label={L("Comparar", "Compare")} onPress={() => both(take)} /> : null}
      </View>
      {on ? <Txt k="small" soft accessibilityLiveRegion="polite">{L("Grabando. Dilo entero, sin prisa.", "Recording. Say the whole thing, no rush.")}</Txt> : null}
      {take && !on ? <Txt k="small" soft>{L("Primero suena el modelo y después tú. Fíjate en una sola cosa y repite.", "The model plays first, then you. Pick one thing to fix and go again.")}</Txt> : null}
      {denied ? (
        <View style={{ gap: 8 }}>
          <Notice quiet text={L("Sin permiso para el micrófono no te puedes oír. La grabación no sale del teléfono.", "Without microphone access you can't hear yourself. The recording never leaves your phone.")} />
          {Platform.OS !== "web" ? <Button quiet label={L("Abrir los permisos", "Open permissions")} onPress={() => void Linking.openSettings().catch(() => undefined)} /> : null}
        </View>
      ) : null}
    </View>
  );
}
