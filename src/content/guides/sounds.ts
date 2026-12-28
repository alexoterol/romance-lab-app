import type { Guide, Rich } from "../../core/types";
import { t } from "../depth/kit";

const x = (spell: string, sound: Rich, say: string) => ({ spell, sound, say: say.split(", ") });

export const SOUNDS: Guide[] = [
  {
    id: "sonidos-pt", group: "sounds", lang: "pt",
    title: t("Cómo suena el portugués", "How Portuguese sounds"),
    lead: t("Al leerlo lo entiendes casi todo y al oírlo casi nada. La culpa es de las vocales.", "You can read most of it and hear almost none of it. Blame the vowels."),
    sections: [
      {
        title: t("Por la nariz", "Through the nose"),
        body: [t("La tilde ondulada, y la m o la n al final de sílaba, no se pronuncian como letras: le dicen a la vocal que salga por la nariz. Al terminar {pt sim}, los labios no se cierran.",
          "The wavy accent, and m or n at the end of a syllable, aren't pronounced as letters: they tell the vowel to come out through the nose. When you finish {pt sim}, your lips don't close.")],
        sounds: [
          x("ão", t("Como «áu» con la nariz abierta", "Like “ow” through the nose"), "pão, mão, não"),
          x("ã", t("Una a nasal, sin n detrás", "A nasal “uh”, with no n after it"), "maçã, irmã, amanhã"),
          x("õe", t("Como «oi» por la nariz", "Like “oy” through the nose"), "lições, leões"),
          x("em, ens", t("Al final, «éi» por la nariz", "At the end, “ay” through the nose"), "bem, homem, jovens"),
          x("im, um", t("I y u nasales, sin cerrar los labios", "Nasal “ee” and “oo”, lips open"), "sim, jardim, um"),
        ],
      },
      {
        title: t("Vocales que se apagan y vocales que se abren", "Vowels that fade and vowels that open"),
        body: [t("Lejos del acento, la o suena u y la e suena i. Bajo el acento, el sombrero cierra la vocal y la tilde la abre. A veces es lo único que distingue dos palabras.",
          "Away from the stress, o sounds like “oo” and e like “ee”. Under stress, the hat closes the vowel and the acute opens it. Sometimes that's all that separates two words.")],
        sounds: [
          x("-o", t("Al final, u", "At the end, “oo”"), "livro, gato, vinho"),
          x("-e", t("Al final, i", "At the end, “ee”"), "leite, noite, grande"),
          x("ô, ó", t("Cerrada, abierta: abuelo, abuela", "Closed, open: grandfather, grandmother"), "avô, avó"),
          x("ê, é", t("Cerrada, abierta", "Closed, open"), "você, café"),
        ],
      },
      {
        title: t("Consonantes de Brasil", "Brazilian consonants"),
        body: [t("Fíjate en la t y la d delante de una i, aunque la i esté escrita como e. Es lo primero que delata que alguien aprendió leyendo.",
          "Watch t and d before an “ee” sound, even when it's written e. It's the first thing that shows someone learned by reading.")],
        sounds: [
          x("ti, te", t("Como «chi» en casi todo Brasil", "Like “chee” in most of Brazil"), "tia, noite, leite"),
          x("di, de", t("Como la «dgi» de «Django»", "Like “jee”"), "dia, cidade, verdade"),
          x("lh", t("Una l pegada al paladar, casi «li»", "Like the “lli” in “million”"), "filho, olho, trabalho"),
          x("nh", t("Casi una ñ", "Like the “ny” in “canyon”"), "vinho, amanhã"),
          x("ch, x", t("Como al pedir silencio: «sh»", "“Sh”"), "chave, chuva, peixe"),
          x("j, ge, gi", t("La misma, pero con voz, como la y rioplatense", "Like the “s” in “measure”"), "hoje, gente, janela"),
          x("s", t("Entre vocales zumba, como una abeja", "Between vowels, a buzzing “z”"), "casa, mesa, coisa"),
          x("r-, rr", t("Al principio y doble, una j suave", "At the start and doubled, a strong “h”"), "rua, carro, rei"),
          x("-l", t("Al final, u", "At the end, “oo”"), "Brasil, sol, animal"),
        ],
      },
      {
        title: t("Dónde cae el acento", "Where the stress falls"),
        body: [
          t("Si acaba en a, e, o, con s o sin ella, o en {pt -am} y {pt -em}, cae en la penúltima: {pt mesa}, {pt livros}, {pt falam}. Si acaba en otra cosa, en la última: {pt falar}, {pt animal}, {pt aqui}. Lo que se sale lleva tilde.",
            "If it ends in a, e, o, with or without s, or in {pt -am} and {pt -em}, it falls on the second-to-last syllable: {pt mesa}, {pt livros}, {pt falam}. If it ends in anything else, on the last: {pt falar}, {pt animal}, {pt aqui}. Exceptions carry an accent mark."),
          t("Cuidado con {pt aqui}: acaba en i, así que suena igual que la española sin necesitar tilde.",
            "That's why {pt aqui} is stressed on its final i without needing any accent mark."),
        ],
      },
      {
        title: t("Y en Portugal", "And in Portugal"),
        body: [t("Las vocales sin acento casi desaparecen: {pt pequeno} suena «pqueno». La s al final suena «sh», y la t y la d no cambian ante i. Si vas a hablar con portugueses, elige esa voz en Ajustes desde el primer día.",
          "Unstressed vowels nearly vanish: {pt pequeno} sounds like “pkenoo”. A final s sounds like “sh”, and t and d don't change before i. If you're going to talk with Portuguese people, choose that voice in Settings from day one.")],
      },
    ],
    now: t("Toca esta frase y haz el eco tres veces: {pt O pão não está na mão do irmão}. Cuatro nasales seguidas.", "Tap this sentence and echo it three times: {pt O pão não está na mão do irmão}. Four nasals in a row."),
  },
  {
    id: "sonidos-it", group: "sounds", lang: "it",
    title: t("Cómo suena el italiano", "How Italian sounds"),
    lead: t("Se lee casi como se escribe. Lo que hay que entrenar es el ritmo.", "It's read almost as it's written. What you need to train is the rhythm."),
    sections: [
      {
        title: t("La c y la g", "C and g"),
        body: [t("Son la única trampa de lectura. Delante de e y de i se ablandan. La h está para impedirlo, y la i, muchas veces, solo para provocarlo: en {it ciao} no se pronuncia por separado.",
          "They're the only reading trap. Before e and i they soften. The h is there to stop that, and the i is often there just to cause it: in {it ciao} it isn't pronounced on its own.")],
        sounds: [
          x("ce, ci", t("Che, chi", "“Chay”, “chee”"), "cena, cinque, città"),
          x("che, chi", t("Que, qui", "“Kay”, “kee”"), "chiave, perché, occhio"),
          x("ge, gi", t("Como la j inglesa de «jeans»", "Like English j"), "gelato, giorno, oggi"),
          x("ghe, ghi", t("Gue, gui", "Hard g, as in “get”"), "laghi, spaghetti"),
          x("cia, cio", t("Cha, cho: la i calla", "“Cha”, “cho”: silent i"), "ciao, arancia, braccio"),
          x("gia, gio", t("Lo mismo con g", "The same with g"), "giovane, spiaggia, mangiare"),
        ],
      },
      {
        title: t("Grupos con sorpresa", "Clusters with a surprise"),
        body: [t("Tres combinaciones suenan distinto de como un hispanohablante espera, y dos letras hacen de mudas.", "These combinations don't sound the way you'd expect, and h is always silent.")],
        sounds: [
          x("gli", t("Una l pegada al paladar, casi «lli»", "Like the “lli” in “million”"), "figlio, foglia, aglio"),
          x("gn", t("Ñ", "Like the “ny” in “canyon”"), "montagna, bagno, sogno"),
          x("sce, sci", t("«She», «shi»", "“Shay”, “shee”"), "pesce, uscire"),
          x("sch", t("Sk", "“Sk”"), "scherzo, pesche"),
          x("z", t("«Ts», y a veces «ds»", "“Ts”, and sometimes “dz”"), "pizza, piazza, zucchero"),
          x("h-", t("Muda", "Silent"), "ho, hai, hanno"),
        ],
      },
      {
        title: t("Las dobles se oyen", "Doubles are heard"),
        body: [t("Una consonante doble dura el doble. Quédate en ella un instante, como si tropezaras y siguieras. La vocal de delante se acorta. Cambia el significado: {it nono} es noveno y {it nonno}, abuelo.",
          "A double consonant lasts twice as long. Hold it for a moment, as if you'd tripped and carried on. The vowel before it gets shorter. It changes the meaning: {it nono} is ninth and {it nonno} is grandfather.")],
        sounds: [
          x("n / nn", t("Noveno, abuelo", "Ninth, grandfather"), "nono, nonno"),
          x("t / tt", t("Sed, siete", "Thirst, seven"), "sete, sette"),
          x("l / ll", t("Pala, pelota", "Shovel, ball"), "pala, palla"),
          x("s / ss", t("Casa, caja registradora", "House, cash desk"), "casa, cassa"),
          x("nn", t("Alárgala siempre al decir tu edad: con una sola n es otra parte del cuerpo", "Always hold it when you tell your age: with a single n it's a body part"), "anno, vent'anni"),
        ],
      },
      {
        title: t("Dónde cae el acento", "Where the stress falls"),
        body: [
          t("Casi siempre en la penúltima: {it amico}, {it parlare}. Si cae en la última, se escribe: {it città}, {it perché}, {it caffè}. Las traidoras son las que caen antes y no avisan: {it tavolo}, {it telefono}, {it abitano}, {it essere}. Apréndelas de oído.",
            "Nearly always on the second-to-last syllable: {it amico}, {it parlare}. If it falls on the last, it's written: {it città}, {it perché}, {it caffè}. The treacherous ones fall earlier and give no warning: {it tavolo}, {it telefono}, {it abitano}, {it essere}. Learn those by ear."),
        ],
      },
    ],
    now: t("Exagera las dobles: {it nonna ha sette gatti e una palla rossa}. Si te sientes un poco ridículo, va bien.", "Exaggerate the doubles: {it nonna ha sette gatti e una palla rossa}. If you feel slightly ridiculous, you're doing it right."),
  },
  {
    id: "sonidos-fr", group: "sounds", lang: "fr",
    title: t("Cómo suena el francés", "How French sounds"),
    lead: t("Escribe mucho y dice poco. Aprende qué letras callan y ya llevas la mitad.", "It writes a lot and says little. Learn which letters are silent and you're halfway there."),
    sections: [
      {
        title: t("Lo que no suena", "What you don't hear"),
        body: [t("Las consonantes finales casi siempre callan. Las que más se oyen al final son c, r, f y l. En inglés se recuerdan con la palabra {en careful}, que las tiene todas.",
          "Final consonants are nearly always silent. The ones most often heard at the end are c, r, f and l: the consonants in the word {en careful}.")],
        sounds: [
          x("-d, -p, -s, -t, -x", t("Callan", "Silent"), "grand, trop, temps, petit, deux"),
          x("-c, -r, -f, -l", t("Suelen sonar", "Usually heard"), "avec, mer, neuf, sel"),
          x("-e", t("Calla y despierta a la consonante de delante", "Silent, but wakes up the consonant before it"), "petite, porte, grande"),
          x("-er", t("En los infinitivos, «e»", "In infinitives, “ay”"), "parler, manger, aller"),
          x("-ent", t("En los verbos, nada", "In verbs, nothing at all"), "ils parlent, elles mangent"),
          x("h", t("Muda siempre", "Always silent"), "homme, heure, huit"),
        ],
      },
      {
        title: t("Las vocales de más", "The extra vowels"),
        body: [t("La u francesa es una i dicha con labios de u. Pon la boca de «i», no muevas la lengua y redondea los labios como para silbar. {fr Tu} y {fr tout} son dos palabras distintas.",
          "French u is an “ee” said with “oo” lips. Get ready to say “ee”, keep your tongue still and round your lips as if to whistle. {fr Tu} and {fr tout} are two different words.")],
        sounds: [
          x("u", t("I con labios de u", "“Ee” with “oo” lips"), "tu, rue, lune"),
          x("ou", t("U", "“Oo”"), "vous, jour, rouge"),
          x("eu, œu", t("E con labios de o", "“Ay” or “eh” with “oh” lips"), "deux, feu, sœur"),
          x("oi", t("Ua", "“Wa”"), "moi, trois, voir"),
          x("ai, è, ê", t("E abierta", "“Eh”"), "lait, mère, fête"),
          x("é, -er, -ez", t("E cerrada", "“Ay”"), "été, nez, clé"),
          x("au, eau", t("O", "“Oh”"), "eau, beau, chaud"),
        ],
      },
      {
        title: t("Tres nasales", "Three nasals"),
        body: [t("La n no se pronuncia: solo manda la vocal a la nariz. Si detrás viene otra vocal, o la n es doble, todo vuelve a la normalidad. Compara {fr bon} y {fr bonne}.",
          "The n isn't pronounced: it just sends the vowel up the nose. If another vowel follows, or the n is doubled, everything goes back to normal. Compare {fr bon} and {fr bonne}.")],
        sounds: [
          x("an, en", t("A nasal, honda", "A deep nasal “ah”"), "enfant, temps, blanc"),
          x("on", t("O nasal, con los labios cerrándose", "A nasal “oh”, lips closing in"), "bon, maison, nom"),
          x("in, ain, un", t("Entre a y e, nasal, sonriendo", "A nasal “a” as in “bank”, smiling"), "vin, pain, un"),
        ],
      },
      {
        title: t("Consonantes", "Consonants"),
        body: [t("La r se hace al fondo de la garganta, como un gárgara muy suave. La {fr ill} suena y, salvo en {fr ville}, {fr mille} y {fr tranquille}, donde la l es l.",
          "The r is made at the back of the throat, like a very gentle gargle. {fr ill} sounds like y, except in {fr ville}, {fr mille} and {fr tranquille}, where the l is an l.")],
        sounds: [
          x("ch", t("«Sh»", "“Sh”"), "chat, chaud, vache"),
          x("j, ge, gi", t("La misma, con voz", "Like the “s” in “measure”"), "jour, rouge, manger"),
          x("r", t("En la garganta", "In the throat"), "rue, Paris, frère"),
          x("gn", t("Ñ", "Like the “ny” in “canyon”"), "montagne, campagne"),
          x("ill", t("Y", "Y"), "fille, famille, oreille"),
          x("qu", t("K", "K"), "quatre, qui, question"),
        ],
      },
      {
        title: t("El enlace", "Linking"),
        body: [
          t("Una consonante muda puede despertar si la palabra siguiente empieza por vocal. La s suena z: {fr les amis}, {fr deux heures}. La d suena t: {fr un grand homme}. Por eso los franceses parecen decir una sola palabra larguísima.",
            "A silent consonant can wake up if the next word starts with a vowel. S sounds like z: {fr les amis}, {fr deux heures}. D sounds like t: {fr un grand homme}. That's why the French seem to speak in a single very long word."),
          t("El acento cae siempre al final del grupo, no de cada palabra. Lee la frase entera en un tono parejo y apóyate solo en la última sílaba.",
            "Stress always falls at the end of the group, not of each word. Read the whole phrase on an even tone and lean only on the last syllable."),
        ],
      },
    ],
    now: t("Cuatro palabras que juntan todas las nasales: {fr un bon vin blanc}. Dilas sin cerrar nunca la boca.", "Four words that bring all the nasals together, a good white wine: {fr un bon vin blanc}. Say them without ever closing your mouth."),
  },
  {
    id: "sonidos-es", group: "sounds", lang: "es",
    title: t("Cómo suena el español", "How Spanish sounds"),
    lead: t("Cinco vocales limpias y ninguna letra escondida, salvo la h.", "Five clean vowels and no hidden letters, except h."),
    sections: [
      {
        title: t("Cinco vocales, cinco sonidos", "Five vowels, five sounds"),
        body: [t("Las vocales no se apagan ni se alargan, estén donde estén. {es Teléfono} tiene cuatro y las cuatro se oyen enteras. Si vienes del portugués o del inglés, este es tu ejercicio.",
          "Vowels don't fade or stretch, wherever they are. {es Teléfono} has four and you hear all four in full. If you come from English or Portuguese, this is your exercise.")],
        sounds: [
          x("a", t("Abierta y corta", "Open and short, “ah”"), "casa, mañana"),
          x("e", t("Siempre igual", "Always “eh”"), "leche, verde"),
          x("i", t("Siempre igual", "Always “ee”"), "vino, libro"),
          x("o", t("Nunca «ou»", "“Oh”, never “oh-oo”"), "ocho, rojo"),
          x("u", t("Muda en que, qui, gue, gui", "“Oo”; silent in que, qui, gue, gui"), "luna, queso, guerra"),
        ],
      },
      {
        title: t("Consonantes que cambian", "Consonants that shift"),
        body: [t("La b y la v suenan igual. La d, la b y la g se ablandan entre vocales, casi un roce. La ce, ci y la z suenan s en toda América y en parte de España, y como la «th» inglesa en el resto.",
          "B and v sound the same. D, b and g soften between vowels, almost a brush. Ce, ci and z sound like s throughout Latin America and parts of Spain, and like English “th” in the rest.")],
        sounds: [
          x("b, v", t("El mismo sonido", "The same sound"), "vino, boca, abuelo"),
          x("j, ge, gi", t("Raspada, desde la garganta", "A raspy “h” from the throat"), "hijo, gente, rojo"),
          x("ll, y", t("Casi iguales en casi todas partes", "Much the same almost everywhere"), "llave, calle, ayer"),
          x("ñ", t("Una n pegada al paladar", "Like the “ny” in “canyon”"), "año, niño, mañana"),
          x("r / rr", t("Un golpe, varios golpes", "One tap, several taps"), "pero, perro, caro, carro"),
          x("h", t("Muda siempre", "Always silent"), "hijo, hacer, hoy"),
        ],
      },
      {
        title: t("Dónde cae el acento", "Where the stress falls"),
        body: [t("Si acaba en vocal, n o s, en la penúltima: {es casa}, {es hablan}, {es libros}. Si no, en la última: {es hablar}, {es ciudad}. Todo lo demás lleva tilde: {es café}, {es árbol}, {es teléfono}.",
          "If it ends in a vowel, n or s, on the second-to-last syllable: {es casa}, {es hablan}, {es libros}. Otherwise, on the last: {es hablar}, {es ciudad}. Everything else carries an accent mark: {es café}, {es árbol}, {es teléfono}.")],
      },
    ],
    now: t("Di {es pero} y {es perro} hasta que alguien que te oiga note la diferencia sin mirarte.", "Say {es pero}, but, and {es perro}, dog, until someone listening can tell them apart without looking at you."),
  },
];
