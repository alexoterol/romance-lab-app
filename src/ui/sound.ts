/**
 * Lo que suena en una tarjeta: la grabación del mazo si la trae y, si no, la voz
 * del teléfono. Una grabación de una persona vale más que cualquier voz
 * sintética, así que manda siempre.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import type { DeckItem } from "../core/decks";
import type { Settings } from "../core/state";
import { mediaUrl } from "./media";
import { hush, say } from "./speech";

let player: AudioPlayer | null = null;
/** Cada petición anula la anterior, aunque todavía esté buscando su archivo. */
let turn = 0;
let ready = false;

function stop() {
  player?.remove();
  player = null;
}
export function quiet() {
  turn++;
  stop();
  void hush();
}

export async function hear(x: DeckItem, st: Pick<Settings, "ptVariant" | "voices">, { example = false, slow = false } = {}): Promise<void> {
  const mine = ++turn;
  stop();
  const file = example ? x.media?.exampleAudio : x.media?.audio;
  const url = file ? await mediaUrl(x.media!.deck, file).catch(() => null) : null;
  if (mine !== turn) return;
  if (!url) {
    // El hueco de una frase no se lee: se oiría la pregunta coja.
    say(example ? x.example?.target ?? "" : x.target.replace(/\[[^\]]*\]/g, "…"), x.lang, st, undefined, slow);
    return;
  }
  void hush();
  if (!ready) {
    ready = true;
    // En iOS, con el interruptor de silencio puesto, también se oye.
    await setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
    if (mine !== turn) return;
  }
  player = createAudioPlayer({ uri: url });
  if (slow) player.setPlaybackRate(0.7, "high");
  player.play();
}

/** Lo que uno acaba de grabarse. */
export function playTake(uri: string) {
  quiet();
  player = createAudioPlayer({ uri });
  player.play();
}
