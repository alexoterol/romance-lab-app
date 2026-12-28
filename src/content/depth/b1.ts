import { r, riddle, s, t, type UnitDepth } from "./kit";

/** Explicaciones a fondo del nivel B1. Cada bloque de `rows` sigue el orden de los patrones en units.ts. */
export const B1: Record<string, UnitDepth> = {
  subjuntivo: {
    riddles: [
      riddle("pt",
        t("{pt Você fala}, {pt que você fale}: la a se vuelve e. ¿Cómo dirás «quiero que cantes»?", "{pt Você fala}, {pt que você fale}: a becomes e. How do you say “I want you to sing”?"),
        "quero que você cante|quero que você canta|quero que você cantar",
        t("La vocal cruzada es la marca del subjuntivo.", "The crossed vowel is the mark of the subjunctive.")),
      riddle("it",
        t("{it Vengo}, {it che io venga}. {it Dico}, {it che io dica}. ¿Qué sale de {it faccio}?", "{it Vengo}, {it che io venga}. {it Dico}, {it che io dica}. What do you get from {it faccio}?"),
        "che io faccia|che io facca|che io facci",
        t("De la forma de yo se cambia la o por a.", "Take the “I” form and swap the o for a.")),
      riddle("fr",
        t("{fr Ils viennent}, {fr que tu viennes}. Ellos parten es {fr ils partent}. ¿Cómo dirás «que tú partas»?", "{fr Ils viennent}, {fr que tu viennes}. “They leave” is {fr ils partent}. How do you say “that you leave”?"),
        "que tu partes|que tu pars|que tu partiras",
        t("De {fr ils} en presente se quita {fr -ent} y se añade {fr -es}.", "From the present {fr ils} form, take off {fr -ent} and add {fr -es}.")),
    ],
    rows: [
      {
        more: [
          t("El subjuntivo no es un tiempo, es un modo. El indicativo afirma: esto es así. El subjuntivo presenta algo que todavía no es un hecho, porque lo quieres, lo temes o lo dudas. Fíjate en que hacen falta dos personas: {es quiero venir}, soy yo; {es quiero que vengas}, yo quiero y vienes tú.",
            "The subjunctive isn't a tense, it's a mood. The indicative states: this is so. The subjunctive presents something that isn't a fact yet, because you want it, fear it or doubt it. Notice that it takes two people: {es quiero venir}, that's just me; {es quiero que vengas}, I do the wanting and you do the coming."),
          t("Se forma cruzando la vocal. Los verbos en -ar toman e: {es hable}, {pt fale}. Los demás toman a: {es coma}, {pt coma}, {it venda}. En italiano, los de {it -are} toman i: {it parli}. En francés se parte de {fr ils viennent}, se quita {fr -ent} y se añade {fr -e}, {fr -es}, {fr -e}.",
            "It's formed by crossing the vowel. Verbs in -ar take e: {es hable}, {pt fale}. The rest take a: {es coma}, {pt coma}, {it venda}. In Italian, {it -are} verbs take i: {it parli}. In French, start from {fr ils viennent}, remove {fr -ent} and add {fr -e}, {fr -es}, {fr -e}."),
          t("Una sorpresa: esperar pide subjuntivo en tres lenguas, pero en francés lleva indicativo, {fr j'espère que tu vas bien}.",
            "One surprise: “to hope” takes the subjunctive in three languages, but in French it takes the indicative, {fr j'espère que tu vas bien}."),
        ],
        table: [
          r(t("Hablar", "Speak"), "hable", "fale", "parli", "parle"),
          r(t("Ser", "Be"), "sea", "seja", "sia", "soit"),
          r(t("Tener", "Have"), "tenga", "tenha", "abbia", "ait"),
          r(t("Ir", "Go"), "vaya", "vá", "vada", "aille"),
          r(t("Hacer", "Do"), "haga", "faça", "faccia", "fasse"),
          r(t("Saber", "Know"), "sepa", "saiba", "sappia", "sache"),
          r(t("Poder", "Can"), "pueda", "possa", "possa", "puisse"),
        ],
        examples: [
          s("Mi madre quiere que estudie más.", "Minha mãe quer que eu estude mais.", "Mia madre vuole che io studi di più.", "Ma mère veut que j'étudie plus.", "My mother wants me to study more."),
          s("Espero que estés bien.", "Espero que você esteja bem.", "Spero che tu stia bene.", "J'espère que tu vas bien.", "I hope you're well."),
        ],
        memo: t("Cruza los brazos: los verbos en -ar pasan a e y los otros, a a. El gesto es la regla. Para los irregulares, parte de la forma de yo: {es tengo}, {es tenga}; {pt faço}, {pt faça}; {it vengo}, {it venga}.",
          "Cross your arms: -ar verbs go to e and the others go to a. The gesture is the rule. For irregulars, start from the “I” form: {es tengo}, {es tenga}; {pt faço}, {pt faça}; {it vengo}, {it venga}."),
      },
      {
        more: [
          t("El español, el portugués y el francés miran si afirmas o niegas: {es creo que es verdad}, {es no creo que sea verdad}; {fr je pense que c'est vrai}, {fr je ne pense pas que ce soit vrai}. El italiano mira solo el verbo: creer es opinar, y una opinión no es un hecho. Subjuntivo en los dos casos.",
            "Spanish, Portuguese and French look at whether you affirm or deny: {es creo que es verdad}, {es no creo que sea verdad}; {fr je pense que c'est vrai}, {fr je ne pense pas que ce soit vrai}. Italian looks only at the verb: to believe is to hold an opinion, and an opinion isn't a fact. Subjunctive both times."),
          t("Con la certeza vuelve el indicativo en las cuatro: {es es verdad que viene}, {it è vero che viene}. Al hablar, muchos italianos dicen {it penso che è}. Te entenderán si lo haces, pero en un examen resta.",
            "With certainty the indicative returns in all four: {es es verdad que viene}, {it è vero che viene}. In speech many Italians say {it penso che è}. They'll understand you if you do, but it costs points in an exam."),
        ],
        table: [
          r(t("No creo que sea", "I don't think it is"), "no creo que sea", "não acho que seja", "non credo che sia", "je ne crois pas que ce soit"),
          r(t("Es verdad que viene", "It's true he's coming"), "es verdad que viene", "é verdade que vem", "è vero che viene", "c'est vrai qu'il vient"),
          r(t("Quizá venga", "Maybe he'll come"), "quizá venga", "talvez venha", "forse viene", "peut-être qu'il viendra"),
          r(t("Para que sepas", "So that you know"), "para que sepas", "para que você saiba", "perché tu sappia", "pour que tu saches"),
          r(t("Aunque llueva", "Even if it rains"), "aunque llueva", "embora chova", "benché piova", "bien qu'il pleuve"),
        ],
        examples: [
          s("No creo que llegue hoy.", "Não acho que ele chegue hoje.", "Non credo che arrivi oggi.", "Je ne pense pas qu'il arrive aujourd'hui.", "I don't think he'll arrive today."),
          s("Es verdad que hace frío.", "É verdade que está frio.", "È vero che fa freddo.", "C'est vrai qu'il fait froid.", "It's true that it's cold."),
        ],
        memo: t("Un semáforo. Lo sé: verde, indicativo. No lo creo: rojo, subjuntivo. Creo que sí: ámbar, y ahí tres lenguas pasan y la italiana frena.",
          "A traffic light. I know it: green, indicative. I don't believe it: red, subjunctive. I think so: amber, where three languages drive on and Italian brakes."),
      },
      {
        more: [
          t("El futuro de subjuntivo portugués sale de {pt eles} en pasado, sin {pt -am}: {pt eles fizeram}, {pt quando eu fizer}; {pt eles foram}, {pt se eu for}; {pt eles tiveram}, {pt se eu tiver}. En los verbos regulares coincide con el infinitivo: {pt quando eu chegar}.",
            "The Portuguese future subjunctive comes from the past {pt eles} form, minus {pt -am}: {pt eles fizeram}, {pt quando eu fizer}; {pt eles foram}, {pt se eu for}; {pt eles tiveram}, {pt se eu tiver}. In regular verbs it's identical to the infinitive: {pt quando eu chegar}."),
          t("El español también lo tuvo. Hoy vive en las leyes y en los refranes: {es adonde fueres, haz lo que vieres}. El portugués lo usa cada día, en la cocina y en el autobús.",
            "Spanish had it too. Today it survives in laws and proverbs: {es adonde fueres, haz lo que vieres}, “wherever you go, do as you see”. Portuguese uses it daily, in the kitchen and on the bus."),
        ],
        table: [
          r(t("Si puedes", "If you can"), "si puedes", "se você puder", "se puoi", "si tu peux"),
          r(t("En cuanto sepa", "As soon as I know"), "en cuanto sepa", "assim que eu souber", "appena saprò", "dès que je saurai"),
          r(t("Como quieras", "As you like"), "como quieras", "como você quiser", "come vuoi", "comme tu veux"),
          r(t("Cuando sea mayor", "When I grow up"), "cuando sea mayor", "quando eu for grande", "quando sarò grande", "quand je serai grand"),
        ],
        examples: [
          s("Cuando tenga tiempo, te llamo.", "Quando eu tiver tempo, te ligo.", "Quando avrò tempo, ti chiamo.", "Quand j'aurai le temps, je t'appellerai.", "When I have time, I'll call you."),
          s("Haz lo que quieras.", "Faça o que quiser.", "Fa' quello che vuoi.", "Fais ce que tu veux.", "Do whatever you want."),
        ],
        memo: t("Tres formas portuguesas cubren casi todo: {pt for}, {pt tiver}, {pt puder}. Guárdalas en una frase que vayas a usar: {pt se eu puder, eu vou; se eu tiver tempo, eu ligo; se for caro, eu não compro}.",
          "Three Portuguese forms cover nearly everything: {pt for}, {pt tiver}, {pt puder}. Store them in a sentence you'll actually use: {pt se eu puder, eu vou; se eu tiver tempo, eu ligo; se for caro, eu não compro}."),
      },
      {
        more: [
          t("Piden subjuntivo las frases que valoran: es necesario, es posible, es una lástima, me alegra. Piden indicativo las que constatan: es verdad, es evidente, está claro. La pregunta es si opinas sobre el hecho o lo das por bueno.",
            "Phrases that judge take the subjunctive: it's necessary, it's possible, it's a pity, I'm glad. Phrases that report take the indicative: it's true, it's obvious, it's clear. Ask whether you're commenting on the fact or accepting it."),
          t("{fr Il faut que} es tan frecuente que merece automatizarse: {fr il faut que je parte}, tengo que irme. Si no nombras a nadie, basta el infinitivo: {fr il faut partir}. El italiano tiene su gemelo, {it bisogna}: {it bisogna partire}, {it bisogna che tu parta}.",
            "{fr Il faut que} is so common it deserves to be automatic: {fr il faut que je parte}, I have to leave. If you don't name anyone, the infinitive is enough: {fr il faut partir}. Italian has its twin, {it bisogna}: {it bisogna partire}, {it bisogna che tu parta}."),
        ],
        table: [
          r(t("Es posible que venga", "He may come"), "es posible que venga", "é possível que venha", "è possibile che venga", "il est possible qu'il vienne"),
          r(t("Es una lástima", "It's a pity"), "es una lástima que no venga", "é uma pena que não venha", "è un peccato che non venga", "c'est dommage qu'il ne vienne pas"),
          r(t("Me alegra", "I'm glad"), "me alegra que estés aquí", "fico feliz que você esteja aqui", "sono felice che tu sia qui", "je suis content que tu sois là"),
          r(t("Está claro", "It's clear"), "está claro que viene", "está claro que vem", "è chiaro che viene", "c'est clair qu'il vient"),
        ],
        examples: [
          s("Es mejor que lo sepas.", "É melhor que você saiba.", "È meglio che tu lo sappia.", "Il vaut mieux que tu le saches.", "It's better that you know."),
          s("Es posible que nieve mañana.", "É possível que neve amanhã.", "È possibile che nevichi domani.", "Il est possible qu'il neige demain.", "It may snow tomorrow."),
        ],
        memo: t("Aprende una sola frase francesa hasta que salga sin pensar: {fr il faut que j'y aille}, tengo que irme. Sirve para cerrar cualquier conversación y lleva dentro el subjuntivo más raro de todos.",
          "Learn one French sentence until it comes out without thinking: {fr il faut que j'y aille}, I have to go. It ends any conversation, and it carries the oddest subjunctive of them all."),
      },
    ],
    recap: [
      t("Dos personas y un deseo, una orden o una emoción: subjuntivo en las cuatro.", "Two people and a wish, an order or a feeling: subjunctive in all four."),
      t("{it Penso che sia}: el italiano no se fía ni de lo que cree.", "{it Penso che sia}: Italian doesn't trust even its own beliefs."),
      t("Cuando, con futuro: subjuntivo en español y portugués, futuro en francés.", "“When” plus future: subjunctive in Spanish and Portuguese, future in French."),
      t("{pt For}, {pt tiver}, {pt puder}: el futuro de subjuntivo de cada día.", "{pt For}, {pt tiver}, {pt puder}: the everyday future subjunctive."),
    ],
    mission: t("Escribe cinco deseos para gente que conoces: quiero que mi hermana…, espero que mi amigo… Uno por persona y con su nombre. Una frase sobre alguien de verdad se olvida menos que una de libro.",
      "Write five wishes for people you know: I want my sister to…, I hope my friend… One per person, with their name. A sentence about a real person is harder to forget than one from a book."),
  },

  yen: {
    riddles: [
      riddle("pt",
        t("{pt De} + {pt isso} = {pt disso}, «de eso». ¿Cómo será {pt em} + {pt isso}, «en eso»?", "{pt De} + {pt isso} = {pt disso}, “of that”. What is {pt em} + {pt isso}, “in that”?"),
        "nisso|emisso|disso",
        t("La misma contracción de {pt no} y {pt na}.", "The same contraction as {pt no} and {pt na}.")),
      riddle("it",
        t("{it Ci vado}: voy allí. {it Ci penso}: pienso en ello. Creo es {it credo}. ¿Cómo dirás «creo en ello»?", "{it Ci vado}: I'm going there. {it Ci penso}: I'm thinking about it. I believe is {it credo}. How do you say “I believe in it”?"),
        "ci credo|ne credo|credo lo",
        t("{it Ci} recoge un lugar, y también una cosa con {it a} o {it in}.", "{it Ci} picks up a place, and also a thing with {it a} or {it in}.")),
      riddle("fr",
        t("{fr J'en veux deux}: quiero dos. ¿Cómo dirás «tengo tres»?", "{fr J'en veux deux}: I want two. How do you say “I have three”?"),
        "j'en ai trois|j'y ai trois|j'ai trois en",
        t("Un número sin nombre detrás pide {fr en}.", "A number with no noun after it calls for {fr en}.")),
    ],
    rows: [
      {
        more: [
          t("{fr Y} viene de una palabra latina para «allí», {la ibi}. Es la misma {es y} que se quedó pegada en {es hay}. El español la tuvo y la dejó morir; el francés la usa a cada paso.",
            "{fr Y} comes from a Latin word for “there”, {la ibi}. It's the same {es y} that got stuck on the end of {es hay}. Spanish had it and let it die; French uses it at every turn."),
          t("Además de lugares, {fr y} y {it ci} sustituyen a una cosa introducida por {fr à} o {it a}: {fr tu penses à ton travail ? J'y pense}; {it pensi al lavoro? Ci penso}. Con personas no se puede: {fr je pense à elle}, {it penso a lei}.",
            "Besides places, {fr y} and {it ci} replace a thing introduced by {fr à} or {it a}: {fr tu penses à ton travail ? J'y pense}; {it pensi al lavoro? Ci penso}. It doesn't work with people: {fr je pense à elle}, {it penso a lei}."),
        ],
        table: [
          r(t("Vivo allí", "I live there"), "vivo allí", "moro lá", "ci abito", "j'y habite"),
          r(t("Pienso en ello", "I think about it"), "pienso en ello", "penso nisso", "ci penso", "j'y pense"),
          r(t("No creo en eso", "I don't believe in it"), "no creo en eso", "não acredito nisso", "non ci credo", "je n'y crois pas"),
          r(t("Vamos", "Let's go there"), "vamos", "vamos lá", "andiamoci", "allons-y"),
        ],
        examples: [
          s("Conozco Roma, estuve el año pasado.", "Conheço Roma, estive lá no ano passado.", "Conosco Roma, ci sono stato l'anno scorso.", "Je connais Rome, j'y suis allé l'année dernière.", "I know Rome, I was there last year."),
          s("¿El examen? Pienso en él todos los días.", "A prova? Penso nela todos os dias.", "L'esame? Ci penso ogni giorno.", "L'examen ? J'y pense tous les jours.", "The exam? I think about it every day."),
        ],
        memo: t("{fr Y} es una chincheta en el mapa: ya dijiste el lugar y ahora solo señalas. Una frase hecha lo resume, {fr j'y suis, j'y reste}: aquí estoy y aquí me quedo.",
          "{fr Y} is a pin on the map: you've named the place and now you just point. A set phrase sums it up, {fr j'y suis, j'y reste}: here I am and here I stay."),
      },
      {
        more: [
          t("Si das un número sin repetir el nombre, {it ne} y {fr en} son obligatorios: {it ne voglio tre}, {fr j'en veux trois}. Los dos vienen de {la inde}, «de allí»: quieres tres de ese montón.",
            "If you give a number without repeating the noun, {it ne} and {fr en} are compulsory: {it ne voglio tre}, {fr j'en veux trois}. Both come from {la inde}, “from there”: you want three from that pile."),
          t("También recogen {it di} o {fr de} y una cosa: {it parli del lavoro? Ne parlo spesso}; {fr tu parles de ton travail ? J'en parle souvent}. Y aparecen en verbos de irse: {it me ne vado}, {fr je m'en vais}.",
            "They also pick up {it di} or {fr de} plus a thing: {it parli del lavoro? Ne parlo spesso}; {fr tu parles de ton travail ? J'en parle souvent}. And they show up in verbs of leaving: {it me ne vado}, {fr je m'en vais}."),
        ],
        table: [
          r(t("Tengo uno", "I have one"), "tengo uno", "tenho um", "ne ho uno", "j'en ai un"),
          r(t("No tengo", "I don't have any"), "no tengo", "não tenho", "non ne ho", "je n'en ai pas"),
          r(t("Hay muchos", "There are many"), "hay muchos", "há muitos", "ce ne sono molti", "il y en a beaucoup"),
          r(t("Hablo de eso", "I talk about it"), "hablo de eso", "falo disso", "ne parlo", "j'en parle"),
          r(t("Me voy", "I'm leaving"), "me voy", "vou embora", "me ne vado", "je m'en vais"),
        ],
        examples: [
          s("¿Tienes hermanos? Tengo dos.", "Você tem irmãos? Tenho dois.", "Hai fratelli? Ne ho due.", "Tu as des frères ? J'en ai deux.", "Do you have any brothers? I have two."),
          s("Me voy, es tarde.", "Vou embora, é tarde.", "Me ne vado, è tardi.", "Je m'en vais, il est tard.", "I'm leaving, it's late."),
        ],
        memo: t("Imagina una caja abierta. {it Ne} y {fr en} son la mano que saca algo de dentro. Cada vez que digas un número sin nombre, mete la mano: {it ne prendo due}, {fr j'en prends deux}.",
          "Picture an open box. {it Ne} and {fr en} are the hand that takes something out. Every time you say a number without a noun, reach in: {it ne prendo due}, {fr j'en prends deux}."),
      },
      {
        more: [
          t("Quien traduce del español no ve el hueco, porque el español lo deja vacío. Búscalo al revés: cada vez que la respuesta deje caer un «de eso», un «en eso», un «allí» o un nombre después de un número, ahí va una de las dos.",
            "Translating word by word won't show you the gap. Look for it the other way round: every time an answer drops an “of it”, an “about that”, a “there” or a noun after a number, one of the two goes in."),
          t("El portugués da una pista mejor. {pt Disso} es {fr en}: {pt preciso disso}, {fr j'en ai besoin}. {pt Nisso} y {pt lá} son {fr y}: {pt penso nisso}, {fr j'y pense}.",
            "Portuguese gives a better clue. {pt Disso} is {fr en}: {pt preciso disso}, {fr j'en ai besoin}. {pt Nisso} and {pt lá} are {fr y}: {pt penso nisso}, {fr j'y pense}."),
        ],
        table: [
          r(t("Lo necesito", "I need it"), "lo necesito", "preciso disso", "ne ho bisogno", "j'en ai besoin"),
          r(t("Estoy seguro", "I'm sure of it"), "estoy seguro", "tenho certeza disso", "ne sono sicuro", "j'en suis sûr"),
          r(t("¿Qué opinas?", "What do you think?"), "¿qué opinas?", "o que você acha?", "che ne pensi?", "qu'est-ce que tu en penses ?"),
          r(t("No puedo más", "I can't take any more"), "no puedo más", "não aguento mais", "non ne posso più", "je n'en peux plus"),
        ],
        examples: [
          s("¿Qué piensas de la película?", "O que você achou do filme?", "Che ne pensi del film?", "Qu'est-ce que tu penses du film ?", "What do you think of the film?"),
          s("No lo necesito.", "Não preciso disso.", "Non ne ho bisogno.", "Je n'en ai pas besoin.", "I don't need it."),
        ],
        memo: t("{it Che ne pensi?} y {fr qu'est-ce que tu en penses ?} se aprenden enteras. Son la pregunta con la que invitas a cualquiera a seguir hablando, y te dejan la palabra difícil ya puesta.",
          "Learn {it che ne pensi?} and {fr qu'est-ce que tu en penses ?} whole. They're the question that keeps anyone talking, and they come with the tricky word already in place."),
      },
      {
        more: [
          t("En francés la fila es fija: primero {fr me}, {fr te}, {fr nous}, {fr vous}; luego {fr le}, {fr la}, {fr les}; luego {fr lui}, {fr leur}; después {fr y}; y {fr en} cierra: {fr je t'en donne deux}, {fr il y en a}.",
            "In French the line-up is fixed: first {fr me}, {fr te}, {fr nous}, {fr vous}; then {fr le}, {fr la}, {fr les}; then {fr lui}, {fr leur}; then {fr y}; and {fr en} comes last: {fr je t'en donne deux}, {fr il y en a}."),
          t("En italiano, {it ci} se vuelve {it ce} ante {it ne}, igual que {it mi} se volvía {it me}: {it ce ne sono}, {it me ne vado}. Con infinitivos y órdenes, los dos se enganchan detrás: {it parlarne}, {it pensaci}. En las órdenes francesas también saltan al final: {fr vas-y}, {fr prends-en}.",
            "In Italian, {it ci} becomes {it ce} before {it ne}, just as {it mi} became {it me}: {it ce ne sono}, {it me ne vado}. With infinitives and commands, both hook on behind: {it parlarne}, {it pensaci}. In French commands they also jump to the end: {fr vas-y}, {fr prends-en}."),
        ],
        table: [
          r(t("Te doy dos", "I'll give you two"), "te doy dos", "te dou dois", "te ne do due", "je t'en donne deux"),
          r(t("Piénsalo", "Think about it"), "piénsalo", "pense nisso", "pensaci", "penses-y"),
          r(t("Toma dos", "Take two"), "toma dos", "pegue dois", "prendine due", "prends-en deux"),
          r(t("No quiero ir", "I don't want to go there"), "no quiero ir", "não quero ir lá", "non ci voglio andare", "je ne veux pas y aller"),
        ],
        examples: [
          s("¿Quieres más? Te doy un poco.", "Quer mais? Te dou um pouco.", "Ne vuoi ancora? Te ne do un po'.", "Tu en veux encore ? Je t'en donne un peu.", "Do you want more? I'll give you a little."),
          s("No hay más pan.", "Não há mais pão.", "Non c'è più pane.", "Il n'y a plus de pain.", "There's no more bread."),
        ],
        memo: t("¿Cuál va antes, {fr y} o {fr en}? Rebuzna. El burro francés dice {fr hi-han}, que suena como {fr y en}, y ese es el orden: {fr il y en a}.",
          "Which goes first, {fr y} or {fr en}? Bray. A French donkey says {fr hi-han}, which sounds like {fr y en}, and that's the order: {fr il y en a}."),
      },
    ],
    recap: [
      t("Un lugar ya dicho, o {fr à} más cosa: {fr y}, {it ci}.", "A place already mentioned, or {fr à} plus a thing: {fr y}, {it ci}."),
      t("Una cantidad, o {fr de} más cosa: {fr en}, {it ne}.", "An amount, or {fr de} plus a thing: {fr en}, {it ne}."),
      t("Portugués: {pt disso} equivale a {fr en}; {pt nisso} y {pt lá}, a {fr y}.", "Portuguese: {pt disso} matches {fr en}; {pt nisso} and {pt lá} match {fr y}."),
      t("Los dos juntos: {fr il y en a}, {it ce ne sono}.", "The two together: {fr il y en a}, {it ce ne sono}."),
    ],
    mission: t("Haz el inventario de tu cocina contestando solo con números. ¿Huevos? {it Ne ho sei}. ¿Limones? {fr J'en ai deux}. Diez preguntas y diez respuestas sin repetir ni un nombre.",
      "Take stock of your kitchen answering only with numbers. Eggs? {it Ne ho sei}. Lemons? {fr J'en ai deux}. Ten questions and ten answers without repeating a single noun."),
  },

  condicion: {
    riddles: [
      riddle("pt",
        t("El español tiene {es tuviese}; el portugués dobla la s, {pt tivesse}. ¿Cómo será «si fuese»?", "Spanish has {es tuviese}, “had”; Portuguese doubles the s, {pt tivesse}. Spanish {es si fuese} means “if it were”. What is it in Portuguese?"),
        "se fosse|se fuesse|se for",
        t("{es Fuese}, {pt fosse}. La forma en {es -ese} es el puente.", "{es Fuese}, {pt fosse}. The {es -ese} form is the bridge.")),
      riddle("it",
        t("{it Parlare}, {it se parlassi}. {it Avere}, {it se avessi}. ¿Cómo dirás «si durmiera», de {it dormire}?", "{it Parlare}, {it se parlassi}. {it Avere}, {it se avessi}. How do you say “if I slept”, from {it dormire}?"),
        "se dormissi|se dormessi|se dormirei",
        t("La vocal del infinitivo, dos eses y una i.", "The infinitive's vowel, two s's and an i.")),
      riddle("fr",
        t("{fr Si j'avais}: si yo tuviera. Es el imperfecto de siempre. ¿Cómo dirás «si yo hablara»?", "{fr Si j'avais}: if I had. It's the ordinary imperfect. How do you say “if I spoke”?"),
        "si je parlais|si je parlerais|si je parle",
        t("No hay que aprender nada nuevo: ya sabías el imperfecto.", "Nothing new to learn: you already knew the imperfect.")),
    ],
    rows: [
      {
        more: [
          t("La condición está abierta y puede cumplirse. El portugués distingue dos casos. Si miras al futuro, futuro de subjuntivo: {pt se chover amanhã, fico em casa}. Si hablas de una costumbre, presente: {pt se chove, fico em casa}.",
            "The condition is open and may come true. Portuguese tells two cases apart. If you're looking ahead, the future subjunctive: {pt se chover amanhã, fico em casa}. If it's a habit, the present: {pt se chove, fico em casa}."),
          t("En la otra mitad cabe casi todo: presente, futuro u orden, {fr si tu le vois, dis-le-lui}. Lo que no cabe en español ni en francés es un futuro pegado al si. El italiano sí lo admite: {it se verrai, sarò felice}.",
            "The other half can hold nearly anything: present, future or command, {fr si tu le vois, dis-le-lui}. What Spanish and French don't allow is a future right after “if”. Italian does: {it se verrai, sarò felice}."),
        ],
        table: [
          r(t("Si tienes tiempo", "If you have time"), "si tienes tiempo", "se você tiver tempo", "se hai tempo", "si tu as le temps"),
          r(t("Si es verdad", "If it's true"), "si es verdad", "se for verdade", "se è vero", "si c'est vrai"),
          r(t("Si quieres", "If you want"), "si quieres", "se quiser", "se vuoi", "si tu veux"),
          r(t("A menos que", "Unless"), "a menos que", "a menos que", "a meno che", "à moins que"),
        ],
        examples: [
          s("Si tienes hambre, come algo.", "Se estiver com fome, coma alguma coisa.", "Se hai fame, mangia qualcosa.", "Si tu as faim, mange quelque chose.", "If you're hungry, eat something."),
          s("Si no es caro, lo compro.", "Se não for caro, eu compro.", "Se non è caro, lo compro.", "Si ce n'est pas cher, je l'achète.", "If it's not expensive, I'll buy it."),
        ],
        memo: t("En las escuelas francesas se enseña con una rima: a los {fr si} no les gustan los {fr -rais}. Detrás de {fr si}, nada en {fr -rai} ni en {fr -rais}. En español vale igual: detrás de si, nada en -ré ni en -ría.",
          "French schools teach it with a rhyme: {fr si} doesn't get along with {fr -rais}. After {fr si}, nothing in {fr -rai} or {fr -rais}. English agrees: after “if”, no “will” and no “would”."),
      },
      {
        more: [
          t("El español tiene dos formas que valen lo mismo, {es tuviera} y {es tuviese}. La segunda es la que se parece a las hermanas: {pt tivesse}, {it avessi}. Las tres comparten la terminación latina {la -issem}.",
            "Spanish has two interchangeable forms, {es tuviera} and {es tuviese}. The second is the one that looks like its sisters: {pt tivesse}, {it avessi}. All three share the Latin ending {la -issem}."),
          t("En español y portugués parte de ellos en pasado: {es tuvieron}, {es tuviera}; {pt tiveram}, {pt tivesse}. En italiano, del infinitivo: {it parlare}, {it parlassi}; {it dormire}, {it dormissi}. {it Essere} va por libre, {it fossi}, igual que {es fuese} y {pt fosse}.",
            "In Spanish and Portuguese, start from the past “they” form: {es tuvieron}, {es tuviera}; {pt tiveram}, {pt tivesse}. In Italian, from the infinitive: {it parlare}, {it parlassi}; {it dormire}, {it dormissi}. {it Essere} goes its own way, {it fossi}, just like {es fuese} and {pt fosse}."),
        ],
        table: [
          r(t("Si fuera", "If I were"), "si fuera", "se eu fosse", "se fossi", "si j'étais"),
          r(t("Si pudiera", "If I could"), "si pudiera", "se eu pudesse", "se potessi", "si je pouvais"),
          r(t("Si supiera", "If I knew"), "si supiera", "se eu soubesse", "se sapessi", "si je savais"),
          r(t("Si hiciera", "If I did"), "si hiciera", "se eu fizesse", "se facessi", "si je faisais"),
          r(t("Ojalá pudiera", "If only I could"), "ojalá pudiera", "quem me dera poder", "magari potessi", "si seulement je pouvais"),
        ],
        examples: [
          s("Si fuera rico, viajaría todo el año.", "Se eu fosse rico, viajaria o ano todo.", "Se fossi ricco, viaggerei tutto l'anno.", "Si j'étais riche, je voyagerais toute l'année.", "If I were rich, I'd travel all year."),
          s("¿Qué harías si perdieras el tren?", "O que você faria se perdesse o trem?", "Che cosa faresti se perdessi il treno?", "Que ferais-tu si tu ratais le train ?", "What would you do if you missed the train?"),
        ],
        memo: t("Si hablas español, cruza por la forma en {es -ese}: {es tuviese}, {es fuese}, {es pudiese}. Al otro lado te esperan {pt tivesse}, {pt fosse}, {pt pudesse} y {it avessi}, {it fossi}, {it potessi}, con sus dos eses.",
          "Listen for the hiss. {pt Tivesse}, {pt fosse}, {pt pudesse}; {it avessi}, {it fossi}, {it potessi}: the double s is the sound of something that isn't true. French doesn't hiss: it reuses the imperfect."),
      },
      {
        more: [
          t("Es el mismo molde, un paso más atrás, con un auxiliar en cada mitad. El español usa {es haber}; el portugués, {pt ter}; el italiano y el francés, haber o ser según el verbo, como en el pasado: {it sarei venuto}, {fr je serais venu}.",
            "It's the same mold, one step further back, with an auxiliary in each half. Spanish uses {es haber}; Portuguese, {pt ter}; Italian and French use “have” or “be” depending on the verb, as in the past: {it sarei venuto}, {fr je serais venu}."),
          t("Al hablar, muchos atajan. En Italia se oye {it se lo sapevo, venivo}, con dos imperfectos, y en España, {es si lo sé, no vengo}. Entiéndelos, y en un examen usa la forma completa.",
            "In speech, many people take shortcuts. In Italy you'll hear {it se lo sapevo, venivo}, with two imperfects, and in Spain {es si lo sé, no vengo}. Understand them, and use the full form in an exam."),
        ],
        table: [
          r(t("Si hubieras llamado", "If you had called"), "si hubieras llamado", "se você tivesse ligado", "se avessi chiamato", "si tu avais appelé"),
          r(t("Habría comprado", "I would have bought"), "habría comprado", "teria comprado", "avrei comprato", "j'aurais acheté"),
          r(t("No habría ido", "I wouldn't have gone"), "no habría ido", "não teria ido", "non sarei andato", "je ne serais pas allé"),
        ],
        examples: [
          s("Si hubiéramos salido antes, habríamos llegado a tiempo.", "Se tivéssemos saído antes, teríamos chegado a tempo.", "Se fossimo usciti prima, saremmo arrivati in tempo.", "Si nous étions partis plus tôt, nous serions arrivés à temps.", "If we had left earlier, we would have arrived on time."),
          s("No lo habría comprado sin ti.", "Eu não teria comprado sem você.", "Non l'avrei comprato senza di te.", "Je ne l'aurais pas acheté sans toi.", "I wouldn't have bought it without you."),
        ],
        memo: t("{fr Si j'avais su}, {it se avessi saputo}, {pt se eu tivesse sabido}: es el lamento más repetido del mundo. Dilo con la cara y el suspiro que le corresponden. La emoción ata mejor que la tabla.",
          "{fr Si j'avais su}, {it se avessi saputo}, {pt se eu tivesse sabido}: “if only I'd known”, the most repeated regret in the world. Say it with the face and the sigh it deserves. Emotion ties a better knot than a table."),
      },
      {
        more: [
          t("El condicional también suaviza: {es deberías dormir más}, {fr tu devrais dormir plus}. Y en la prensa francesa e italiana marca lo que no está confirmado: {fr il serait malade}, {it sarebbe malato}, al parecer está enfermo.",
            "The conditional also softens: {es deberías dormir más}, {fr tu devrais dormir plus}. And in the French and Italian press it marks what isn't confirmed: {fr il serait malade}, {it sarebbe malato}, he is reportedly ill."),
          t("Hay fórmulas que ponen la condición sin usar si, y casi todas piden subjuntivo: {es siempre que}, {pt desde que}, {it purché}, {fr pourvu que}.",
            "Some phrases set a condition without “if”, and nearly all take the subjunctive: {es siempre que}, {pt desde que}, {it purché}, {fr pourvu que}."),
        ],
        table: [
          r(t("Deberías descansar", "You should rest"), "deberías descansar", "você deveria descansar", "dovresti riposare", "tu devrais te reposer"),
          r(t("Yo que tú", "If I were you"), "yo que tú", "se eu fosse você", "se fossi in te", "si j'étais toi"),
          r(t("Siempre que", "Provided that"), "siempre que", "desde que", "purché", "pourvu que"),
          r(t("Si no", "Otherwise"), "si no", "senão", "altrimenti", "sinon"),
        ],
        examples: [
          s("Deberías llamar a tu hermana.", "Você deveria ligar para sua irmã.", "Dovresti chiamare tua sorella.", "Tu devrais appeler ta sœur.", "You should call your sister."),
          s("Yo que tú, no lo vendería.", "Se eu fosse você, não venderia.", "Se fossi in te, non lo venderei.", "Si j'étais toi, je ne le vendrais pas.", "If I were you, I wouldn't sell it."),
        ],
        memo: t("{it Se fossi in te}, {pt se eu fosse você}, {fr si j'étais toi}: aprende esa mitad como un cartel fijo y cambia solo el consejo. Practica con lo que le dirías hoy a un amigo.",
          "{it Se fossi in te}, {pt se eu fosse você}, {fr si j'étais toi}: learn that half as a fixed sign and change only the advice. Practice with what you'd tell a friend today."),
      },
    ],
    recap: [
      t("Probable: presente. En portugués, {pt se for}, {pt se tiver}, {pt se puder}.", "Likely: present. In Portuguese, {pt se for}, {pt se tiver}, {pt se puder}."),
      t("Imaginado: {pt tivesse}, {it avessi}, {fr avais}, y condicional en la otra mitad.", "Imagined: {pt tivesse}, {it avessi}, {fr avais}, with the conditional in the other half."),
      t("Sin arreglo: lo mismo con auxiliar y participio.", "Too late: the same, with auxiliary and participle."),
      t("En español y francés, nunca futuro ni condicional detrás de si.", "In Spanish and French, never a future or a conditional after “if”."),
    ],
    mission: t("Encadena: si tuviera un mes libre, iría a…; si fuera a…, comería…; si comiera…, conocería a… Cada frase empieza donde acabó la anterior. Mira hasta dónde llegas antes de repetir un verbo.",
      "Build a chain: if I had a month off, I'd go to…; if I went to…, I'd eat…; if I ate…, I'd meet… Each sentence starts where the last one ended. See how far you get before you repeat a verb."),
  },

  relativos: {
    riddles: [
      riddle("pt",
        t("Más es {pt mais}. «Pero» suena casi igual en Brasil y tiene una letra menos. ¿Cuál es?", "More is {pt mais}. “But” sounds nearly the same in Brazil and has one letter fewer. What is it?"),
        "mas|mai|mais que",
        t("{pt Mas}, pero; {pt mais}, más. Los propios brasileños los confunden al escribir.", "{pt Mas}, but; {pt mais}, more. Brazilians themselves mix them up in writing.")),
      riddle("it",
        t("{it Il libro che leggo}, pero {it il libro di cui parlo}: con preposición, {it cui}. ¿Cómo dirás «la casa en la que vivo»?", "{it Il libro che leggo}, but {it il libro di cui parlo}: with a preposition, {it cui}. How do you say “the house I live in”?"),
        "la casa in cui vivo|la casa in che vivo|la casa che vivo",
        t("{it In}, {it di}, {it a}, {it con}, {it per}: detrás, siempre {it cui}.", "{it In}, {it di}, {it a}, {it con}, {it per}: after any of them, always {it cui}.")),
      riddle("fr",
        t("{fr L'homme qui parle}: él habla. {fr L'homme que je vois}: yo lo veo. ¿Cómo dirás «el tren que sale»?", "{fr L'homme qui parle}: he speaks. {fr L'homme que je vois}: I see him. How do you say “the train that's leaving”?"),
        "le train qui part|le train que part|le train dont part",
        t("El tren es quien sale: hace la acción, {fr qui}.", "The train does the leaving: it acts, so {fr qui}.")),
    ],
    rows: [
      {
        more: [
          t("En francés no importa si es persona o cosa, sino su papel. {fr L'homme qui parle}: el hombre habla. {fr L'homme que je vois}: lo veo yo. Mira lo que viene detrás. Si es el verbo, {fr qui}. Si es otro sujeto, {fr que}.",
            "In French it doesn't matter whether it's a person or a thing, only its role. {fr L'homme qui parle}: the man speaks. {fr L'homme que je vois}: I see him. Look at what comes next. If it's the verb, {fr qui}. If it's another subject, {fr que}."),
          t("{fr Que} pierde la e ante vocal, {fr qu'il}, y {fr qui} no pierde nada nunca: {fr l'ami qui arrive}. Y en ninguna de las cuatro se puede callar el que, como hace el inglés en {en the book I read}: {es el libro que leo}, {fr le livre que je lis}.",
            "{fr Que} loses its e before a vowel, {fr qu'il}, while {fr qui} never loses anything: {fr l'ami qui arrive}. And none of the four lets you leave the word out the way English does in {en the book I read}: {es el libro que leo}, {fr le livre que je lis}."),
        ],
        table: [
          r(t("El tren que sale", "The train that leaves"), "el tren que sale", "o trem que sai", "il treno che parte", "le train qui part"),
          r(t("El tren que espero", "The train I'm waiting for"), "el tren que espero", "o trem que espero", "il treno che aspetto", "le train que j'attends"),
          r(t("Lo que quiero", "What I want"), "lo que quiero", "o que quero", "quello che voglio", "ce que je veux"),
          r(t("Lo que pasa", "What happens"), "lo que pasa", "o que acontece", "quello che succede", "ce qui se passe"),
        ],
        examples: [
          s("Este es el pan que compré ayer.", "Este é o pão que comprei ontem.", "Questo è il pane che ho comprato ieri.", "C'est le pain que j'ai acheté hier.", "This is the bread I bought yesterday."),
          s("No entiendo lo que dices.", "Não entendo o que você diz.", "Non capisco quello che dici.", "Je ne comprends pas ce que tu dis.", "I don't understand what you're saying."),
        ],
        memo: t("{fr Qui} acaba en una i de pie, como alguien que hace cosas. {fr Que} acaba en una e sentada, a la que se las hacen. De pie actúa; sentada recibe.",
          "{fr Qui} ends in an i standing up, like someone who does things. {fr Que} ends in an e sitting down, having things done to it. Standing acts; sitting receives."),
      },
      {
        more: [
          t("{it Cui} es la mejor noticia de la unidad: no cambia nunca. {it Con cui}, {it di cui}, {it a cui}, {it per cui}, {it in cui}. Se reparte el trabajo con {it che} de una manera limpia: sin preposición, {it che}; con preposición, {it cui}.",
            "{it Cui} is the best news in this unit: it never changes. {it Con cui}, {it di cui}, {it a cui}, {it per cui}, {it in cui}. It splits the work cleanly with {it che}: no preposition, {it che}; with a preposition, {it cui}."),
          t("{fr Lequel} concuerda, {fr lequel}, {fr laquelle}, {fr lesquels}, y se funde con {fr à}: {fr auquel}. En las cuatro la preposición va delante, nunca al final como en inglés: {es la mujer con la que hablo}, {fr la femme avec qui je parle}.",
            "{fr Lequel} agrees, {fr lequel}, {fr laquelle}, {fr lesquels}, and fuses with {fr à}: {fr auquel}. In all four the preposition goes in front, never at the end as in English: {es la mujer con la que hablo}, {fr la femme avec qui je parle}."),
        ],
        table: [
          r(t("La razón por la que", "The reason why"), "la razón por la que", "a razão pela qual", "la ragione per cui", "la raison pour laquelle"),
          r(t("La mesa sobre la que", "The table on which"), "la mesa sobre la que", "a mesa sobre a qual", "il tavolo su cui", "la table sur laquelle"),
          r(t("La persona a la que escribo", "The person I write to"), "la persona a la que escribo", "a pessoa para quem escrevo", "la persona a cui scrivo", "la personne à qui j'écris"),
        ],
        examples: [
          s("La casa en la que nací ya no existe.", "A casa em que nasci não existe mais.", "La casa in cui sono nato non esiste più.", "La maison dans laquelle je suis né n'existe plus.", "The house I was born in no longer exists."),
          s("Es una persona en la que confío.", "É uma pessoa em quem confio.", "È una persona di cui mi fido.", "C'est une personne en qui j'ai confiance.", "It's someone I trust."),
        ],
        memo: t("{it Cui} es tímido y no sale solo: siempre va de la mano de alguien, casi siempre una preposición. Si lo escribes sin compañía, falta algo.",
          "{it Cui} is shy and never goes out alone: it's always holding someone's hand, nearly always a preposition's. If you've written it on its own, something's missing."),
      },
      {
        more: [
          t("{fr Dont} es el comodín de los verbos con {fr de}: {fr parler de}, {fr avoir besoin de}, {fr avoir peur de}. {fr Le livre dont je parle}, el libro del que hablo. {fr Ce dont j'ai besoin}, lo que necesito. También es «cuyo»: {fr un homme dont le fils est médecin}.",
            "{fr Dont} is the wild card for verbs with {fr de}: {fr parler de}, {fr avoir besoin de}, {fr avoir peur de}. {fr Le livre dont je parle}, the book I'm talking about. {fr Ce dont j'ai besoin}, what I need. It's also “whose”: {fr un homme dont le fils est médecin}."),
          t("{fr Où} no es solo lugar, también es tiempo: {fr le jour où tu es arrivé}, el día en que llegaste. {es Cuyo} y {pt cujo} concuerdan con lo poseído y casi no se oyen al hablar; el italiano dice {it il cui}, {it la cui}.",
            "{fr Où} isn't only for place, it's for time too: {fr le jour où tu es arrivé}, the day you arrived. {es Cuyo} and {pt cujo} agree with what is owned and are hardly heard in speech; Italian says {it il cui}, {it la cui}."),
        ],
        table: [
          r(t("El día en que llegaste", "The day you arrived"), "el día en que llegaste", "o dia em que você chegou", "il giorno in cui sei arrivato", "le jour où tu es arrivé"),
          r(t("El libro del que hablo", "The book I'm talking about"), "el libro del que hablo", "o livro de que falo", "il libro di cui parlo", "le livre dont je parle"),
          r(t("Lo que necesito", "What I need"), "lo que necesito", "o que preciso", "quello di cui ho bisogno", "ce dont j'ai besoin"),
          r(t("Un hombre cuyo hijo…", "A man whose son…"), "un hombre cuyo hijo…", "um homem cujo filho…", "un uomo il cui figlio…", "un homme dont le fils…"),
        ],
        examples: [
          s("Es la película de la que te hablé.", "É o filme de que te falei.", "È il film di cui ti ho parlato.", "C'est le film dont je t'ai parlé.", "It's the film I told you about."),
          s("Esta es la calle donde vivía mi abuela.", "Esta é a rua onde morava minha avó.", "Questa è la strada dove viveva mia nonna.", "C'est la rue où vivait ma grand-mère.", "This is the street where my grandmother used to live."),
        ],
        memo: t("Deshaz la frase. Si aparece un {fr de}, va {fr dont}: {fr je parle de ce livre}, {fr le livre dont je parle}. Practica solo con {fr parler de} y {fr avoir besoin de} hasta que salga; después, amplía.",
          "Take the sentence apart. If a {fr de} turns up, use {fr dont}: {fr je parle de ce livre}, {fr le livre dont je parle}. Practice with just {fr parler de} and {fr avoir besoin de} until it flows; then branch out."),
      },
      {
        more: [
          t("Hay trampas entre hermanas. {pt Mas} es «pero» y {pt mais}, «más». {fr Donc} es «así que», y {fr pourtant}, que parece «por lo tanto», es «sin embargo». {it Però} es un «pero» con más peso que puede ir al final: {it è caro, però}.",
            "There are traps between sisters. {pt Mas} is “but” and {pt mais} is “more”. {fr Donc} is “so”, and {fr pourtant}, which looks like Spanish {es por lo tanto} (“therefore”), means “however”. {it Però} is a heavier “but” that can go at the end: {it è caro, però}."),
          t("Mientras piensas, usa las muletillas de cada lengua, que suenan más naturales que el silencio: {es pues}, {es o sea}; {pt então}, {pt quer dizer}; {it allora}, {it cioè}; {fr alors}, {fr en fait}.",
            "While you're thinking, use each language's fillers, which sound more natural than silence: {es pues}, {es o sea}; {pt então}, {pt quer dizer}; {it allora}, {it cioè}; {fr alors}, {fr en fait}."),
        ],
        table: [
          r(t("Además", "Besides"), "además", "além disso", "inoltre", "en plus"),
          r(t("Sin embargo", "However"), "sin embargo", "no entanto", "tuttavia", "cependant"),
          r(t("Por eso", "That's why"), "por eso", "por isso", "per questo", "c'est pourquoi"),
          r(t("Mientras", "While"), "mientras", "enquanto", "mentre", "pendant que"),
          r(t("Por fin", "At last"), "por fin", "finalmente", "finalmente", "enfin"),
        ],
        examples: [
          s("Es tarde, así que me voy.", "É tarde, então vou embora.", "È tardi, quindi me ne vado.", "Il est tard, donc je m'en vais.", "It's late, so I'm leaving."),
          s("Aunque es caro, lo compro.", "Embora seja caro, eu compro.", "Anche se è caro, lo compro.", "Même si c'est cher, je l'achète.", "Even though it's expensive, I'm buying it."),
        ],
        memo: t("Elige cuatro conectores, uno de cada tipo: sumar, oponer, causar y cerrar. No termines ningún texto de esta semana sin haber usado los cuatro. La semana que viene, cambia de cuatro.",
          "Pick four connectors, one of each kind: add, oppose, cause and close. Don't finish any text this week without using all four. Next week, swap them for another four."),
      },
    ],
    recap: [
      t("Francés: {fr qui} actúa, {fr que} recibe, {fr dont} lleva un {fr de} dentro.", "French: {fr qui} acts, {fr que} receives, {fr dont} has a {fr de} inside."),
      t("Italiano: {it che} sin preposición, {it cui} con ella.", "Italian: {it che} without a preposition, {it cui} with one."),
      t("{fr Où} sirve para el lugar y para el día.", "{fr Où} works for the place and for the day."),
      t("{pt Mas} es pero; {pt mais} es más; {fr pourtant} es sin embargo.", "{pt Mas} is but; {pt mais} is more; {fr pourtant} is however."),
    ],
    mission: t("Define cinco objetos sin nombrarlos: es una cosa que…, es el lugar donde…, es la persona con la que… Grábalo y mándaselo a alguien para que los adivine. Si nadie habla la lengua, escúchalo tú mañana.",
      "Define five things without naming them: it's a thing that…, it's the place where…, it's the person with whom… Record it and send it to someone to guess. If nobody you know speaks the language, listen to it yourself tomorrow."),
  },
};
