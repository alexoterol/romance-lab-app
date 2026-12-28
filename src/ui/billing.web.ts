/** En la web no hay tienda: se usa para desarrollar y para las capturas. */
export type Trouble = "cancelled" | "pending" | "offline" | "unknown";
export async function connect(_h: unknown): Promise<{ price: string | null; off: () => void }> {
  return { price: null, off: () => undefined };
}
export async function buy(): Promise<void> {
  throw new Error("sin tienda");
}
export async function restore(_h: unknown): Promise<boolean | null> {
  return false;
}
