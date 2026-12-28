/** El navegador solo se usa para desarrollar: ahí no hay copias automáticas. */
import type { AppState } from "../core/state";

export const copyDays = async (): Promise<string[]> => [];
export const readCopy = async (_day: string): Promise<AppState | null> => null;
export const keepCopy = async (_s: AppState, _now = false): Promise<void> => undefined;
