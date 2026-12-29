import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DarkTheme, DefaultTheme, NavigationContainer, type NavigatorScreenParams } from "@react-navigation/native";
import { createNativeStackNavigator, type NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Lang, Level } from "./core/types";
import { READINGS, DIALOGUES, unitsById, VERBS } from "./content";
import { deckIsFree } from "./content/decks";
import { FREE_VERBS, freeLevel, freeUnit } from "./core/access";
import type { AppState } from "./core/state";
import Bridges from "./screens/Bridges";
import BridgeDetail from "./screens/BridgeDetail";
import Dialogue from "./screens/Dialogue";
import Dialogues from "./screens/Dialogues";
import Aloud from "./screens/Aloud";
import AnkiImport from "./screens/AnkiImport";
import Deck from "./screens/Deck";
import DeckEdit from "./screens/DeckEdit";
import Check from "./screens/Check";
import Decipher from "./screens/Decipher";
import Decks from "./screens/Decks";
import Dictation from "./screens/Dictation";
import Dictionary from "./screens/Dictionary";
import Exams from "./screens/Exams";
import Explore from "./screens/Explore";
import Expressions from "./screens/Expressions";
import FalseFriends from "./screens/FalseFriends";
import Guide from "./screens/Guide";
import Guides from "./screens/Guides";
import Path from "./screens/Path";
import Paywall from "./screens/Paywall";
import Progress from "./screens/Progress";
import Reading from "./screens/Reading";
import Readings from "./screens/Readings";
import Session from "./screens/Session";
import Settings from "./screens/Settings";
import Study from "./screens/Study";
import Today from "./screens/Today";
import Unit from "./screens/Unit";
import Verb from "./screens/Verb";
import Verbs from "./screens/Verbs";
import Welcome from "./screens/Welcome";
import Word from "./screens/Word";
import { Button, Icon, Screen, Txt, type IconName } from "./ui/kit";
import { PaidArea } from "./ui/adBreak";
import { CopyPicker } from "./ui/CopyPicker";
import { useShop } from "./ui/shop";
import { useApp } from "./ui/store";
import { F, usePalette } from "./ui/theme";

type SessionParams =
  /** `part`: qué mitad. Sin decirlo, la primera. */
  | { mode: "lesson"; unit: string; lang: Lang; part?: 1 | 2 }
  | { mode: "review" }
  | { mode: "which" }
  | { mode: "friends" }
  | { mode: "bridge"; id: string };

export type Tabs = {
  Today: undefined;
  Path: undefined;
  /** `mine`: abre en los mazos propios de esa lengua, recién traídos. */
  Decks: { mine: Lang } | undefined;
  Explore: undefined;
  Progress: undefined;
};
type Routes = {
  Tabs: NavigatorScreenParams<Tabs> | undefined;
  Unit: { id: string };
  Session: SessionParams;
  /** «due» reúne lo pendiente de todos los mazos. */
  Study: { deck: "due" } | { deck: string; lang: Lang };
  Deck: { id: string; lang: Lang };
  /** Con `text`, un archivo de texto que viene de «Traer de Anki». */
  DeckEdit: { lang: Lang; id?: string; name?: string; text?: string };
  AnkiImport: { lang: Lang };
  Bridges: undefined;
  BridgeDetail: { id: string };
  Dictionary: { saved?: boolean } | undefined;
  Word: { id: string };
  Verbs: undefined;
  Verb: { id: string };
  Dialogues: undefined;
  Dialogue: { id: string; lang?: Lang };
  Readings: undefined;
  Reading: { id: string; lang?: Lang };
  /** Escribir de oído frases de una lectura. */
  Dictation: { id: string; lang: Lang };
  Expressions: undefined;
  FalseFriends: undefined;
  Exams: undefined;
  Guides: { group: "memory" | "sounds" };
  Guide: { id: string };
  /** Pruebas sin ayuda: por dónde empezar, y si un nivel ya está. */
  Check: { mode: "placement"; lang: Lang } | { mode: "exam"; lang: Lang; level: Level };
  Decipher: undefined;
  /** Decir frases ya estudiadas. Con `unit`, solo las suyas. */
  Aloud: { lang?: Lang; unit?: string } | undefined;
  Paywall: undefined;
  Settings: undefined;
};
export type Props<K extends keyof Routes> = NativeStackScreenProps<Routes, K>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends Routes {}
  }
}

/** Enseña cómo seguir en lugar de una pantalla cerrada. Al elegir, se abre sola. */
function gate<K extends keyof Routes>(Inside: React.ComponentType<Props<K>>, closed: (params: Routes[K], s: AppState) => boolean) {
  return function Gated(props: Props<K>) {
    const { state } = useApp();
    const { full } = useShop();
    // Lo que se abrió sigue abierto hasta salir, aunque cambie algo por debajo.
    const [shut] = React.useState(() => closed(props.route.params as Routes[K], state));
    return !full && shut ? <Paywall onBack={props.navigation.goBack} /> : <PaidArea value={shut}><Inside {...props} /></PaidArea>;
  };
}
const levelOf = (list: { id: string; level: Level }[], id: string) => list.find((x) => x.id === id)?.level ?? "A1";
const GSession = gate<"Session">(Session, (x, s) => x.mode === "lesson" && !freeUnit(unitsById.get(x.unit)!, x.lang, s));
const GStudy = gate<"Study">(Study, (x, s) => !deckIsFree(x.deck, s.mine));
const GReading = gate<"Reading">(Reading, (x) => !freeLevel(levelOf(READINGS, x.id)));
const GDictation = gate<"Dictation">(Dictation, (x) => !freeLevel(levelOf(READINGS, x.id)));
const GDialogue = gate<"Dialogue">(Dialogue, (x) => !freeLevel(levelOf(DIALOGUES, x.id)));
const GVerb = gate<"Verb">(Verb, (x) => VERBS.findIndex((v) => v.id === x.id) >= FREE_VERBS);
const GCheck = gate<"Check">(Check, (x) => x.mode === "exam" && !freeLevel(x.level));
const GAnki = gate<"AnkiImport">(AnkiImport, () => true);

const Tab = createBottomTabNavigator<Tabs>();
const Stack = createNativeStackNavigator<Routes>();

function TabBar() {
  const p = usePalette();
  const { L } = useApp();
  const inset = useSafeAreaInsets();
  const tab = (icon: IconName, title: string) => ({
    title,
    tabBarIcon: ({ color }: { color: string }) => <Icon name={icon} color={color} />,
  });
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: p.ink,
        tabBarInactiveTintColor: p.soft,
        tabBarLabelPosition: "below-icon",
        tabBarStyle: { backgroundColor: p.bg, borderTopColor: p.line, height: 64 + inset.bottom, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 13, lineHeight: 18 },
      }}
    >
      <Tab.Screen name="Today" component={Today} options={tab("today", L("Hoy", "Today", { pt: "Hoje", it: "Oggi", fr: "Accueil" }))} />
      <Tab.Screen name="Path" component={Path} options={tab("path", L("Ruta", "Path"))} />
      <Tab.Screen name="Decks" component={Decks} options={tab("cards", L("Mazos", "Decks"))} />
      <Tab.Screen name="Explore" component={Explore} options={tab("explore", L("Explorar", "Explore"))} />
      <Tab.Screen name="Progress" component={Progress} options={tab("progress", L("Progreso", "Progress"))} />
    </Tab.Navigator>
  );
}

export default function Navigation() {
  const { state, broken, retry, recover, L } = useApp();
  const p = usePalette();
  const dark = useColorScheme() === "dark";
  if (broken)
    return (
      <Screen title={L("No se pudo abrir tu progreso", "Couldn't open your progress")} footer={<Button label={L("Reintentar", "Try again")} onPress={retry} />}>
        <Txt>{L("Sigue guardado en el teléfono y no se ha tocado nada. Suele pasar cuando falta espacio: cierra otras apps o libera un poco, y vuelve a probar. Si no se arregla, sigue desde una copia.", "It's still stored on your phone and nothing has been changed. This usually happens when space runs low: close other apps or free some up, then try again. If that doesn't fix it, carry on from a copy.")}</Txt>
        <CopyPicker quiet onPick={recover} />
      </Screen>
    );
  if (!state.settings) return <Welcome />;
  const theme = dark ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer theme={{ ...theme, colors: { ...theme.colors, background: p.bg, card: p.bg, text: p.ink, border: p.line, primary: p.ink } }} documentTitle={{ enabled: false }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={TabBar} />
        <Stack.Screen name="Unit" component={Unit} />
        <Stack.Screen name="Session" component={GSession} options={{ gestureEnabled: false }} />
        <Stack.Screen name="Study" component={GStudy} options={{ gestureEnabled: false }} />
        <Stack.Screen name="Deck" component={Deck} />
        <Stack.Screen name="DeckEdit" component={DeckEdit} />
        <Stack.Screen name="AnkiImport" component={GAnki} />
        <Stack.Screen name="Bridges" component={Bridges} />
        <Stack.Screen name="BridgeDetail" component={BridgeDetail} />
        <Stack.Screen name="Dictionary" component={Dictionary} />
        <Stack.Screen name="Word" component={Word} />
        <Stack.Screen name="Verbs" component={Verbs} />
        <Stack.Screen name="Verb" component={GVerb} />
        <Stack.Screen name="Dialogues" component={Dialogues} />
        <Stack.Screen name="Dialogue" component={GDialogue} />
        <Stack.Screen name="Readings" component={Readings} />
        <Stack.Screen name="Reading" component={GReading} />
        <Stack.Screen name="Expressions" component={Expressions} />
        <Stack.Screen name="FalseFriends" component={FalseFriends} />
        <Stack.Screen name="Exams" component={Exams} />
        <Stack.Screen name="Guides" component={Guides} />
        <Stack.Screen name="Guide" component={Guide} />
        <Stack.Screen name="Dictation" component={GDictation} />
        <Stack.Screen name="Check" component={GCheck} options={{ gestureEnabled: false }} />
        <Stack.Screen name="Decipher" component={Decipher} />
        <Stack.Screen name="Aloud" component={Aloud} options={{ gestureEnabled: false }} />
        <Stack.Screen name="Paywall">{({ navigation }) => <Paywall onBack={navigation.goBack} onChosen={navigation.goBack} />}</Stack.Screen>
        <Stack.Screen name="Settings" component={Settings} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
