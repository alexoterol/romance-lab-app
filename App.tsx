import { SofiaSans_400Regular } from "@expo-google-fonts/sofia-sans/400Regular";
import { SofiaSans_600SemiBold } from "@expo-google-fonts/sofia-sans/600SemiBold";
import { SofiaSans_700Bold } from "@expo-google-fonts/sofia-sans/700Bold";
import { SofiaSansCondensed_600SemiBold } from "@expo-google-fonts/sofia-sans-condensed/600SemiBold";
import { SofiaSansCondensed_800ExtraBold } from "@expo-google-fonts/sofia-sans-condensed/800ExtraBold";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Navigation from "./src/Navigation";
import { sweepTakes } from "./src/ui/media";
import { ShopProvider } from "./src/ui/shop";
import { AppProvider } from "./src/ui/store";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function App() {
  const [loaded, error] = useFonts({
    SofiaSans_400Regular,
    SofiaSans_600SemiBold,
    SofiaSans_700Bold,
    SofiaSansCondensed_600SemiBold,
    SofiaSansCondensed_800ExtraBold,
  });
  const ready = loaded || !!error;
  useEffect(sweepTakes, []);
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ShopProvider>
          <StatusBar style="auto" />
          <Navigation />
        </ShopProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
