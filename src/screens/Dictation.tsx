import React, { useEffect, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { readingsById } from "../content";
import { glossLang, shuffle } from "../core/exercises";
import { dictation } from "../core/text";
import type { Props } from "../Navigation";
import { AfterAd } from "../ui/adBreak";
import { Accents, Ask, Compared } from "../ui/answer";
import { Button, Icon, Screen, Txt } from "../ui/kit";
import { hush, say, useVoices } from "../ui/speech";
import { useApp } from "../ui/store";
import { F, LANG_COLOR, usePalette } from "../ui/theme";

const HOW_MANY = 5;

/** Cinco frases de una lectura, de oído. */
export default function Dictation({ route, navigation }: Props<"Dictation">) {
  const { id, lang } = route.params;
  const { st, L, T, ui, dispatch } = useApp();
  const p = usePalette();
  const voice = useVoices();
  const [list] = useState(() => {
    const all = readingsById.get(id)!.paras.flat().map((x, i) => ({ x, i })).filter(({ x }) => { const n = x[lang].split(/\s+/).length; return n >= 4 && n <= 13 && !/[★☆¶]|\p{Lu}{2,}:/u.test(x[lang]); });
    // En el orden del texto, que ayuda a entender.
    return shuffle(all).slice(0, HOW_MANY).sort((a, b) => a.i - b.i).map(({ x }) => x);
  });
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const x = list[i];
  const known = st.knows.find((l) => l !== lang);
  const clean = (s: string) => s.replace(/^[—«“"\s]+|[»”"\s]+$/g, "");
  const want = x ? clean(x[lang]) : "";
  useEffect(() => { if (want) say(want, lang, st); return () => void hush(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [want]);

  if (!x)
    return (
      <AfterAd>
        <Screen title={L("Dictado terminado", "Dictation complete")} onBack={navigation.goBack} footer={<Button label={L("Listo", "Done")} onPress={navigation.goBack} />}>
          <Txt>{L(`Cazaste ${score.right} de ${score.total} palabras de oído.`, `You caught ${score.right} of ${score.total} words by ear.`, { pt: `Você pegou ${score.right} de ${score.total} palavras de ouvido.`, it: `Hai colto ${score.right} parole su ${score.total} a orecchio.`, fr: `Tu as attrapé ${score.right} mots sur ${score.total} à l'oreille.` })}</Txt>
          <Txt soft>{L("Vuelve a oír el texto entero ahora: lo que antes era un río empieza a tener palabras.", "Play the whole text again now: what used to be a blur starts to have words in it.")}</Txt>
        </Screen>
      </AfterAd>
    );
  if (!voice(lang))
    return <Screen title={L("Hace falta la voz", "This needs the voice")} onBack={navigation.goBack}><Txt>{L("Tu teléfono no tiene voz para esta lengua. Se instala en Ajustes.", "Your phone has no voice for this language. You can install one from Settings.")}</Txt></Screen>;

  const done = shown ? dictation(want, text) : null;
  const check = () => { const d = dictation(want, text); setShown(true); setScore((n) => ({ right: n.right + d.right, total: n.total + d.total })); dispatch({ type: "answer", lang, ok: d.right / d.total >= 0.7 }); };
  return (
    <Screen
      onBack={navigation.goBack}
      right={<Txt soft style={{ paddingTop: 10, paddingRight: 10 }}>{L(`${i + 1} de ${list.length}`, `${i + 1} of ${list.length}`, { pt: `${i + 1} de ${list.length}`, it: `${i + 1} di ${list.length}`, fr: `${i + 1} sur ${list.length}` })}</Txt>}
      footer={done ? <Button label={L("Seguir", "Continue")} onPress={() => { setShown(false); setText(""); setI(i + 1); }} /> : <Button label={text.trim() ? L("Comprobar", "Check") : L("No cazo nada: enséñamela", "Can't catch it: show me")} onPress={check} />}
    >
      <Ask lang={lang} label={L("Escribe lo que oyes", "Write what you hear")} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={L("Oír otra vez", "Hear it again")} onPress={() => say(want, lang, st)} style={{ backgroundColor: LANG_COLOR[lang].bg, borderRadius: 10, padding: 20 }}>
          <Icon name="sound" size={36} color={LANG_COLOR[lang].fg} />
        </Pressable>
        <Button quiet label={L("Despacio", "Slowly")} onPress={() => say(want, lang, st, undefined, true)} />
      </View>
      {done ? (
        <View style={{ gap: 8 }}>
          <Compared words={done.words} />
          <Txt soft>{x[glossLang(lang, known, ui)]}</Txt>
        </View>
      ) : (
        <>
          <TextInput value={text} onChangeText={setText} multiline autoFocus autoCapitalize="none" autoCorrect={false} spellCheck={false} accessibilityLabel={L("Lo que oyes", "What you hear")}
            style={{ borderWidth: 2, borderColor: p.ink, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14, minHeight: 84, textAlignVertical: "top", fontFamily: F.semi, fontSize: 20, lineHeight: 28, color: p.ink }} />
          <Accents lang={lang} onKey={(k) => setText(text + k)} />
        </>
      )}
      <Txt k="small" soft>{T(readingsById.get(id)!.title)}</Txt>
    </Screen>
  );
}
