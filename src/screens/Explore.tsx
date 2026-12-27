import { useNavigation } from "@react-navigation/native";
import React from "react";
import { View } from "react-native";
import { DIALOGUES, EXAMS, FALSE_FRIENDS, VERBS, WORDS } from "../content";
import { LinkRow, Screen, Txt } from "../ui/kit";
import { useApp } from "../ui/store";

export default function Explore() {
  const nav = useNavigation();
  const { L, st, state } = useApp();
  const friends = FALSE_FRIENDS.filter((f) => st.learning.includes(f.lang)).length;
  return (
    <Screen title={L("Explorar", "Explore")}>
      <View>
        <LinkRow title={L("Diccionario", "Dictionary")} detail={L(`${WORDS.length} palabras en las cuatro lenguas`, `${WORDS.length} words in all four languages`)} onPress={() => nav.navigate("Dictionary")} />
        <LinkRow title={L("Verbos", "Verbs")} detail={L(`${VERBS.length} verbos, seis tiempos, lado a lado`, `${VERBS.length} verbs, six tenses, side by side`)} onPress={() => nav.navigate("Verbs")} />
        <LinkRow title={L("Diálogos", "Dialogues")} detail={L(`${DIALOGUES.length} conversaciones para leer y oír`, `${DIALOGUES.length} conversations to read and hear`)} onPress={() => nav.navigate("Dialogues")} />
        <LinkRow title={L("Guardado", "Saved")} detail={state.saved.length ? L(`${state.saved.length} cosas`, `${state.saved.length} items`) : L("Toca la estrella en cualquier palabra o puente", "Tap the star on any word or bridge")} onPress={() => nav.navigate("Dictionary", { saved: true })} />
      </View>
      <Txt k="head" style={{ marginTop: 16 }}>{L("Juegos", "Games")}</Txt>
      <View style={{ marginTop: -8 }}>
        <LinkRow title={L("¿Qué lengua es?", "Which language is it?")} detail={L("Doce palabras. Entrena el oído para no mezclar", "Twelve words. Trains you not to mix them up")} onPress={() => nav.navigate("Session", { mode: "which" })} />
        {friends ? <LinkRow title={L("Falsos amigos", "False friends")} detail={L("Burro no es lo que crees", "Burro isn't what you think")} onPress={() => nav.navigate("FalseFriends")} /> : null}
      </View>
      <Txt k="head" style={{ marginTop: 16 }}>{L("Certificarte", "Getting certified")}</Txt>
      <View style={{ marginTop: -8 }}>
        <LinkRow title={L("Exámenes oficiales", "Official exams")} detail={EXAMS.map((e) => e.name).slice(0, 5).join(", ") + "…"} onPress={() => nav.navigate("Exams")} />
      </View>
    </Screen>
  );
}
