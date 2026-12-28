/** Los mazos que trae la app: por nivel, por tema, por situación y los propios de cada lengua. */
import type { Lang, Level, Text } from "../core/types";
import { t } from "./depth/kit";

export interface DeckInfo { id: string; title: Text }
const d = (id: string, es: string, en: string): DeckInfo => ({ id, title: t(es, en) });

export const LEVELS: (DeckInfo & { level: Level; can: Text })[] = [
  { ...d("A1", "Nivel A1", "Level A1"), level: "A1", can: t("Lo que se dice todos los días, antes que nada", "What gets said every day, first of all") },
  { ...d("A2", "Nivel A2", "Level A2"), level: "A2", can: t("Para arreglártelas de viaje y en casa", "To manage when traveling and at home") },
  { ...d("B1", "Nivel B1", "Level B1"), level: "B1", can: t("Para contar, opinar y resolver problemas", "To tell stories, give opinions and solve problems") },
  { ...d("B2", "Nivel B2", "Level B2"), level: "B2", can: t("Para trabajar, debatir y seguir las noticias", "To work, debate and follow the news") },
];

/**
 * Por dónde empezar de cero, en un orden puesto a mano: lo que más falta hace
 * antes, y sin juntar palabras del mismo tema, que se cruzan más entre sí.
 */
export const FIRST = `
hola gracias ser agua sí querer dónde bueno yo tener por-favor casa no ir hoy hablar perdón amigo que-interrogativo comer
aquí entender uno estar baño adiós poder muy tiempo hacer cuánto gente necesitar bien dinero buenos-días saber y trabajo mucho
venir cuándo comida pequeño ahora quién hombre gustar dos hambre ver también calle mañana decir por-qué porque café mujer
grande dar teléfono siempre vivir tú nombre algo comprar día cómo hijo malo trabajar tres más pan llamar o hora nuevo
esperar ayer con país pensar nada problema cansado de-nada llegar madre caro aprender nunca mano salir él ella leer
puerta fácil pagar en noche padre tomar allí la-tarde pero feliz buscar persona cinco abrir libro nosotros frío creer sin
ciudad ayudar poco este mirar vida difícil escribir cuatro carro médico beber semana todo dormir hermano encontrar vino mal
ojo preguntar otro minuto mundo ustedes caliente escuchar diez cada tren llevar buenas-noches cabeza ellos estación
`.trim().split(/\s+/);

/** Los temas del diccionario, en el orden en que conviene abrirlos. */
export const THEMES: DeckInfo[] = [
  d("basicos", "Palabras de todo el rato", "Words you need constantly"),
  d("verbos", "Verbos esenciales", "Essential verbs"),
  d("numeros", "Números y cantidades", "Numbers and amounts"),
  d("tiempo", "Días, horas y fechas", "Days, hours and dates"),
  d("gente", "Familia y gente", "Family and people"),
  d("comida", "Comida y bebida", "Food and drink"),
  d("adjetivos", "Cómo son las cosas", "Describing things"),
  d("casa", "La casa", "The home"),
  d("ciudad", "La ciudad", "The city"),
  d("conectores", "Conectores", "Linking words"),
  d("transporte", "Transporte", "Getting around"),
  d("viajes", "Viajes", "Travel"),
  d("compras", "Compras y dinero", "Shopping and money"),
  d("ropa", "Ropa", "Clothes"),
  d("cuerpo", "El cuerpo", "The body"),
  d("salud", "Salud", "Health"),
  d("emociones", "Emociones", "Feelings"),
  d("caracter", "Carácter", "Personality"),
  d("cocina", "Cocinar", "Cooking"),
  d("ocio", "Tiempo libre", "Free time"),
  d("estudios", "Estudios", "Studying"),
  d("trabajo", "Trabajo", "Work"),
  d("tecnologia", "Tecnología", "Technology"),
  d("naturaleza", "Naturaleza y clima", "Nature and weather"),
  d("animales", "Animales", "Animals"),
  d("paises", "Países y gentilicios", "Countries and nationalities"),
  d("acciones", "Más verbos: acciones", "More verbs: actions"),
  d("mente", "Más verbos: pensar y sentir", "More verbs: thinking and feeling"),
  d("ideas", "Ideas y nombres abstractos", "Ideas and abstract nouns"),
  d("abstracto", "Conceptos con puente", "Concepts with a bridge"),
  d("sociedad", "Sociedad", "Society"),
  d("noticias", "Noticias", "The news"),
  d("ambiente", "Medio ambiente", "The environment"),
  d("cultas", "Cognados casi gratis", "Cognates, nearly free"),
];

export const SITUATIONS: DeckInfo[] = [
  d("saludar", "Saludar y presentarte", "Greetings and introductions"),
  d("entenderse", "Cuando no entiendes", "When you don't understand"),
  d("restaurante", "En el restaurante", "At the restaurant"),
  d("comprar", "Comprar", "Shopping"),
  d("moverse", "Moverte y preguntar el camino", "Getting around and asking the way"),
  d("diaadia", "El día a día", "Day to day"),
  d("ambiente_frases", "Hablar del tiempo", "Talking about the weather"),
  d("pantallas", "Celular, wifi y mensajes", "Phones, wifi and messages"),
  d("quedar", "Quedar con alguien", "Making plans"),
  d("hotel", "En el hotel", "At the hotel"),
  d("telefono", "Por teléfono", "On the phone"),
  d("medico", "En el médico y la farmacia", "At the doctor's and the pharmacy"),
  d("emergencias", "Emergencias", "Emergencies"),
  d("sentir", "Decir cómo te sientes", "Saying how you feel"),
  d("contar", "Contar lo que te pasó", "Telling what happened"),
  d("vivienda", "Alquilar y vivir en casa", "Renting and living at home"),
  d("opinar", "Opinar", "Giving your opinion"),
  d("coloquial", "Como se habla en la calle", "How people really talk"),
  d("tramites", "Trámites", "Paperwork"),
  d("reclamar", "Reclamar", "Complaining"),
  d("trabajo_frases", "En el trabajo", "At work"),
  d("reuniones", "Reuniones y videollamadas", "Meetings and video calls"),
  d("entrevista", "Entrevista de trabajo", "Job interview"),
  d("escribir_frases", "Correos y mensajes formales", "Formal emails and messages"),
  d("debatir", "Debatir", "Debating"),
];

/** Expresiones, por el sitio del que sacan la imagen. */
export const IDIOM_GROUPS: DeckInfo[] = [
  d("animales", "Con animales", "With animals"),
  d("comida", "Con comida", "With food"),
  d("cuerpo", "Con el cuerpo", "With the body"),
  d("naturaleza", "Del cielo y la tierra", "Sky and earth"),
  d("cosas", "Con cosas de casa", "With household things"),
  d("colores", "Con colores", "With colors"),
  d("suerte", "Suerte, dinero y trabajo", "Luck, money and work"),
  d("hablar", "Sobre hablar y callar", "On talking and keeping quiet"),
  d("refranes", "Refranes", "Proverbs"),
];

/** Lo que una lengua usa sin parar y las otras no tienen igual. */
export const OWN_TITLE: Record<Lang, Text> = {
  es: t("Solo en español", "Only in Spanish"),
  pt: t("Solo en portugués", "Only in Portuguese"),
  it: t("Solo en italiano", "Only in Italian"),
  fr: t("Solo en francés", "Only in French"),
};
