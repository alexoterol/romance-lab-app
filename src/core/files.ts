/** Nombre que aceptan Android y Windows. */
export const fileName = (s: string, ext: string) => `${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "romanicalang"}.${ext}`;

/** Lo que uno se graba va siempre al mismo archivo temporal. */
export const TAKE = "romanicalang-toma.wav";
