import React, { useEffect, useState } from "react";
import { BackHandler, Pressable, Text, View } from "react-native";
import { bridgesById, wordsById } from "../content";
import { LANGS, UI_LANGS, type Lang, type UiLang } from "../core/types";
import { Options, type Picked } from "../ui/answer";
import { CopyPicker } from "../ui/CopyPicker";
import { Disclosure } from "../ui/deep";
import { Button, Choice, Icon, s, Screen, Txt, WordWall } from "../ui/kit";
import { say } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, LANG_NAME, UI_NAME, usePalette } from "../ui/theme";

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

/** En qué lengua quieres la app. Va lo primero, para que se entienda todo lo demás. */
function UiPicker({ onPick }: { onPick: (x: UiLang) => void }) {
  const { ui } = useApp();
  const p = usePalette();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 8 }}>
      {UI_LANGS.map((x) => (
        <Pressable key={x} accessibilityRole="radio" accessibilityState={{ checked: x === ui }} accessibilityLabel={UI_NAME[x]} onPress={() => onPick(x)} style={{ minHeight: 44, justifyContent: "center" }}>
          <Text style={{ fontFamily: x === ui ? F.bold : F.body, fontSize: 15, lineHeight: 22, color: x === ui ? p.ink : p.soft, borderBottomWidth: 2, borderBottomColor: x === ui ? p.ink : "transparent" }}>{UI_NAME[x]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Noche, y la apuesta de después: la misma regla en otra palabra. Quien ya habla italiano la hace en español. */
const NIGHT = wordsById.get("noche")!;
const RULE = bridgesById.get("ct")!;

export default function Welcome() {
  const { dispatch, L, T, ui, st, setUi } = useApp();
  const p = usePalette();
  const [step, setStep] = useState(0);
  const [bet, setBet] = useState<Picked | null>(null);
  const [knows, setKnows] = useState<Lang[]>(LANGS.filter((l) => l === ui));
  const [learning, setLearning] = useState<Lang[]>([]);
  const [daily, setDaily] = useState(8);
  const toggle = (list: Lang[], set: (l: Lang[]) => void, l: Lang) => set(list.includes(l) ? list.filter((x) => x !== l) : [...list, l]);
  const open = LANGS.filter((l) => !knows.includes(l));
  const guess: { word: string; lang: Lang } = ui === "it" ? { word: "ocho", lang: "es" } : { word: "otto", lang: "it" };

  // El botón «atrás» de Android vuelve al paso anterior en vez de cerrar la app.
  useEffect(() => {
    if (!step) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { setStep(step - 1); return true; });
    return () => sub.remove();
  }, [step]);

  if (step === 0)
    return (
      <Screen
        hero={
          <>
            <View style={[s.column, { gap: 8, paddingTop: 8, paddingBottom: 20 }]}>
              <UiPicker onPick={(x) => { setUi(x); setKnows(LANGS.filter((l) => l === x)); setBet(null); }} />
              <Txt k="title">{L("No son cuatro palabras. Es una regla.", "They aren't four words. They're one rule.")}</Txt>
              <Txt soft>{L("RomanicaLang te enseña las lenguas romances por lo que ya sabes.", "RomanicaLang teaches you the Romance languages as one system.")}</Txt>
            </View>
            <WordWall word={NIGHT} bridge={RULE} size={34} slim />
          </>
        }
        footer={<Button label={bet ? L("Elegir mis lenguas", "Pick my languages") : L("Saltar la apuesta", "Skip the guess")} onPress={() => setStep(1)} />}
      >
        <View style={{ gap: 12, marginTop: 20 }}>
          <Txt k="sub" style={{ fontSize: 19, lineHeight: 26 }}>{L("Si noche es notte, ¿cómo será ocho en italiano?", "If Spanish noche is Italian notte, what's Spanish ocho in Italian?")}</Txt>
          <Options row items={["octo", guess.word, "oche"]} answer={guess.word} result={bet} onPick={(o) => { setBet({ right: o === guess.word, said: o }); say(guess.word, guess.lang, st); }} />
          {bet ? (
            <Txt accessibilityLiveRegion="polite">
              {bet.right ? L("Acabas de decir una palabra en italiano sin haberla estudiado. ", "You just produced an Italian word you'd never studied. ") : L("Es otto: la ch de noche pasa a tt. ", "It's otto: the ch in noche turns into tt. ")}
              {T(RULE.text)}
            </Txt>
          ) : null}
        </View>
        <Disclosure label={L("Ya la usaba en otro teléfono", "I used it on another phone")}>
          <CopyPicker quiet onPick={(x) => dispatch({ type: "load", state: x })} />
        </Disclosure>
      </Screen>
    );

  if (step === 1)
    return (
      <Screen
        title={L("¿Cuáles ya hablas?", "Which do you already speak?")}
        onBack={() => setStep(0)}
        hero={<>{LANGS.map((l) => <Pick key={l} lang={l} on={knows.includes(l)} onPress={() => toggle(knows, setKnows, l)} />)}</>}
        footer={
          <Button
            label={knows.length ? L("Continuar", "Continue") : L("Ninguna, continuar", "None, continue")}
            disabled={knows.length === 4}
            onPress={() => { setLearning((x) => x.filter((l) => !knows.includes(l))); setStep(2); }}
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

  if (step === 2)
    return (
      <Screen
        title={L("¿Cuáles quieres aprender?", "Which do you want to learn?")}
        onBack={() => setStep(1)}
        hero={<>{open.map((l) => <Pick key={l} lang={l} on={learning.includes(l)} mark={learning.indexOf(l) + 1} onPress={() => { if (!learning.includes(l)) say(HELLO[l], l, st); toggle(learning, setLearning, l); }} />)}</>}
        footer={<Button label={L("Continuar", "Continue")} disabled={!learning.length} onPress={() => setStep(3)} />}
      >
        <Txt soft style={{ marginTop: 16 }}>
          {learning.length > 1
            ? L("La primera va por delante y las demás se suman poco a poco, para que no se te mezclen.", "The first one leads and the others join in gradually, so they don't blur together.")
            : L("Una o varias. Tócalas en el orden en que más te importan.", "One or several. Tap them in order of importance.")}
        </Txt>
      </Screen>
    );

  return (
    <Screen
      title={L("¿Cuánto tiempo al día?", "How much time a day?")}
      onBack={() => setStep(2)}
      footer={
        <Button
          label={L("Empezar", "Start")}
          onPress={() => dispatch({ type: "settings", patch: { ui, knows, learning, dailyNew: daily, staggered: true } })}
        />
      }
    >
      <View accessibilityRole="radiogroup" style={{ gap: 12 }}>
        <Choice on={daily === 5} onPress={() => setDaily(5)} title={L("Unos 8 minutos", "About 8 minutes")} detail={L("5 palabras nuevas. Cabe hasta en un mal día", "5 new words. Fits even on a bad day")} />
        <Choice on={daily === 8} onPress={() => setDaily(8)} title={L("Unos 12 minutos", "About 12 minutes")} detail={L("8 palabras nuevas. Un buen ritmo para casi todo el mundo", "8 new words. A good pace for most people")} />
        <Choice on={daily === 15} onPress={() => setDaily(15)} title={L("20 minutos o más", "20 minutes or more")} detail={L("15 palabras nuevas. Los repasos crecen rápido", "15 new words. Reviews pile up quickly")} />
      </View>
      <Txt k="small" soft>{L("Lo cambias cuando quieras en Ajustes.", "You can change this any time in Settings.")}</Txt>
      <View style={{ borderTopWidth: 1, borderTopColor: p.line, paddingTop: 14 }}>
        <Txt k="small" soft>{L("Sin cuenta y sin conexión. Tu progreso se guarda automáticamente en tu teléfono.", "No account and no connection needed. Your progress is saved automatically, on your phone.")}</Txt>
      </View>
    </Screen>
  );
}
