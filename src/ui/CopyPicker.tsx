import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { parseBackup, type AppState } from "../core/state";
import { copyDays, readCopy } from "./copies";
import { dayName } from "./dayName";
import { openText } from "./files";
import { Button, Txt } from "./kit";
import { useApp } from "./store";

/** De dónde recuperar el progreso: un archivo guardado o las copias automáticas de los últimos días. */
export function CopyPicker({ onPick, quiet }: { onPick: (s: AppState) => void; quiet?: boolean }) {
  const { L, ui } = useApp();
  const [days, setDays] = useState<string[]>([]);
  const [bad, setBad] = useState(false);
  useEffect(() => { copyDays().then(setDays).catch(() => undefined); }, []);
  const take = (get: () => Promise<AppState | null | undefined>) => {
    setBad(false);
    // Undefined: se cerró el selector sin elegir nada.
    get().then((s) => { if (s) onPick(s); else if (s === null) setBad(true); }).catch(() => setBad(true));
  };
  return (
    <View style={{ gap: 12 }}>
      <Button quiet={quiet} label={L("Abrir una copia guardada", "Open a saved backup")} onPress={() => take(async () => { const f = await openText(); return f ? parseBackup(f.text.trim()) : undefined; })} />
      {days.map((day) => <Button key={day} quiet label={L(`Copia automática del ${dayName(day, ui)}`, `Automatic copy from ${dayName(day, ui)}`, { pt: `Cópia automática de ${dayName(day, ui)}`, it: `Copia automatica: ${dayName(day, ui)}`, fr: `Copie automatique du ${dayName(day, ui)}` })} onPress={() => take(() => readCopy(day))} />)}
      {bad ? <Txt k="small" accessibilityLiveRegion="polite">{L("Eso no es una copia de RomanicaLang, o está incompleta. Tu progreso sigue como estaba.", "That isn't a RomanicaLang backup, or it's incomplete. Your progress is unchanged.")}</Txt> : null}
    </View>
  );
}
