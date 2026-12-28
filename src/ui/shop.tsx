import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { FULL_BUILD } from "../config";
import * as billing from "./billing";

interface Shop {
  /** Todo abierto. */
  full: boolean;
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
const ShopContext = createContext<Shop>({ full: FULL_BUILD, price: null, busy: false, trouble: null, buy: () => undefined, restore: async () => false, retry: () => undefined });

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [owned, setOwned] = useState(FULL_BUILD);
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
    AsyncStorage.getItem(KEY).then((x) => { if (x === "1") setOwned(true); }).catch(() => undefined).finally(() => setReady(true));
    link().catch(() => undefined);
    return () => off.current();
  }, [link]);

  // Un pago en efectivo puede confirmarse con la app en segundo plano: se mira al volver.
  useEffect(() => {
    if (owned) return;
    const sub = AppState.addEventListener("change", (x) => { if (x === "active") billing.restore(handlers).catch(() => undefined); });
    return () => sub.remove();
  }, [owned, handlers]);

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

  const value = useMemo<Shop>(() => ({ full: owned, price, busy, trouble, buy, restore, retry: () => void link().catch(() => undefined) }), [owned, price, busy, trouble, buy, restore, link]);
  // Un instante sin pintar evita enseñar candados a quien ya pagó.
  if (!ready) return null;
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
export const useShop = () => useContext(ShopContext);
