import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DarkTheme, DefaultTheme, NavigationContainer, type NavigatorScreenParams } from "@react-navigation/native";
import { createNativeStackNavigator, type NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Lang } from "./core/types";
import Bridges from "./screens/Bridges";
import BridgeDetail from "./screens/BridgeDetail";
import Dialogue from "./screens/Dialogue";
import Dialogues from "./screens/Dialogues";
import Dictionary from "./screens/Dictionary";
import Exams from "./screens/Exams";
import Explore from "./screens/Explore";
import FalseFriends from "./screens/FalseFriends";
import Path from "./screens/Path";
import Progress from "./screens/Progress";
import Session from "./screens/Session";
import Settings from "./screens/Settings";
import Today from "./screens/Today";
import Unit from "./screens/Unit";
import Verb from "./screens/Verb";
import Verbs from "./screens/Verbs";
import Welcome from "./screens/Welcome";
import Word from "./screens/Word";
import { Icon, type IconName } from "./ui/kit";
import { useApp } from "./ui/store";
import { F, usePalette } from "./ui/theme";

export type SessionParams =
  | { mode: "lesson"; unit: string; lang: Lang }
  | { mode: "review" }
  | { mode: "which" }
  | { mode: "friends" }
  | { mode: "bridge"; id: string };

export type Tabs = { Today: undefined; Path: undefined; Bridges: undefined; Explore: undefined; Progress: undefined };
export type Routes = {
  Tabs: NavigatorScreenParams<Tabs> | undefined;
  Unit: { id: string };
  Session: SessionParams;
  BridgeDetail: { id: string };
  Dictionary: { saved?: boolean } | undefined;
  Word: { id: string };
  Verbs: undefined;
  Verb: { id: string };
  Dialogues: undefined;
  Dialogue: { id: string };
  FalseFriends: undefined;
  Exams: undefined;
  Settings: undefined;
};
export type Props<K extends keyof Routes> = NativeStackScreenProps<Routes, K>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends Routes {}
  }
}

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
      <Tab.Screen name="Today" component={Today} options={tab("today", L("Hoy", "Today"))} />
      <Tab.Screen name="Path" component={Path} options={tab("path", L("Ruta", "Path"))} />
      <Tab.Screen name="Bridges" component={Bridges} options={tab("bridge", L("Puentes", "Bridges"))} />
      <Tab.Screen name="Explore" component={Explore} options={tab("explore", L("Explorar", "Explore"))} />
      <Tab.Screen name="Progress" component={Progress} options={tab("progress", L("Progreso", "Progress"))} />
    </Tab.Navigator>
  );
}

export default function Navigation() {
  const { state } = useApp();
  const p = usePalette();
  const dark = useColorScheme() === "dark";
  if (!state.settings) return <Welcome />;
  const theme = dark ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer theme={{ ...theme, colors: { ...theme.colors, background: p.bg, card: p.bg, text: p.ink, border: p.line, primary: p.ink } }} documentTitle={{ enabled: false }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={TabBar} />
        <Stack.Screen name="Unit" component={Unit} />
        <Stack.Screen name="Session" component={Session} options={{ gestureEnabled: false }} />
        <Stack.Screen name="BridgeDetail" component={BridgeDetail} />
        <Stack.Screen name="Dictionary" component={Dictionary} />
        <Stack.Screen name="Word" component={Word} />
        <Stack.Screen name="Verbs" component={Verbs} />
        <Stack.Screen name="Verb" component={Verb} />
        <Stack.Screen name="Dialogues" component={Dialogues} />
        <Stack.Screen name="Dialogue" component={Dialogue} />
        <Stack.Screen name="FalseFriends" component={FalseFriends} />
        <Stack.Screen name="Exams" component={Exams} />
        <Stack.Screen name="Settings" component={Settings} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
