import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { dayKey, DEFAULTS, EMPTY, reduce, type Action, type AppState, type Settings } from "../core/state";
import { diff, MAIN, open } from "../core/storage";
import { AppState as Phone } from "react-native";
import { keepCopy } from "./copies";
import { loadTurn } from "./launch";
import { loadPaused } from "./paused";
import { planReminders } from "./remind";
import { refreshVoices } from "./speech";
import { UI_LANGS, type Text, type UiLang } from "../core/types";
import { textIn } from "../content/i18n";

interface Ctx {
  state: AppState;
  /** Lo último no cupo en el aparato: hay que avisar, o se perdería al cerrar. */
  unsaved: boolean;
  dispatch: React.Dispatch<Action>;
  /** No se pudo leer lo guardado. No se escribe nada hasta que se pueda. */
  broken: boolean;
  retry: () => void;
  /** Sigue desde una copia cuando lo guardado no se puede leer. */
  recover: (s: AppState) => void;
  /** Ajustes ya elegidos. Solo se usa tras la bienvenida. */
  st: Settings;
  ui: UiLang;
  setUi: (u: UiLang) => void;
  /** Elige el texto según el idioma de la interfaz. */
  L: (es: string, en: string, more?: Record<"pt" | "it" | "fr", string>) => string;
  T: (t: Text) => string;
}

const AppContext = createContext<Ctx | null>(null);

const read = async (keys: string[]) => Object.fromEntries(await AsyncStorage.multiGet(keys));

function deviceUi(): UiLang {
  try {
    const own = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2).toLowerCase();
    return UI_LANGS.find((x) => x === own) ?? "en";
  } catch {
    return "es";
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reduce, EMPTY);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const [tries, setTries] = useState(0);
  const [unsaved, setUnsaved] = useState(false);
  /** Cambia al volver a la app: «hoy» puede ser otro día. */
  const [tick, setTick] = useState(0);
  const [uiPick, setUiPick] = useState<UiLang>(deviceUi);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Lo último que llegó al disco, para escribir solo lo que cambia. */
  const disk = useRef<AppState | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([open(read), loadPaused(dayKey()), tries ? undefined : loadTurn(dayKey())])
      .then(async ([got]) => {
        // Hay algo guardado y no se entiende: mejor parar que empezar de cero encima.
        if (!got && (await AsyncStorage.getItem(MAIN))) throw new Error("ilegible");
        if (!alive) return;
        setBroken(false);
        if (!got) return;
        disk.current = got;
        dispatch({ type: "load", state: got });
        // Con calma: al abrir, lo primero es la portada.
        setTimeout(() => void keepCopy(got).catch(() => undefined), 3000);
      })
      .catch(() => alive && setBroken(true))
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [tries]);

  const latest = useRef(state);
  latest.current = state;
  /** Los guardados van en fila: dos a la vez podrían dar por escrito algo que falló. */
  const queue = useRef(Promise.resolve());
  const failed = useRef(false);
  const save = useRef(() => {
    clearTimeout(timer.current);
    timer.current = undefined;
    queue.current = queue.current.then(async () => {
      const next = latest.current;
      if (disk.current === next) return;
      try {
        const { set, remove } = diff(disk.current, next);
        await AsyncStorage.multiSet(set);
        if (remove.length) await AsyncStorage.multiRemove(remove);
        disk.current = next;
        failed.current = false;
        setUnsaved(false);
      } catch {
        // La próxima vez se intenta desde lo que sí se guardó.
        failed.current = true;
        setUnsaved(true);
      }
    });
  }).current;

  useEffect(() => {
    if (!ready || broken) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(save, 150);
  }, [state, ready, broken, save]);

  useEffect(() => {
    const sub = Phone.addEventListener("change", (x) => {
      if (x === "active") {
        setTick((n) => n + 1);
        refreshVoices();
        if (failed.current) save();
        void keepCopy(latest.current).catch(() => undefined);
        return;
      }
      // En segundo plano los temporizadores se paran: lo que falte se guarda ya.
      if (timer.current || failed.current) save();
      // Se dejan puestos los avisos de la semana, con lo que quede por repasar.
      if (x === "background" && latest.current.settings) planReminders(latest.current).catch(() => undefined);
    });
    return () => sub.remove();
  }, [save]);

  const ui = state.settings?.ui ?? uiPick;
  const value = useMemo<Ctx>(
    () => ({
      state,
      dispatch,
      unsaved,
      broken,
      retry: () => setTries((n) => n + 1),
      recover: (s) => {
        // Se escribe todo otra vez, sin fiarse de lo que hubiera.
        disk.current = null;
        setBroken(false);
        dispatch({ type: "load", state: s });
      },
      st: state.settings ?? { ...DEFAULTS, ui },
      ui,
      setUi: (u) => {
        setUiPick(u);
        if (state.settings) dispatch({ type: "settings", patch: { ui: u } });
      },
      L: (es, en, more) => textIn({ es, en, ...more }, ui),
      T: (t) => textIn(t, ui),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, ui, unsaved, broken, tick]
  );
  if (!ready) return null;
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp fuera de AppProvider");
  return c;
}
