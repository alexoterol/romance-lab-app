import React, { createContext, useContext, useEffect, useState } from "react";
import { adDue } from "../core/access";
import { showAd } from "./ads";
import { useShop } from "./shop";
import { hush } from "./speech";

/** Dentro de una pantalla de A2 a B2. El A1, los repasos y los mazos propios quedan fuera. */
const Paid = createContext(false);
export const PaidArea = Paid.Provider;

let last = 0;

/**
 * Envuelve la página de resultados de una actividad: a quien sigue gratis le
 * puede salir un anuncio justo antes. Es donde lo recomienda AdMob: después de
 * un botón «Seguir» sorprende, y a mitad de un ejercicio está prohibido.
 */
export function AfterAd({ children }: { children: React.ReactNode }) {
  const paid = useContext(Paid);
  const { mode } = useShop();
  const [open, setOpen] = useState(() => !paid || mode !== "ads" || !adDue(last, Date.now()));
  useEffect(() => {
    if (open) return;
    hush();
    void showAd().then((seen) => { if (seen) last = Date.now(); }).finally(() => setOpen(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return open ? children : null;
}
