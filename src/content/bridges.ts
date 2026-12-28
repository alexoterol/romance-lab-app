import type { Bridge, PerLang, Text } from "../core/types";
import { BRIDGE_DEPTH } from "./bridgeDepth";

const p = (es: string, pt: string, it: string, fr: string): PerLang => ({ es, pt, it, fr });
const t = (es: string, en: string): Text => ({ es, en });

const deep = (id: string) => {
  const d = BRIDGE_DEPTH[id];
  if (!d) throw new Error(`Falta la explicación a fondo del puente «${id}»`);
  return d;
};

const sound = (
  id: string,
  latin: string,
  seg: PerLang,
  mark: PerLang,
  title: Text,
  text: Text,
  words: string,
  exception?: Text
): Bridge => ({ id, kind: "sound", latin, seg, mark, title, text, words: words.split(" "), exception, ...deep(id) });

const ending = (id: string, seg: PerLang, title: Text, text: Text, exception?: Text): Bridge => ({
  id,
  kind: "ending",
  seg,
  mark: p(...(["es", "pt", "it", "fr"].map((l) => `(${seg[l as "es"].replace(/ \/ -?/g, "|").replace(/-/g, "")})$`) as [string, string, string, string])),
  title,
  text,
  words: [],
  exception,
  ...deep(id),
});

export const SOUND_BRIDGES: Bridge[] = [
  sound(
    "ct", "-CT-", p("ch", "it", "tt", "it"), p("ch", "it", "tt", "i?t"),
    t("La noche y la leche", "Night and milk"),
    t(
      "El grupo latino -ct- se ablandó en español (ch), dejó una i en portugués y francés, y se hizo doble t en italiano.",
      "Latin -ct- softened to ch in Spanish, left an i behind in Portuguese and French, and became a double t in Italian."
    ),
    "noche leche ocho techo pecho derecho",
    t(
      "Las palabras cultas conservan el grupo en español y francés: acción, action.",
      "Learned words keep the cluster in Spanish and French: acción, action."
    )
  ),
  sound(
    "pl", "PL- CL- FL-", p("ll", "ch", "pi, chi, fi", "pl, cl, fl"), p("^ll", "^ch", "^(pi|chi|fi)", "^(pl|cl|fl)"),
    t("Lleno de lluvia", "Full of rain"),
    t(
      "Donde el español empieza con ll-, el portugués empieza con ch-. El italiano cambia la l por i, y el francés deja el grupo latino intacto.",
      "Where Spanish starts with ll-, Portuguese starts with ch-. Italian turns the l into i, and French keeps the Latin cluster whole."
    ),
    "lleno llave llama llover llorar lluvia llamar",
    t(
      "No toda ll- viene de aquí. Llegar es chegar en portugués, pero arrivare y arriver son otra palabra.",
      "Not every ll- comes from here. Llegar is chegar in Portuguese, but arrivare and arriver are a different word."
    )
  ),
  sound(
    "f", "F-", p("h", "f", "f", "f"), p("^h", "^f", "^f", "^f"),
    t("La h que fue una f", "The h that used to be an f"),
    t(
      "El español perdió la f inicial y dejó una h muda. Las otras tres la conservan: si una palabra española empieza con h, prueba a poner una f.",
      "Spanish lost its initial f and left a silent h. The other three kept it: when a Spanish word starts with h, try putting an f there."
    ),
    "hijo hacer hierro hoja harina hambre horno humo hilo higo",
    t(
      "Delante de ue la f se quedó también en español: fuego, fuerte.",
      "Before ue the f survived in Spanish too: fuego, fuerte."
    )
  ),
  sound(
    "j", "-LI- -CL-", p("j", "lh", "gli, cchi", "il, ill"), p("j", "lh", "(gli|cchi|gl)", "(ill|il)"),
    t("La j española es lh en portugués", "Spanish j is Portuguese lh"),
    t(
      "Hijo, ojo, ajo: cambia la j por lh y casi siempre tienes la palabra portuguesa. El francés usa il o ill, que suena como una y.",
      "Hijo, ojo, ajo: swap the j for lh and you usually have the Portuguese word. French uses il or ill, which sounds like English y."
    ),
    "hijo ojo ajo oreja hoja abeja paja mujer espejo trabajo",
    t(
      "Conejo es coelho en portugués y viejo es velho, pero vieux en francés ya no muestra la il.",
      "Conejo is coelho and viejo is velho in Portuguese, but French vieux no longer shows the il."
    )
  ),
  sound(
    "o", "Ŏ", p("ue", "o", "uo, o", "eu, o"), p("ue", "o", "(uo|o)", "(œu|eu|ou|o)"),
    t("La o que se partió en dos", "The o that split in two"),
    t(
      "La o breve latina se volvió ue en español. En portugués siguió siendo o. El italiano escribe uo solo si la sílaba termina en vocal: fuoco, pero porta.",
      "Latin short o became ue in Spanish. In Portuguese it stayed o. Italian writes uo only when the syllable ends in a vowel: fuoco, but porta."
    ),
    "puerta fuego nuevo huevo juego muerte cuerpo puente fuerte cuerda bueno escuela rueda"
  ),
  sound(
    "e", "Ĕ", p("ie", "e", "ie, e", "e, ie"), p("ie", "[eé]", "(ie|e)", "(iè|ie|ê|e|i(?=x))"),
    t("La e que se partió en dos", "The e that split in two"),
    t(
      "La e breve latina se volvió ie en español y siguió siendo e en portugués. El italiano escribe ie solo si la sílaba termina en vocal: miele, pietra, pero terra.",
      "Latin short e became ie in Spanish and stayed e in Portuguese. Italian writes ie only when the syllable ends in a vowel: miele, pietra, but terra."
    ),
    "tierra siete diez piedra cielo miel viento tiempo diente invierno fiesta cien fiebre hierro"
  ),
  sound(
    "ca", "CA-", p("ca, ga", "ca, ga", "ca, ga", "ch"), p("[cg]a", "[cg]a", "(cca|[cg]a)", "ch[aeèâî]"),
    t("El gato es un chat", "The gato is a chat"),
    t(
      "Delante de a, la c latina se hizo ch en francés. Las otras tres mantienen el sonido fuerte.",
      "Before a, Latin c became ch in French. The other three keep the hard sound."
    ),
    "gato cantar caballo campo cabra caro vaca boca camisa cadena castillo",
    t(
      "Los préstamos posteriores conservan la c en francés: café, carotte, calme.",
      "Later borrowings keep the c in French: café, carotte, calme."
    )
  ),
  sound(
    "s", "S + consonante", p("es-", "es-", "s-", "é-"), p("^es", "^es", "^s", "^[ée]"),
    t("Una e para poder empezar", "An e to get started"),
    t(
      "Al español y al portugués les cuesta empezar con s más consonante y añaden una e. El francés también la añadió, y luego perdió la s: étoile, école. El italiano no necesita ayuda.",
      "Spanish and Portuguese avoid starting with s plus a consonant and add an e. French added it too, then dropped the s: étoile, école. Italian needs no help."
    ),
    "escuela estado estrella escribir estudiar estudiante",
    t(
      "Las palabras cultas francesas conservan la s: espace, estomac, spécial.",
      "Learned French words keep the s: espace, estomac, spécial."
    )
  ),
  sound(
    "hat", "-S-", p("s", "s", "s", "^"), p("s", "s", "s", "[âêîôû]"),
    t("El sombrero francés tapa una s", "The French hat hides an s"),
    t(
      "El acento circunflejo suele marcar una s que dejó de pronunciarse. Si lees hôpital o fête, repón la s y aparece hospital, fiesta.",
      "A circumflex usually marks an s that stopped being pronounced. Read hôpital or fête, put the s back, and hospital and fiesta appear."
    ),
    "fiesta isla agosto gusto hospital castillo maestro costa bestia"
  ),
  sound(
    "n", "-N- -L-", p("n, l", "—", "n, l", "n, l"), p("(?<=[aeiouáéíóú])[nl](?=[aeiou]|$)", "[ãõ]", "(?<=[aeiouáéíóú])[nl](?=[aeiou]|$)", "(?<=[aeiouáéíóú])[nl](?=[aeiou]|$)"),
    t("Las letras que el portugués soltó", "The letters Portuguese let go"),
    t(
      "Entre vocales, el portugués perdió la n y la l. A veces la n dejó su nasalidad en la vocal: mão, pão, leão.",
      "Between vowels, Portuguese dropped n and l. Sometimes the n left its nasal sound on the vowel: mão, pão, leão."
    ),
    "luna mano cielo dolor color arena volar pan león lana molino",
    t(
      "Las palabras más cultas las conservan: animal, final, humano.",
      "More learned words keep them: animal, final, humano."
    )
  ),
  sound(
    "len", "-T- -P- -C-", p("d, b, g", "d, b, g", "t, p, c", "—"), p("(?<=[aeiou])[dbg]", "(?<=[aeiou])[dbg]", "(?<=[aeiou])[tpc]", "(?<=[aeiouè])v"),
    t("Tres formas de gastar una consonante", "Three ways to wear down a consonant"),
    t(
      "El italiano conserva la t, la p y la c entre vocales. El español y el portugués las suavizan en d, b y g. El francés las gasta hasta casi borrarlas: vita, vida, vie.",
      "Italian keeps t, p and c between vowels. Spanish and Portuguese soften them to d, b and g. French wears them down almost to nothing: vita, vida, vie."
    ),
    "vida rueda amigo sabor seda cabra lobo jabón moneda",
    t(
      "El italiano también suavizó la t en madre y padre. En portugués acabaron en mãe y pai.",
      "Italian softened the t too in madre and padre. In Portuguese they ended up as mãe and pai."
    )
  ),
  sound(
    "au", "AU", p("o", "ou, oi", "o", "o, au"), p("o", "(ou|oi|o)", "(o|au)", "(au|ô|o|eu)"),
    t("El oro es ouro", "Oro is ouro"),
    t(
      "El diptongo au se cerró en o en español e italiano. El portugués guardó las dos vocales: ouro, pouco, touro.",
      "The diphthong au closed to o in Spanish and Italian. Portuguese kept two vowels: ouro, pouco, touro."
    ),
    "oro toro cosa poco pobre otoño tesoro",
    t(
      "Otro viene de alterum: allí la que se volvió vocal fue la l.",
      "Otro comes from alterum: there it was the l that turned into a vowel."
    )
  ),
];

export const ENDING_BRIDGES: Bridge[] = [
  ending("cion", p("-ción", "-ção", "-zione", "-tion"), t("Nación, nação", "Nation, nação"),
    t("Miles de palabras, y todas femeninas en las cuatro lenguas.", "Thousands of words, and all of them feminine in the four languages."),
    t("La canción es canzone y chanson: palabras de uso diario que se gastaron más.", "Canción is canzone and chanson: everyday words that wore down further.")),
  ending("sion", p("-sión", "-são", "-sione", "-sion"), t("Decisión, decisão", "Decision, decisão"),
    t("La hermana de la anterior. También son femeninas.", "Sister of the previous one. Also feminine."),
    t("Pasión es paixão en portugués.", "Pasión is paixão in Portuguese.")),
  ending("dad", p("-dad / -tad", "-dade", "-tà", "-té"), t("Libertad, libertà", "Liberty, libertà"),
    t("Femeninas en las cuatro. En italiano no cambian en plural: la città, le città.", "Feminine in all four. In Italian they don't change in the plural: la città, le città."),
    t("El francés usa a veces otra palabra: bonheur, vitesse.", "French sometimes uses a different word: bonheur, vitesse.")),
  ending("mente", p("-mente", "-mente", "-mente", "-ment"), t("Rápidamente", "Quickly"),
    t("Se añade al adjetivo en femenino. Del latín mente, «con la mente».", "Added to the feminine adjective. From Latin mente, “with the mind”."),
    t("En italiano, los adjetivos en -le pierden la e: facile, facilmente.", "Italian adjectives in -le drop the e: facile, facilmente.")),
  ending("oso", p("-oso", "-oso", "-oso", "-eux"), t("Curioso, curieux", "Curious, curieux"),
    t("Solo el francés se sale de la fila. En femenino hace -euse.", "Only French steps out of line. Its feminine is -euse.")),
  ending("ico", p("-ico", "-ico", "-ico", "-ique"), t("Típico, typique", "Typical, typique"),
    t("En español y portugués llevan tilde en la antepenúltima sílaba; en italiano se pronuncian igual, pero sin tilde.", "Spanish and Portuguese write an accent on the third-to-last syllable; Italian stresses it the same way without writing it."),
    t("Público es public en francés masculino, y publique en femenino.", "Público is public in the French masculine and publique in the feminine.")),
  ending("ista", p("-ista", "-ista", "-ista", "-iste"), t("Artista", "Artist"),
    t("Sirve para hombres y mujeres: solo cambia el artículo.", "Works for men and women: only the article changes."),
    t("En italiano el plural sí distingue: gli artisti, le artiste.", "Italian does distinguish in the plural: gli artisti, le artiste.")),
  ending("ismo", p("-ismo", "-ismo", "-ismo", "-isme"), t("Turismo", "Tourism"),
    t("Siempre masculinas.", "Always masculine.")),
  ending("ario", p("-ario", "-ário", "-ario", "-aire"), t("Necesario, nécessaire", "Necessary, nécessaire"),
    t("La i salta de sitio en francés: -ario pasa a -aire.", "The i jumps in French: -ario turns into -aire.")),
  ending("encia", p("-ncia", "-ncia / -nça", "-nza", "-nce"), t("Paciencia, pazienza", "Patience, pazienza"),
    t("El italiano escribe z donde los demás escriben c.", "Italian writes z where the others write c."),
    t("Diferencia es diferença en portugués. Ciencia es scienza.", "Diferencia is diferença in Portuguese. Ciencia is scienza.")),
  ending("ble", p("-ble", "-vel", "-bile", "-ble"), t("Posible, possível", "Possible, possível"),
    t("El portugués cambia toda la terminación: -vel.", "Portuguese changes the whole ending: -vel."),
    t("Amable es gentile en italiano; amabile existe, pero suena literario.", "Amable is gentile in Italian; amabile exists but sounds literary.")),
  ending("al", p("-al", "-al", "-ale", "-al / -el"), t("Natural, naturel", "Natural, naturel"),
    t("El italiano añade una e. El francés se reparte entre -al y -el, y eso hay que aprenderlo.", "Italian adds an e. French is split between -al and -el, and that part has to be learned."),
    t("Personal es pessoal en portugués.", "Personal is pessoal in Portuguese.")),
  ending("ivo", p("-ivo", "-ivo", "-ivo", "-if"), t("Activo, actif", "Active, actif"),
    t("En francés el femenino recupera la v: active.", "The French feminine gets its v back: active.")),
  ending("or", p("-or", "-or", "-ore", "-eur"), t("Valor, valeur", "Value, valeur"),
    t("Ojo con el género: las abstractas son masculinas en español e italiano y femeninas en francés: el valor, la valeur.", "Watch the gender: abstract nouns are masculine in Spanish and Italian but feminine in French: el valor, la valeur."),
    t("Error es erro en portugués.", "Error is erro in Portuguese.")),
  ending("aje", p("-aje", "-agem", "-aggio", "-age"), t("Viaje, viagem", "Trip, viagem"),
    t("Masculinas en tres lenguas y femeninas en portugués: a viagem, a mensagem.", "Masculine in three languages and feminine in Portuguese: a viagem, a mensagem."),
    t("Garaje es garage en italiano, tomada del francés sin cambios. Voyage lleva una y.", "Garaje is garage in Italian, taken from French unchanged. Voyage has a y.")),
  ending("ura", p("-ura", "-ura", "-ura", "-ure"), t("Cultura", "Culture"),
    t("Femeninas en las cuatro.", "Feminine in all four.")),
  ending("ia", p("-ia", "-ia", "-ia", "-ie / -ire"), t("Historia, histoire", "History, histoire"),
    t("El francés adelanta la i: -oria pasa a -oire.", "French moves the i forward: -oria becomes -oire."),
    t("Familia es famiglia y famille: la l se ablandó.", "Familia is famiglia and famille: the l softened.")),
  ending("logia", p("-logía", "-logia", "-logia", "-logie"), t("Biología", "Biology"),
    t("El español marca la tilde en la i; en portugués e italiano el acento cae ahí sin escribirse.", "Spanish writes the accent on the i; Portuguese and Italian stress it without writing it.")),
  ending("ente", p("-ente", "-ente", "-ente", "-ent"), t("Diferente, différent", "Different, différent"),
    t("En francés la t final no suena en masculino, y sí en femenino: différente.", "In French the final t is silent in the masculine and sounded in the feminine: différente.")),
  ending("ante", p("-ante", "-ante", "-ante", "-ant"), t("Importante", "Important"),
    t("Gemela de la anterior: la vocal que lleva el español es la que llevan las demás.", "Twin of the previous one: whichever vowel Spanish has, the others have too.")),
  ending("ano", p("-ano", "-ano", "-ano", "-ain"), t("Humano, humain", "Human, humain"),
    t("Y en femenino francés, -aine: humaine, romaine.", "And in the French feminine, -aine: humaine, romaine."),
    t("Italiano es italien, con -ien.", "Italiano is italien, with -ien.")),
];

export const BRIDGES: Bridge[] = [...SOUND_BRIDGES, ...ENDING_BRIDGES];
