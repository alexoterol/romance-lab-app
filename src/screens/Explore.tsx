import { useNavigation } from "@react-navigation/native";
import React from "react";
import { View } from "react-native";
import { bridges, DIALOGUES, EXAMS, FALSE_FRIENDS, GUIDES, IDIOMS, READINGS, VERBS, WORDS } from "../content";
import { LinkRow, Screen, Txt } from "../ui/kit";
import { useApp } from "../ui/store";

const Shelf = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={{ marginBottom: 12 }}>
    <Txt k="head">{title}</Txt>
    {children}
  </View>
);

export default function Explore() {
  const nav = useNavigation();
  const { L, st, state } = useApp();
  const friends = FALSE_FRIENDS.filter((f) => st.learning.includes(f.lang)).length;
  const memory = GUIDES.filter((g) => g.group === "memory").length;
  return (
    <Screen title={L("Explorar", "Explore")}>
      <Shelf title={L("Lo que tienen en común", "What they share")}>
        <LinkRow title={L("Puentes", "Bridges")} detail={L(`${bridges.length} reglas que convierten una lengua en otra`, `${bridges.length} rules that turn one language into another`, { pt: `${bridges.length} regras que transformam uma língua em outra`, it: `${bridges.length} regole che trasformano una lingua in un'altra`, fr: `${bridges.length} règles qui changent une langue en une autre` })} onPress={() => nav.navigate("Bridges")} />
        <LinkRow title={L("Descifra", "Decipher")} detail={L("Una frase al día, sin diccionario", "A sentence a day, no dictionary")} onPress={() => nav.navigate("Decipher")} />
        <LinkRow title={L("Expresiones", "Expressions")} detail={L(`${IDIOMS.length} ideas, cuatro imágenes cada una`, `${IDIOMS.length} ideas, four images each`, { pt: `${IDIOMS.length} ideias, quatro imagens cada uma`, it: `${IDIOMS.length} idee, quattro immagini ognuna`, fr: `${IDIOMS.length} idées, quatre images chacune` })} onPress={() => nav.navigate("Expressions")} />
        {friends ? <LinkRow title={L("Falsos amigos", "False friends")} detail={L("Burro no es lo que crees", "Burro isn't what you think")} onPress={() => nav.navigate("FalseFriends")} /> : null}
        <LinkRow title={L("¿Qué lengua es?", "Which language is it?")} detail={L("Doce palabras, para no mezclarlas", "Twelve words, so you don't mix them up")} onPress={() => nav.navigate("Session", { mode: "which" })} />
      </Shelf>
      <Shelf title={L("Leer, oír y hablar", "Read, hear and speak")}>
        <LinkRow title={L("Lecturas", "Readings")} detail={L(`${READINGS.length} textos de A1 a B2, con dictado`, `${READINGS.length} texts from A1 to B2, with dictation`, { pt: `${READINGS.length} textos do A1 ao B2, com ditado`, it: `${READINGS.length} testi dall'A1 al B2, con dettato`, fr: `${READINGS.length} textes du A1 au B2, avec dictée` })} onPress={() => nav.navigate("Readings")} />
        <LinkRow title={L("Diálogos", "Dialogues")} detail={L(`${DIALOGUES.length} conversaciones para oír e interpretar`, `${DIALOGUES.length} conversations to hear and act out`, { pt: `${DIALOGUES.length} conversas para ouvir e interpretar`, it: `${DIALOGUES.length} conversazioni da ascoltare e recitare`, fr: `${DIALOGUES.length} conversations à écouter et à jouer` })} onPress={() => nav.navigate("Dialogues")} />
        <LinkRow title={L("En voz alta", "Out loud")} detail={L("Di las frases que ya has estudiado", "Say the sentences you've already studied")} onPress={() => nav.navigate("Aloud")} />
        <LinkRow title={L("Cómo suenan", "How they sound")} detail={L("De la letra al sonido, con palabras para oír", "From letter to sound, with words to listen to")} onPress={() => nav.navigate("Guides", { group: "sounds" })} />
      </Shelf>
      <Shelf title={L("Consultar", "Look up")}>
        <LinkRow title={L("Diccionario", "Dictionary")} detail={L(`${WORDS.length} palabras en las cuatro lenguas`, `${WORDS.length} words in all four languages`, { pt: `${WORDS.length} palavras nas quatro línguas`, it: `${WORDS.length} parole nelle quattro lingue`, fr: `${WORDS.length} mots dans les quatre langues` })} onPress={() => nav.navigate("Dictionary")} />
        <LinkRow title={L("Verbos", "Verbs")} detail={L(`${VERBS.length} verbos, seis tiempos, lado a lado`, `${VERBS.length} verbs, six tenses, side by side`, { pt: `${VERBS.length} verbos, seis tempos, lado a lado`, it: `${VERBS.length} verbi, sei tempi, fianco a fianco`, fr: `${VERBS.length} verbes, six temps, côte à côte` })} onPress={() => nav.navigate("Verbs")} />
        {state.saved.length ? <LinkRow title={L("Guardado", "Saved")} detail={L(`${state.saved.length} ${state.saved.length === 1 ? "cosa" : "cosas"}`, `${state.saved.length} ${state.saved.length === 1 ? "item" : "items"}`, { pt: `${state.saved.length} ${state.saved.length === 1 ? "coisa" : "coisas"}`, it: `${state.saved.length} ${state.saved.length === 1 ? "cosa" : "cose"}`, fr: `${state.saved.length} ${state.saved.length === 1 ? "élément" : "éléments"}` })} onPress={() => nav.navigate("Dictionary", { saved: true })} /> : null}
      </Shelf>
      <Shelf title={L("Para saber más", "Going further")}>
        <LinkRow title={L("Taller de memoria", "Memory workshop")} detail={L(`${memory} técnicas para que las palabras se queden`, `${memory} techniques to make words stay`, { pt: `${memory} técnicas para as palavras ficarem`, it: `${memory} tecniche perché le parole restino`, fr: `${memory} techniques pour que les mots restent` })} onPress={() => nav.navigate("Guides", { group: "memory" })} />
        <LinkRow title={L("De dónde vienen", "Where they come from")} detail={L("Una lengua que se partió en cuatro", "One language that split in four")} onPress={() => nav.navigate("Guide", { id: "historia" })} />
        <LinkRow title={L("Exámenes oficiales", "Official exams")} detail={EXAMS.map((e) => e.name).slice(0, 5).join(", ") + "…"} onPress={() => nav.navigate("Exams")} />
      </Shelf>
    </Screen>
  );
}
