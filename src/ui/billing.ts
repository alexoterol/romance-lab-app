/**
 * La compra, a través de la tienda del teléfono. No hay servidor propio: quien
 * dice si la app está comprada es Google Play o el App Store, y aquí se guarda
 * la respuesta para que funcione sin conexión.
 */
import type * as Iap from "expo-iap";
import { PRODUCT } from "../config";

let iap: typeof Iap | null = null;
try {
  // En Expo Go no existe el módulo nativo: la app abre igual, sin poder comprar.
  iap = require("expo-iap") as typeof Iap;
} catch {
  iap = null;
}

export type Trouble = "cancelled" | "pending" | "offline" | "unknown";
interface Handlers { onOwned: () => void; onTrouble: (t: Trouble) => void }

let connected = false;

const settle = async (p: Iap.Purchase, h: Handlers) => {
  if (p.productId !== PRODUCT) return false;
  // Pago en efectivo o a la espera de un permiso: se abre cuando la tienda lo confirme.
  if (p.purchaseState !== "purchased") { if (p.purchaseState === "pending") h.onTrouble("pending"); return false; }
  h.onOwned();
  // Sin este aviso, Google devuelve el dinero a los tres días.
  await iap!.finishTransaction({ purchase: p, isConsumable: false }).catch(() => undefined);
  return true;
};

/** Abre la tienda, mira si ya estaba comprada y devuelve el precio en la moneda de cada cual. */
export async function connect(h: Handlers): Promise<{ price: string | null; off: () => void }> {
  if (!iap) return { price: null, off: () => undefined };
  const { ErrorCode } = iap;
  const ok = iap.purchaseUpdatedListener((p) => void settle(p, h));
  const bad = iap.purchaseErrorListener((e) => {
    if (e.code === ErrorCode.AlreadyOwned) { void restore(h); return; }
    h.onTrouble(e.code === ErrorCode.UserCancelled ? "cancelled" : e.code === ErrorCode.DeferredPayment || e.code === ErrorCode.Pending ? "pending" : e.code === ErrorCode.NetworkError ? "offline" : "unknown");
  });
  const off = () => { ok.remove(); bad.remove(); };
  try {
    connected = !!(await iap.initConnection());
    const [items] = await Promise.all([iap.fetchProducts({ skus: [PRODUCT], type: "in-app" }), restore(h)]);
    const mine = (items ?? []).find((x) => x.id === PRODUCT);
    return { price: mine?.displayPrice ?? null, off };
  } catch {
    return { price: null, off };
  }
}

export async function buy(): Promise<void> {
  if (!iap || !connected) throw new Error("sin tienda");
  await iap.requestPurchase({ request: { google: { skus: [PRODUCT] }, apple: { sku: PRODUCT } }, type: "in-app" });
}

/** Si la cuenta de la tienda ya la tenía comprada. Null: hay un pago que todavía no se confirma, o no hay tienda. */
export async function restore(h: Handlers): Promise<boolean | null> {
  if (!iap) return null;
  if (!connected) connected = !!(await iap.initConnection());
  let found = false;
  let waiting = false;
  for (const p of (await iap.getAvailablePurchases()) ?? []) {
    if (p.productId === PRODUCT && p.purchaseState === "pending") waiting = true;
    found = (await settle(p, h)) || found;
  }
  return found || (waiting ? null : false);
}
