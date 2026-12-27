import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { LANGS, type Lang } from "../core/types";
import { Button, Chip, Icon, s, Screen, Txt } from "../ui/kit";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, usePalette } from "../ui/theme";

const HELLO: Record<Lang, string> = { es: "Hola", pt: "Olá", it: "Ciao", fr: "Salut" };

/** Banda que se elige. El orden de elección se numera cuando importa. */
function Pick({ lang, mark, on, onPress }: { lang: Lang; mark?: number; on: boolean; onPress: () => void }) {
  const c = LANG_COLOR[lang];
  const p = usePalette();
  const { ui } = useApp();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={LANG_NAME[lang][ui]} onPress={onPress}
      style={{ backgroundColor: on ? c.bg : p.sunk }}>
      <View style={[s.column, { flexDirection: "row", alignItems: "center", minHeight: 86 }]}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.sign, fontSize: 38, lineHeight: 42, color: on ? c.fg : p.ink }}>{HELLO[lang]}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 15, lineHeight: 19, color: on ? c.fg : p.soft }}>{LANG_NAME[lang].own}</Text>
        </View>
        {on ? mark ? <Text style={{ fontFamily: F.sign, fontSize: 34, color: c.fg }}>{mark}</Text> : <Icon name="check" size={30} color={c.fg} /> : null}
      </View>
    </Pressable>
  );
}

export default function Welcome() {
  const { dispatch, L, ui, setUi } = useApp();
  const p = usePalette();
  const [step, setStep] = useState(0);
  const [knows, setKnows] = useState<Lang[]>(ui === "es" ? ["es"] : []);
  const [learning, setLearning] = useState<Lang[]>([]);
  const [daily, setDaily] = useState(8);
  const toggle = (list: Lang[], set: (l: Lang[]) => void, l: Lang) => set(list.includes(l) ? list.filter((x) => x !== l) : [...list, l]);
  const open = LANGS.filter((l) => !knows.includes(l));

  if (step === 0)
    return (
      <Screen
        title={L("¿Cuáles ya hablas?", "Which do you already speak?")}
        right={<Chip label={ui === "es" ? "English" : "Español"} onPress={() => setUi(ui === "es" ? "en" : "es")} />}
        hero={<>{LANGS.map((l) => <Pick key={l} lang={l} on={knows.includes(l)} onPress={() => toggle(knows, setKnows, l)} />)}</>}
        footer={
          <Button
            label={knows.length ? L("Continuar", "Continue") : L("Ninguna, continuar", "None, continue")}
            disabled={knows.length === 4}
            onPress={() => { setLearning((x) => x.filter((l) => !knows.includes(l))); setStep(1); }}
          />
        }
      >
        <Txt soft style={{ marginTop: 16 }}>
          {knows.length === 4
            ? L("Ya hablas las cuatro. Deja al menos una sin marcar para aprenderla.", "You speak all four. Leave at least one unmarked to learn it.")
            : L("Lo que ya sabes será tu puente hacia las demás.", "What you already know will be your bridge to the rest.")}
        </Txt>
      </Screen>
    );

  if (step === 1)
    return (
      <Screen
        title={L("¿Cuáles quieres aprender?", "Which do you want to learn?")}
        onBack={() => setStep(0)}
        hero={<>{open.map((l) => <Pick key={l} lang={l} on={learning.includes(l)} mark={learning.indexOf(l) + 1} onPress={() => toggle(learning, setLearning, l)} />)}</>}
        footer={<Button label={L("Continuar", "Continue")} disabled={!learning.length} onPress={() => setStep(2)} />}
      >
        <Txt soft style={{ marginTop: 16 }}>
          {L(
            "Tócalas en el orden en que más te importan. La primera va por delante y las demás la siguen dos lecciones por detrás, para que no se te mezclen.",
            "Tap them in order of importance. The first one leads and the others follow two lessons behind, so they don't blur together."
          )}
        </Txt>
      </Screen>
    );

  return (
    <Screen
      title={L("¿Cuánto al día?", "How much a day?")}
      onBack={() => setStep(1)}
      footer={
        <Button
          label={L("Empezar", "Start")}
          onPress={() => dispatch({ type: "settings", patch: { ui, knows, learning, dailyNew: daily, staggered: true } })}
        />
      }
    >
      {([
        [5, L("5 palabras nuevas", "5 new words"), L("Unos minutos, incluso en días malos", "A few minutes, even on bad days")],
        [8, L("8 palabras nuevas", "8 new words"), L("Un buen ritmo para la mayoría", "A good pace for most people")],
        [15, L("15 palabras nuevas", "15 new words"), L("Los repasos crecen rápido", "Reviews pile up quickly")],
      ] as const).map(([n, a, b]) => (
        <Pressable key={n} accessibilityRole="radio" accessibilityState={{ checked: daily === n }} onPress={() => setDaily(n)}
          style={{ borderWidth: 2, borderColor: daily === n ? p.ink : p.line, borderRadius: 10, padding: 16 }}>
          <Txt k="sub">{a}</Txt>
          <Txt k="small" soft>{b}</Txt>
        </Pressable>
      ))}
      <Txt k="small" soft>{L("Lo puedes cambiar cuando quieras en Ajustes.", "You can change this any time in Settings.")}</Txt>
    </Screen>
  );
}

