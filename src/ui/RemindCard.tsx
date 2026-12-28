import React, { useState } from "react";
import { View } from "react-native";
import { Chip, Notice, s, Txt } from "./kit";
import { allowReminders, canRemind, planReminders } from "./remind";
import { useApp } from "./store";
import { usePalette } from "./theme";

const HOURS = [7, 13, 19, 21];
const show = (h: number) => `${h}:00`;

/** Se ofrece al acabar una lección, no al abrir la app, y solo mientras no se haya elegido hora. */
export function RemindCard({ settings }: { settings?: boolean }) {
  const { st, state, dispatch, L } = useApp();
  const p = usePalette();
  const [denied, setDenied] = useState(false);
  const [picked, setPicked] = useState(false);
  if (!canRemind || (!settings && st.remind !== null && !picked)) return null;
  const set = async (h: number | null) => {
    if (h !== null && !(await allowReminders().catch(() => false))) { setDenied(true); return; }
    setDenied(false);
    setPicked(true);
    const remind = h === null ? null : h * 60;
    dispatch({ type: "settings", patch: { remind } });
    planReminders({ ...state, settings: { ...st, remind } }).catch(() => undefined);
  };
  const body = (
    <>
      <View style={s.wrap}>
        {HOURS.map((h) => <Chip key={h} label={show(h)} on={st.remind === h * 60} onPress={() => void set(h)} />)}
        {settings || st.remind !== null ? <Chip label={L("Nunca", "Never")} on={st.remind === null} onPress={() => void set(null)} /> : null}
      </View>
      {denied ? <Notice quiet text={L("El teléfono no deja a RomanicaLang enviar avisos. Se cambia en los ajustes del teléfono, en Notificaciones.", "Your phone doesn't let RomanicaLang send notifications. You can change that in the phone's settings, under Notifications.")} /> : null}
      <Txt k="small" soft>{L("Uno al día con lo que te toca, y ninguno si ya estudiaste. Si faltas una semana, para.", "One a day with what's due, and none if you've already studied. If you're away for a week, it stops.")}</Txt>
    </>
  );
  if (settings) return body;
  return (
    <View style={{ gap: 10, borderTopWidth: 1, borderTopColor: p.line, paddingTop: 16 }}>
      <Txt k="head">{L("¿Te aviso mañana?", "Shall I remind you tomorrow?")}</Txt>
      {body}
    </View>
  );
}
