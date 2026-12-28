import type { AppState } from "../core/state";

export const canRemind = false;
export const allowReminders = async (): Promise<boolean> => false;
export const planReminders = async (_s: AppState): Promise<void> => undefined;
