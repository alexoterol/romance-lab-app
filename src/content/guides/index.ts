import type { Guide } from "../../core/types";
import { MEMORY } from "./memory";
import { SOUNDS } from "./sounds";
import { STORY } from "./story";

export const GUIDES: Guide[] = [...MEMORY, ...SOUNDS, ...STORY];
