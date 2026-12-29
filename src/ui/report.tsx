import React from "react";
import { Linking, Share } from "react-native";
import pkg from "../../package.json";
import { CONTACT } from "../config";
import type { Lang } from "../core/types";
import { Txt } from "./kit";
import { useApp } from "./store";
import { LANG_NAME } from "./theme";

/**
 * Avisar de una frase que suena mal. Sin servidor: abre el correo si hay
 * dirección en src/config.ts y, si no, el menú de compartir.
 */
export function Report({ text, lang, where }: { text: string; lang: Lang; /** Dónde salió, para encontrarla. */ where: string }) {
  const { L, ui } = useApp();
  const send = () => {
    const body = L(
      `Esta frase me suena mal en ${LANG_NAME[lang].es}:\n\n${text}\n\nYo diría: \n\n(RomanicaLang ${pkg.version}, ${where})`,
      `This sentence sounds off to me in ${LANG_NAME[lang].en}:\n\n${text}\n\nI'd say: \n\n(RomanicaLang ${pkg.version}, ${where})`, { pt: `Esta frase me soa mal em ${LANG_NAME[lang].pt}:\n\n${text}\n\nEu diria: \n\n(RomanicaLang ${pkg.version}, ${where})`, it: `Questa frase mi suona male in ${LANG_NAME[lang].it}:\n\n${text}\n\nIo direi: \n\n(RomanicaLang ${pkg.version}, ${where})`, fr: `Cette phrase me semble bizarre en ${LANG_NAME[lang].fr} :\n\n${text}\n\nJe dirais : \n\n(RomanicaLang ${pkg.version}, ${where})` }
    );
    const subject = `RomanicaLang: ${LANG_NAME[lang][ui]}`;
    void (CONTACT ? Linking.openURL(`mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`) : Share.share({ message: body, title: subject })).catch(() => undefined);
  };
  return (
    <Txt k="small" soft accessibilityRole="button" onPress={send} style={{ textDecorationLine: "underline", paddingVertical: 10, alignSelf: "flex-start" }}>
      {L("¿Suena raro? Avisa", "Sounds off? Tell us")}
    </Txt>
  );
}
