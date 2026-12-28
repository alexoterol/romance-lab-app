import type { Exam, Text } from "../core/types";

const t = (es: string, en: string): Text => ({ es, en });
const ASK = t("La fuente consultada no indica caducidad; confírmala con quien te lo pida.", "The source consulted states no expiry; confirm it with whoever is asking for it.");

/** Comprobado en diciembre de 2026 en la fuente de cada ficha. */
export const EXAMS: Exam[] = [
  {
    id: "dele", lang: "es", name: "DELE", by: "Instituto Cervantes", levels: "A1–C2",
    validity: t("No caduca.", "Doesn't expire."),
    note: t("Un examen distinto por nivel, en fechas fijas. Se aprueba o no se aprueba.", "A separate exam per level, on fixed dates. You pass or you don't."),
    source: "https://www.uam.es/uam/media/doc/1606854294233/diferencias-examenes-ic-dele-siele.pdf",
  },
  {
    id: "siele", lang: "es", name: "SIELE", by: "Instituto Cervantes, UNAM, U. de Salamanca, UBA", levels: "A1–C1",
    validity: t("Cinco años.", "Five years."),
    note: t("Un solo examen por computadora que puntúa sobre 1.000. Eliges tú el día.", "One computer-based exam scored out of 1,000. You choose the day."),
    source: "https://www.uam.es/uam/media/doc/1606854294233/diferencias-examenes-ic-dele-siele.pdf",
  },
  {
    id: "celpe", lang: "pt", name: "Celpe-Bras", by: "Inep (Brasil)", levels: "Intermediário – Avançado superior",
    validity: t("La decide cada institución que lo recibe.", "Decided by each institution that receives it."),
    note: t("Una sola prueba para todos: escrita (3 horas) y oral (unos 20 minutos). Tu nota decide cuál de los cuatro niveles obtienes, y cuenta la más baja de las dos partes.", "One test for everyone: written (3 hours) and oral (about 20 minutes). Your score decides which of four levels you get, and the lower of the two parts counts."),
    source: "https://www.gov.br/inep/pt-br/acesso-a-informacao/perguntas-frequentes/celpe-bras",
  },
  {
    id: "caple", lang: "pt", name: "CAPLE", by: "Universidade de Lisboa", levels: "A2–C2",
    validity: ASK,
    note: t("Portugués europeo. CIPLE es A2, DEPLE B1, DIPLE B2, DAPLE C1 y DUPLE C2.", "European Portuguese. CIPLE is A2, DEPLE B1, DIPLE B2, DAPLE C1 and DUPLE C2."),
    source: "https://www.uv.es/uvweb/servicio-politica-linguistica/es/ptgas/certificacion-idiomas/caple-portugues-1286002646798.html",
  },
  {
    id: "cils", lang: "it", name: "CILS", by: "Università per Stranieri di Siena", levels: "A1–C2",
    validity: ASK,
    note: t("CILS Uno es B1; Due, B2; Tre, C1; Quattro, C2.", "CILS Uno is B1; Due, B2; Tre, C1; Quattro, C2."),
    source: "https://iicdublino.esteri.it/en/lingua-e-cultura/certificazioni/",
  },
  {
    id: "celi", lang: "it", name: "CELI", by: "Università per Stranieri di Perugia", levels: "A1–C2",
    validity: ASK,
    note: t("La numeración va un paso por detrás: CELI Impatto es A1, CELI 1 es A2, CELI 2 es B1.", "The numbering runs one step behind: CELI Impatto is A1, CELI 1 is A2, CELI 2 is B1."),
    source: "https://iicdublino.esteri.it/en/lingua-e-cultura/certificazioni/",
  },
  {
    id: "plida", lang: "it", name: "PLIDA", by: "Società Dante Alighieri", levels: "A1–C2",
    validity: ASK,
    note: t("Un certificado por nivel, con el nombre del nivel.", "One certificate per level, named after the level."),
    source: "https://iicdublino.esteri.it/en/lingua-e-cultura/certificazioni/",
  },
  {
    id: "delf", lang: "fr", name: "DELF / DALF", by: "France Éducation international", levels: "A1–C2",
    validity: t("No caduca.", "Doesn't expire."),
    note: t("DELF de A1 a B2 y DALF para C1 y C2. Seis diplomas independientes; puedes ir directo al que quieras.", "DELF from A1 to B2 and DALF for C1 and C2. Six independent diplomas; go straight to the one you want."),
    source: "https://ressources.campusfrance.org/esr/diplomes/fr/fle_fr.pdf",
  },
  {
    id: "tcf", lang: "fr", name: "TCF", by: "France Éducation international", levels: "A1–C2",
    validity: t("Dos años.", "Two years."),
    note: t("Una prueba con puntuación, no un diploma. Se usa para trámites y universidades.", "A scored test, not a diploma. Used for paperwork and universities."),
    source: "https://ressources.campusfrance.org/esr/diplomes/fr/fle_fr.pdf",
  },
];
