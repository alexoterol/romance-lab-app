import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { EMPTY, parseBackup, reduce, type Action, type AppState, type Settings } from "../core/state";
import type { Text, UiLang } from "../core/types";

const KEY = "romanica:v2";

interface Ctx {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  /** Ajustes ya elegidos. Solo se usa tras la bienvenida. */
  st: Settings;
  ui: UiLang;
  setUi: (u: UiLang) => void;
  /** Elige el texto según el idioma de la interfaz. */
  L: (es: string, en: string) => string;
  T: (t: Text) => string;
}

const AppContext = createContext<Ctx | null>(null);

const FALLBACK: Settings = { ui: "es", knows: ["es"], learning: ["pt"], staggered: true, dailyNew: 8, ptVariant: "BR", autoplay: true };

function deviceUi(): UiLang {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith("en") ? "en" : "es";
  } catch {
    return "es";
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reduce, EMPTY);
  const [ready, setReady] = useState(false);
  const [uiPick, setUiPick] = useState<UiLang>(deviceUi);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const saved = raw ? parseBackup(raw) : null;
        if (alive && saved) dispatch({ type: "load", state: saved });
      })
      .catch(() => undefined)
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => undefined);
    }, 150);
  }, [state, ready]);

  const ui = state.settings?.ui ?? uiPick;
  const value = useMemo<Ctx>(
    () => ({
      state,
      dispatch,
      st: state.settings ?? { ...FALLBACK, ui },
      ui,
      setUi: (u) => {
        setUiPick(u);
        if (state.settings) dispatch({ type: "settings", patch: { ui: u } });
      },
      L: (es, en) => (ui === "es" ? es : en),
      T: (t) => t[ui],
    }),
    [state, ui]
  );
  if (!ready) return null;
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp fuera de AppProvider");
  return c;
}
