import { useNavigation } from "@react-navigation/native";
import React, { useMemo } from "react";
import { Linking, Platform, Pressable, View } from "react-native";
import { bridgesOf, UNITS, WORDS } from "../content";
import { squares } from "../core/decipher";
import { tomorrow } from "../core/remind";
import { atTurn } from "../core/turns";
import { dayKey, streakOf } from "../core/state";
import type { Lang } from "../core/types";
import { Button, Icon, LinkRow, Screen, Tag, Txt, Unsaved, WordWall } from "../ui/kit";
import { turnOn } from "../ui/launch";
import { useShop } from "../ui/shop";
import { useVoices, voicesKnown } from "../ui/speech";
import { useApp } from "../ui/store";
import { LANG_NAME, usePalette } from "../ui/theme";
import { usePlan } from "../ui/usePlan";

/** La palabra de la portada sale de las que tienen un puente de sonido y étimo latino. Cambia cada vez que se abre la app. */
const POOL = WORDS.filter((w) => w.latin && !w.otherOrigin && bridgesOf(w.id).some((b) => b.kind === "sound"));

/** Una línea del plan. Hecha, se marca y se apaga. */
function Item({ done, title, detail, minutes, lang, onPress, locked }: { done: boolean; title: string; detail?: string; minutes?: number; lang?: Lang; onPress?: () => void; locked?: boolean }) {
  const p = usePalette();
  const { L } = useApp();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ checked: done }} accessibilityLabel={`${title}. ${detail ?? ""}`} disabled={!onPress} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: "row", gap: 14, alignItems: "center", minHeight: 64, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: p.line, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: done ? p.ok : p.line, backgroundColor: done ? p.ok : "transparent", alignItems: "center", justifyContent: "center" }}>
        {done ? <Icon name="check" size={18} color={p.bg} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          {lang ? <Tag lang={lang} /> : null}
          <Txt k="sub" soft={done} style={{ flexShrink: 1 }}>{title}</Txt>
        </View>
        {detail ? <Txt k="small" soft>{detail}</Txt> : null}
      </View>
      {locked ? <Icon name="lock" size={20} color={p.soft} /> : done || !minutes ? null : <Txt k="small" soft>{L(`${minutes} min`, `${minutes} min`, { pt: `${minutes} min`, it: `${minutes} min`, fr: `${minutes} min` })}</Txt>}
    </Pressable>
  );
}

export default function Today() {
  const nav = useNavigation();
  const { state, st, L, T, ui } = useApp();
  const { mode } = useShop();
  const plan = usePlan();
  const voice = useVoices();
  const today = dayKey();
  const word = useMemo(() => atTurn(POOL, turnOn(today)), [today]);
  const bridge = bridgesOf(word.id).find((b) => b.kind === "sound")!;
  const { run, used } = streakOf(state.days);
  const fresh = !Object.keys(state.done).length && !state.half.length;
  const { lesson, text, done, left, daily, aloud, said } = plan;
  const marks = state.decoded[today];
  const later = tomorrow(state);

  /** Lenguas sin empezar en las que quizá ya se sabe algo. */
  const unplaced = st.learning.filter((l) => !state.placed[l] && !UNITS.some((u) => state.done[u.id]?.includes(l) || state.half.includes(`${u.id}:${l}`)));
  const mute = voicesKnown() ? st.learning.filter((l) => !voice(l)) : [];

  return (
    <Screen
      hero={
        <View style={{ marginBottom: 20 }}><WordWall word={word} bridge={bridge} size={30} slim /></View>
      }
    >
      <Unsaved />
      <View>
        <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <Txt k="title">{plan.ready ? L("Listo por hoy", "Done for today") : L("Plan de hoy", "Today's plan")}</Txt>
          {!plan.ready && plan.total ? <Txt soft>{L(`${plan.total} minutos`, `${plan.total} minutes`, { pt: `${plan.total} minutos`, it: `${plan.total} minuti`, fr: `${plan.total} minutes` })}</Txt> : null}
        </View>
        {plan.ready ? (
          <Txt soft style={{ marginTop: 4 }}>
            {later ? L(`Mañana ${later === 1 ? "vuelve una tarjeta" : `vuelven ${later} tarjetas`}.`, `${later} ${later === 1 ? "card comes" : "cards come"} back tomorrow.`, { pt: `Amanhã ${later === 1 ? "volta um cartão" : `voltam ${later} cartões`}.`, it: `Domani ${later === 1 ? "torna una scheda" : `tornano ${later} schede`}.`, fr: `Demain, ${later} ${later === 1 ? "carte revient" : "cartes reviennent"}.` }) + " " : ""}
            {run > 1 ? (used ? L(`Llevas ${run} días. El que faltaste corre de nuestra cuenta.`, `That's ${run} days. The one you missed is on us.`, { pt: `Você está há ${run} dias. O que faltou fica por nossa conta.`, it: `Sei a ${run} giorni. Quello che hai saltato lo offriamo noi.`, fr: `Tu en es à ${run} jours. Celui que tu as manqué, c'est pour nous.` }) : L(`Llevas ${run} días seguidos.`, `That's ${run} days in a row.`, { pt: `Você está há ${run} dias seguidos.`, it: `Sei a ${run} giorni di fila.`, fr: `Tu en es à ${run} jours de suite.` })) : ""}
          </Txt>
        ) : null}
        <View style={{ marginTop: 6 }}>
          {left.review || done.includes("review") ? (
            <Item done={!left.review} title={left.review ? plan.label.review : L("Repaso hecho", "Review done")} detail={left.review ? L("Lo que estás a punto de olvidar", "What you're about to forget") : undefined} minutes={plan.minutes.review} onPress={left.review ? plan.goReview : undefined} />
          ) : null}
          {lesson ? (
            <Item done={!left.lesson} lang={lesson.lang} title={T(lesson.unit.title)} minutes={plan.minutes.lesson} onPress={plan.goLesson}
              detail={done.includes("lesson") && !plan.open ? L("Ya hiciste una hoy. Aquí está la siguiente", "You've done one today. Here's the next") : plan.open ? L("La dejaste a medias", "You left it halfway") : plan.behind ? L("Del A1, que sigue gratis", "From A1, which stays free") : lesson.part === 2 ? L("Lección, segunda parte", "Lesson, part two") : L("Lección, primera parte", "Lesson, part one")} />
          ) : plan.locked ? (
            <Item done={false} locked title={L("Terminaste el A1", "You've finished A1")} detail={L("Mira qué viene después", "See what comes next")} onPress={() => nav.navigate("Paywall")} />
          ) : null}
          {text ? (
            <Item done={!left.extra} lang={plan.lang} title={T(text.title)} detail={text.kind === "Reading" ? L("Lectura", "Reading") : L("Diálogo", "Dialogue")} minutes={plan.minutes.extra} onPress={plan.goText} />
          ) : null}
          {aloud && (aloud.due || said) ? (
            <Item done={!!said} lang={aloud.lang} title={L("En voz alta", "Out loud")} minutes={plan.minutes.aloud} onPress={() => nav.navigate("Aloud", { lang: aloud.lang })}
              detail={said ? L(`${said} ${said === 1 ? "frase dicha" : "frases dichas"} hoy`, `${said} ${said === 1 ? "sentence" : "sentences"} said today`, { pt: `${said} ${said === 1 ? "frase dita" : "frases ditas"} hoje`, it: `${said} ${said === 1 ? "frase detta" : "frasi dette"} oggi`, fr: `${said} ${said === 1 ? "phrase dite" : "phrases dites"} aujourd'hui` }) : L(`${aloud.n} ${aloud.n === 1 ? "frase que ya conoces" : "frases que ya conoces"}`, `${aloud.n} ${aloud.n === 1 ? "sentence" : "sentences"} you already know`, { pt: `${aloud.n} ${aloud.n === 1 ? "frase que você já conhece" : "frases que você já conhece"}`, it: `${aloud.n} ${aloud.n === 1 ? "frase che conosci già" : "frasi che conosci già"}`, fr: `${aloud.n} ${aloud.n === 1 ? "phrase que tu connais déjà" : "phrases que tu connais déjà"}` })} />
          ) : null}
          <Item done={!!marks} title={L("Descifra", "Decipher")} minutes={1} onPress={() => nav.navigate("Decipher")}
            detail={marks ? squares(marks) : L(`Una frase en ${LANG_NAME[daily.lang].es}, sin diccionario`, `One sentence in ${LANG_NAME[daily.lang].en}, no dictionary`, { pt: `Uma frase em ${LANG_NAME[daily.lang].pt}, sem dicionário`, it: `Una frase in ${LANG_NAME[daily.lang].it}, senza dizionario`, fr: `Une phrase en ${LANG_NAME[daily.lang].fr}, sans dictionnaire` })} />
        </View>
      </View>
      {plan.next ? <Button label={plan.ready || plan.open ? plan.next.label : L("Empezar", "Start")} onPress={plan.next.go} />
        : !lesson && !plan.locked ? <Txt soft>{L(`Terminaste las ${UNITS.length} unidades. Los repasos mantienen lo aprendido, y las lecturas y los diálogos lo ponen a prueba.`, `You've finished all ${UNITS.length} units. Reviews keep it alive and the readings and dialogues put it to the test.`, { pt: `Você terminou as ${UNITS.length} unidades. As revisões mantêm o que aprendeu, e as leituras e os diálogos põem à prova.`, it: `Hai finito le ${UNITS.length} unità. I ripassi mantengono quello che hai imparato, e le letture e i dialoghi lo mettono alla prova.`, fr: `Tu as fini les ${UNITS.length} unités. Les révisions entretiennent ce que tu sais, et les lectures et les dialogues le mettent à l'épreuve.` })}</Txt> : null}

      {mute.length ? (
        <View style={{ gap: 10 }}>
          <Txt k="head">{L("Falta la voz", "The voice is missing")}</Txt>
          <Txt>{L(`Tu teléfono no tiene instalada la voz de ${mute.map((l) => LANG_NAME[l].es).join(" ni de ")}. Es gratis y se baja una vez.`, `Your phone doesn't have a voice for ${mute.map((l) => LANG_NAME[l].en).join(" or ")}. It's free and downloads once.`, { pt: `Seu celular não tem a voz de ${mute.map((l) => LANG_NAME[l].pt).join(" nem de ")} instalada. É grátis e baixa uma vez só.`, it: `Sul tuo telefono manca la voce di: ${mute.map((l) => LANG_NAME[l].it).join(", ")}. È gratis e si scarica una volta.`, fr: `Il manque une voix sur ton téléphone : ${mute.map((l) => LANG_NAME[l].fr).join(", ")}. C'est gratuit et ça se télécharge une seule fois.` })}</Txt>
          {Platform.OS === "android" ? (
            <Button quiet label={L("Instalar la voz", "Install the voice")} onPress={() => void Linking.sendIntent("com.android.settings.TTS_SETTINGS").catch(() => Linking.openSettings()).catch(() => undefined)} />
          ) : (
            <Txt k="small" soft>{L("Está en los ajustes del sistema, en Accesibilidad, Contenido leído, Voces.", "It's in the system settings, under Accessibility, Spoken Content, Voices.")}</Txt>
          )}
        </View>
      ) : null}

      {unplaced.length ? (
        <View>
          <Txt k="head">{L("¿Ya sabes algo?", "Already know some?")}</Txt>
          {unplaced.map((l) => <LinkRow key={l} left={<Tag lang={l} />} title={L(`Encontrar mi nivel de ${LANG_NAME[l].es}`, `Find my ${LANG_NAME[l].en} level`, { pt: `Encontrar meu nível de ${LANG_NAME[l].pt}`, it: `Trova il mio livello di ${LANG_NAME[l].it}`, fr: `Trouver mon niveau en ${LANG_NAME[l].fr}` })} detail={L("Dos minutos, para no empezar por lo que ya sabes", "Two minutes, so you don't start with what you know")} onPress={() => nav.navigate("Check", { mode: "placement", lang: l })} />)}
        </View>
      ) : null}

      <View style={{ gap: 6 }}>
        <Txt k="head">{L("Una palabra, cuatro lenguas", "One word, four languages")}</Txt>
        <Txt>
          {L("Del latín", "From Latin")} <Txt style={{ fontStyle: "italic" }}>{word.latin}</Txt>. {T(bridge.text)}
        </Txt>
        <Txt k="sub" accessibilityRole="link" onPress={() => nav.navigate("BridgeDetail", { id: bridge.id })} style={{ textDecorationLine: "underline", paddingVertical: 8 }}>
          {L("Más palabras con este puente", "More words on this bridge")}
        </Txt>
      </View>
      {st.learning.length > 1 && st.staggered && fresh ? (
        <Txt k="small" soft>
          {L(
            `Empiezas solo con ${LANG_NAME[st.learning[0]!][ui]}. ${LANG_NAME[st.learning[1]!].own} se suma cuando lleves dos lecciones.`,
            `You start with ${LANG_NAME[st.learning[0]!][ui]} only. ${LANG_NAME[st.learning[1]!].en} joins in after two lessons.`, { pt: `Você começa só com ${LANG_NAME[st.learning[0]!].pt}. ${LANG_NAME[st.learning[1]!].own} entra quando você tiver feito duas lições.`, it: `Cominci solo con ${LANG_NAME[st.learning[0]!].it}. ${LANG_NAME[st.learning[1]!].own} si aggiunge dopo due lezioni.`, fr: `Tu commences avec une seule langue : ${LANG_NAME[st.learning[0]!].fr}. ${LANG_NAME[st.learning[1]!].own} arrive après deux leçons.` }
          )}
        </Txt>
      ) : null}
      {mode === "ads" ? <LinkRow title={L("Quitar los anuncios", "Remove the ads")} detail={L("Con un solo pago", "With one payment")} onPress={() => nav.navigate("Paywall")} />
        : mode === "free" && !fresh && !plan.locked ? <LinkRow title={L("Seguir de A2 a B2", "Go on from A2 to B2")} detail={L("Con un solo pago, o gratis con anuncios", "With one payment, or free with ads")} onPress={() => nav.navigate("Paywall")} /> : null}
    </Screen>
  );
}
