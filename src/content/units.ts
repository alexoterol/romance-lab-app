import type { Cloze, GrammarRow, Lang, Level, PerLang, Sentence, Text, Unit } from "../core/types";
import { A1 } from "./depth/a1";
import { A2 } from "./depth/a2";
import { B1 } from "./depth/b1";
import { ES } from "./depth/es";
import { TIPS } from "./depth/tips";
import { TIPS_ES } from "./depth/tipsEs";
import { ADVERBS, REFLEXIVES } from "./late/a2";
import { LATE_B1 } from "./late/b1";
import { LATE_B2A } from "./late/b2a";
import { LATE_B2B } from "./late/b2b";
import { LATE_B2C } from "./late/b2c";
import type { LateUnit } from "./late/kit";

/** La explicación larga de cada unidad vive en depth/, un archivo por nivel. */
const DEPTH = { ...A1, ...A2, ...B1 };

const p = (es: string, pt: string, it: string, fr: string): PerLang => ({ es, pt, it, fr });
const t = (es: string, en: string): Text => ({ es, en });
const s = (es: string, pt: string, it: string, fr: string, en: string): Sentence => ({ es, pt, it, fr, en });

interface RowIn { title: Text; forms: PerLang; text: Text; example: Sentence; watch?: Text }
/** lengua, frase con hueco, opciones (la primera es la correcta), significado, explicación */
type DrillIn = [Lang, string, string, Text, Text];

let n = 0;
function unit(id: string, level: Level, title: Text, intro: Text, words: string, rows: RowIn[], drills: DrillIn[]): Unit {
  n += 1;
  const deep = DEPTH[id];
  const es = ES[id];
  if (!deep || !es || deep.rows.length !== rows.length) throw new Error(`Falta la explicación a fondo de «${id}», o no cuadra con sus patrones`);
  return {
    id,
    n,
    level,
    title,
    intro,
    words: words.split(",").map((w) => w.trim()),
    rows: rows.map((r, i) => ({ id: `${id}.${i + 1}`, ...r, ...deep.rows[i]!, tips: tipsOf(id, i, TIPS[`${id}.${i + 1}`]) })),
    riddles: [...deep.riddles, es.riddle],
    recap: deep.recap,
    mission: deep.mission,
    drills: clozes(id, [...drills, ...es.drills]),
  };
}

const tipsOf = (id: string, i: number, tips: GrammarRow["tips"] = {}): GrammarRow["tips"] => {
  const es = TIPS_ES[`${id}.${i + 1}`];
  return es ? { es, ...tips } : tips;
};

function clozes(id: string, drills: DrillIn[]): Cloze[] {
  return drills.map(([lang, sentence, opts, meaning, why], i) => {
    const options = opts.split("|");
    return { id: `${id}.d${i + 1}`, lang, sentence, options, answer: options[0]!, meaning, why };
  });
}

/** Las unidades de late/ ya vienen enteras: solo falta numerarlas. */
function late({ id, level, title, intro, words, rows, drills, riddles, recap, mission }: LateUnit): Unit {
  n += 1;
  return {
    id, n, level, title, intro, riddles, recap, mission,
    words: words.split(",").map((w) => w.trim()),
    rows: rows.map((r, i) => ({ ...r, id: `${id}.${i + 1}`, tips: tipsOf(id, i, r.tips) })),
    drills: clozes(id, drills),
  };
}

export const UNITS: Unit[] = [
  unit(
    "genero", "A1",
    t("Donde tu lengua te engaña", "Where your language misleads you"),
    t(
      "Las cuatro lenguas reparten los nombres en masculinos y femeninos. Casi siempre coinciden, y lo que de verdad hay que aprender es dónde no.",
      "All four languages sort nouns into masculine and feminine. They nearly always agree, so what you really need to learn is where they don't."
    ),
    "libro, casa, noche, leche, árbol, puente, color, sal, nariz, flor, diente, mar",
    [
      {
        title: t("La terminación da la pista", "The ending gives it away"),
        forms: p("el libro, la casa", "o livro, a casa", "il libro, la casa", "le livre, la maison"),
        text: t(
          "En español, portugués e italiano, -o suele ser masculino y -a femenino. El francés perdió esas vocales finales, así que cada nombre se aprende con su artículo.",
          "In Spanish, Portuguese and Italian, -o is usually masculine and -a feminine. French lost those final vowels, so learn every noun together with its article."
        ),
        example: s("El libro está en la casa.", "O livro está na casa.", "Il libro è nella casa.", "Le livre est dans la maison.", "The book is in the house."),
      },
      {
        title: t("Parecen femeninas y no lo son", "They look feminine but aren't"),
        forms: p("el problema", "o problema", "il problema", "le problème"),
        text: t(
          "Las palabras de origen griego en -ma son masculinas en las cuatro lenguas: problema, sistema, tema, clima.",
          "Greek words ending in -ma are masculine in all four languages: problema, sistema, tema, clima."
        ),
        example: s("El problema es el sistema.", "O problema é o sistema.", "Il problema è il sistema.", "Le problème est le système.", "The problem is the system."),
      },
      {
        title: t("La misma palabra, otro género", "Same word, different gender"),
        forms: p("la leche, el puente", "o leite, a ponte", "il latte, il ponte", "le lait, le pont"),
        text: t(
          "Con leche y sal, el español se queda solo en el femenino. Con puente, nariz y árbol hay que mirar una por una.",
          "With leche and sal, Spanish stands alone in the feminine. With puente, nariz and árbol you have to check one by one."
        ),
        example: s("La leche está fría.", "O leite está frio.", "Il latte è freddo.", "Le lait est froid.", "The milk is cold."),
        watch: t("El árbol es femenino en portugués: a árvore.", "Tree is feminine in Portuguese: a árvore."),
      },
      {
        title: t("Los colores y los dolores", "Colors and pains"),
        forms: p("el color, el dolor", "a cor, a dor", "il colore, il dolore", "la couleur, la douleur"),
        text: t(
          "Los abstractos en -or son masculinos en español e italiano. En portugués, cor y dor son femeninas, y en francés lo son casi todos los en -eur.",
          "Abstract nouns in -or are masculine in Spanish and Italian. In Portuguese, cor and dor are feminine, and in French nearly all the -eur ones are."
        ),
        example: s("Me gusta el color de la flor.", "Eu gosto da cor da flor.", "Mi piace il colore del fiore.", "J'aime la couleur de la fleur.", "I like the color of the flower."),
      },
    ],
    [
      ["pt", "___ leite está frio.", "O|A|El", t("La leche está fría.", "The milk is cold."), t("Leite es masculino en portugués.", "Leite is masculine in Portuguese.")],
      ["pt", "Eu gosto d___ cor azul.", "a|o|as", t("Me gusta el color azul.", "I like the color blue."), t("Cor es femenina: de + a = da.", "Cor is feminine: de + a = da.")],
      ["pt", "___ árvore é velha.", "A|O|La", t("El árbol es viejo.", "The tree is old."), t("El portugués conserva el femenino del latín arborem.", "Portuguese kept the feminine of Latin arborem.")],
      ["pt", "___ ponte é nova.", "A|O|El", t("El puente es nuevo.", "The bridge is new."), t("Ponte es femenina en portugués, y masculina en las otras tres.", "Ponte is feminine in Portuguese and masculine in the other three.")],
      ["it", "___ latte è freddo.", "Il|La|Lo", t("La leche está fría.", "The milk is cold."), t("Latte es masculino.", "Latte is masculine.")],
      ["it", "___ problema è difficile.", "Il|La|Lo", t("El problema es difícil.", "The problem is difficult."), t("Los nombres griegos en -ma son masculinos.", "Greek nouns in -ma are masculine.")],
      ["it", "___ fiore è rosso.", "Il|La|Lo", t("La flor es roja.", "The flower is red."), t("Fiore es masculino en italiano, y femenina en las otras tres.", "Fiore is masculine in Italian and feminine in the other three.")],
      ["fr", "J'aime ___ couleur bleue.", "la|le|l'", t("Me gusta el color azul.", "I like the color blue."), t("Los abstractos en -eur son femeninos en francés.", "Abstract nouns in -eur are feminine in French.")],
      ["fr", "___ mer est froide.", "La|Le|L'", t("El mar está frío.", "The sea is cold."), t("Mer es femenina en francés.", "Mer is feminine in French.")],
      ["fr", "___ problème est simple.", "Le|La|L'", t("El problema es sencillo.", "The problem is simple."), t("Problème es masculino, como en las otras tres.", "Problème is masculine, as in the other three.")],
      ["es", "___ leche está fría.", "La|El|Lo", t("La leche está fría.", "The milk is cold."), t("El español es la única de las cuatro en la que leche es femenina.", "Spanish is the only one of the four where milk is feminine.")],
    ]
  ),

  unit(
    "articulos", "A1",
    t("Artículos que se pegan", "Articles that stick"),
    t(
      "El artículo se funde con la preposición que va delante. El español solo lo hace dos veces; las otras tres, todo el tiempo.",
      "The article melts into the preposition before it. Spanish only does it twice; the other three do it all the time."
    ),
    "agua, pan, vino, amigo, estudiante, calle, ciudad, escuela, mesa, plaza",
    [
      {
        title: t("El, la, los, las", "The"),
        forms: p("el, la, los, las", "o, a, os, as", "il, lo, l', la, i, gli, le", "le, la, l', les"),
        text: t(
          "El italiano usa lo y gli delante de s + consonante, z, gn y ps: lo studente, gli studenti. El italiano y el francés ponen l' ante vocal.",
          "Italian uses lo and gli before s + consonant, z, gn and ps: lo studente, gli studenti. Italian and French use l' before a vowel."
        ),
        example: s("El estudiante bebe el agua.", "O estudante bebe a água.", "Lo studente beve l'acqua.", "L'étudiant boit l'eau.", "The student drinks the water."),
      },
      {
        title: t("De + el", "Of the"),
        forms: p("del, de la", "do, da, dos, das", "del, dello, della, dei…", "du, de la, de l', des"),
        text: t(
          "El portugués y el italiano contraen con todos los artículos. El francés, con el masculino y el plural.",
          "Portuguese and Italian contract with every article. French does it with the masculine and the plural."
        ),
        example: s("La puerta de la escuela.", "A porta da escola.", "La porta della scuola.", "La porte de l'école.", "The door of the school."),
      },
      {
        title: t("En + el", "In the"),
        forms: p("en el, en la", "no, na, nos, nas", "nel, nello, nella…", "dans le, dans la"),
        text: t(
          "No en portugués no significa «no»: es em + o. En francés, dans no se contrae.",
          "Portuguese no doesn't mean “no”: it is em + o. French dans doesn't contract."
        ),
        example: s("Hay agua en el vaso.", "Há água no copo.", "C'è acqua nel bicchiere.", "Il y a de l'eau dans le verre.", "There's water in the glass."),
      },
      {
        title: t("Un poco de: el partitivo", "Some: the partitive"),
        forms: p("pan, agua", "pão, água", "del pane, dell'acqua", "du pain, de l'eau"),
        text: t(
          "Para una cantidad sin precisar, el francés exige du, de la o des. En italiano es opcional, y en español y portugués no se pone nada.",
          "For an unspecified amount, French requires du, de la or des. In Italian it's optional, and Spanish and Portuguese use nothing."
        ),
        example: s("Quiero pan y vino.", "Quero pão e vinho.", "Voglio del pane e del vino.", "Je veux du pain et du vin.", "I want bread and wine."),
      },
    ],
    [
      ["pt", "O livro está ___ mesa.", "na|em a|da", t("El libro está en la mesa.", "The book is on the table."), t("Em + a = na.", "Em + a = na.")],
      ["pt", "A porta ___ escola é azul.", "da|do|de a", t("La puerta de la escuela es azul.", "The school door is blue."), t("De + a = da.", "De + a = da.")],
      ["pt", "Moro ___ Rio de Janeiro.", "no|em|na", t("Vivo en Río de Janeiro.", "I live in Rio de Janeiro."), t("O Rio lleva artículo: em + o = no.", "O Rio takes an article: em + o = no.")],
      ["it", "___ studente legge.", "Lo|Il|L'", t("El estudiante lee.", "The student reads."), t("Ante s + consonante se usa lo.", "Before s + consonant, use lo.")],
      ["it", "Siamo ___ città vecchia.", "nella|in la|nel", t("Estamos en la ciudad vieja.", "We are in the old town."), t("In + la = nella.", "In + la = nella.")],
      ["it", "___ amici arrivano oggi.", "Gli|I|Le", t("Los amigos llegan hoy.", "The friends arrive today."), t("Ante vocal, el plural masculino es gli.", "Before a vowel, the masculine plural is gli.")],
      ["fr", "Je veux ___ pain.", "du|de la|de le", t("Quiero pan.", "I want some bread."), t("Cantidad sin precisar: de + le = du.", "Unspecified amount: de + le = du.")],
      ["fr", "La porte ___ école est bleue.", "de l'|du|de la", t("La puerta de la escuela es azul.", "The school door is blue."), t("Ante vocal, de l' no se contrae.", "Before a vowel, de l' doesn't contract.")],
      ["fr", "Tu bois ___ eau.", "de l'|du|des", t("Bebes agua.", "You drink water."), t("Eau es femenina y empieza por vocal.", "Eau is feminine and starts with a vowel.")],
      ["es", "Vengo ___ mercado.", "del|de el|de la", t("Vengo del mercado.", "I come from the market."), t("De + el = del. Es una de las dos contracciones del español.", "De + el = del, one of only two contractions in Spanish.")],
    ]
  ),

  unit(
    "plurales", "A1",
    t("Uno y muchos", "One and many"),
    t(
      "Aquí la familia se divide en dos: el oeste añade una s, e Italia cambia la vocal.",
      "Here the family splits in two: the west adds an s, and Italy changes the vowel."
    ),
    "pan, león, mano, animal, día, perro, gato, ojo, huevo, hermano, hermana, flor",
    [
      {
        title: t("Añadir una s o cambiar la vocal", "Add an s or change the vowel"),
        forms: p("gatos, casas", "gatos, casas", "gatti, case", "chats, maisons"),
        text: t(
          "En italiano, -o y -e pasan a -i, y -a pasa a -e. La s francesa se escribe pero no se oye: el plural lo marca el artículo, le chat, les chats.",
          "In Italian, -o and -e become -i, and -a becomes -e. The French s is written but silent: the article carries the plural, le chat, les chats."
        ),
        example: s("Los gatos duermen.", "Os gatos dormem.", "I gatti dormono.", "Les chats dorment.", "The cats are sleeping."),
      },
      {
        title: t("El plural de -ão", "The plural of -ão"),
        forms: p("leones, manos, panes", "leões, mãos, pães", "leoni, mani, pani", "lions, mains, pains"),
        text: t(
          "El portugués tiene tres plurales para -ão. El español te da la clave: leones, leões; manos, mãos; panes, pães.",
          "Portuguese has three plurals for -ão. Spanish gives you the key: leones, leões; manos, mãos; panes, pães."
        ),
        example: s("Los leones son grandes y fuertes.", "Os leões são grandes e fortes.", "I leoni sono grandi e forti.", "Les lions sont grands et forts.", "Lions are big and strong."),
      },
      {
        title: t("Las que acaban en l", "Words ending in l"),
        forms: p("animales", "animais", "animali", "animaux"),
        text: t(
          "El portugués cambia la l por is. El francés convierte -al en -aux.",
          "Portuguese swaps the l for is. French turns -al into -aux."
        ),
        example: s("Los animales viven aquí.", "Os animais vivem aqui.", "Gli animali vivono qui.", "Les animaux vivent ici.", "The animals live here."),
      },
      {
        title: t("Plurales rebeldes", "Rebel plurals"),
        forms: p("los huevos, los ojos", "os ovos, os olhos", "le uova, gli occhi", "les œufs, les yeux"),
        text: t(
          "Algunas partes del cuerpo y algunos alimentos italianos son masculinos en singular y femeninos en plural: il braccio, le braccia; l'uovo, le uova.",
          "Some Italian body parts and foods are masculine in the singular and feminine in the plural: il braccio, le braccia; l'uovo, le uova."
        ),
        example: s("Los ojos son verdes.", "Os olhos são verdes.", "Gli occhi sono verdi.", "Les yeux sont verts.", "The eyes are green."),
      },
    ],
    [
      ["pt", "Os ___ são grandes.", "leões|leãos|leães", t("Los leones son grandes.", "Lions are big."), t("Leones, leões: -ones corresponde a -ões.", "Leones, leões: -ones matches -ões.")],
      ["pt", "Lavo as ___.", "mãos|mães|mões", t("Me lavo las manos.", "I wash my hands."), t("Manos, mãos. Mães son madres.", "Manos, mãos. Mães means mothers.")],
      ["pt", "Os ___ dormem.", "animais|animales|animals", t("Los animales duermen.", "The animals sleep."), t("-al hace el plural en -ais.", "-al forms its plural in -ais.")],
      ["it", "Due ___, per favore.", "caffè|caffès|caffi", t("Dos cafés, por favor.", "Two coffees, please."), t("Las palabras con acento final no cambian.", "Words with a final accent don't change.")],
      ["it", "Le ___ sono chiuse.", "porte|porti|portas", t("Las puertas están cerradas.", "The doors are closed."), t("-a pasa a -e.", "-a becomes -e.")],
      ["it", "Compro sei ___.", "uova|uovi|uove", t("Compro seis huevos.", "I buy six eggs."), t("L'uovo es masculino; le uova, femenino plural.", "L'uovo is masculine; le uova is feminine plural.")],
      ["fr", "J'ai deux ___.", "chevaux|chevals|cheval", t("Tengo dos caballos.", "I have two horses."), t("-al pasa a -aux.", "-al becomes -aux.")],
      ["fr", "Tu as de beaux ___.", "yeux|œils|yeuxs", t("Tienes unos ojos bonitos.", "You have beautiful eyes."), t("Un œil, des yeux.", "Un œil, des yeux.")],
      ["fr", "___ chats dorment.", "Les|Le|La", t("Los gatos duermen.", "The cats sleep."), t("La s de chats no suena: el plural se oye en les.", "The s in chats is silent: you hear the plural in les.")],
      ["es", "Los ___ rugen.", "leones|leons|leónes", t("Los leones rugen.", "Lions roar."), t("Tras consonante se añade -es, y la tilde desaparece.", "After a consonant add -es, and the accent drops.")],
    ]
  ),

  unit(
    "ser", "A1",
    t("Ser, estar y tener años", "Being, and having years"),
    t(
      "El español y el portugués tienen dos verbos donde el francés tiene uno solo. El italiano se queda a medio camino.",
      "Spanish and Portuguese have two verbs where French has just one. Italian sits halfway."
    ),
    "ser, tener, hambre, frío, año, hijo, madre, padre, hombre, mujer, niño, feliz",
    [
      {
        title: t("Lo que eres", "What you are"),
        forms: p("soy, eres, es, somos, son", "sou, és, é, somos, são", "sono, sei, è, siamo, sono", "suis, es, est, sommes, sont"),
        text: t(
          "Identidad, origen, profesión: ser, ser, essere, être.",
          "Identity, origin, job: ser, ser, essere, être."
        ),
        example: s("Soy de Roma.", "Sou de Roma.", "Sono di Roma.", "Je suis de Rome.", "I'm from Rome."),
      },
      {
        title: t("Cómo y dónde estás", "How and where you are"),
        forms: p("estoy, estás, está", "estou, estás, está", "sono / sto", "je suis"),
        text: t(
          "El italiano usa essere para el lugar y el estado, y stare para la salud: come stai? El francés usa être, y para la salud, aller: ça va?",
          "Italian uses essere for place and state, and stare for health: come stai? French uses être, and aller for health: ça va?"
        ),
        example: s("Estoy cansado, pero estoy bien.", "Estou cansado, mas estou bem.", "Sono stanco, ma sto bene.", "Je suis fatigué, mais je vais bien.", "I'm tired, but I'm fine."),
      },
      {
        title: t("Lo que está pasando ahora", "What's happening right now"),
        forms: p("estoy comiendo", "estou comendo", "sto mangiando", "je mange"),
        text: t(
          "Tres lenguas usan estar + gerundio. El francés usa el presente; si quiere insistir, dice je suis en train de manger. En Portugal se oye estou a comer.",
          "Three languages use “to be” + gerund. French uses the plain present; for emphasis it says je suis en train de manger. In Portugal you'll hear estou a comer."
        ),
        example: s("Los niños están durmiendo.", "Os meninos estão dormindo.", "I bambini stanno dormendo.", "Les enfants dorment.", "The children are sleeping."),
      },
      {
        title: t("Los años se tienen", "You have your years"),
        forms: p("tengo 20 años", "tenho 20 anos", "ho 20 anni", "j'ai 20 ans"),
        text: t(
          "La edad, el hambre, el frío y el miedo se tienen en las cuatro. En portugués también se dice estou com fome.",
          "Age, hunger, cold and fear are things you “have” in all four. Portuguese also says estou com fome."
        ),
        example: s("Tengo hambre y frío.", "Tenho fome e frio.", "Ho fame e freddo.", "J'ai faim et froid.", "I'm hungry and cold."),
      },
    ],
    [
      ["pt", "Eu ___ do Equador.", "sou|estou|é", t("Soy de Ecuador.", "I'm from Ecuador."), t("El origen va con ser.", "Origin takes ser.")],
      ["pt", "Nós ___ em casa.", "estamos|somos|são", t("Estamos en casa.", "We're at home."), t("El lugar donde estás ahora va con estar.", "Where you are right now takes estar.")],
      ["pt", "Ela ___ vinte anos.", "tem|é|está", t("Ella tiene veinte años.", "She's twenty."), t("La edad se tiene.", "You “have” your age.")],
      ["it", "Come ___?", "stai|sei|hai", t("¿Cómo estás?", "How are you?"), t("La salud va con stare.", "Health takes stare.")],
      ["it", "La banca ___ in piazza.", "è|sono|ha", t("El banco está en la plaza.", "The bank is in the square."), t("La ubicación va con essere.", "Location takes essere.")],
      ["it", "___ fame.", "Ho|Sono|Sto", t("Tengo hambre.", "I'm hungry."), t("El hambre se tiene: avere fame.", "You “have” hunger: avere fame.")],
      ["it", "I bambini ___ mangiando.", "stanno|sono|hanno", t("Los niños están comiendo.", "The children are eating."), t("Stare + gerundio.", "Stare + gerund.")],
      ["fr", "J'___ vingt ans.", "ai|suis|es", t("Tengo veinte años.", "I'm twenty."), t("La edad se tiene: avoir.", "You “have” your age: avoir.")],
      ["fr", "Nous ___ à la maison.", "sommes|avons|êtes", t("Estamos en casa.", "We're at home."), t("Être sirve para ser y para estar.", "Être covers both kinds of being.")],
      ["fr", "Comment ___-tu ?", "vas|est|as", t("¿Cómo estás?", "How are you?"), t("Para la salud, el francés usa aller.", "For health, French uses aller.")],
      ["es", "La fiesta ___ en mi casa.", "es|está|hay", t("La fiesta es en mi casa.", "The party is at my house."), t("Los eventos tienen lugar con ser, no con estar.", "Events take place with ser, not estar.")],
    ]
  ),

  unit(
    "presente", "A1",
    t("El presente y quién habla", "The present, and who's talking"),
    t(
      "Las terminaciones se parecen tanto que puedes aprenderlas en una sola tabla. El francés es el que obliga a decir siempre el pronombre.",
      "The endings are so alike that one table covers them. French is the one that makes you say the pronoun every time."
    ),
    "hablar, comer, dormir, vivir, cantar, trabajar, escribir, leer, abrir, llegar, palabra, trabajo",
    [
      {
        title: t("Hablo, falo, parlo, parle", "I speak"),
        forms: p("hablo, hablas, habla, hablamos, habláis, hablan", "falo, falas, fala, falamos, falais, falam", "parlo, parli, parla, parliamo, parlate, parlano", "parle, parles, parle, parlons, parlez, parlent"),
        text: t(
          "La primera persona acaba en -o en las tres del sur. En francés, parle, parles y parlent suenan exactamente igual.",
          "The first person ends in -o in the three southern languages. In French, parle, parles and parlent sound exactly the same."
        ),
        example: s("Hablo con mi hermano.", "Falo com meu irmão.", "Parlo con mio fratello.", "Je parle avec mon frère.", "I talk with my brother."),
      },
      {
        title: t("El pronombre sobra, menos en francés", "The pronoun is optional, except in French"),
        forms: p("(yo) como", "(eu) como", "(io) mangio", "je mange"),
        text: t(
          "El verbo ya dice quién habla en español, portugués e italiano. En Brasil, eu, você y a gente se dicen mucho más que en Portugal.",
          "The verb already tells you who's speaking in Spanish, Portuguese and Italian. In Brazil, eu, você and a gente are said much more than in Portugal."
        ),
        example: s("Vivimos en la ciudad.", "Moramos na cidade.", "Viviamo in città.", "Nous habitons en ville.", "We live in the city."),
      },
      {
        title: t("Tú y usted", "Two kinds of you"),
        forms: p("tú / usted", "você / o senhor", "tu / Lei", "tu / vous"),
        text: t(
          "En casi todo Brasil, você es el trato normal, con el verbo en tercera persona. En italiano, la forma de respeto es Lei, «ella».",
          "In most of Brazil, você is the everyday word, with a third-person verb. In Italian the polite form is Lei, literally “she”."
        ),
        example: s("¿Usted habla español?", "O senhor fala espanhol?", "Lei parla spagnolo?", "Vous parlez espagnol ?", "Do you speak Spanish?"),
      },
      {
        title: t("La gente y nosotros", "People, and us"),
        forms: p("nosotros vamos", "a gente vai", "noi andiamo", "on va"),
        text: t(
          "Al hablar, los brasileños dicen a gente y los franceses on, los dos con el verbo en singular, para decir «nosotros».",
          "In speech, Brazilians say a gente and the French say on, both with a singular verb, to mean “we”."
        ),
        example: s("Vamos a la playa.", "A gente vai à praia.", "Andiamo in spiaggia.", "On va à la plage.", "We're going to the beach."),
      },
    ],
    [
      ["pt", "Eu ___ português.", "falo|fala|falas", t("Hablo portugués.", "I speak Portuguese."), t("Eu termina en -o.", "Eu takes -o.")],
      ["pt", "Você ___ em casa?", "trabalha|trabalhas|trabalho", t("¿Trabajas en casa?", "Do you work at home?"), t("Você lleva el verbo en tercera persona.", "Você takes a third-person verb.")],
      ["pt", "A gente ___ muito.", "come|comemos|comem", t("Comemos mucho.", "We eat a lot."), t("A gente significa «nosotros», pero el verbo va en singular.", "A gente means “we”, but the verb is singular.")],
      ["it", "Tu ___ italiano?", "parli|parla|parlas", t("¿Hablas italiano?", "Do you speak Italian?"), t("La segunda persona italiana acaba en -i.", "The Italian second person ends in -i.")],
      ["it", "Noi ___ in città.", "viviamo|vivemo|vivono", t("Vivimos en la ciudad.", "We live in the city."), t("Nosotros es siempre -iamo.", "We is always -iamo.")],
      ["it", "Loro ___ un libro.", "leggono|leggano|legge", t("Ellos leen un libro.", "They read a book."), t("Los verbos en -ere hacen -ono.", "-ere verbs take -ono.")],
      ["fr", "Nous ___ français.", "parlons|parlez|parlent", t("Hablamos francés.", "We speak French."), t("Nous lleva -ons.", "Nous takes -ons.")],
      ["fr", "___ mange du pain.", "Je|Nous|—", t("Como pan.", "I eat bread."), t("En francés el pronombre es obligatorio.", "In French the pronoun is compulsory.")],
      ["fr", "On ___ à Paris.", "arrive|arrivons|arrivent", t("Llegamos a París.", "We arrive in Paris."), t("On va con el verbo en singular.", "On takes a singular verb.")],
      ["es", "Ellos ___ en Quito.", "viven|vivan|vivem", t("Ellos viven en Quito.", "They live in Quito."), t("Los verbos en -ir hacen -en.", "-ir verbs take -en.")],
    ]
  ),

  unit(
    "adjetivos", "A1",
    t("Mío, tuyo, bonito", "Mine, yours, beautiful"),
    t(
      "Los adjetivos copian el género y el número del nombre. Los posesivos también, y en italiano y portugués además llevan artículo.",
      "Adjectives copy the gender and number of the noun. So do possessives, and in Italian and Portuguese they take an article too."
    ),
    "bueno, nuevo, viejo, grande, pequeño, bonito, rojo, negro, blanco, camisa, abuelo, joven",
    [
      {
        title: t("Concordar", "Matching"),
        forms: p("bueno, buena, buenos, buenas", "bom, boa, bons, boas", "buono, buona, buoni, buone", "bon, bonne, bons, bonnes"),
        text: t(
          "En francés el femenino añade una e que hace sonar la consonante final: bon es nasal y en bonne se oye la n.",
          "In French the feminine adds an e that wakes up the final consonant: bon is nasal, and in bonne you hear the n."
        ),
        example: s("Es una buena amiga.", "É uma boa amiga.", "È una buona amica.", "C'est une bonne amie.", "She's a good friend."),
      },
      {
        title: t("Antes o después", "Before or after"),
        forms: p("un coche rojo", "um carro vermelho", "una macchina rossa", "une voiture rouge"),
        text: t(
          "Los colores van detrás en las cuatro. El francés pone delante un grupo corto y frecuente: beau, bon, petit, grand, jeune, vieux, nouveau.",
          "Colors come after the noun in all four. French puts a short, common group in front: beau, bon, petit, grand, jeune, vieux, nouveau."
        ),
        example: s("Una casa pequeña y blanca.", "Uma casa pequena e branca.", "Una casa piccola e bianca.", "Une petite maison blanche.", "A small white house."),
      },
      {
        title: t("El artículo del posesivo", "The possessive's article"),
        forms: p("mi libro", "(o) meu livro", "il mio libro", "mon livre"),
        text: t(
          "El italiano dice «el mío libro». En portugués el artículo es normal en Portugal y opcional en Brasil.",
          "Italian says “the my book”. In Portuguese the article is standard in Portugal and optional in Brazil."
        ),
        example: s("Mi camisa es nueva.", "Minha camisa é nova.", "La mia camicia è nuova.", "Ma chemise est neuve.", "My shirt is new."),
        watch: t("Con la familia en singular, el italiano quita el artículo: mio padre, mia sorella.", "With singular family members, Italian drops the article: mio padre, mia sorella."),
      },
      {
        title: t("Mon amie, no ma amie", "Mon amie, not ma amie"),
        forms: p("mi amiga", "minha amiga", "la mia amica", "mon amie"),
        text: t(
          "Ante vocal, el francés usa mon, ton y son aunque el nombre sea femenino, para no juntar dos vocales.",
          "Before a vowel, French uses mon, ton and son even with a feminine noun, to keep two vowels apart."
        ),
        example: s("Mi escuela es grande.", "Minha escola é grande.", "La mia scuola è grande.", "Mon école est grande.", "My school is big."),
      },
    ],
    [
      ["pt", "É uma ___ ideia.", "boa|bom|bona", t("Es una buena idea.", "It's a good idea."), t("Bom, boa.", "Bom, boa.")],
      ["pt", "___ irmã é jovem.", "Minha|Meu|Mia", t("Mi hermana es joven.", "My sister is young."), t("El posesivo concuerda con lo poseído: irmã es femenina.", "The possessive agrees with what is owned: irmã is feminine.")],
      ["pt", "As camisas são ___.", "brancas|branca|brancos", t("Las camisas son blancas.", "The shirts are white."), t("Femenino plural.", "Feminine plural.")],
      ["it", "___ libro è nuovo.", "Il mio|Mio|La mia", t("Mi libro es nuevo.", "My book is new."), t("El posesivo italiano lleva artículo.", "Italian possessives take an article.")],
      ["it", "___ padre è alto.", "Mio|Il mio|La mia", t("Mi padre es alto.", "My father is tall."), t("Familiar en singular: sin artículo.", "Singular family member: no article.")],
      ["it", "Le case sono ___.", "piccole|piccoli|piccola", t("Las casas son pequeñas.", "The houses are small."), t("Femenino plural en -e.", "Feminine plural in -e.")],
      ["fr", "C'est une ___ amie.", "bonne|bon|bonnes", t("Es una buena amiga.", "She's a good friend."), t("Femenino: bonne.", "Feminine: bonne.")],
      ["fr", "___ école est grande.", "Mon|Ma|Mes", t("Mi escuela es grande.", "My school is big."), t("Ante vocal, mon también con femeninos.", "Before a vowel, mon even with feminine nouns.")],
      ["fr", "Une ___ maison.", "petite|petit|petits", t("Una casa pequeña.", "A small house."), t("Petit va delante y concuerda.", "Petit goes in front and agrees.")],
      ["es", "Mis hermanas son ___.", "jóvenes|jovenes|jóvenas", t("Mis hermanas son jóvenes.", "My sisters are young."), t("Joven no cambia de género y el plural lleva tilde.", "Joven has one form for both genders, and the plural takes an accent.")],
    ]
  ),

  unit(
    "negar", "A1",
    t("Decir que no y preguntar", "Saying no and asking"),
    t(
      "Negar es fácil en tres lenguas y doble en francés. Preguntar es cuestión de entonación en casi todas.",
      "Negating is simple in three languages and double in French. Asking is mostly a matter of intonation."
    ),
    "saber, querer, entender, no, sí, nunca, siempre, pregunta, respuesta, hoy, mañana, ayer",
    [
      {
        title: t("No, não, non, ne… pas", "Not"),
        forms: p("no hablo", "não falo", "non parlo", "je ne parle pas"),
        text: t(
          "El francés envuelve el verbo. Al hablar, el ne casi siempre desaparece: je parle pas.",
          "French wraps the verb. In speech the ne nearly always disappears: je parle pas."
        ),
        example: s("No entiendo la pregunta.", "Não entendo a pergunta.", "Non capisco la domanda.", "Je ne comprends pas la question.", "I don't understand the question."),
      },
      {
        title: t("Nada, nadie, nunca", "Nothing, nobody, never"),
        forms: p("no veo nada", "não vejo nada", "non vedo niente", "je ne vois rien"),
        text: t(
          "La doble negación es correcta en las cuatro. En francés, rien, personne y jamais ocupan el lugar de pas.",
          "Double negatives are correct in all four. In French, rien, personne and jamais take the place of pas."
        ),
        example: s("Nunca como carne.", "Nunca como carne.", "Non mangio mai carne.", "Je ne mange jamais de viande.", "I never eat meat."),
      },
      {
        title: t("Preguntar", "Asking"),
        forms: p("¿Hablas italiano?", "Você fala italiano?", "Parli italiano?", "Est-ce que tu parles italien ?"),
        text: t(
          "Basta con subir la voz al final. El francés tiene además est-ce que, y la inversión en registros formales: parlez-vous…?",
          "Raising your voice at the end is enough. French also has est-ce que, and inversion in formal speech: parlez-vous…?"
        ),
        example: s("¿Quieres café?", "Você quer café?", "Vuoi un caffè?", "Est-ce que tu veux un café ?", "Do you want coffee?"),
      },
      {
        title: t("Qué, quién, dónde, cuándo", "What, who, where, when"),
        forms: p("qué, quién, dónde, cuándo", "o que, quem, onde, quando", "che cosa, chi, dove, quando", "que, qui, où, quand"),
        text: t(
          "Cuidado con qui: en francés es «quién», y en italiano es «aquí».",
          "Watch out for qui: in French it means “who”, and in Italian it means “here”."
        ),
        example: s("¿Dónde está la estación?", "Onde fica a estação?", "Dov'è la stazione?", "Où est la gare ?", "Where is the station?"),
      },
    ],
    [
      ["pt", "Eu ___ falo francês.", "não|no|nenhum", t("No hablo francés.", "I don't speak French."), t("No en portugués es «en el».", "Portuguese no means “in the”.")],
      ["pt", "___ fica a praia?", "Onde|Quando|Quem", t("¿Dónde está la playa?", "Where is the beach?"), t("Los lugares fijos suelen ir con ficar.", "Fixed places usually take ficar.")],
      ["pt", "Não vejo ___.", "nada|algum|nem", t("No veo nada.", "I don't see anything."), t("Doble negación, como en español.", "Double negative, as in Spanish.")],
      ["it", "Non vedo ___.", "niente|qualcosa|mai", t("No veo nada.", "I don't see anything."), t("Niente o nulla.", "Niente or nulla.")],
      ["it", "___ è la stazione?", "Dov'|Donde|Quando", t("¿Dónde está la estación?", "Where is the station?"), t("Dove pierde la e ante è.", "Dove drops its e before è.")],
      ["it", "Non mangio ___ carne.", "mai|nunca|niente", t("Nunca como carne.", "I never eat meat."), t("Mai va detrás del verbo.", "Mai goes after the verb.")],
      ["fr", "Je ne parle ___ italien.", "pas|non|rien", t("No hablo italiano.", "I don't speak Italian."), t("Ne… pas rodea el verbo.", "Ne… pas goes around the verb.")],
      ["fr", "Je ne mange ___ de viande.", "jamais|toujours|pas jamais", t("Nunca como carne.", "I never eat meat."), t("Jamais sustituye a pas.", "Jamais replaces pas.")],
      ["fr", "___ est la gare ?", "Où|Qui|Quand", t("¿Dónde está la estación?", "Where is the station?"), t("Où con acento es «dónde»; ou sin acento es «o».", "Où with an accent is “where”; ou without one is “or”.")],
      ["es", "No veo a ___.", "nadie|alguien|nada", t("No veo a nadie.", "I don't see anyone."), t("Nadie para personas, nada para cosas.", "Nadie for people, nada for things.")],
    ]
  ),

  unit(
    "gustos", "A1",
    t("Me gusta, hay, quisiera", "I like, there is, I'd like"),
    t(
      "Cuatro cosas que dirás a todas horas: qué te gusta, qué hay, qué quieres y cuál de todos. Las cuatro lenguas las construyen de forma distinta.",
      "Four things you'll say all day long: what you like, what there is, what you want, and which one. All four languages build them differently."
    ),
    "café, manzana, helado, silla, ventana, cocina, queso, pescado, fruta, vaso, sopa, desayuno",
    [
      {
        title: t("Quién manda en la frase", "Who's in charge"),
        forms: p("me gusta el café", "gosto de café", "mi piace il caffè", "j'aime le café"),
        text: t(
          "En español y en italiano manda el café: es él quien gusta. En portugués y en francés mando yo.",
          "In Spanish and Italian the coffee is in charge: it does the pleasing. In Portuguese and French, I am."
        ),
        example: s("Me gusta la fruta.", "Eu gosto de fruta.", "Mi piace la frutta.", "J'aime les fruits.", "I like fruit."),
      },
      {
        title: t("Hay", "There is"),
        forms: p("hay", "há / tem", "c'è, ci sono", "il y a"),
        text: t(
          "Tres formas no cambian nunca. El italiano distingue entre uno y varios: c'è un libro, ci sono due libri.",
          "Three of them never change. Italian tells one from many: c'è un libro, ci sono due libri."
        ),
        example: s("Hay dos sillas en la cocina.", "Há duas cadeiras na cozinha.", "Ci sono due sedie in cucina.", "Il y a deux chaises dans la cuisine.", "There are two chairs in the kitchen."),
      },
      {
        title: t("Pedir con tacto", "Asking nicely"),
        forms: p("quiero / quisiera", "quero / queria", "voglio / vorrei", "je veux / je voudrais"),
        text: t(
          "En una tienda, la forma directa puede sonar a orden. Las cuatro la suavizan cambiando de tiempo.",
          "In a shop, the direct form can sound like an order. All four soften it by switching tense."
        ),
        example: s("Quisiera un café, por favor.", "Queria um café, por favor.", "Vorrei un caffè, per favore.", "Je voudrais un café, s'il vous plaît.", "I'd like a coffee, please."),
      },
      {
        title: t("Este, ese, aquel", "This and that"),
        forms: p("este, ese, aquel", "este, esse, aquele", "questo, quello", "ce, cet, cette"),
        text: t(
          "El español y el portugués miden tres distancias; el italiano, dos; el francés, una.",
          "Spanish and Portuguese measure three distances; Italian, two; French, one."
        ),
        example: s("Este libro es mío y aquel es tuyo.", "Este livro é meu e aquele é seu.", "Questo libro è mio e quello è tuo.", "Ce livre-ci est à moi et celui-là est à toi.", "This book is mine and that one is yours."),
      },
    ],
    [
      ["pt", "Eu gosto ___ ler.", "de|a|em", t("Me gusta leer.", "I like reading."), t("Gostar no suelta nunca su de.", "Gostar never lets go of its de.")],
      ["pt", "___ leite na geladeira?", "Tem|Está|É", t("¿Hay leche en la nevera?", "Is there any milk in the fridge?"), t("Al hablar, Brasil usa tem para decir «hay».", "In speech, Brazil uses tem for “there is”.")],
      ["pt", "___ um café, por favor.", "Queria|Quis|Querer", t("Quisiera un café, por favor.", "I'd like a coffee, please."), t("El imperfecto suaviza la petición.", "The imperfect softens the request.")],
      ["it", "Mi ___ le mele.", "piacciono|piace|piaccio", t("Me gustan las manzanas.", "I like apples."), t("Son varias manzanas: el verbo va en plural.", "There are several apples, so the verb is plural.")],
      ["it", "___ due sedie in cucina.", "Ci sono|C'è|Hanno", t("Hay dos sillas en la cocina.", "There are two chairs in the kitchen."), t("C'è para una, ci sono para varias.", "C'è for one, ci sono for several.")],
      ["it", "___ un caffè, per favore.", "Vorrei|Voglia|Vorrebbe", t("Quisiera un café, por favor.", "I'd like a coffee, please."), t("Io vorrei, lui vorrebbe.", "Io vorrei, lui vorrebbe.")],
      ["it", "___ studente è mio fratello.", "Quello|Quel|Quei", t("Aquel estudiante es mi hermano.", "That student is my brother."), t("Lo studente, quello studente: copia al artículo.", "Lo studente, quello studente: it copies the article.")],
      ["fr", "J'aime ___ café.", "le|du|de", t("Me gusta el café.", "I like coffee."), t("Con los gustos se habla de todo el café: artículo normal.", "Likes are about all coffee: plain article.")],
      ["fr", "Il ___ a deux chaises dans la cuisine.", "y|en|est", t("Hay dos sillas en la cocina.", "There are two chairs in the kitchen."), t("Il y a no cambia nunca.", "Il y a never changes.")],
      ["fr", "___ ami parle italien.", "Cet|Ce|Cette", t("Este amigo habla italiano.", "This friend speaks Italian."), t("Ante vocal, ce se vuelve cet.", "Before a vowel, ce becomes cet.")],
      ["fr", "Je ___ une glace, s'il vous plaît.", "voudrais|voudrait|veut", t("Quisiera un helado, por favor.", "I'd like an ice cream, please."), t("Je voudrais, con s.", "Je voudrais, with an s.")],
      ["es", "___ dos sillas en la cocina.", "Hay|Están|Son", t("Hay dos sillas en la cocina.", "There are two chairs in the kitchen."), t("Para decir que algo existe, hay.", "To say something exists, hay.")],
    ]
  ),

  unit(
    "numeros", "A1",
    t("Números, horas y fechas", "Numbers, time and dates"),
    t(
      "Del 1 al 10 casi no hay que estudiar. Lo difícil viene después, y cada lengua tiene su rareza: el francés cuenta de veinte en veinte, el italiano lo escribe todo pegado y el portugués numera los días.",
      "From 1 to 10 there's hardly anything to study. The hard part comes later, and each language has its quirk: French counts by twenties, Italian writes it all as one word, and Portuguese numbers its days."
    ),
    "siete, ocho, nueve, cien, mil, hora, uno, dos, tres, cinco, diez, mes",
    [
      {
        title: t("Hasta veinte", "Up to twenty"),
        forms: p("quince, dieciséis, diecisiete", "quinze, dezesseis, dezessete", "quindici, sedici, diciassette", "quinze, seize, dix-sept"),
        text: t(
          "Las cuatro cambian de sistema a mitad de camino: el español y el portugués en el 16, el italiano y el francés en el 17.",
          "All four switch systems halfway: Spanish and Portuguese at 16, Italian and French at 17."
        ),
        example: s("Tengo quince minutos.", "Tenho quinze minutos.", "Ho quindici minuti.", "J'ai quinze minutes.", "I have fifteen minutes."),
        watch: t("En Portugal se escribe dezasseis, dezassete y dezanove.", "Portugal writes dezasseis, dezassete and dezanove."),
      },
      {
        title: t("Las decenas y el caso francés", "The tens, and the French case"),
        forms: p("setenta, ochenta, noventa", "setenta, oitenta, noventa", "settanta, ottanta, novanta", "soixante-dix, quatre-vingts, quatre-vingt-dix"),
        text: t(
          "El francés suma: 70 es sesenta y diez, 80 es cuatro veintes, 90 es cuatro veintes y diez.",
          "French adds up: 70 is sixty-ten, 80 is four twenties, 90 is four twenties and ten."
        ),
        example: s("Mi abuelo tiene setenta y cinco años.", "Meu avô tem setenta e cinco anos.", "Mio nonno ha settantacinque anni.", "Mon grand-père a soixante-quinze ans.", "My grandfather is seventy-five."),
      },
      {
        title: t("Qué hora es", "What time it is"),
        forms: p("son las tres y media", "são três e meia", "sono le tre e mezza", "il est trois heures et demie"),
        text: t(
          "Tres lenguas cuentan las horas en plural. El francés dice siempre il est, y no puede callar heures.",
          "Three languages count the hours in the plural. French always says il est, and can't leave out heures."
        ),
        example: s("El tren sale a las ocho y cuarto.", "O trem sai às oito e quinze.", "Il treno parte alle otto e un quarto.", "Le train part à huit heures et quart.", "The train leaves at a quarter past eight."),
      },
      {
        title: t("Días y fechas", "Days and dates"),
        forms: p("lunes, martes, miércoles", "segunda, terça, quarta", "lunedì, martedì, mercoledì", "lundi, mardi, mercredi"),
        text: t(
          "Tres lenguas llaman a los días por planetas y dioses. El portugués los numera desde el domingo, así que el lunes es el segundo.",
          "Three languages name their days after planets and gods. Portuguese numbers them from Sunday, so Monday is the second."
        ),
        example: s("El lunes es cinco de mayo.", "Segunda-feira é cinco de maio.", "Lunedì è il cinque maggio.", "Lundi, c'est le cinq mai.", "Monday is the fifth of May."),
      },
    ],
    [
      ["pt", "Tenho ___ irmãs.", "duas|dois|dos", t("Tengo dos hermanas.", "I have two sisters."), t("El dos portugués tiene femenino: duas.", "Portuguese two has a feminine: duas.")],
      ["pt", "O trem sai ___ oito.", "às|as|nas", t("El tren sale a las ocho.", "The train leaves at eight."), t("A + as = às.", "A + as = às.")],
      ["pt", "Depois de segunda vem ___.", "terça|quarta|sexta", t("Después del lunes viene el martes.", "After Monday comes Tuesday."), t("Segunda, terça, quarta, quinta, sexta.", "Segunda, terça, quarta, quinta, sexta.")],
      ["it", "Marta ha ___ anni. (28)", "ventotto|ventiotto|venti e otto", t("Marta tiene veintiocho años.", "Marta is twenty-eight."), t("Ante otto, la decena pierde su vocal.", "Before otto, the ten drops its vowel.")],
      ["it", "___ le tre e mezza.", "Sono|È|Hanno", t("Son las tres y media.", "It's half past three."), t("Las horas van en plural, salvo l'una.", "Hours are plural, except l'una.")],
      ["it", "___ il museo è chiuso.", "Il lunedì|Nel lunedì|Gli lunedì", t("Los lunes el museo está cerrado.", "The museum is closed on Mondays."), t("Costumbre: artículo en singular.", "A habit: singular article.")],
      ["fr", "Elle a ___ ans. (75)", "soixante-quinze|soixante-dix-cinq|soixante-cinq", t("Ella tiene setenta y cinco años.", "She's seventy-five."), t("Sesenta más quince.", "Sixty plus fifteen.")],
      ["fr", "Il ___ trois heures.", "est|a|sont", t("Son las tres.", "It's three o'clock."), t("Il est, sea la hora que sea.", "Il est, whatever the time.")],
      ["fr", "C'est le ___ mai. (1)", "premier|un|première", t("Es el primero de mayo.", "It's the first of May."), t("Solo el día uno lleva ordinal.", "Only the first takes an ordinal.")],
      ["es", "___ la una y diez.", "Es|Son|Está", t("Es la una y diez.", "It's ten past one."), t("La una es singular; las demás, plural.", "One o'clock is singular; the rest, plural.")],
    ]
  ),

  unit(
    "pronombres", "A2",
    t("Lo quiero, te quiero", "I want it, I love you"),
    t(
      "Los pronombres de objeto son pequeños y se mueven. Casi siempre van delante del verbo, y lo que cambia es qué pasa con el infinitivo y las órdenes.",
      "Object pronouns are small and they move around. They usually sit before the verb; what changes is what happens with infinitives and commands."
    ),
    "ver, dar, llamar, encontrar, esperar, amor, carta, llave, dinero, amigo, comprar, poder",
    [
      {
        title: t("Delante del verbo", "Before the verb"),
        forms: p("te amo", "te amo / amo-te", "ti amo", "je t'aime"),
        text: t(
          "Las cuatro lo ponen delante, y Portugal lo pone detrás con guion: amo-te. En Brasil se dice te amo.",
          "All four put it in front; Portugal puts it after, with a hyphen: amo-te. In Brazil it's te amo."
        ),
        example: s("Te espero en la estación.", "Te espero na estação.", "Ti aspetto alla stazione.", "Je t'attends à la gare.", "I'll wait for you at the station."),
      },
      {
        title: t("Lo, la, los, las", "Him, her, it, them"),
        forms: p("lo veo, la veo", "eu o vejo / vejo ele", "lo vedo, la vedo", "je le vois, je la vois"),
        text: t(
          "Los brasileños escriben eu o vejo, pero al hablar dicen eu vejo ele. En francés, le y la pierden la vocal ante otra: je l'attends.",
          "Brazilians write eu o vejo, but say eu vejo ele. In French, le and la lose their vowel before another one: je l'attends."
        ),
        example: s("¿La llave? No la encuentro.", "A chave? Não a encontro.", "La chiave? Non la trovo.", "La clé ? Je ne la trouve pas.", "The key? I can't find it."),
      },
      {
        title: t("Con infinitivo", "With an infinitive"),
        forms: p("quiero verlo", "quero vê-lo", "voglio vederlo", "je veux le voir"),
        text: t(
          "El español y el italiano lo pegan al final. El portugués pierde la r y pone guion. El francés lo coloca delante del infinitivo.",
          "Spanish and Italian attach it at the end. Portuguese drops the r and adds a hyphen. French puts it before the infinitive."
        ),
        example: s("Quiero comprarlo.", "Quero comprá-lo.", "Voglio comprarlo.", "Je veux l'acheter.", "I want to buy it."),
      },
      {
        title: t("Dos a la vez", "Two at once"),
        forms: p("me lo das", "você me dá isso", "me lo dai", "tu me le donnes"),
        text: t(
          "El italiano cambia mi, ti y ci por me, te y ce cuando va otro detrás. En Brasil se evita juntarlos: se dice me dá isso.",
          "Italian turns mi, ti and ci into me, te and ce when another follows. Brazilians avoid stacking them and say me dá isso."
        ),
        example: s("¿Me lo das?", "Você me dá isso?", "Me lo dai?", "Tu me le donnes ?", "Will you give it to me?"),
      },
    ],
    [
      ["pt", "Quero ___. (ver + o)", "vê-lo|ver-o|vê-o", t("Quiero verlo.", "I want to see him."), t("Cae la r y el pronombre pasa a lo.", "The r drops and the pronoun becomes lo.")],
      ["pt", "Eu ___ amo.", "te|ti|tu", t("Te amo.", "I love you."), t("Te en portugués; ti es italiano.", "Te in Portuguese; ti is Italian.")],
      ["pt", "Não ___ encontro. (a chave)", "a|o|la", t("No la encuentro.", "I can't find it."), t("Los pronombres son iguales que los artículos: o, a, os, as.", "The pronouns look just like the articles: o, a, os, as.")],
      ["it", "___ amo.", "Ti|Te|Tu", t("Te amo.", "I love you."), t("Ti ante el verbo; te solo si le sigue otro pronombre o tras preposición.", "Ti before the verb; te only before another pronoun or after a preposition.")],
      ["it", "Voglio ___. (vedere + lo)", "vederlo|vederelo|lo vederi", t("Quiero verlo.", "I want to see him."), t("El infinitivo pierde la e final.", "The infinitive drops its final e.")],
      ["it", "___ lo dai?", "Me|Mi|Ma", t("¿Me lo das?", "Will you give it to me?"), t("Mi se vuelve me delante de lo.", "Mi becomes me before lo.")],
      ["fr", "Je ___ aime.", "t'|te|tu", t("Te amo.", "I love you."), t("Te pierde la e ante vocal.", "Te loses its e before a vowel.")],
      ["fr", "Je veux ___ acheter.", "l'|le|lui", t("Quiero comprarlo.", "I want to buy it."), t("Va delante del infinitivo y pierde la vocal.", "It goes before the infinitive and loses its vowel.")],
      ["fr", "La clé ? Je ne ___ trouve pas.", "la|le|lui", t("¿La llave? No la encuentro.", "The key? I can't find it."), t("Clé es femenina.", "Clé is feminine.")],
      ["es", "¿Los libros? ___ compro hoy.", "Los|Les|Lo", t("¿Los libros? Los compro hoy.", "The books? I'm buying them today."), t("Objeto directo masculino plural.", "Masculine plural direct object.")],
    ]
  ),

  // Antes del pasado, que ya cuenta con ellos: «mi sono lavato».
  late(REFLEXIVES),
  unit(
    "preposiciones", "A2",
    t("A, en, por, para", "To, in, by, for"),
    t(
      "Las preposiciones son lo que más delata a quien viene de una lengua hermana. Mira sobre todo cómo se dice «en» un país y una ciudad.",
      "Prepositions are what gives you away when you come from a sister language. Look closely at how each one says “in” a country and a city."
    ),
    "país, ciudad, tren, avión, playa, casa, trabajo, ir, venir, regalo, tienda, con",
    [
      {
        title: t("Voy a, estoy en", "Going to, being in"),
        forms: p("a Roma, en Roma", "a Roma, em Roma", "a Roma, a Roma", "à Rome, à Rome"),
        text: t(
          "El italiano y el francés usan la misma preposición para ir a una ciudad y para estar en ella.",
          "Italian and French use the same preposition for going to a city and being in one."
        ),
        example: s("Vivo en Lisboa.", "Moro em Lisboa.", "Abito a Lisbona.", "J'habite à Lisbonne.", "I live in Lisbon."),
      },
      {
        title: t("Los países", "Countries"),
        forms: p("en Italia, en Brasil", "na Itália, no Brasil", "in Italia, in Brasile", "en Italie, au Brésil"),
        text: t(
          "En francés manda el género del país: en para los femeninos, au para los masculinos y aux para los plurales. En portugués la mayoría lleva artículo.",
          "In French the country's gender decides: en for feminine, au for masculine, aux for plural. In Portuguese most countries take an article."
        ),
        example: s("Trabajo en Brasil.", "Trabalho no Brasil.", "Lavoro in Brasile.", "Je travaille au Brésil.", "I work in Brazil."),
        watch: t("Portugal va sin artículo: em Portugal. Y en francés, un masculino que empieza por vocal usa en: en Équateur.", "Portugal takes no article: em Portugal. And in French, a masculine country starting with a vowel takes en: en Équateur."),
      },
      {
        title: t("En tren, a pie", "By train, on foot"),
        forms: p("en tren, a pie", "de trem, a pé", "in treno, a piedi", "en train, à pied"),
        text: t(
          "El portugués es el que se sale: usa de para el medio de transporte.",
          "Portuguese is the odd one out: it uses de for means of transport."
        ),
        example: s("Voy en avión.", "Vou de avião.", "Vado in aereo.", "Je vais en avion.", "I'm going by plane."),
      },
      {
        title: t("Por y para", "For and for"),
        forms: p("por ti, para ti", "por você, para você", "per te", "pour toi"),
        text: t(
          "El italiano junta causa y destino en per. El francés usa pour para casi todo y deja par para el agente y el paso: par la fenêtre.",
          "Italian folds cause and purpose into per. French uses pour for nearly everything, and par for the agent or the way through: par la fenêtre."
        ),
        example: s("Este regalo es para ti.", "Este presente é para você.", "Questo regalo è per te.", "Ce cadeau est pour toi.", "This present is for you."),
      },
    ],
    [
      ["pt", "Vou ___ trem.", "de|em|a", t("Voy en tren.", "I'm going by train."), t("Transporte con de.", "Transport takes de.")],
      ["pt", "Trabalho ___ Brasil.", "no|em|na", t("Trabajo en Brasil.", "I work in Brazil."), t("O Brasil: em + o = no.", "O Brasil: em + o = no.")],
      ["pt", "Moro ___ Lisboa.", "em|na|a", t("Vivo en Lisboa.", "I live in Lisbon."), t("La mayoría de las ciudades va sin artículo.", "Most cities take no article.")],
      ["it", "Abito ___ Roma.", "a|in|en", t("Vivo en Roma.", "I live in Rome."), t("Ciudades con a.", "Cities take a.")],
      ["it", "Vado ___ Italia.", "in|a|en", t("Voy a Italia.", "I'm going to Italy."), t("Países con in.", "Countries take in.")],
      ["it", "Un caffè ___ te.", "per|por|pour", t("Un café para ti.", "A coffee for you."), t("Per cubre por y para.", "Per covers both meanings.")],
      ["fr", "Je travaille ___ Brésil.", "au|en|à", t("Trabajo en Brasil.", "I work in Brazil."), t("Brésil es masculino: au.", "Brésil is masculine: au.")],
      ["fr", "J'habite ___ Italie.", "en|à|au", t("Vivo en Italia.", "I live in Italy."), t("Italie es femenino: en.", "Italie is feminine: en.")],
      ["fr", "J'habite ___ Rome.", "à|en|au", t("Vivo en Roma.", "I live in Rome."), t("Ciudades con à.", "Cities take à.")],
      ["es", "Gracias ___ tu ayuda.", "por|para|de", t("Gracias por tu ayuda.", "Thanks for your help."), t("La causa va con por.", "Cause takes por.")],
    ]
  ),

  unit(
    "pasado", "A2",
    t("Lo que hiciste ayer", "What you did yesterday"),
    t(
      "Para contar algo terminado, el español y el portugués usan un verbo. El italiano y el francés, dos.",
      "To tell something finished, Spanish and Portuguese use one verb. Italian and French use two."
    ),
    "ayer, hacer, decir, salir, beber, encontrar, perder, película, semana, noche, ir, llegar",
    [
      {
        title: t("Un verbo o dos", "One verb or two"),
        forms: p("hablé", "falei", "ho parlato", "j'ai parlé"),
        text: t(
          "Ho parlato y j'ai parlé se construyen como «he hablado», pero significan también «hablé», aunque haga diez años.",
          "Ho parlato and j'ai parlé are built like “I have spoken”, but they also mean “I spoke”, even ten years ago."
        ),
        example: s("Ayer comí pescado.", "Ontem comi peixe.", "Ieri ho mangiato pesce.", "Hier, j'ai mangé du poisson.", "Yesterday I ate fish."),
      },
      {
        title: t("Haber o ser", "Have or be"),
        forms: p("fui, llegué", "fui, cheguei", "sono andato, sono arrivato", "je suis allé, je suis arrivé"),
        text: t(
          "El italiano y el francés usan «ser» con los verbos de movimiento y cambio, y entonces el participio concuerda: sono andata, je suis allée.",
          "Italian and French use “to be” with verbs of motion and change, and then the participle agrees: sono andata, je suis allée."
        ),
        example: s("Ella llegó tarde.", "Ela chegou tarde.", "Lei è arrivata tardi.", "Elle est arrivée en retard.", "She arrived late."),
      },
      {
        title: t("Los participios raros", "Odd participles"),
        forms: p("hecho, dicho, visto", "feito, dito, visto", "fatto, detto, visto", "fait, dit, vu"),
        text: t(
          "Son los mismos verbos los que se salen de la norma en las cuatro. Y mira hecho, feito, fatto, fait: es el puente de noche.",
          "The same verbs misbehave in all four. And look at hecho, feito, fatto, fait: it's the noche bridge again."
        ),
        example: s("¿Qué has hecho hoy?", "O que você fez hoje?", "Che cosa hai fatto oggi?", "Qu'est-ce que tu as fait aujourd'hui ?", "What have you done today?"),
      },
      {
        title: t("El pretérito portugués", "The Portuguese past"),
        forms: p("tuve, hice, dije", "tive, fiz, disse", "ho avuto, ho fatto, ho detto", "j'ai eu, j'ai fait, j'ai dit"),
        text: t(
          "Tenho feito existe, pero no es «he hecho»: significa «vengo haciendo últimamente». Para lo terminado, siempre fiz.",
          "Tenho feito exists but isn't “I have done”: it means “I've been doing lately”. For anything finished, always fiz."
        ),
        example: s("Perdí las llaves.", "Perdi as chaves.", "Ho perso le chiavi.", "J'ai perdu les clés.", "I lost the keys."),
      },
    ],
    [
      ["pt", "Ontem eu ___ peixe.", "comi|como|comeu", t("Ayer comí pescado.", "Yesterday I ate fish."), t("Eu comi, ela comeu.", "Eu comi, ela comeu.")],
      ["pt", "O que você ___ ontem?", "fez|fiz|faz", t("¿Qué hiciste ayer?", "What did you do yesterday?"), t("Eu fiz, você fez.", "Eu fiz, você fez.")],
      ["pt", "Ela ___ tarde.", "chegou|cheguei|chega", t("Ella llegó tarde.", "She arrived late."), t("Tercera persona en -ou.", "Third person in -ou.")],
      ["it", "Ieri ___ mangiato pesce.", "ho|sono|sto", t("Ayer comí pescado.", "Yesterday I ate fish."), t("Los verbos con objeto llevan avere.", "Verbs with an object take avere.")],
      ["it", "Maria è ___ a Roma.", "andata|andato|andate", t("María fue a Roma.", "Maria went to Rome."), t("Con essere, el participio concuerda.", "With essere, the participle agrees.")],
      ["it", "Che cosa hai ___?", "fatto|facto|fato", t("¿Qué has hecho?", "What have you done?"), t("Hecho, feito, fatto, fait.", "Hecho, feito, fatto, fait.")],
      ["fr", "Hier, j'___ mangé du poisson.", "ai|suis|es", t("Ayer comí pescado.", "Yesterday I ate fish."), t("Los verbos con objeto llevan avoir.", "Verbs with an object take avoir.")],
      ["fr", "Elle est ___ à Paris.", "allée|allé|allées", t("Ella fue a París.", "She went to Paris."), t("Con être, el participio concuerda.", "With être, the participle agrees.")],
      ["fr", "Nous ___ arrivés hier.", "sommes|avons|êtes", t("Llegamos ayer.", "We arrived yesterday."), t("Arriver va con être.", "Arriver takes être.")],
      ["es", "Ayer ___ la verdad.", "dije|dicí|he dije", t("Ayer dije la verdad.", "Yesterday I told the truth."), t("Decir: dije, dijiste, dijo.", "Decir: dije, dijiste, dijo.")],
    ]
  ),

  unit(
    "imperfecto", "A2",
    t("Lo que hacías siempre", "What you used to do"),
    t(
      "El imperfecto pinta el fondo; el pasado de la unidad anterior cuenta lo que ocurre sobre él. Las cuatro lenguas reparten el trabajo igual.",
      "The imperfect paints the background; the past from the previous unit tells what happens on it. All four split the work the same way."
    ),
    "niño, jugar, juego, llover, vivir, dormir, leer, siempre, verano, escuela, abuelo, isla",
    [
      {
        title: t("Las terminaciones", "The endings"),
        forms: p("hablaba, comía", "falava, comia", "parlavo, mangiavo", "je parlais, je mangeais"),
        text: t(
          "La b española, la v portuguesa y la v italiana son la misma letra latina. El francés usa -ais, -ais, -ait, -ions, -iez, -aient con todos los verbos.",
          "Spanish b, Portuguese v and Italian v are the same Latin letter. French uses -ais, -ais, -ait, -ions, -iez, -aient for every verb."
        ),
        example: s("Vivíamos en una isla.", "Morávamos numa ilha.", "Vivevamo su un'isola.", "Nous vivions sur une île.", "We used to live on an island."),
      },
      {
        title: t("Era, era, ero, étais", "Was"),
        forms: p("era", "era", "ero", "j'étais"),
        text: t(
          "Es casi el único irregular. En español hay tres: era, iba y veía. El portugués añade tinha, vinha y punha.",
          "It's almost the only irregular one. Spanish has three: era, iba and veía. Portuguese adds tinha, vinha and punha."
        ),
        example: s("Cuando era niño, leía mucho.", "Quando eu era criança, lia muito.", "Quando ero bambino, leggevo molto.", "Quand j'étais enfant, je lisais beaucoup.", "When I was a child, I read a lot."),
      },
      {
        title: t("El fondo y la acción", "Background and action"),
        forms: p("dormía cuando llamaste", "dormia quando você ligou", "dormivo quando hai chiamato", "je dormais quand tu as appelé"),
        text: t(
          "Lo que duraba va en imperfecto. Lo que interrumpe va en el otro pasado.",
          "What was going on takes the imperfect. What interrupts it takes the other past."
        ),
        example: s("Llovía cuando salimos.", "Chovia quando saímos.", "Pioveva quando siamo usciti.", "Il pleuvait quand nous sommes sortis.", "It was raining when we went out."),
      },
    ],
    [
      ["pt", "Quando eu ___ criança, lia muito.", "era|fui|estava", t("Cuando era niño, leía mucho.", "When I was a child, I read a lot."), t("El fondo de la historia va en imperfecto.", "The background of the story takes the imperfect.")],
      ["pt", "Nós ___ numa ilha.", "morávamos|moravam|morava", t("Vivíamos en una isla.", "We used to live on an island."), t("Nós lleva -ávamos.", "Nós takes -ávamos.")],
      ["pt", "Ela ___ fome.", "tinha|tinham|tenia", t("Ella tenía hambre.", "She was hungry."), t("Tinha es el imperfecto de ter.", "Tinha is the imperfect of ter.")],
      ["it", "Da bambino ___ molto.", "leggevo|leggeva|leggo", t("De niño leía mucho.", "As a child I read a lot."), t("Io acaba en -vo.", "Io ends in -vo.")],
      ["it", "___ quando siamo usciti.", "Pioveva|Piove|Pioverà", t("Llovía cuando salimos.", "It was raining when we went out."), t("Lo que duraba va en imperfecto.", "What was going on takes the imperfect.")],
      ["it", "Io ___ felice.", "ero|era|eri", t("Yo era feliz.", "I was happy."), t("Io ero, lui era.", "Io ero, lui era.")],
      ["fr", "Je ___ quand tu as appelé.", "dormais|dormait|ai dormi", t("Dormía cuando llamaste.", "I was sleeping when you called."), t("Je lleva -ais.", "Je takes -ais.")],
      ["fr", "Quand j'___ enfant, je lisais beaucoup.", "étais|était|ai été", t("Cuando era niño, leía mucho.", "When I was a child, I read a lot."), t("J'étais, il était.", "J'étais, il était.")],
      ["fr", "Nous ___ sur une île.", "vivions|viviez|vivaient", t("Vivíamos en una isla.", "We used to live on an island."), t("Nous lleva -ions.", "Nous takes -ions.")],
      ["es", "Antes ___ a la playa los domingos.", "íbamos|fuimos|ibamos", t("Antes íbamos a la playa los domingos.", "We used to go to the beach on Sundays."), t("Costumbre en el pasado; íbamos lleva tilde.", "A past habit; íbamos has an accent.")],
    ]
  ),

  unit(
    "futuro", "A2",
    t("Lo que harás y lo que harías", "What you will do, and what you would do"),
    t(
      "El futuro románico es el infinitivo con el verbo haber pegado detrás: cantar + he. Por eso las terminaciones se parecen tanto.",
      "The Romance future is the infinitive with “to have” stuck on the end: cantar + he. That's why the endings are so alike."
    ),
    "mañana, viaje, tiempo, cantar, volar, poder, querer, ver, aprender, lengua, mundo, sueño",
    [
      {
        title: t("Voy a cantar", "I'm going to sing"),
        forms: p("voy a cantar", "vou cantar", "canterò / canto", "je vais chanter"),
        text: t(
          "El portugués y el francés no ponen preposición: vou cantar, je vais chanter. En italiano, vado a cantare es moverse de verdad para cantar.",
          "Portuguese and French take no preposition: vou cantar, je vais chanter. In Italian, vado a cantare means physically going somewhere to sing."
        ),
        example: s("Mañana voy a trabajar.", "Amanhã vou trabalhar.", "Domani lavoro.", "Demain, je vais travailler.", "Tomorrow I'm going to work."),
      },
      {
        title: t("Cantaré", "I will sing"),
        forms: p("cantaré, cantarás, cantará", "cantarei, cantarás, cantará", "canterò, canterai, canterà", "je chanterai, tu chanteras, il chantera"),
        text: t(
          "En italiano, los verbos en -are cambian la a por e: cantare, canterò.",
          "Italian -are verbs change the a to e: cantare, canterò."
        ),
        example: s("Un día hablaré cuatro lenguas.", "Um dia falarei quatro línguas.", "Un giorno parlerò quattro lingue.", "Un jour, je parlerai quatre langues.", "One day I'll speak four languages."),
      },
      {
        title: t("Cantaría", "I would sing"),
        forms: p("cantaría", "cantaria", "canterei", "je chanterais"),
        text: t(
          "Misma raíz que el futuro. En francés solo una s separa el futuro del condicional: je parlerai, je parlerais.",
          "Same stem as the future. In French a single s separates future from conditional: je parlerai, je parlerais."
        ),
        example: s("Me gustaría aprender italiano.", "Eu gostaria de aprender italiano.", "Mi piacerebbe imparare l'italiano.", "J'aimerais apprendre l'italien.", "I would like to learn Italian."),
      },
      {
        title: t("Los mismos irregulares", "The same irregulars"),
        forms: p("haré, tendré, vendré", "farei, terei, virei", "farò, avrò, verrò", "je ferai, j'aurai, je viendrai"),
        text: t(
          "Se deforma la raíz, nunca la terminación.",
          "The stem bends; the ending never does."
        ),
        example: s("Vendrán en verano.", "Eles virão no verão.", "Verranno in estate.", "Ils viendront en été.", "They will come in summer."),
      },
    ],
    [
      ["pt", "Amanhã ___ trabalhar.", "vou|vou a|vamos a", t("Mañana voy a trabajar.", "Tomorrow I'm going to work."), t("Sin a entre ir y el infinitivo.", "No a between ir and the infinitive.")],
      ["pt", "Eu ___ de aprender italiano.", "gostaria|gostasse|me gostaria", t("Me gustaría aprender italiano.", "I would like to learn Italian."), t("Gostar siempre pide de.", "Gostar always takes de.")],
      ["pt", "Eles ___ no verão.", "virão|virá|viram", t("Vendrán en verano.", "They will come in summer."), t("Futuro en -ão; viram es «vieron».", "Future in -ão; viram means “they saw”.")],
      ["it", "Un giorno ___ quattro lingue.", "parlerò|parlarò|parlerà", t("Un día hablaré cuatro lenguas.", "One day I'll speak four languages."), t("-are cambia a -er- en futuro.", "-are becomes -er- in the future.")],
      ["it", "Mi ___ un caffè.", "piacerebbe|piacerà|piacerei", t("Me gustaría un café.", "I'd like a coffee."), t("Tercera persona del condicional: -ebbe.", "Third person conditional: -ebbe.")],
      ["it", "Domani ___ da te.", "verrò|venirò|venrò", t("Mañana iré a tu casa.", "Tomorrow I'll come to your place."), t("Venire: verr-.", "Venire: verr-.")],
      ["fr", "Demain, je ___ travailler.", "vais|vais à|irai à", t("Mañana voy a trabajar.", "Tomorrow I'm going to work."), t("Aller + infinitivo, sin à.", "Aller + infinitive, no à.")],
      ["fr", "J'___ apprendre l'italien.", "aimerais|aimerai|aimerait", t("Me gustaría aprender italiano.", "I would like to learn Italian."), t("El condicional lleva s.", "The conditional has the s.")],
      ["fr", "Ils ___ en été.", "viendront|veniront|viendrons", t("Vendrán en verano.", "They will come in summer."), t("Venir: viendr-. Ils lleva -ont.", "Venir: viendr-. Ils takes -ont.")],
      ["es", "Mañana ___ sol.", "hará|hacerá|haría", t("Mañana hará sol.", "It will be sunny tomorrow."), t("Hacer: har-.", "Hacer: har-.")],
    ]
  ),

  // Después del pasado, por «ho già mangiato», y antes de «mejor» y «peor».
  late(ADVERBS),
  unit(
    "comparar", "A2",
    t("Más que, menos que", "More than, less than"),
    t(
      "Comparar es casi idéntico en las cuatro. El italiano tiene dos maneras de decir «que», y el portugués prefiere do que.",
      "Comparing is nearly identical in all four. Italian has two ways to say “than”, and Portuguese prefers do que."
    ),
    "mejor, más, alto, bajo, largo, corto, caro, fácil, difícil, fuerte, frío, caliente",
    [
      {
        title: t("Más alto que", "Taller than"),
        forms: p("más alto que", "mais alto (do) que", "più alto di", "plus grand que"),
        text: t(
          "El italiano usa di ante nombres y pronombres, y che al comparar dos adjetivos, dos verbos o dos cantidades: più bello che utile.",
          "Italian uses di before nouns and pronouns, and che when comparing two adjectives, verbs or amounts: più bello che utile."
        ),
        example: s("El tren es más caro que el autobús.", "O trem é mais caro do que o ônibus.", "Il treno è più caro dell'autobus.", "Le train est plus cher que le bus.", "The train is more expensive than the bus."),
      },
      {
        title: t("Tan alto como", "As tall as"),
        forms: p("tan alto como", "tão alto quanto", "(così) alto come", "aussi grand que"),
        text: t(
          "En Brasil se dice tão… quanto y en Portugal, tão… como. El francés usa que en todas las comparaciones.",
          "Brazil says tão… quanto and Portugal tão… como. French uses que in every comparison."
        ),
        example: s("El vino es tan bueno como el pan.", "O vinho é tão bom quanto o pão.", "Il vino è buono come il pane.", "Le vin est aussi bon que le pain.", "The wine is as good as the bread."),
      },
      {
        title: t("Mejor y peor", "Better and worse"),
        forms: p("mejor, peor", "melhor, pior", "migliore, peggiore", "meilleur, pire"),
        text: t(
          "Como adverbio, el italiano y el francés tienen otra forma: canta meglio, il chante mieux.",
          "As an adverb, Italian and French have another form: canta meglio, il chante mieux."
        ),
        example: s("Es el mejor café de la ciudad.", "É o melhor café da cidade.", "È il miglior caffè della città.", "C'est le meilleur café de la ville.", "It's the best coffee in the city."),
      },
      {
        title: t("Altísimo", "Really tall"),
        forms: p("altísimo", "altíssimo", "altissimo", "très grand"),
        text: t(
          "El sufijo funciona en tres. El francés usa très.",
          "The suffix works in three. French uses très."
        ),
        example: s("La montaña es altísima.", "A montanha é altíssima.", "La montagna è altissima.", "La montagne est très haute.", "The mountain is really high."),
      },
    ],
    [
      ["pt", "O trem é mais caro ___ o ônibus.", "do que|de|como", t("El tren es más caro que el autobús.", "The train is more expensive than the bus."), t("Do que, o solo que.", "Do que, or just que.")],
      ["pt", "É o ___ café da cidade.", "melhor|mais bom|mejor", t("Es el mejor café de la ciudad.", "It's the best coffee in the city."), t("Mejor, melhor: la j es lh.", "Mejor, melhor: j is lh.")],
      ["pt", "O vinho é tão bom ___ o pão.", "quanto|que|do que", t("El vino es tan bueno como el pan.", "The wine is as good as the bread."), t("Tão… quanto en Brasil.", "Tão… quanto in Brazil.")],
      ["it", "Marco è più alto ___ me.", "di|che|da", t("Marco es más alto que yo.", "Marco is taller than me."), t("Ante pronombre, di.", "Before a pronoun, di.")],
      ["it", "È più bello ___ utile.", "che|di|come", t("Es más bonito que útil.", "It's more beautiful than useful."), t("Entre dos adjetivos, che.", "Between two adjectives, che.")],
      ["it", "Lei canta ___ di me.", "meglio|migliore|più bene", t("Ella canta mejor que yo.", "She sings better than me."), t("Meglio acompaña al verbo.", "Meglio goes with the verb.")],
      ["fr", "Il est ___ grand que moi.", "plus|plus de|mieux", t("Es más alto que yo.", "He is taller than me."), t("Plus + adjetivo.", "Plus + adjective.")],
      ["fr", "C'est le ___ café de la ville.", "meilleur|mieux|plus bon", t("Es el mejor café de la ciudad.", "It's the best coffee in the city."), t("Meilleur acompaña al nombre.", "Meilleur goes with the noun.")],
      ["fr", "Elle chante ___ que moi.", "mieux|meilleur|plus bien", t("Ella canta mejor que yo.", "She sings better than me."), t("Mieux acompaña al verbo.", "Mieux goes with the verb.")],
      ["es", "Este libro es ___ que el otro.", "mejor|más bien|mejora", t("Este libro es mejor que el otro.", "This book is better than the other one."), t("Bueno tiene comparativo propio.", "Bueno has its own comparative.")],
    ]
  ),

  unit(
    "ordenes", "A2",
    t("Ven, mira, no toques", "Come, look, don't touch"),
    t(
      "Las órdenes, los consejos y las invitaciones comparten forma. Son cortas, se oyen todo el día, y al negarlas cada lengua hace algo distinto.",
      "Orders, advice and invitations share a form. They're short, you hear them all day, and each language does something different to negate them."
    ),
    "cerrar, abrir, llamar, esperar, silla, ventana, poner, buscar, empezar, leer, escribir, comer",
    [
      {
        title: t("A un amigo", "To a friend"),
        forms: p("habla, come, abre", "fala, come, abre", "parla, leggi, apri", "parle, lis, ouvre"),
        text: t(
          "En español y en portugués es la forma de «él habla». En francés es la de tú sin pronombre, y los verbos en -er pierden la s.",
          "In Spanish and Portuguese it's the “he speaks” form. In French it's the tu form without the pronoun, and -er verbs lose their s."
        ),
        example: s("Abre la ventana, por favor.", "Abre a janela, por favor.", "Apri la finestra, per favore.", "Ouvre la fenêtre, s'il te plaît.", "Open the window, please."),
      },
      {
        title: t("Decir que no", "Saying don't"),
        forms: p("no hables", "não fale", "non parlare", "ne parle pas"),
        text: t(
          "El español y el portugués pasan al subjuntivo. El italiano usa el infinitivo. El francés rodea el verbo, como siempre.",
          "Spanish and Portuguese switch to the subjunctive. Italian uses the infinitive. French wraps the verb, as always."
        ),
        example: s("No cierres la puerta.", "Não feche a porta.", "Non chiudere la porta.", "Ne ferme pas la porte.", "Don't close the door."),
      },
      {
        title: t("Con respeto, y en grupo", "Politely, and as a group"),
        forms: p("hable, hablemos", "fale, vamos falar", "parli, parliamo", "parlez, parlons"),
        text: t(
          "Para usted, tres lenguas usan el subjuntivo y el francés, la forma de vous. Para proponer, la forma de nosotros.",
          "For the polite form, three languages use the subjunctive and French uses the vous form. To make a suggestion, use the “we” form."
        ),
        example: s("Entre y espere un minuto.", "Entre e espere um minuto.", "Entri e aspetti un minuto.", "Entrez et attendez une minute.", "Come in and wait a minute."),
      },
      {
        title: t("Dime, dímelo", "Tell me, tell me it"),
        forms: p("dime, no me digas", "me diz, não me diga", "dimmi, non dirmi", "dis-moi, ne me dis pas"),
        text: t(
          "En la orden afirmativa, el pronombre salta detrás del verbo. En la negativa vuelve delante. Brasil lo deja siempre delante.",
          "In a positive command the pronoun jumps behind the verb. In a negative one it goes back in front. Brazil always leaves it in front."
        ),
        example: s("Dime la verdad.", "Me diz a verdade.", "Dimmi la verità.", "Dis-moi la vérité.", "Tell me the truth."),
      },
    ],
    [
      ["pt", "Não ___ a porta.", "feche|fechas|fechando", t("No cierres la puerta.", "Don't close the door."), t("La a de fecha pasa a e.", "The a in fecha becomes e.")],
      ["pt", "___ liga amanhã, por favor.", "Me|Mi|Eu", t("Llámame mañana, por favor.", "Call me tomorrow, please."), t("En Brasil, el pronombre abre la frase.", "In Brazil the pronoun opens the sentence.")],
      ["pt", "Não ___ medo.", "tenha|tiver|tendo", t("No tengas miedo.", "Don't be afraid."), t("Ter: tenha, como tenga.", "Ter: tenha, like Spanish tenga.")],
      ["it", "Marco, non ___ la finestra!", "aprire|apri|apra", t("Marco, ¡no abras la ventana!", "Marco, don't open the window!"), t("Con tu, la negación lleva infinitivo.", "With tu, the negative takes the infinitive.")],
      ["it", "Signora, ___, dov'è la stazione?", "scusi|scusa|scusate", t("Señora, perdone, ¿dónde está la estación?", "Excuse me, ma'am, where is the station?"), t("Scusa a un amigo, scusi con respeto.", "Scusa to a friend, scusi to be polite.")],
      ["it", "___ la verità.", "Dimmi|Dimi|Mi di'", t("Dime la verdad.", "Tell me the truth."), t("Di' + mi: la m se dobla.", "Di' + mi: the m doubles.")],
      ["it", "___ qui, Marco!", "Vieni|Viene|Venire", t("¡Ven aquí, Marco!", "Come here, Marco!"), t("Es la misma forma que tu vieni.", "It's the same form as tu vieni.")],
      ["fr", "___ la fenêtre, s'il te plaît.", "Ouvre|Ouvres|Ouvrir", t("Abre la ventana, por favor.", "Open the window, please."), t("Ouvrir se conjuga como los en -er: sin s.", "Ouvrir conjugates like an -er verb: no s.")],
      ["fr", "N'___ pas peur.", "aie|as|avoir", t("No tengas miedo.", "Don't be afraid."), t("Avoir: aie, ayons, ayez.", "Avoir: aie, ayons, ayez.")],
      ["fr", "Dis-___ la vérité.", "moi|me|je", t("Dime la verdad.", "Tell me the truth."), t("Detrás del verbo, me se vuelve moi.", "Behind the verb, me becomes moi.")],
      ["es", "No ___ tarde.", "llegues|llegas|llega", t("No llegues tarde.", "Don't be late."), t("La orden negativa va en subjuntivo.", "Negative commands take the subjunctive.")],
    ]
  ),

  unit(
    "subjuntivo", "B1",
    t("Quiero que vengas", "I want you to come"),
    t(
      "El subjuntivo aparece en los mismos sitios: deseos, órdenes, emociones. Las diferencias están en creer y en el «cuando» del futuro.",
      "The subjunctive shows up in the same places: wishes, orders, feelings. The differences are with “think” and with future “when”."
    ),
    "querer, venir, saber, hacer, esperar, llegar, verdad, suerte, miedo, posible, necesario, feliz",
    [
      {
        title: t("Querer que", "To want someone to"),
        forms: p("quiero que vengas", "quero que você venha", "voglio che tu venga", "je veux que tu viennes"),
        text: t(
          "Las cuatro coinciden. En italiano, las tres personas del singular son iguales, así que suele ponerse el pronombre.",
          "All four agree. In Italian the three singular persons look the same, so the pronoun is usually added."
        ),
        example: s("Quiero que sepas la verdad.", "Quero que você saiba a verdade.", "Voglio che tu sappia la verità.", "Je veux que tu saches la vérité.", "I want you to know the truth."),
      },
      {
        title: t("Creer que", "To think that"),
        forms: p("creo que es", "acho que é", "penso che sia", "je pense que c'est"),
        text: t(
          "El italiano cuidado pide subjuntivo después de pensare y credere. Las otras tres, indicativo.",
          "Careful Italian wants the subjunctive after pensare and credere. The other three use the indicative."
        ),
        example: s("Creo que es posible.", "Acho que é possível.", "Penso che sia possibile.", "Je pense que c'est possible.", "I think it's possible."),
      },
      {
        title: t("Cuando llegues", "When you arrive"),
        forms: p("cuando llegues", "quando você chegar", "quando arrivi / arriverai", "quand tu arriveras"),
        text: t(
          "El español usa presente de subjuntivo y el portugués tiene un futuro de subjuntivo vivo: quando eu for, se você quiser. El italiano y el francés usan el futuro.",
          "Spanish uses the present subjunctive, and Portuguese has a living future subjunctive: quando eu for, se você quiser. Italian and French use the future."
        ),
        example: s("Llámame cuando llegues.", "Me liga quando você chegar.", "Chiamami quando arrivi.", "Appelle-moi quand tu arriveras.", "Call me when you arrive."),
      },
      {
        title: t("Es necesario que", "It's necessary that"),
        forms: p("es necesario que hagas", "é necessário que você faça", "è necessario che tu faccia", "il faut que tu fasses"),
        text: t(
          "Il faut que es la forma francesa más frecuente, y siempre lleva subjuntivo.",
          "Il faut que is the most common French form, and it always takes the subjunctive."
        ),
        example: s("Tengo miedo de que llueva.", "Tenho medo de que chova.", "Ho paura che piova.", "J'ai peur qu'il pleuve.", "I'm afraid it will rain."),
      },
    ],
    [
      ["pt", "Quero que você ___.", "venha|vem|vier", t("Quiero que vengas.", "I want you to come."), t("Querer que pide presente de subjuntivo.", "Querer que takes the present subjunctive.")],
      ["pt", "Me liga quando você ___.", "chegar|chegue|chegará", t("Llámame cuando llegues.", "Call me when you arrive."), t("Futuro de subjuntivo tras quando.", "Future subjunctive after quando.")],
      ["pt", "Se você ___, eu vou.", "quiser|querer|queira", t("Si quieres, voy.", "If you want, I'll go."), t("Futuro de subjuntivo tras se.", "Future subjunctive after se.")],
      ["it", "Voglio che tu ___.", "venga|vieni|verrai", t("Quiero que vengas.", "I want you to come."), t("Volere che pide subjuntivo.", "Volere che takes the subjunctive.")],
      ["it", "Penso che ___ vero.", "sia|è|sarebbe", t("Creo que es verdad.", "I think it's true."), t("Pensare che lleva subjuntivo en italiano.", "Pensare che takes the subjunctive in Italian.")],
      ["it", "Ho paura che ___.", "piova|piove|piovere", t("Tengo miedo de que llueva.", "I'm afraid it will rain."), t("Las emociones piden subjuntivo.", "Feelings take the subjunctive.")],
      ["fr", "Il faut que tu ___.", "viennes|viens|viendras", t("Tienes que venir.", "You have to come."), t("Il faut que siempre lleva subjuntivo.", "Il faut que always takes the subjunctive.")],
      ["fr", "Je pense que c'___ possible.", "est|soit|sera-t-il", t("Creo que es posible.", "I think it's possible."), t("Penser que afirmativo va en indicativo.", "Affirmative penser que takes the indicative.")],
      ["fr", "Appelle-moi quand tu ___.", "arriveras|arriverais|arrivais", t("Llámame cuando llegues.", "Call me when you arrive."), t("Tras quand, futuro.", "After quand, the future.")],
      ["es", "Llámame cuando ___.", "llegues|llegas|llegarás", t("Llámame cuando llegues.", "Call me when you arrive."), t("Cuando + futuro pide subjuntivo.", "Cuando about the future takes the subjunctive.")],
    ]
  ),

  unit(
    "condicion", "B1",
    t("Si tuviera tiempo", "If I had time"),
    t(
      "Las condiciones tienen tres pisos: lo probable, lo imaginado y lo que ya no tiene arreglo. Las cuatro lenguas suben los mismos pisos por escaleras distintas.",
      "Conditions have three floors: what's likely, what's imagined and what's too late to fix. All four languages climb the same floors by different stairs."
    ),
    "vida, libre, pobre, oro, tesoro, paz, pagar, vender, guerra, ley, castillo, corazón",
    [
      {
        title: t("Lo probable", "What's likely"),
        forms: p("si puedo, voy", "se eu puder, vou", "se posso, vengo", "si je peux, je viens"),
        text: t(
          "Presente en tres lenguas y futuro de subjuntivo en portugués.",
          "The present in three languages and the future subjunctive in Portuguese."
        ),
        example: s("Si llueve, no salimos.", "Se chover, não saímos.", "Se piove, non usciamo.", "S'il pleut, on ne sort pas.", "If it rains, we're not going out."),
      },
      {
        title: t("Lo imaginado", "What's imagined"),
        forms: p("si tuviera, compraría", "se eu tivesse, compraria", "se avessi, comprerei", "si j'avais, j'achèterais"),
        text: t(
          "Imperfecto de subjuntivo en una mitad y condicional en la otra. El francés se conforma con el imperfecto normal.",
          "Imperfect subjunctive in one half, conditional in the other. French makes do with the ordinary imperfect."
        ),
        example: s("Si tuviera dinero, compraría la casa.", "Se eu tivesse dinheiro, compraria a casa.", "Se avessi soldi, comprerei la casa.", "Si j'avais de l'argent, j'achèterais la maison.", "If I had money, I would buy the house."),
      },
      {
        title: t("Lo que ya no tiene arreglo", "What's too late to fix"),
        forms: p("si hubiera sabido", "se eu tivesse sabido", "se avessi saputo", "si j'avais su"),
        text: t(
          "El mismo molde, un paso más atrás: auxiliar y participio en las dos mitades.",
          "The same mold, one step further back: auxiliary and participle in both halves."
        ),
        example: s("Si lo hubiera sabido, habría venido.", "Se eu tivesse sabido, teria vindo.", "Se l'avessi saputo, sarei venuto.", "Si je l'avais su, je serais venu.", "If I had known, I would have come."),
      },
      {
        title: t("Aconsejar", "Giving advice"),
        forms: p("en tu lugar, esperaría", "no seu lugar, eu esperaria", "al posto tuo, aspetterei", "à ta place, j'attendrais"),
        text: t(
          "Para aconsejar no hace falta el si: basta el condicional.",
          "You don't need “if” to give advice: the conditional is enough."
        ),
        example: s("En tu lugar, no pagaría.", "No seu lugar, eu não pagaria.", "Al posto tuo, non pagherei.", "À ta place, je ne paierais pas.", "In your place, I wouldn't pay."),
      },
    ],
    [
      ["pt", "Se ___ amanhã, fico em casa.", "chover|chova|choveria", t("Si llueve mañana, me quedo en casa.", "If it rains tomorrow, I'm staying home."), t("Condición abierta: futuro de subjuntivo.", "Open condition: future subjunctive.")],
      ["pt", "Se eu ___ dinheiro, compraria a casa.", "tivesse|tiver|teria", t("Si tuviera dinero, compraría la casa.", "If I had money, I would buy the house."), t("Condición imaginada: tivesse.", "Imagined condition: tivesse.")],
      ["pt", "No seu lugar, eu ___.", "esperaria|esperasse|esperar", t("En tu lugar, esperaría.", "In your place, I'd wait."), t("Un consejo va en condicional.", "Advice takes the conditional.")],
      ["it", "Se ___ ricco, viaggerei.", "fossi|sarei|sono", t("Si fuera rico, viajaría.", "If I were rich, I'd travel."), t("Essere: io fossi.", "Essere: io fossi.")],
      ["it", "Se avessi tempo, ___.", "leggerei|leggessi|leggerò", t("Si tuviera tiempo, leería.", "If I had time, I'd read."), t("La otra mitad va en condicional.", "The other half takes the conditional.")],
      ["it", "Se l'avessi saputo, ___ venuto.", "sarei|avrei|fossi", t("Si lo hubiera sabido, habría venido.", "If I had known, I would have come."), t("Venire lleva essere.", "Venire takes essere.")],
      ["fr", "Si j'___ de l'argent, j'achèterais la maison.", "avais|aurais|aie", t("Si tuviera dinero, compraría la casa.", "If I had money, I would buy the house."), t("Tras si, nunca -rais.", "After si, never -rais.")],
      ["fr", "Si tu ___, on sort.", "veux|voudras|voudrais", t("Si quieres, salimos.", "If you like, we'll go out."), t("Tras si, presente, no futuro.", "After si, the present, not the future.")],
      ["fr", "À ta place, j'___.", "attendrais|attendrai|attendrait", t("En tu lugar, esperaría.", "In your place, I'd wait."), t("El consejo lleva la s del condicional.", "Advice has the conditional's s.")],
      ["es", "Si ___ tiempo, iría.", "tuviera|tendría|tendré", t("Si tuviera tiempo, iría.", "If I had time, I'd go."), t("Detrás de si, nunca -ría.", "After si, never -ría.")],
    ]
  ),

  unit(
    "relativos", "B1",
    t("La casa donde vivo", "The house where I live"),
    t(
      "Los relativos pegan dos frases en una. Con cuatro o cinco dejas de hablar a golpes y empiezas a contar las cosas de corrido.",
      "Relatives glue two sentences into one. With four or five of them you stop speaking in bursts and start telling things in one flow."
    ),
    "gente, voz, cara, puerta, habitación, tierra, nombre, piedra, campo, estrella, cuerpo, montaña",
    [
      {
        title: t("Que, y el qui francés", "That, and French qui"),
        forms: p("el libro que leo", "o livro que leio", "il libro che leggo", "le livre que je lis"),
        text: t(
          "Una sola palabra en tres lenguas. El francés tiene dos: qui para quien hace la acción, que para quien la recibe.",
          "A single word in three languages. French has two: qui for whoever acts, que for whoever is acted on."
        ),
        example: s("La mujer que habla es mi tía.", "A mulher que fala é minha tia.", "La donna che parla è mia zia.", "La femme qui parle est ma tante.", "The woman who's speaking is my aunt."),
      },
      {
        title: t("Con preposición", "With a preposition"),
        forms: p("la amiga con la que vivo", "a amiga com quem moro", "l'amica con cui vivo", "l'amie avec qui je vis"),
        text: t(
          "Tras una preposición, el italiano usa siempre cui. El francés, qui para personas y lequel para cosas.",
          "After a preposition, Italian always uses cui. French uses qui for people and lequel for things."
        ),
        example: s("El hombre con quien hablo es mi padre.", "O homem com quem falo é meu pai.", "L'uomo con cui parlo è mio padre.", "L'homme avec qui je parle est mon père.", "The man I'm talking to is my father."),
      },
      {
        title: t("Donde, dont, cuyo", "Where, dont, whose"),
        forms: p("donde, cuyo", "onde, cujo", "dove, il cui", "où, dont"),
        text: t(
          "Où sirve para el lugar y para el momento. Dont recoge todo lo que llevaba un de.",
          "Où works for place and for time. Dont picks up anything that had a de."
        ),
        example: s("La ciudad donde vivo es pequeña.", "A cidade onde moro é pequena.", "La città dove vivo è piccola.", "La ville où j'habite est petite.", "The town where I live is small."),
      },
      {
        title: t("Pero, aunque, así que", "But, although, so"),
        forms: p("pero, aunque, así que", "mas, embora, então", "ma, anche se, quindi", "mais, même si, donc"),
        text: t(
          "Los conectores cuestan poco y rinden mucho: con diez ya puedes discutir.",
          "Connectors cost little and pay a lot: with ten of them you can already hold an argument."
        ),
        example: s("Estoy cansado, pero voy contigo.", "Estou cansado, mas vou com você.", "Sono stanco, ma vengo con te.", "Je suis fatigué, mais je viens avec toi.", "I'm tired, but I'm coming with you."),
      },
    ],
    [
      ["pt", "A amiga com ___ moro é médica.", "quem|cuja|onde", t("La amiga con la que vivo es médica.", "The friend I live with is a doctor."), t("Con personas y preposición, quem.", "With people and a preposition, quem.")],
      ["pt", "É caro, ___ eu compro.", "mas|mais|más", t("Es caro, pero lo compro.", "It's expensive, but I'll buy it."), t("Mas es «pero»; mais, «más».", "Mas is “but”; mais is “more”.")],
      ["pt", "Não entendo ___ você diz.", "o que|que|lo que", t("No entiendo lo que dices.", "I don't understand what you're saying."), t("«Lo que» es o que.", "“What” is o que.")],
      ["it", "L'amica con ___ vivo è medico.", "cui|che|chi", t("La amiga con la que vivo es médica.", "The friend I live with is a doctor."), t("Tras preposición, siempre cui.", "After a preposition, always cui.")],
      ["it", "Non capisco quello ___ dici.", "che|cui|chi", t("No entiendo lo que dices.", "I don't understand what you're saying."), t("Sin preposición, che.", "No preposition, so che.")],
      ["it", "È tardi, ___ me ne vado.", "quindi|siccome|anche se", t("Es tarde, así que me voy.", "It's late, so I'm leaving."), t("Quindi saca una consecuencia.", "Quindi draws a consequence.")],
      ["fr", "La femme ___ parle est ma tante.", "qui|que|dont", t("La mujer que habla es mi tía.", "The woman who's speaking is my aunt."), t("Detrás viene el verbo: ella actúa.", "The verb comes next: she's the one acting.")],
      ["fr", "Le livre ___ je lis est long.", "que|qui|dont", t("El libro que leo es largo.", "The book I'm reading is long."), t("Detrás viene otro sujeto, je.", "Another subject, je, comes next.")],
      ["fr", "C'est le film ___ je t'ai parlé.", "dont|que|où", t("Es la película de la que te hablé.", "It's the film I told you about."), t("Parler de: el de se esconde en dont.", "Parler de: the de is hidden in dont.")],
      ["es", "No entiendo ___ dices.", "lo que|que|el que", t("No entiendo lo que dices.", "I don't understand what you're saying."), t("Una idea entera pide lo que.", "A whole idea takes lo que.")],
    ]
  ),

  unit(
    "yen", "B1",
    t("Y, en, ci, ne", "Y, en, ci, ne"),
    t(
      "El francés y el italiano tienen dos palabras diminutas que el español y el portugués perdieron. Casi nunca se traducen, y sin ellas la frase cojea.",
      "French and Italian have two tiny words that Spanish and Portuguese lost. They hardly ever get translated, and without them the sentence limps."
    ),
    "azúcar, arroz, limón, naranja, iglesia, hospital, oficina, montaña, río, jamón, cuchillo, cuchara",
    [
      {
        title: t("Allí: y, ci", "There: y, ci"),
        forms: p("voy (allí)", "vou lá", "ci vado", "j'y vais"),
        text: t(
          "Recogen un lugar ya nombrado. El español puede callarlo; el francés y el italiano, no.",
          "They pick up a place already named. Spanish can leave it unsaid; French and Italian can't."
        ),
        example: s("¿Vas al mercado? Sí, voy ahora.", "Você vai ao mercado? Sim, vou lá agora.", "Vai al mercato? Sì, ci vado adesso.", "Tu vas au marché ? Oui, j'y vais maintenant.", "Are you going to the market? Yes, I'm going now."),
      },
      {
        title: t("De eso: en, ne", "Of it: en, ne"),
        forms: p("quiero dos", "quero dois", "ne voglio due", "j'en veux deux"),
        text: t(
          "Recogen una cantidad, o algo que llevaba un de.",
          "They pick up an amount, or something that had a de."
        ),
        example: s("¿Cuántas naranjas quieres? Quiero tres.", "Quantas laranjas você quer? Quero três.", "Quante arance vuoi? Ne voglio tre.", "Tu veux combien d'oranges ? J'en veux trois.", "How many oranges do you want? I want three."),
      },
      {
        title: t("Encontrar el hueco", "Finding the gap"),
        forms: p("lo necesito", "preciso disso", "ne ho bisogno", "j'en ai besoin"),
        text: t(
          "El portugués da la pista: donde diga disso, va en; donde diga nisso o lá, va y.",
          "Portuguese gives the clue: where it says disso, use en; where it says nisso or lá, use y."
        ),
        example: s("No hablemos de eso.", "Não vamos falar disso.", "Non parliamone.", "N'en parlons pas.", "Let's not talk about it."),
      },
      {
        title: t("Los últimos de la fila", "Last in line"),
        forms: p("hay dos", "há dois", "ce ne sono due", "il y en a deux"),
        text: t(
          "Van delante del verbo, como los demás pronombres, y cierran la fila.",
          "They go before the verb, like the other pronouns, and bring up the rear."
        ),
        example: s("¿Quedan limones? Hay dos en la cocina.", "Ainda há limões? Há dois na cozinha.", "Ci sono ancora limoni? Ce ne sono due in cucina.", "Il reste des citrons ? Il y en a deux dans la cuisine.", "Are there any lemons left? There are two in the kitchen."),
      },
    ],
    [
      ["pt", "Não preciso ___.", "disso|nisso|isso", t("No necesito eso.", "I don't need that."), t("Precisar de: de + isso = disso.", "Precisar de: de + isso = disso.")],
      ["pt", "Penso ___ todos os dias.", "nisso|disso|em isso", t("Pienso en eso todos los días.", "I think about it every day."), t("Pensar em: em + isso = nisso.", "Pensar em: em + isso = nisso.")],
      ["pt", "A igreja? Vou ___ amanhã.", "lá|disso|nisso", t("¿La iglesia? Voy mañana.", "The church? I'm going there tomorrow."), t("Un lugar ya nombrado: lá.", "A place already named: lá.")],
      ["it", "Il mercato? ___ vado domani.", "Ci|Ne|Lo", t("¿El mercado? Voy mañana.", "The market? I'm going there tomorrow."), t("Un lugar: ci.", "A place: ci.")],
      ["it", "Quante arance vuoi? ___ voglio tre.", "Ne|Ci|Le", t("¿Cuántas naranjas quieres? Quiero tres.", "How many oranges do you want? I want three."), t("Un número sin nombre: ne.", "A number with no noun: ne.")],
      ["it", "Che ___ pensi?", "ne|ci|la", t("¿Qué opinas?", "What do you think of it?"), t("Pensare di: ne.", "Pensare di: ne.")],
      ["fr", "Le marché ? J'___ vais demain.", "y|en|le", t("¿El mercado? Voy mañana.", "The market? I'm going there tomorrow."), t("Un lugar: y.", "A place: y.")],
      ["fr", "Des citrons ? J'___ veux deux.", "en|y|les", t("¿Limones? Quiero dos.", "Lemons? I want two."), t("Un número sin nombre: en.", "A number with no noun: en.")],
      ["fr", "Il y ___ a beaucoup.", "en|y|les", t("Hay muchos.", "There are lots of them."), t("Y, en: el rebuzno del burro francés.", "Y, en: the bray of a French donkey.")],
      ["es", "¿Hermanos? ___ dos.", "Tengo|Los tengo|Tengo de", t("¿Hermanos? Tengo dos.", "Brothers? I have two."), t("El español no llena el hueco.", "Spanish leaves the gap empty.")],
    ]
  ),
  ...[...LATE_B1, ...LATE_B2A, ...LATE_B2B, ...LATE_B2C].map(late),
];
