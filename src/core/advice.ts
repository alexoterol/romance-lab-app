/** Qué técnica conviene leer según en qué se falló. Devuelve el id de una guía, o nada si fue bien. */
export interface SessionTrace {
  /** Respuestas dadas en una lengua hermana. */
  sister: number;
  /** Palabra correcta con el artículo mal o sin él. */
  article: number;
  /** Palabras falladas. */
  words: number;
  /** De ellas, las que no tienen puente de sonido. */
  bridgeless: number;
  total: number;
}

export function adviceFor(x: SessionTrace): string | null {
  if (x.sister >= 2) return "hermanas";
  if (x.article >= 2) return "genero";
  if (x.words >= 2 && x.bridgeless * 2 >= x.words) return "gancho";
  if (x.total >= 8 && x.words * 3 >= x.total) return "recordar";
  return null;
}
