import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { FULL_BUILD } from "../config";
import { prepare } from "./ads";
import * as billing from "./billing";

/** Pagó una vez, sigue gratis con anuncios, o se queda en lo que está abierto para todos. */
type Mode = "paid" | "ads" | "free";
interface Shop {
  mode: Mode;
  /** Todo abierto, por la compra o por los anuncios. */
  full: boolean;
  /** Abre todo a cambio de anuncios, o deja de hacerlo. */
  setAds: (on: boolean) => void;
  /** Tal como lo da la tienda, con su moneda. Null si no hay tienda o no contesta. */
  price: string | null;
  busy: boolean;
  trouble: billing.Trouble | null;
  buy: () => void;
  /** Dice si encontró la compra. Null: no se pudo saber. */
  restore: () => Promise<boolean | null>;
  /** Vuelve a preguntar a la tienda, por si al abrir no había conexión. */
  retry: () => void;
}

/** Va aparte del progreso: una copia de seguridad no debe llevarse la compra. */
const KEY = "romanica/full";
const ADS = "romanica/anuncios";
const ShopContext = createContext<Shop | null>(null);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [owned, setOwned] = useState(FULL_BUILD);
  const [ads, setAdsOn] = useState(false);
  const [ready, setReady] = useState(FULL_BUILD);
  const [price, setPrice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState<billing.Trouble | null>(null);

  const handlers = useRef({
    onOwned: () => {
      setOwned(true);
      setBusy(false);
      setTrouble(null);
      AsyncStorage.setItem(KEY, "1").catch(() => undefined);
    },
    onTrouble: (t: billing.Trouble) => { setBusy(false); setTrouble(t === "cancelled" ? null : t); },
  }).current;

  const off = useRef<() => void>(() => undefined);
  const link = useCallback(async () => {
    const r = await billing.connect(handlers);
    off.current();
    off.current = r.off;
    setPrice(r.price);
  }, [handlers]);
  useEffect(() => {
    if (FULL_BUILD) return;
    AsyncStorage.multiGet([KEY, ADS]).then(([full, some]) => { setOwned((x) => x || full?.[1] === "1"); setAdsOn(some?.[1] === "1"); }).catch(() => undefined).finally(() => setReady(true));
    link().catch(() => undefined);
    return () => off.current();
  }, [link]);

  // Un pago en efectivo puede confirmarse con la app en segundo plano: se mira al volver.
  useEffect(() => {
    if (owned) return;
    const sub = AppState.addEventListener("change", (x) => { if (x === "active") billing.restore(handlers).catch(() => undefined); });
    return () => sub.remove();
  }, [owned, handlers]);

  const mode: Mode = owned ? "paid" : ads ? "ads" : "free";
  useEffect(() => { if (ready && mode === "ads") void prepare(); }, [ready, mode]);
  const setAds = useCallback((on: boolean) => {
    setAdsOn(on);
    (on ? AsyncStorage.setItem(ADS, "1") : AsyncStorage.removeItem(ADS)).catch(() => undefined);
  }, []);

  const buy = useCallback(() => {
    setBusy(true);
    setTrouble(null);
    billing.buy().catch((e: { code?: string }) => {
      setBusy(false);
      // Cerrar la ventana de pago no es un fallo.
      if (e?.code !== "user-cancelled") setTrouble((t) => t ?? "offline");
    });
  }, []);
  const restore = useCallback(async () => {
    setBusy(true);
    setTrouble(null);
    try { return await billing.restore(handlers); }
    catch { setTrouble("offline"); return null; }
    finally { setBusy(false); }
  }, [handlers]);

  const value = useMemo<Shop>(() => ({ mode, full: mode !== "free", setAds, price, busy, trouble, buy, restore, retry: () => void link().catch(() => undefined) }), [mode, setAds, price, busy, trouble, buy, restore, link]);
  // Un instante sin pintar evita enseñar candados a quien ya pagó.
  if (!ready) return null;
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
export function useShop(): Shop {
  const c = useContext(ShopContext);
  if (!c) throw new Error("useShop fuera de ShopProvider");
  return c;
}
