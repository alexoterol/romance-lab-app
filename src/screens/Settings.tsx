import * as Clipboard from "expo-clipboard";
import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { parseBackup } from "../core/state";
import { LANGS, type Lang } from "../core/types";
import type { Props } from "../Navigation";
import { Button, Chip, s, Screen, Txt } from "../ui/kit";
import { useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_NAME, usePalette } from "../ui/theme";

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

export default function Settings({ navigation }: Props<"Settings">) {
  const { state, st, dispatch, L, setUi, ui } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const [paste, setPaste] = useState("");
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  const set = (patch: Partial<typeof st>) => dispatch({ type: "settings", patch });
  const mute = st.learning.filter((l) => !voice(l));
  const toggle = (l: Lang) => {
    if (st.learning.includes(l)) { if (st.learning.length > 1) set({ learning: st.learning.filter((x) => x !== l) }); }
    else set({ learning: [...st.learning, l], knows: st.knows.filter((x) => x !== l) });
  };
  return (
    <Screen title={L("Ajustes", "Settings")} onBack={navigation.goBack}>
      <Group title={L("Idioma de la app", "App language")}>
        <Chip label="Español" on={ui === "es"} onPress={() => setUi("es")} />
        <Chip label="English" on={ui === "en"} onPress={() => setUi("en")} />
      </Group>
      <Group title={L("Lenguas que aprendes, en orden", "Languages you're learning, in order")} help={L("Para cambiar el orden, quítalas y vuelve a tocarlas. Tu progreso se conserva.", "To reorder, remove them and tap again. Your progress is kept.")}>
        {[...st.learning, ...LANGS.filter((l) => !st.learning.includes(l))].map((l) => <Chip key={l} lang={l} on={st.learning.includes(l)} label={st.learning.includes(l) ? `${st.learning.indexOf(l) + 1}  ${LANG_NAME[l].own}` : LANG_NAME[l].own} onPress={() => toggle(l)} />)}
      </Group>
      {st.learning.length > 1 ? (
        <Group title={L("Cómo combinarlas", "How to combine them")} help={L("Escalonadas, cada lengua va dos lecciones por detrás de la anterior. Aprender a la vez dos palabras casi iguales hace que se estorben.", "Staggered, each language runs two lessons behind the one before. Learning two near-identical words at once makes them get in each other's way.")}>
          <Chip label={L("Escalonadas", "Staggered")} on={st.staggered} onPress={() => set({ staggered: true })} />
          <Chip label={L("Todas a la vez", "All at once")} on={!st.staggered} onPress={() => set({ staggered: false })} />
        </Group>
      ) : null}
      <Group title={L("Palabras nuevas al día", "New words a day")}>
        {[5, 8, 15, 25].map((n) => <Chip key={n} label={String(n)} on={st.dailyNew === n} onPress={() => set({ dailyNew: n })} />)}
      </Group>
      {st.learning.includes("pt") || st.knows.includes("pt") ? (
        <Group title={L("Portugués", "Portuguese")} help={L("Cambia la voz y palabras como trem y comboio. Las frases y la gramática siguen el uso de Brasil.", "Changes the voice and words like trem and comboio. Sentences and grammar follow Brazilian usage.")}>
          <Chip label={L("De Brasil", "Brazil")} on={st.ptVariant === "BR"} onPress={() => set({ ptVariant: "BR" })} />
          <Chip label={L("De Portugal", "Portugal")} on={st.ptVariant === "PT"} onPress={() => set({ ptVariant: "PT" })} />
        </Group>
      ) : null}
      <Group title={L("Voz", "Voice")} help={mute.length ? L(`Tu aparato no tiene voz para ${mute.map((l) => LANG_NAME[l].es).join(", ")}. Puedes instalarla en los ajustes de texto a voz del teléfono.`, `Your device has no voice for ${mute.map((l) => LANG_NAME[l].en).join(", ")}. You can install one in your phone's text-to-speech settings.`) : undefined}>
        <Chip label={L("Sonar al responder", "Speak after answering")} on={st.autoplay} onPress={() => set({ autoplay: true })} />
        <Chip label={L("Solo si la toco", "Only when tapped")} on={!st.autoplay} onPress={() => set({ autoplay: false })} />
      </Group>

      <View style={{ gap: 12, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
        <Txt k="sub">{L("Copia de seguridad", "Backup")}</Txt>
        <Txt k="small" soft>{L("Todo se guarda solo en este aparato. Copia tu progreso y pégalo en otro para seguir allí.", "Everything is stored on this device only. Copy your progress and paste it on another one to carry on there.")}</Txt>
        <Button quiet label={L("Copiar mi progreso", "Copy my progress")} onPress={() => {
          Clipboard.setStringAsync(JSON.stringify(state))
            .then(() => setNote(L("Copiado. Pégalo en una nota o envíatelo.", "Copied. Paste it into a note or send it to yourself.")))
            .catch(() => setNote(L("No se pudo copiar en este aparato.", "Couldn't copy on this device.")));
        }} />
        <TextInput value={paste} onChangeText={setPaste} multiline placeholder={L("Pega aquí una copia", "Paste a backup here")} placeholderTextColor={p.soft} accessibilityLabel={L("Copia de seguridad", "Backup")}
          style={{ borderWidth: 1.5, borderColor: p.line, borderRadius: 10, padding: 12, minHeight: 64, maxHeight: 120, fontFamily: F.body, fontSize: 16, color: p.ink }} />
        {paste.trim() ? (
          <Button quiet label={L("Recuperar esta copia", "Restore this backup")} onPress={() => {
            const ok = parseBackup(paste.trim());
            if (ok) { dispatch({ type: "load", state: ok }); setPaste(""); setNote(L("Progreso recuperado.", "Progress restored.")); }
            else setNote(L("Ese texto no es una copia de Romanica, o está incompleto. Tu progreso sigue como estaba.", "That text isn't a Romanica backup, or it's incomplete. Your progress is unchanged."));
          }} />
        ) : null}
        {note ? <Txt k="small" accessibilityLiveRegion="polite">{note}</Txt> : null}
      </View>

      <View style={{ gap: 12, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
        {sure ? (
          <>
            <Txt>{L("Se borran tus tarjetas, tu racha y lo guardado. No se puede deshacer.", "This deletes your cards, your streak and everything saved. It can't be undone.")}</Txt>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button quiet style={{ flex: 1 }} label={L("Cancelar", "Cancel")} onPress={() => setSure(false)} />
              <Button style={{ flex: 1 }} label={L("Borrar todo", "Delete everything")} onPress={() => dispatch({ type: "reset" })} />
            </View>
          </>
        ) : (
          <Button quiet label={L("Empezar de cero", "Start over")} onPress={() => setSure(true)} />
        )}
      </View>
    </Screen>
  );
}
