import type { Guide } from "../../core/types";
import { t } from "../depth/kit";

const DUNLOSKY = { label: "Dunlosky et al., 2013", url: "https://doi.org/10.1177/1529100612453266" };

/**
 * Técnicas de memoria. Cada una dice qué hacer, y qué se sabe de ella: las que
 * tienen estudios los citan, y las que son consejo de sentido común lo avisan.
 */
export const MEMORY: Guide[] = [
  {
    id: "rutina", group: "memory",
    title: t("Quince minutos al día", "Fifteen minutes a day"),
    lead: t("Un plan pequeño que se cumple gana a uno grande que se abandona.", "A small plan you keep beats a big one you drop."),
    sections: [
      {
        body: [
          t("**Ocho minutos: repasar.** Empieza por lo que toca hoy, antes que por lo nuevo. Contesta en voz alta y solo después mira.",
            "**Eight minutes: review.** Start with what's due today, before anything new. Answer aloud, and only then look."),
          t("**Cinco minutos: algo nuevo.** Una lección, o media. Si ayer fallaste mucho, sáltate este paso sin remordimiento.",
            "**Five minutes: something new.** One lesson, or half. If you missed a lot yesterday, skip this step without guilt."),
          t("**Dos minutos: hablar.** Di tres frases verdaderas sobre tu día en la lengua que toca. Nadie te oye. Los errores de aquí son los que te enseñan qué estudiar mañana.",
            "**Two minutes: speak.** Say three true sentences about your day in the language of the moment. Nobody's listening. The mistakes you make here tell you what to study tomorrow."),
        ],
      },
      {
        title: t("El día que no puedes", "The day you can't"),
        body: [
          t("Haz un solo repaso de un minuto. No es por la memoria, es por la costumbre: lo difícil de una rutina no es hacerla, es volver a empezarla.",
            "Do a single one-minute review. It isn't for your memory, it's for the habit: the hard part of a routine isn't doing it, it's starting it again."),
        ],
      },
      {
        title: t("Una vez por semana", "Once a week"),
        body: [
          t("Escucha un diálogo entero sin leer y cumple el reto de una unidad. La app te enseña piezas; esos dos ratos son los que las juntan.",
            "Listen to a whole dialogue without reading, and do one unit's challenge. The app gives you the pieces; those two moments put them together."),
        ],
      },
    ],
    now: t("Decide a qué costumbre vas a atar estos quince minutos: el café, el autobús, lavarte los dientes. Dilo en voz alta: después de tal cosa, abro la app.",
      "Choose the habit you'll tie these fifteen minutes to: coffee, the bus, brushing your teeth. Say it aloud: after that, I open the app."),
  },
  {
    id: "recordar", group: "memory",
    title: t("Saca, no metas", "Pull out, don't push in"),
    lead: t("Intentar recordar enseña más que volver a leer.", "Trying to remember teaches more than reading again."),
    sections: [
      {
        body: [
          t("Releer da gusto porque todo suena conocido. Pero reconocer una palabra no es saber decirla. Cada vez que la buscas en la memoria sin verla, el camino hasta ella queda más marcado. Por eso esta app pregunta tanto y enseña tan pocas listas.",
            "Rereading feels good because everything looks familiar. But recognizing a word isn't being able to say it. Every time you search your memory for it without seeing it, the path to it gets clearer. That's why this app asks so much and shows so few lists."),
          t("Una revisión de diez técnicas de estudio puso las preguntas y el repaso repartido en el grupo de más utilidad. Releer y subrayar quedaron en el de menos.",
            "A review of ten study techniques put testing yourself and spaced practice in the most useful group. Rereading and highlighting landed in the least useful one."),
        ],
      },
      {
        title: t("Cómo se hace", "How to do it"),
        body: [
          t("Tapa la columna de tu lengua nueva y di la palabra antes de destaparla. Si no sale, aguanta unos segundos y luego mira. El orden importa: primero el esfuerzo, después la respuesta.",
            "Cover the column with your new language and say the word before uncovering it. If it won't come, hold on for a few seconds and then look. The order matters: effort first, answer second."),
          t("Pregúntate en la dirección difícil. Pasar de {it finestra} a tu lengua es reconocer; llegar hasta {it finestra} desde cero es hablar.",
            "Quiz yourself in the hard direction. Going from {it finestra} to your language is recognizing; getting to {it finestra} from nothing is speaking."),
        ],
      },
    ],
    now: t("Sin mirar nada, di en voz alta tres palabras de tu última lección, con su artículo. Después ve a comprobarlas.",
      "Without looking at anything, say three words from your last lesson aloud, with their articles. Then go and check them."),
    sources: [DUNLOSKY],
  },
  {
    id: "espaciar", group: "memory",
    title: t("Deja que se enfríe", "Let it cool down"),
    lead: t("El mejor momento para repasar es cuando empiezas a dudar.", "The best time to review is when you start to hesitate."),
    sections: [
      {
        body: [
          t("Repasar diez veces hoy rinde menos que una vez al día durante diez días. En un estudio con más de 1.350 personas, la espera ideal dependía de para cuándo querían recordar: para una semana después, convenía repasar a los dos o tres días; para un año después, al cabo de unas tres a cinco semanas.",
            "Reviewing ten times today does less than reviewing once a day for ten days. In a study of more than 1,350 people, the ideal wait depended on how long they needed to remember: for a week later, it was best to review after two or three days; for a year later, after roughly three to five weeks."),
          t("No tienes que llevar esa cuenta. El calendario de la app la hace con cada tarjeta y en cada lengua por separado. Tu parte es venir a menudo.",
            "You don't have to keep track. The app's calendar does it for each card, in each language separately. Your part is to come often."),
        ],
      },
      {
        title: t("Cuando se acumula", "When it piles up"),
        body: [
          t("Si has estado fuera y te esperan cien tarjetas, no las hagas todas de una vez. Haz veinte al día y deja lo nuevo para cuando bajen. Una tarjeta atrasada que todavía recuerdas ha hecho su trabajo mejor que nunca.",
            "If you've been away and a hundred cards are waiting, don't do them all at once. Do twenty a day and leave new material until they go down. An overdue card you still remember has done its job better than ever."),
        ],
      },
    ],
    now: t("Mira en Hoy cuántas te tocan. Si son más de veinte, haz veinte y cierra la app con la conciencia tranquila.",
      "Look at Today and see how many are due. If it's more than twenty, do twenty and close the app with a clear conscience."),
    sources: [{ label: "Cepeda et al., 2008", url: "https://pubmed.ncbi.nlm.nih.gov/19076480/" }],
  },
  {
    id: "mazos", group: "memory",
    title: t("Sacarle todo a los mazos", "Getting everything out of decks"),
    lead: t("Una tarjeta solo enseña si contestas antes de darle la vuelta.", "A card only teaches you if you answer before you flip it."),
    sections: [
      {
        title: t("Contesta de verdad", "Really answer"),
        body: [
          t("Mira la cara, di la respuesta y entonces toca. Si le das la vuelta «para ver si la sabía», siempre te parecerá que la sabías. Pon un límite: cuenta hasta cinco. Si no ha salido, es **Otra vez**, y no pasa nada.",
            "Look at the face, say the answer, then tap. If you flip it “to see whether you knew it”, you'll always feel you did. Set a limit: count to five. If it hasn't come, it's **Again**, and that's fine."),
          t("Usa la voz aunque ya hayas acertado. Repite encima del audio, imitando la música de la frase más que cada letra. Con **Despacio** oyes dónde acaba una palabra y empieza otra.",
            "Use the audio even when you were right. Speak along with it, copying the tune of the phrase more than each letter. **Slowly** lets you hear where one word ends and the next begins."),
        ],
      },
      {
        title: t("Qué botón tocar", "Which button to press"),
        body: [
          t("**Otra vez**: no salió, o salió otra cosa. **Difícil**: salió, pero sudando. **Bien**: salió. Es el que más vas a usar. **Fácil**: salió sola, sin pensar.",
            "**Again**: it didn't come, or something else did. **Hard**: it came, with a struggle. **Good**: it came. You'll use this one most. **Easy**: it came by itself, without thinking."),
          t("Si fallaste, no toques **Difícil** por orgullo. La app entiende que la recordaste y te la aleja, justo al revés de lo que necesitas. Debajo de cada botón tienes cuándo volverá.",
            "If you missed it, don't press **Hard** out of pride. The app takes it that you remembered and pushes the card further away, exactly the opposite of what you need. Under each button you can see when it'll come back."),
        ],
      },
      {
        title: t("Primero entender, después decir", "First understand, then say"),
        body: [
          t("Son dos habilidades. Entender {it finestra} cuando la oyes cuesta menos que sacarla de la nada cuando hace falta. Y cada una mejora sobre todo con su propia práctica: si solo haces tarjetas de entender, hablar te seguirá costando.",
            "They're two different skills. Understanding {it finestra} when you hear it takes less than pulling it out of nowhere when you need it. And each improves mostly with its own practice: if you only do understanding cards, speaking will stay hard."),
          t("Empieza con **Entender**. Cuando un mazo ya te suene, pásalo a **Las dos**: la app te pedirá decir cada palabra solo cuando ya la entiendas desde hace unos días, y nunca te enseñará las dos caras el mismo día.",
            "Start with **Understanding**. Once a deck sounds familiar, switch it to **Both**: the app will ask you to say each word only once you've understood it for a few days, and it never shows you both sides on the same day."),
        ],
      },
      {
        title: t("Cuántas nuevas", "How many new ones"),
        body: [
          t("Lo nuevo de hoy son repasos de mañana, de la semana que viene y del mes que viene. Diez al día son más de tres mil al año, y con unas tres mil palabras se entiende casi todo lo que se dice en una charla. Treinta al día parecen fáciles el lunes y son una montaña el mes siguiente.",
            "Today's new cards are reviews tomorrow, next week and next month. Ten a day is over three thousand a year, and some three thousand words cover nearly everything said in a chat. Thirty a day feels easy on Monday and is a mountain the month after."),
          t("Si un día se te acumulan, no estrenes nada hasta bajar el montón. A partir de cincuenta atrasadas, la app lo hace por ti.",
            "If they pile up one day, don't start anything new until the pile shrinks. From fifty overdue, the app does this for you."),
        ],
      },
      {
        title: t("Por qué están mezcladas", "Why they're mixed"),
        body: [
          t("Los mazos de nivel no te dan diez frutas seguidas. Aprender a la vez palabras muy parecidas provoca más cruces entre ellas, aunque los estudios no se ponen de acuerdo en si además se aprende menos. Usa los mazos por tema para repasar lo que ya viste o para preparar algo concreto, como un viaje.",
            "The level decks don't give you ten fruits in a row. Learning very similar words together causes more mix-ups between them, though studies disagree on whether you also learn less. Use the topic decks to go over what you've seen or to prepare for something specific, such as a trip."),
          t("Lo nuevo se acierta dos veces el primer día y luego sale al calendario. Repetirlo diez veces esa tarde rinde poco: son los días siguientes los que lo fijan.",
            "New cards are answered right twice on the first day and then go to the calendar. Repeating them ten times that afternoon gains little: the following days are what fix them."),
        ],
      },
      {
        title: t("Haz los tuyos", "Make your own"),
        body: [
          t("Las tarjetas que mejor se quedan son las que salen de tu vida: lo que no supiste decir ayer, la frase de una canción que entendiste a medias, lo que te contestaron en la tienda. Una idea por tarjeta, y mejor una frase corta que una palabra suelta.",
            "The cards that stick best come from your own life: what you couldn't say yesterday, the line you half understood, what they answered in the shop. One idea per card, and a short phrase beats a single word."),
          t("Si ya tienes mazos en Anki, tráelos: vienen con sus audios y siguen por donde ibas. Donde haya una grabación, la oirás en lugar de la voz del teléfono.",
            "If you already have Anki decks, bring them in: they come with their audio and carry on where you were. Where there's a recording, you'll hear it instead of your phone's voice."),
        ],
      },
    ],
    now: t("Abre el mazo del nivel A1 en tu lengua nueva, estrena cinco y dilas en voz alta antes de darles la vuelta.", "Open the A1 deck in your new language, learn five new cards and say them aloud before flipping."),
    sources: [
      { label: "Nakata y Suzuki, 2019", url: "https://www.cambridge.org/core/product/F58BA8D70385603B9C42E408BFCB8A10" },
      { label: "Webb, 2005", url: "https://www.cambridge.org/core/product/DDF362AE7B13D1949B1CD591DA2F3414" },
      { label: "Vaughn et al., 2016", url: "https://link.springer.com/10.3758/s13421-016-0606-y" },
      { label: "Schmitt et al., 2015", url: "https://www.cambridge.org/core/product/1D217A56A2E0056E67802A6A8360FDDE" },
    ],
  },
  {
    id: "gancho", group: "memory",
    title: t("La palabra gancho", "The hook word"),
    lead: t("Cuelga lo nuevo de algo que ya está clavado.", "Hang the new thing on something already nailed in."),
    sections: [
      {
        body: [
          t("Son dos pasos. Busca una palabra conocida que suene parecida. Únelas en una imagen, cuanto más absurda mejor. {fr Lapin}, conejo, suena a {es lápiz}: un conejo con un lápiz detrás de la oreja que apunta lo que comes.",
            "It takes two steps. Find a familiar word that sounds similar. Join them in one image, the sillier the better. {fr Lapin}, rabbit, sounds like {en lap}: a rabbit asleep in your lap, wearing your slippers."),
          t("En un experimento clásico con vocabulario ruso, quienes usaron ganchos recordaron el 72 % de las palabras, y los demás, el 46 %. Con una advertencia: la ventaja se apaga pronto si no repasas. El gancho te da la primera semana; el repaso, el resto.",
            "In a classic experiment with Russian vocabulary, people who used hooks remembered 72% of the words, and the rest 46%. With one warning: the advantage fades quickly without review. The hook gets you through the first week; review does the rest."),
        ],
      },
      {
        title: t("Entre hermanas hay algo mejor", "Between sisters there's something better"),
        body: [
          t("Muchas veces no hace falta inventar nada, porque el parentesco es real. {fr Maison} es {es mansión}. {it Finestra} está dentro de {es defenestrar}. {fr Toujours} es {fr tous les jours}. La app trae ganchos así para las palabras a las que no llega ningún puente.",
            "Often there's nothing to invent, because the kinship is real. {fr Maison} is {en mansion}. {it Finestra} is inside {en defenestrate}. {fr Toujours} is {fr tous les jours}, every day. The app has hooks like these for the words no bridge can reach."),
          t("Y en la ficha de cada palabra puedes escribir el tuyo. Que sea privado, feo o ridículo no importa: no lo va a leer nadie más.",
            "And on each word's page you can write your own. It doesn't matter if it's private, ugly or ridiculous: nobody else is going to read it."),
        ],
      },
    ],
    now: t("Busca en el diccionario una palabra que se te resista y escríbele un gancho tuyo.",
      "Look up a word that keeps escaping you and write a hook of your own for it."),
    sources: [{ label: "Atkinson y Raugh, 1975", url: "https://escholarship.org/uc/item/5gb7g0zc" }, DUNLOSKY],
  },
  {
    id: "adivinar", group: "memory",
    title: t("Apuesta antes de mirar", "Bet before you look"),
    lead: t("Fallar antes de saber la respuesta también enseña.", "Getting it wrong before you know the answer teaches you too."),
    sections: [
      {
        body: [
          t("En varios experimentos, intentar una respuesta imposible de saber y verla enseguida ayudó a recordarla más que limitarse a leerla, aunque el intento fallara. Por eso cada lección empieza con un acertijo que no cuenta para la nota.",
            "In several experiments, attempting an answer people couldn't possibly know and then seeing it right away helped them remember it better than simply reading it, even when the attempt failed. That's why every lesson starts with a riddle that doesn't count towards your score."),
          t("Tiene dos condiciones. La respuesta correcta debe llegar pronto. Y tiene que haber algo de lo que tirar: adivinar a ciegas entre cosas sin relación no ayuda, y en algún experimento hasta estorbó.",
            "There are two conditions. The right answer has to come soon. And you need something to go on: blind guessing between unrelated things doesn't help, and in one experiment it even got in the way."),
        ],
      },
      {
        title: t("Tu ventaja", "Your advantage"),
        body: [
          t("Entre lenguas hermanas siempre hay de dónde tirar. Antes de buscar una palabra, constrúyela con lo que sabes. ¿Cómo sería {es libertad} en italiano? Si dijiste {it libertà}, ya no la olvidas. Si dijiste otra cosa, tampoco.",
            "Between sister languages there's always something to go on. Before looking a word up, build it from what you know. If {es ciudad} is {it città}, what would {es libertad} be in Italian? If you said {it libertà}, you won't forget it now. If you said something else, you won't either."),
        ],
      },
    ],
    now: t("¿Cómo será {es felicidad} en italiano y en francés? Dilo antes de mirar en Puentes. En una de las dos te vas a llevar una sorpresa.",
      "How would you say {es felicidad}, happiness, in Italian and French? Say it before you look in Bridges. One of the two will surprise you."),
    sources: [
      { label: "Kornell, Hays y Bjork, 2009", url: "https://pubmed.ncbi.nlm.nih.gov/19586265/" },
      { label: "Knight et al., 2012", url: "https://amalab.uta.edu/files/2021/12/knight-2012-2.pdf" },
    ],
  },
  {
    id: "voz", group: "memory",
    title: t("Dilo en voz alta", "Say it out loud"),
    lead: t("Lo que pasa por la boca se queda más que lo que solo pasa por los ojos.", "What goes through your mouth stays longer than what only goes through your eyes."),
    sections: [
      {
        body: [
          t("Leer una palabra en voz alta la hace más fácil de recordar que leerla en silencio. Escribirla o articularla sin sonido también ayuda, aunque suele ayudar menos. La explicación más aceptada es que lo dicho destaca entre lo callado, así que no hace falta decirlo todo: di lo que quieras que destaque.",
            "Reading a word aloud makes it easier to remember than reading it silently. Writing it or mouthing it helps too, though usually less. The leading explanation is that what you say stands out from what you don't, so there's no need to say everything: say what you want to stand out."),
          t("Aquí hay además un motivo de peso. El francés y el portugués se escriben muy distinto de como suenan. Si solo los lees, aprenderás una lengua que nadie habla.",
            "There's another strong reason here. French and Portuguese are written very differently from how they sound. If you only read them, you'll learn a language nobody speaks."),
        ],
      },
      {
        title: t("El eco", "The echo"),
        body: [
          t("Toca una frase y repítela encima, con medio segundo de retraso, como un eco. No pienses en las letras: copia la música, dónde sube y dónde se apaga. Hazlo tres veces y cambia de frase.",
            "Tap a sentence and repeat it over the top, half a second behind, like an echo. Don't think about the letters: copy the music, where it rises and where it fades. Do it three times and move on."),
        ],
      },
    ],
    now: t("Abre un diálogo, toca Oír y haz el eco de las tres primeras líneas.", "Open a dialogue, tap Play and echo the first three lines."),
    sources: [{ label: "MacLeod y Bodner, 2017", url: "https://journals.sagepub.com/doi/10.1177/0963721417691356" }],
  },
  {
    id: "genero", group: "memory",
    title: t("Un lugar para cada género", "A place for each gender"),
    lead: t("El artículo es parte de la palabra. Un sitio también puede serlo.", "The article is part of the word. A place can be too."),
    sections: [
      {
        body: [
          t("Elige dos lugares que conozcas bien, por ejemplo una playa y una montaña. Todo lo femenino de tu lengua nueva vive en la playa; todo lo masculino, en la montaña. {fr La voiture}, hundida en la arena. {fr Le pain}, clavado en la cumbre.",
            "Pick two places you know well, say a beach and a mountain. Everything feminine in your new language lives on the beach; everything masculine, on the mountain. {fr La voiture}, sunk in the sand. {fr Le pain}, planted on the summit."),
          t("Pintar los géneros de colores persigue lo mismo. En un estudio con principiantes de alemán, los que aprendieron con colores conservaron lo aprendido en la segunda prueba, y los que aprendieron sin ellos lo fueron perdiendo. Es un solo estudio, y con otra lengua, pero probarlo cuesta poco. Aquí usamos lugares porque en esta app los colores ya son las lenguas.",
            "Coloring genders aims at the same thing. In a study of beginners learning German, those who learned with colors held on to it in the second test, while those without them lost ground. It's one study, with another language, but trying it costs little. We use places here because in this app colors already stand for languages."),
        ],
      },
      {
        title: t("Solo para las que chocan", "Only for the ones that clash"),
        body: [
          t("Si tu lengua ya le pone el mismo género, no gastes imagen. Guárdala para las traidoras: {it il latte}, {it il fiore}, {pt a árvore}, {fr la mer}.",
            "Don't spend a picture on words whose ending gives them away, like {it la casa}. Save it for the ones that don't: {it il latte}, {it il fiore}, {pt a árvore}, {fr la mer}."),
        ],
      },
    ],
    now: t("Pon {it il latte}, {it il fiore} y {it il sale} en la montaña. Cinco segundos para cada uno, con los ojos cerrados.",
      "Put {it il latte}, {it il fiore} and {it il sale} on the mountain. Five seconds each, eyes closed."),
    sources: [{ label: "Arzt y Kost, 2016", url: "https://scite.ai/authors/jessica-arzt-zxdy6Q" }],
  },
  {
    id: "frases", group: "memory",
    title: t("Frases, no palabras", "Sentences, not words"),
    lead: t("Una palabra suelta no sabe adónde ir. Una frase te enseña el sitio.", "A word on its own doesn't know where to go. A sentence shows you its place."),
    sections: [
      {
        body: [
          t("Aprende {it vado dal medico} entera y te llevas de una vez el verbo, la preposición, la contracción y el género. Por separado son cuatro reglas; junta es una sola cosa que ya suena bien.",
            "Learn {it vado dal medico} whole and you get the verb, the preposition, the contraction and the gender all at once. Apart, they're four rules; together, they're one thing that already sounds right."),
          t("Las mejores son las que vas a decir: {pt estou com fome}, {fr il faut que j'y aille}, {it non ne posso più}. Elige una por semana y úsala hasta aburrirte.",
            "The best ones are those you'll actually say: {pt estou com fome}, {fr il faut que j'y aille}, {it non ne posso più}. Pick one a week and use it until you're sick of it."),
        ],
      },
      {
        title: t("Cambia una pieza", "Swap one part"),
        body: [
          t("Con la frase ya fija, cambia una sola cosa cada vez: {it vado dal medico}, {it vado dal nonno}, {it vado da Marta}, {it andiamo da Marta}. Es el ejercicio más viejo de los idiomas y sigue siendo de los mejores para ganar soltura.",
            "Once the sentence is fixed, change one thing at a time: {it vado dal medico}, {it vado dal nonno}, {it vado da Marta}, {it andiamo da Marta}. It's the oldest exercise in language learning and still one of the best for fluency."),
        ],
      },
    ],
    now: t("Toma una frase de tu última lección y cámbiale una pieza cinco veces, en voz alta.", "Take a sentence from your last lesson and swap one part five times, aloud."),
  },
  {
    id: "escenas", group: "memory",
    title: t("Por escenas, no por listas", "By scenes, not lists"),
    lead: t("Diez animales de golpe se pisan entre ellos.", "Ten animals at once step on each other."),
    sections: [
      {
        body: [
          t("Los colores, los días y las partes del cuerpo se suelen enseñar en bloque. Varios estudios encontraron que las palabras de significado muy parecido, aprendidas a la vez, se estorban; otros más recientes no vieron diferencia. Ante la duda, reparte.",
            "Colors, days and body parts are usually taught in blocks. Several studies found that words with very similar meanings get in each other's way when learned together; more recent ones saw no difference. When in doubt, spread them out."),
          t("Cambia la lista por una escena. En vez de «frutas», «el desayuno del domingo»: {it il pane}, {it il caffè}, {it il coltello}, {it caldo}, {it aprire}. Son palabras que se encuentran en la vida y no compiten por el mismo hueco.",
            "Swap the list for a scene. Instead of “fruit”, “Sunday breakfast”: {it il pane}, {it il caffè}, {it il coltello}, {it caldo}, {it aprire}. They're words that meet in real life and don't compete for the same slot."),
        ],
      },
      {
        title: t("Las parejas peligrosas", "Dangerous pairs"),
        body: [
          t("Izquierda y derecha, ayer y mañana, abrir y cerrar. Aprende primero una hasta que salga sola. La otra puede esperar una semana.",
            "Left and right, yesterday and tomorrow, open and close. Learn one until it comes on its own. The other can wait a week."),
        ],
      },
    ],
    now: t("Elige un momento de tu día y busca en el diccionario las cinco palabras que necesitarías para contarlo.", "Pick one moment of your day and look up the five words you'd need to describe it."),
    sources: [{ label: "Nakata y Suzuki, 2019", url: "https://www.cambridge.org/core/product/F58BA8D70385603B9C42E408BFCB8A10" }],
  },
  {
    id: "mezclar", group: "memory",
    title: t("Mezcla los tiempos", "Mix your tenses"),
    lead: t("Practicar en orden da confianza. Practicar mezclado da resultado.", "Practicing in order builds confidence. Practicing mixed builds skill."),
    sections: [
      {
        body: [
          t("Parece lógico dominar un tiempo antes de pasar al siguiente. En varios experimentos con verbos del español y del francés, quienes alternaron dos tiempos en cada sesión conjugaron mejor una semana después que quienes los estudiaron por separado. La ventaja aparecía al repartir la práctica en varias sesiones; en una sola, no.",
            "It seems logical to master one tense before moving on. In several experiments with Spanish and French verbs, people who alternated two tenses in each session conjugated better a week later than those who studied them separately. The advantage appeared when practice was spread over several sessions; in a single one, it didn't."),
          t("Al mezclar te sentirás más torpe, y es normal: cada pregunta te obliga a decidir qué tiempo toca, que es justo lo que tendrás que hacer al hablar.",
            "Mixing will feel clumsier, and that's normal: every question makes you decide which tense is needed, which is exactly what you'll have to do when you speak."),
        ],
      },
      {
        title: t("¿Y mezclar lenguas?", "What about mixing languages?"),
        body: [
          t("Aquí la app apuesta por esperar: cada lengua empieza cuando la anterior ya tiene algo de suelo. Después, compararlas es el mejor ejercicio que hay para que no se te crucen. Es una decisión razonada, no un resultado probado, y puedes cambiarla en Ajustes.",
            "Here the app bets on waiting: each language starts once the previous one has some ground under it. After that, comparing them is the best exercise there is to stop them crossing. It's a reasoned choice, not a proven result, and you can change it in Settings."),
        ],
      },
    ],
    now: t("Abre Verbos, elige uno y di su forma de yo en los seis tiempos seguidos. Cambia de verbo y repite.", "Open Verbs, pick one and say its “I” form in all six tenses in a row. Change verb and repeat."),
    sources: [
      { label: "Pan et al., 2019", url: "https://sc-pan.github.io/pdf/PTLOR_2019W.pdf" },
      { label: "Pan et al., 2024", url: "https://sc-pan.github.io/pdf/PRKL_2024.pdf" },
    ],
  },
  {
    id: "palacio", group: "memory",
    title: t("Un palacio para las tablas", "A palace for tables"),
    lead: t("Los oradores romanos guardaban sus discursos en las habitaciones de una casa.", "Roman orators stored their speeches in the rooms of a house."),
    sections: [
      {
        body: [
          t("Sirve para lo que tiene orden: una conjugación, los días, los números. Elige un recorrido que hagas a diario, por ejemplo de tu cama a la calle, y marca seis paradas. Deja una forma en cada una, haciendo algo que se vea.",
            "It works for things that have an order: a conjugation, the days, the numbers. Choose a route you take daily, say from your bed to the street, and mark six stops. Leave one form at each, doing something you can see."),
        ],
      },
      {
        title: t("Un ejemplo con el presente italiano", "An example with the Italian present"),
        body: [
          t("En la cama, tú, medio dormido: {it parlo}. En la puerta del cuarto, un amigo te señala: {it parli}. En el pasillo, una vecina habla sola: {it parla}. En la cocina, toda la familia a la vez: {it parliamo}. En la entrada, dos carteros te preguntan algo: {it parlate}. En la calle, una multitud: {it parlano}.",
            "In bed, you, half asleep: {it parlo}. At the bedroom door, a friend points at you: {it parli}. In the hallway, a neighbor talks to herself: {it parla}. In the kitchen, the whole family at once: {it parliamo}. By the front door, two mail carriers you address: {it parlate}. In the street, a crowd: {it parlano}."),
          t("Haz el camino tres veces con los ojos cerrados. Mañana hazlo al revés, de la calle a la cama. Cuando la tabla salga sin el paseo, vacía el palacio y úsalo para otra.",
            "Walk it three times with your eyes closed. Tomorrow do it backwards, from the street to the bed. When the table comes without the walk, empty the palace and use it for another."),
        ],
      },
    ],
    now: t("Decide tus seis paradas ahora mismo y dilas en voz alta. Solo las paradas: los verbos vendrán después.", "Choose your six stops right now and say them aloud. Just the stops: the verbs can come later."),
  },
  {
    id: "hermanas", group: "memory",
    title: t("Que no se te crucen", "Keep them from crossing"),
    lead: t("El error típico entre hermanas no es olvidar, es que conteste la otra.", "The typical mistake between sisters isn't forgetting, it's the wrong one answering."),
    sections: [
      {
        body: [
          t("Le pasa a todo el mundo, y es señal de que las dos están vivas. En un estudio del Instituto Max Planck, aprender palabras nuevas en español hizo más difícil recuperar por un tiempo las mismas palabras en inglés, que ya se sabían. Se estorban, y después se recolocan.",
            "It happens to everyone, and it's a sign that both are alive. In a Max Planck Institute study, learning new words in Spanish made it harder for a while to retrieve the same words in English, which people already knew. They get in each other's way, and then they settle."),
        ],
      },
      {
        title: t("Dale un sitio a cada una", "Give each one a place"),
        body: [
          t("Una lengua, un momento del día, un cuaderno, una voz. Hay quien les pone personaje: su italiano habla con las manos, su francés habla bajito. Que sepamos, nadie lo ha medido con lenguas hermanas; es sentido común, y no cuesta nada.",
            "One language, one time of day, one notebook, one voice. Some people give each a character: their Italian talks with its hands, their French speaks softly. As far as we know, nobody has measured this with sister languages; it's common sense, and it's free."),
        ],
      },
      {
        title: t("Los cruces de siempre", "The usual crossings"),
        body: [
          t("«Y» es {pt e}, {it e}, {fr et}; «es» es {pt é}, {it è}, {fr est}. «En el» es {pt no}, {it nel}; «no» es {pt não}, {it no}. «Con» es {pt com}, {it con}, {fr avec}. «Pero» es {pt mas}, {it ma}, {fr mais}; «más» es {pt mais}, {it più}, {fr plus}.",
            "“And” is {pt e}, {it e}, {fr et}; “is” is {pt é}, {it è}, {fr est}. “In the” is {pt no}, {it nel}; “no” is {pt não}, {it no}. “With” is {pt com}, {it con}, {fr avec}. “But” is {pt mas}, {it ma}, {fr mais}; “more” is {pt mais}, {it più}, {fr plus}."),
          t("Cuando se te cruce una, no te limites a corregirla. Di las dos seguidas, nombrando la lengua: en portugués, {pt mais}; en francés, {fr plus}. El contraste es lo que las separa.",
            "When one crosses over, don't just correct it. Say both in a row, naming the language: in Portuguese, {pt mais}; in French, {fr plus}. The contrast is what pulls them apart."),
        ],
      },
    ],
    now: t("Entra en Progreso y mira qué lengua se te cuela en cuál. Si aún no hay datos, juega una partida de ¿Qué lengua es?", "Go to Progress and see which language sneaks into which. If there's no data yet, play a round of Which language is it?"),
    sources: [{ label: "New in, old out (Max Planck Institute)", url: "https://forms.mpi.nl/node/55663" }],
  },
  {
    id: "dormir", group: "memory",
    title: t("Duerme en medio", "Sleep in between"),
    lead: t("Parte del trabajo se hace con los ojos cerrados.", "Part of the work gets done with your eyes closed."),
    sections: [
      {
        body: [
          t("En un experimento francés, cuarenta personas aprendieron dieciséis palabras en suajili en dos sesiones separadas por doce horas. A quienes durmieron entre una y otra la segunda les costó menos, y una semana después no habían olvidado casi nada. A los seis meses, la diferencia seguía ahí.",
            "In a French experiment, forty people learned sixteen Swahili words in two sessions twelve hours apart. Those who slept in between found the second one easier, and a week later they'd forgotten almost nothing. Six months on, the difference was still there."),
        ],
      },
      {
        title: t("Cómo aprovecharlo", "How to use it"),
        body: [
          t("Haz la lección por la noche y el repaso por la mañana. No hace falta estudiar en la cama ni escuchar grabaciones dormido: basta con que haya una noche entre una vez y la siguiente.",
            "Do the lesson in the evening and the review in the morning. There's no need to study in bed or play recordings while you sleep: one night between one time and the next is enough."),
        ],
      },
    ],
    now: t("Pon la lección de hoy después de cenar y el repaso de mañana antes de salir de casa.", "Schedule today's lesson after dinner and tomorrow's review before you leave home."),
    sources: [{ label: "Mazza et al., 2016", url: "https://www.psychologicalscience.org/news/releases/sleep-makes-relearning-faster-and-longer-lasting.html" }],
  },
  {
    id: "rebeldes", group: "memory",
    title: t("Las que no entran", "The ones that won't stick"),
    lead: t("Si una palabra falla cinco veces, el problema es cómo la estás guardando.", "If a word fails five times, the problem is how you're storing it."),
    sections: [
      {
        body: [
          t("Repetirla una sexta vez igual que las anteriores no la va a salvar. Cambia algo, en este orden.", "Repeating it a sixth time the same way won't save it. Change something, in this order."),
          t("**Dale un gancho.** Aunque sea malo. Escríbelo en su ficha.", "**Give it a hook.** Even a bad one. Write it on its page."),
          t("**Métela en una frase tuya.** Con tu hermana, tu calle, tu perro. {it La mia vicina lava la macchina} se agarra mejor que {it la macchina}.",
            "**Put it in a sentence of your own.** With your sister, your street, your dog. {it La mia vicina lava la macchina}, my neighbor washes the car, holds on better than {it la macchina}."),
          t("**Enfréntala a la que te la roba.** Casi siempre hay una culpable, de otra lengua o de la misma. Dilas juntas y nombra la diferencia.",
            "**Set it against the one that steals its place.** There's nearly always a culprit, from another language or the same one. Say them together and name the difference."),
          t("**Suéltala.** Si no la necesitas esta semana, deja que se vaya. Volverá cuando la leas en un sitio que te importe, y esa vez se quedará.",
            "**Let it go.** If you don't need it this week, let it leave. It'll come back when you read it somewhere that matters to you, and that time it'll stay."),
        ],
      },
    ],
    now: t("Piensa en la palabra que más veces has fallado. Dale un gancho y una frase tuya antes de seguir.", "Think of the word you've missed most often. Give it a hook and a sentence of your own before moving on."),
  },
  {
    id: "leer", group: "memory",
    title: t("Leer fácil y leer mucho", "Read easy, read a lot"),
    lead: t("Un texto que entiendes casi entero te enseña más que uno que tienes que descifrar.", "A text you almost fully understand teaches you more than one you have to decode."),
    sections: [
      {
        body: [
          t("Las tarjetas te dan palabras sueltas. Leyendo las ves trabajar: con quién se juntan, qué verbo las lleva, en qué tono se dicen. Los trabajos que reúnen muchos experimentos encuentran que quienes leen textos fáciles en cantidad acaban leyendo mejor y con más vocabulario que quienes no.",
            "Cards give you loose words. Reading shows them at work: the company they keep, the verb that carries them, the tone they're said in. Reviews that pool many experiments find that people who read plenty of easy texts end up reading better and with more vocabulary than those who don't."),
          t("Pero no esperes milagros de una sola lectura. Una revisión de 2023 calculó que, de las palabras nuevas de un texto, algún tiempo después solo queda alrededor de una de cada seis. Por eso cada lectura de la app termina con las suyas en un mazo.",
            "But don't expect miracles from a single reading. A 2023 review estimated that only about one in six of the new words in a text is still there some time later. That's why every reading in the app ends with its words in a deck."),
        ],
      },
      {
        title: t("Tres vueltas al mismo texto", "Three passes over one text"),
        body: [
          t("**Primera: de corrido.** No toques nada. Si entiendes de qué va, sigue. Las hermanas de tu lengua te regalan más de lo que crees: {it la città dorme}, {pt a cidade dorme}, {fr la ville dort}.",
            "**First: straight through.** Don't tap anything. If you get the gist, keep going. The sisters give you more than you think: {it la città dorme}, {pt a cidade dorme}, {fr la ville dort}."),
          t("**Segunda: con lupa.** Ahora toca las frases que se resistieron. Antes de mirar, di lo que crees que dicen. Fallar primero ayuda a que se quede.",
            "**Second: with a magnifying glass.** Now tap the sentences that held out. Before you look, say what you think they mean. Getting it wrong first helps it stick."),
          t("**Tercera: con los oídos.** Esconde el texto y óyelo entero. Es el mismo cuento, y de pronto se entiende: ese salto es el que hace falta para la calle.",
            "**Third: with your ears.** Hide the text and listen to all of it. It's the same story, and suddenly it makes sense: that's the leap you need for the street."),
        ],
      },
      {
        title: t("Cómo saber si es para ti", "How to tell if it's right for you"),
        body: [
          t("Cuenta las palabras que no conoces en tres líneas. Una o dos, perfecto. Cinco o más, baja un nivel: no es una derrota, es leer. Un estudio con 661 estudiantes de ocho países vio que la comprensión sube poco a poco con cada palabra conocida, sin un número mágico a partir del cual todo encaja.",
            "Count the words you don't know in three lines. One or two, perfect. Five or more, go down a level: that isn't defeat, it's reading. A study of 661 students from eight countries found that comprehension climbs steadily with each known word, with no magic number at which it all falls into place."),
        ],
      },
    ],
    now: t("Abre la primera lectura de tu nivel y léela de corrido, sin tocar nada.", "Open the first reading at your level and read it straight through, without tapping anything."),
    sources: [
      { label: "Jeon y Day, 2016", url: "https://scholarspace.manoa.hawaii.edu/items/b52a5591-ec04-4026-816f-434361a4e899" },
      { label: "Webb, Uchihara y Yanagisawa, 2023", url: "https://www.cambridge.org/core/product/E38E3468FD2090B1FA3051051DE8E70C" },
      { label: "Schmitt, Jiang y Grabe, 2011", url: "https://www.lextutor.ca/cover/papers/schmitt_etal_2011.pdf" },
    ],
  },
  {
    id: "escribir", group: "memory",
    title: t("Escribir y comparar", "Write, then compare"),
    lead: t("Escribe primero con lo que tengas. Después mira cómo lo diría otro.", "Write first with what you've got. Then see how someone else would put it."),
    sections: [
      {
        body: [
          t("Al leer uno cree que lo sabe todo. Al escribir descubre los huecos: cómo se decía «desde hace», si iba {it di} o {it da}, dónde se ponía el pronombre. Ese hueco es valioso, porque ahora sabes qué buscar.",
            "When you read, you think you know it all. When you write, you find the gaps: how to say “since”, whether it was {it di} or {it da}, where the pronoun went. That gap is valuable, because now you know what to look for."),
          t("Por eso las lecturas traen una tarea y un texto modelo, en ese orden. En un estudio con sesenta estudiantes de inglés, comparar lo propio con un modelo mejoró la siguiente versión, y la mejora seguía ahí una semana después. Lo que más notaban era el vocabulario.",
            "That's why the readings come with a task and a model text, in that order. In a study of sixty learners of English, comparing their own text with a model improved the next draft, and the improvement was still there a week later. What they noticed most was vocabulary."),
        ],
      },
      {
        title: t("Cómo hacerlo en diez minutos", "How to do it in ten minutes"),
        body: [
          t("**Cinco frases, sin diccionario.** Si te falta una palabra, rodéala: «la cosa para abrir puertas». Es lo que harás al hablar.",
            "**Five sentences, no dictionary.** If a word is missing, go around it: “the thing for opening doors”. It's what you'll do when you speak."),
          t("**Compara línea a línea.** No busques si está bien o mal: busca una sola cosa del modelo que te gustaría haber escrito tú.",
            "**Compare line by line.** Don't ask whether yours is right or wrong: look for one thing in the model you wish you had written."),
          t("**Róbala.** Vuelve a escribir tu texto con ella dentro. Y si es una frase entera, métela en un mazo tuyo.",
            "**Steal it.** Rewrite your text with it inside. And if it's a whole sentence, put it in a deck of your own."),
        ],
      },
      {
        title: t("Lo que la app no hace", "What the app doesn't do"),
        body: [
          t("No corrige lo que escribes. Un modelo enseña una forma buena de decirlo, no la única, y la tuya puede estar igual de bien. Para saberlo, enséñasela a alguien que hable la lengua.",
            "It doesn't correct what you write. A model shows one good way to say it, not the only one, and yours may be just as good. To find out, show it to someone who speaks the language."),
        ],
      },
    ],
    now: t("Escribe tres frases sobre lo que hiciste ayer. Subraya lo que no supiste decir.", "Write three sentences about what you did yesterday. Underline what you couldn't say."),
    sources: [
      { label: "Estudio con textos modelo, 2023", url: "https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1156553/full" },
    ],
  },
];
