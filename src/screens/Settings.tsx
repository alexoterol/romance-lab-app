import * as Clipboard from "expo-clipboard";
import pkg from "../../package.json";
import React, { useEffect, useState } from "react";
import { TextInput, View } from "react-native";
import { RETENTION } from "../core/srs";
import { dayKey, EMPTY, parseBackup, type AppState } from "../core/state";
import { backup } from "../core/storage";
import { LANGS, UI_LANGS, type Lang } from "../core/types";
import { placeOf } from "../core/voices";
import type { Props } from "../Navigation";
import { canChangeConsent, changeConsent } from "../ui/ads";
import { CopyPicker } from "../ui/CopyPicker";
import { keepCopy } from "../ui/copies";
import { dayName } from "../ui/dayName";
import { saveText } from "../ui/files";
import { dropMedia } from "../ui/media";
import { Disclosure } from "../ui/deep";
import { Button, Chip, IconButton, s, Screen, Tag, Txt } from "../ui/kit";
import { forgetPaused } from "../ui/paused";
import { RemindCard } from "../ui/RemindCard";
import { canRemind, planReminders } from "../ui/remind";
import { useShop } from "../ui/shop";
import { say, useVoices, voiceChoice } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_NAME, UI_NAME, usePalette } from "../ui/theme";

function Group({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  const p = usePalette();
  return (
    <View style={{ gap: 10, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
      <Txt k="sub">{title}</Txt>
      <View style={s.wrap}>{children}</View>
      {help ? <Txt k="small" soft>{help}</Txt> : null}
    </View>
  );
}

const SAMPLE: Record<Lang, string> = { es: "Hola, ¿cómo estás? El color de la flor es rojo.", pt: "Olá, tudo bem? A cor da flor é vermelha.", it: "Ciao, come stai? Il colore del fiore è rosso.", fr: "Salut, ça va ? La couleur de la fleur est rouge." };

/** La voz de una lengua: cuál es, oírla y pasar a la siguiente. */
function VoiceRow({ lang }: { lang: Lang }) {
  const { st, dispatch, L, ui } = useApp();
  const { list, now, at } = voiceChoice(lang, st);
  if (!now) return null;
  const next = () => {
    const voices = { ...st.voices, [lang]: list[(at + 1) % list.length]!.identifier };
    dispatch({ type: "settings", patch: { voices } });
    say(SAMPLE[lang], lang, { ...st, voices });
  };
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, width: "100%" }}>
      <Tag lang={lang} />
      <View style={{ flex: 1 }}>
        <Txt>{placeOf(now, ui) || LANG_NAME[lang].own}</Txt>
        {list.length > 1 ? <Txt k="small" soft>{L(`Voz ${at + 1} de ${list.length}`, `Voice ${at + 1} of ${list.length}`, { pt: `Voz ${at + 1} de ${list.length}`, it: `Voce ${at + 1} di ${list.length}`, fr: `Voix ${at + 1} sur ${list.length}` })}</Txt> : null}
      </View>
      <IconButton name="sound" label={L(`Oír la voz de ${LANG_NAME[lang].es}`, `Hear the ${LANG_NAME[lang].en} voice`, { pt: `Ouvir a voz de ${LANG_NAME[lang].pt}`, it: `Ascolta la voce: ${LANG_NAME[lang].it}`, fr: `Écouter la voix : ${LANG_NAME[lang].fr}` })} onPress={() => say(SAMPLE[lang], lang, st)} />
      {list.length > 1 ? <Chip label={L("Otra", "Next")} onPress={next} /> : null}
    </View>
  );
}

const VERSION = pkg.version;

export default function Settings({ navigation }: Props<"Settings">) {
  const { state, st, dispatch, L, setUi, ui } = useApp();
  const { mode } = useShop();
  const p = usePalette();
  const voice = useVoices();
  const [paste, setPaste] = useState("");
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  /** Una copia ya leída, a la espera de un sí: sustituye a todo lo que hay. */
  const [pending, setPending] = useState<AppState | null>(null);
  const [consent, setConsent] = useState(false);
  useEffect(() => { if (mode === "ads") canChangeConsent().then(setConsent).catch(() => undefined); }, [mode]);
  const set = (patch: Partial<typeof st>) => dispatch({ type: "settings", patch });
  const mute = st.learning.filter((l) => !voice(l));
  const toggle = (l: Lang) => {
    if (st.learning.includes(l)) { if (st.learning.length > 1) set({ learning: st.learning.filter((x) => x !== l) }); }
    else set({ learning: [...st.learning, l], knows: st.knows.filter((x) => x !== l) });
  };
  const pick = (x: AppState) => { setPending(x); setNote(""); };
  const restore = (raw: string) => {
    const ok = parseBackup(raw.trim());
    if (ok) pick(ok);
    else setNote(L("Eso no es una copia de RomanicaLang, o está incompleta. Tu progreso sigue como estaba.", "That isn't a RomanicaLang backup, or it's incomplete. Your progress is unchanged."));
  };
  return (
    <Screen title={L("Ajustes", "Settings")} onBack={navigation.goBack}>
      {mode === "paid" ? null : <Button quiet label={mode === "ads" ? L("Quitar los anuncios", "Remove the ads") : L("Abrir de A2 a B2", "Open A2 to B2")} onPress={() => navigation.navigate("Paywall")} />}
      {canRemind ? (
        <View style={{ gap: 10 }}>
          <Txt k="sub">{L("Recordatorio diario", "Daily reminder")}</Txt>
          <RemindCard settings />
        </View>
      ) : null}
      <Group title={L("Idioma de la app", "App language")}>
        {UI_LANGS.map((x) => <Chip key={x} label={UI_NAME[x]} on={ui === x} onPress={() => setUi(x)} />)}
      </Group>
      <Group title={L("Lenguas que aprendes, en orden", "Languages you're learning, in order")} help={L("Para cambiar el orden, quítalas y vuelve a tocarlas. Tu progreso se conserva.", "To reorder, remove them and tap again. Your progress is kept.")}>
        {[...st.learning, ...LANGS.filter((l) => !st.learning.includes(l))].map((l) => <Chip key={l} lang={l} on={st.learning.includes(l)} label={st.learning.includes(l) ? `${st.learning.indexOf(l) + 1}  ${LANG_NAME[l].own}` : LANG_NAME[l].own} onPress={() => toggle(l)} />)}
      </Group>
      <Group title={L("Palabras nuevas al día", "New words a day")} help={L("Son las de las lecciones. En los mazos eliges tú cuántas estrenar cada vez.", "These come from the lessons. In decks you choose how many to start each time.")}>
        {[5, 8, 15, 25].map((n) => <Chip key={n} label={String(n)} on={st.dailyNew === n} onPress={() => set({ dailyNew: n })} />)}
      </Group>
      {st.learning.includes("pt") || st.knows.includes("pt") ? (
        <Group title={L("Portugués", "Portuguese")} help={L("Cambia la voz y palabras como trem y comboio. Las frases y la gramática siguen el uso de Brasil.", "Changes the voice and words like trem and comboio. Sentences and grammar follow Brazilian usage.")}>
          <Chip label={L("De Brasil", "Brazil")} on={st.ptVariant === "BR"} onPress={() => set({ ptVariant: "BR" })} />
          <Chip label={L("De Portugal", "Portugal")} on={st.ptVariant === "PT"} onPress={() => set({ ptVariant: "PT" })} />
        </Group>
      ) : null}
      <Group title={L("Voz", "Voice")} help={mute.length ? L(`Tu aparato no tiene voz para ${mute.map((l) => LANG_NAME[l].es).join(", ")}. Puedes instalarla en los ajustes de texto a voz del teléfono.`, `Your device has no voice for ${mute.map((l) => LANG_NAME[l].en).join(", ")}. You can install one in your phone's text-to-speech settings.`, { pt: `Seu aparelho não tem voz para ${mute.map((l) => LANG_NAME[l].pt).join(", ")}. Dá para instalar nos ajustes de texto para fala do celular.`, it: `Il tuo dispositivo non ha una voce per: ${mute.map((l) => LANG_NAME[l].it).join(", ")}. Puoi installarla nelle impostazioni di sintesi vocale del telefono.`, fr: `Ton appareil n'a pas de voix pour : ${mute.map((l) => LANG_NAME[l].fr).join(", ")}. Tu peux l'installer dans les réglages de synthèse vocale du téléphone.` }) : undefined}>
        <Chip label={L("Sonar al responder", "Speak after answering")} on={st.autoplay} onPress={() => set({ autoplay: true })} />
        <Chip label={L("Solo si la toco", "Only when tapped")} on={!st.autoplay} onPress={() => set({ autoplay: false })} />
      </Group>
      {LANGS.some((l) => voice(l)) ? (
        <Group title={L("Qué voz lee cada lengua", "Which voice reads each language")} help={L("Son las de tu teléfono. Si una te suena rara, prueba otra. Para añadir más, instálalas en sus ajustes de texto a voz.", "They're your phone's. If one sounds off, try another. To add more, install them in its text-to-speech settings.")}>
          {LANGS.map((l) => <VoiceRow key={l} lang={l} />)}
        </Group>
      ) : null}
      <Group title={L("Al grabarte", "When you record yourself")} help={L("Si tu teléfono sabe reconocer esa lengua sin conexión, te dice qué palabras entendió. No es una nota de acento, y a veces se equivoca.", "If your phone can recognize that language offline, it tells you which words it understood. It isn't a grade for your accent, and sometimes it's wrong.")}>
        <Chip label={L("Decirme qué se entendió", "Tell me what came through")} on={st.marks} onPress={() => set({ marks: true })} />
        <Chip label={L("Solo compararme de oído", "Just compare by ear")} on={!st.marks} onPress={() => set({ marks: false })} />
      </Group>

      <Disclosure label={L("Avanzado", "Advanced")}>
        {st.learning.length > 1 ? (
          <Group title={L("Cómo combinarlas", "How to combine them")} help={L("Escalonadas, cada lengua va dos lecciones por detrás de la anterior. Aprender a la vez dos palabras casi iguales hace que se estorben.", "Staggered, each language runs two lessons behind the one before. Learning two near-identical words at once makes them get in each other's way.")}>
            <Chip label={L("Escalonadas", "Staggered")} on={st.staggered} onPress={() => set({ staggered: true })} />
            <Chip label={L("Todas a la vez", "All at once")} on={!st.staggered} onPress={() => set({ staggered: false })} />
          </Group>
        ) : null}
        <Group title={L("Cuánto quieres recordar", "How much you want to remember")} help={L("Es la probabilidad de acertar cuando una tarjeta vuelve. Subir de 90 a 95 % trae muchos más repasos para ganar poco.", "The chance of getting a card right when it comes back. Going from 90 to 95% brings many more reviews for a small gain.")}>
          {RETENTION.map((n) => <Chip key={n} label={`${Math.round(n * 100)} %`} on={st.retention === n} onPress={() => set({ retention: n })} />)}
        </Group>
      </Disclosure>

      <View style={{ gap: 12, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
        <Txt k="sub">{L("Copia de seguridad", "Backup")}</Txt>
        <Txt k="small" soft>{L("Tu progreso se guarda automáticamente en este teléfono, y la app aparta además una copia al día. Por si lo pierdes o lo cambias, ten también una fuera: guárdala en Drive o envíatela.", "Your progress is saved automatically on this phone, and the app also sets a copy aside every day. In case you lose or switch phones, keep one elsewhere too: save it to Drive or send it to yourself.")}{state.mine.some((d) => d.cards.some((c) => c.audio || c.exampleAudio || c.image)) ? L(" Lleva tus mazos de Anki, pero no sus audios ni sus imágenes: en el otro aparato, vuelve a traer el archivo.", " It includes your Anki decks but not their audio or images: on the other device, bring the file in again.") : ""}</Txt>
        <Button quiet label={L("Guardar una copia en un archivo", "Save a backup file")} onPress={() => {
          saveText(`romanicalang-${dayKey()}.json`, backup(state), "application/json")
            .then((ok) => { if (ok) set({ copied: dayKey() }); setNote(ok ? L("Si la guardaste o la enviaste, ya está a salvo. Si cerraste el menú sin elegir, no se guardó nada.", "If you saved or sent it, you're covered. If you closed the menu without choosing, nothing was saved.") : L("Este aparato no deja compartir archivos.", "This device can't share files.")); })
            .catch(() => setNote(L("No se pudo crear la copia.", "Couldn't create the backup.")));
        }} />
        <Txt k="small" soft>{st.copied ? L(`La última la guardaste el ${dayName(st.copied, ui)}.`, `You last saved one on ${dayName(st.copied, ui)}.`, { pt: `Você guardou a última em ${dayName(st.copied, ui)}.`, it: `L'ultima l'hai salvata: ${dayName(st.copied, ui)}.`, fr: `La dernière date du ${dayName(st.copied, ui)}.` }) : L("Todavía no has guardado ninguna.", "You haven't saved one yet.")}</Txt>
        <CopyPicker quiet onPick={pick} />
        <Disclosure label={L("Como texto, sin archivo", "As text, without a file")}>
          <Button quiet label={L("Copiar mi progreso como texto", "Copy my progress as text")} onPress={() => {
            Clipboard.setStringAsync(backup(state))
              .then(() => setNote(L("Copiado. Pégalo en una nota o envíatelo.", "Copied. Paste it into a note or send it to yourself.")))
              .catch(() => setNote(L("No se pudo copiar en este aparato.", "Couldn't copy on this device.")));
          }} />
          <TextInput value={paste} onChangeText={setPaste} multiline placeholder={L("Pega aquí una copia", "Paste a backup here")} placeholderTextColor={p.soft} accessibilityLabel={L("Copia de seguridad", "Backup")}
            style={{ borderWidth: 1.5, borderColor: p.line, borderRadius: 10, padding: 12, minHeight: 64, maxHeight: 120, fontFamily: F.body, fontSize: 16, color: p.ink }} />
          {paste.trim() && !pending ? (
            <Button quiet label={L("Recuperar esta copia", "Restore this backup")} onPress={() => restore(paste)} />
          ) : null}
        </Disclosure>
        {pending ? (
          <View style={{ gap: 10 }}>
            <Txt>{L(`Tarjetas en esa copia: ${Object.keys(pending.cards).length}. Días de estudio: ${Object.keys(pending.days).length}. Sustituye a lo que tienes ahora aquí.`, `Cards in that backup: ${Object.keys(pending.cards).length}. Days of study: ${Object.keys(pending.days).length}. It replaces what you have here now.`, { pt: `Cartões nessa cópia: ${Object.keys(pending.cards).length}. Dias de estudo: ${Object.keys(pending.days).length}. Ela substitui o que você tem aqui agora.`, it: `Schede in quella copia: ${Object.keys(pending.cards).length}. Giorni di studio: ${Object.keys(pending.days).length}. Sostituisce quello che hai qui adesso.`, fr: `Cartes dans cette copie : ${Object.keys(pending.cards).length}. Jours d'étude : ${Object.keys(pending.days).length}. Elle remplace ce que tu as ici maintenant.` })}</Txt>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button quiet style={{ flex: 1 }} label={L("Cancelar", "Cancel")} onPress={() => setPending(null)} />
              <Button style={{ flex: 1 }} label={L("Sustituir", "Replace")} onPress={() => { void keepCopy(state, true).catch(() => undefined); dispatch({ type: "load", state: pending }); forgetPaused(); setPending(null); setPaste(""); setNote(L("Progreso recuperado.", "Progress restored.")); }} />
            </View>
          </View>
        ) : null}
        {note ? <Txt k="small" accessibilityLiveRegion="polite">{note}</Txt> : null}
      </View>

      <View style={{ gap: 12, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
        {sure ? (
          <>
            <Txt>{L("Se borran tus tarjetas, tu racha y lo guardado. Durante unos días puedes volver atrás con la copia automática de hoy, aquí mismo.", "This deletes your cards, your streak and everything saved. For a few days you can go back with today's automatic copy, right here.")}</Txt>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button quiet style={{ flex: 1 }} label={L("Cancelar", "Cancel")} onPress={() => setSure(false)} />
              <Button style={{ flex: 1 }} label={L("Borrar todo", "Delete everything")} onPress={() => { void keepCopy(state, true).catch(() => undefined); dispatch({ type: "reset" }); forgetPaused(); planReminders(EMPTY).catch(() => undefined); dropMedia().catch(() => undefined); }} />
            </View>
          </>
        ) : (
          <Button quiet label={L("Empezar de cero", "Start over")} onPress={() => setSure(true)} />
        )}
      </View>

      <View style={{ gap: 8, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
        <Txt k="sub">{L("Privacidad", "Privacy")}</Txt>
        <Txt k="small" soft>{L("RomanicaLang no tiene cuentas ni envía a ningún sitio lo que estudias. Lo que te grabas se comprueba dentro del teléfono y se borra al salir de la pantalla. La compra la gestiona la tienda de tu teléfono. Si eliges seguir gratis con anuncios, los pone Google, que recibe datos del teléfono como la dirección IP y un identificador; si no, no se activan. Si tienes activada la copia de seguridad del sistema, se guarda una en tu propia cuenta.", "RomanicaLang has no accounts and doesn't send what you study anywhere. Recordings you make of yourself are checked on the phone and deleted when you leave the screen. Purchases are handled by your phone's store. If you choose to go on for free with ads, they come from Google, which receives phone data such as the IP address and an identifier; otherwise they're never turned on. If your system backup is on, a copy is kept in your own account.")}</Txt>
        {consent ? <Button quiet label={L("Opciones de privacidad de los anuncios", "Ad privacy options")} onPress={() => void changeConsent().catch(() => undefined)} /> : null}
        <Txt k="sub" style={{ marginTop: 8 }}>{L("Con ayuda de", "With help from")}</Txt>
        <Txt k="small" soft>{L("El calendario de repasos es FSRS, de Open Spaced Repetition (licencia MIT). La letra es Sofia Sans, de Lettersoup (SIL OFL 1.1). La voz es la de tu aparato. Los mazos siguen el método que popularizó Anki, pero la app no tiene relación con Anki.", "The review schedule is FSRS, by Open Spaced Repetition (MIT license). The typeface is Sofia Sans, by Lettersoup (SIL OFL 1.1). The voice is your device's. Decks follow the method Anki made popular, but the app isn't affiliated with Anki.")}</Txt>
        <Txt k="small" soft>RomanicaLang {VERSION}{mode === "paid" ? L(", completa", ", full version") : mode === "ads" ? L(", con anuncios", ", with ads") : ""}</Txt>
      </View>
    </Screen>
  );
}
