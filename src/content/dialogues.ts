import type { Dialogue, Sentence, Text } from "../core/types";
import { DIALOGUES_B } from "./dialoguesB";

const t = (es: string, en: string): Text => ({ es, en });
const A = (es: string, pt: string, it: string, fr: string, en: string): { who: "A"; s: Sentence } => ({ who: "A", s: { es, pt, it, fr, en } });
const B = (es: string, pt: string, it: string, fr: string, en: string): { who: "B"; s: Sentence } => ({ who: "B", s: { es, pt, it, fr, en } });

export const DIALOGUES: Dialogue[] = [
  {
    id: "cafe", level: "A1",
    title: t("Dos cafés", "Two coffees"),
    place: t("En la barra de un café", "At the counter of a café"),
    lines: [
      A("Buenos días. ¿Qué desea?", "Bom dia. O que deseja?", "Buongiorno. Che cosa desidera?", "Bonjour. Vous désirez ?", "Good morning. What would you like?"),
      B("Un café con leche y un jugo de naranja, por favor.", "Um café com leite e um suco de laranja, por favor.", "Un caffellatte e un succo d'arancia, per favore.", "Un café au lait et un jus d'orange, s'il vous plaît.", "A coffee with milk and an orange juice, please."),
      A("¿Algo para comer?", "Algo para comer?", "Qualcosa da mangiare?", "Quelque chose à manger ?", "Anything to eat?"),
      B("Sí, pan con queso. ¿Cuánto es?", "Sim, pão com queijo. Quanto é?", "Sì, pane e formaggio. Quant'è?", "Oui, du pain et du fromage. Ça fait combien ?", "Yes, bread and cheese. How much is it?"),
      A("Son ocho euros.", "São oito euros.", "Sono otto euro.", "Ça fait huit euros.", "That's eight euros."),
      B("Aquí tiene. Gracias.", "Aqui está. Obrigado.", "Ecco a Lei. Grazie.", "Voilà. Merci.", "Here you are. Thank you."),
    ],
    questions: [
      { q: t("¿Qué pide para beber además del café?", "What does the customer order to drink besides coffee?"), options: [t("Jugo de naranja", "Orange juice"), t("Agua", "Water"), t("Vino", "Wine")], answer: 0 },
      { q: t("¿Cuánto paga?", "How much is it?"), options: [t("Siete euros", "Seven euros"), t("Ocho euros", "Eight euros"), t("Diez euros", "Ten euros")], answer: 1 },
    ],
    notes: [
      t("En Italia, {it un caffè} a secas es un expreso. Y si pides {it un latte}, te servirán un vaso de leche: el café con leche es {it un caffellatte}.",
        "In Italy, plain {it un caffè} is an espresso. And if you order {it un latte}, you'll get a glass of milk: coffee with milk is {it un caffellatte}."),
      t("Para el precio hay una frase corta en cada lengua: {pt quanto é?}, {it quant'è?}, {fr ça fait combien ?} Apréndelas como si fueran una sola palabra.",
        "Each language has a short phrase for the price: {pt quanto é?}, {it quant'è?}, {fr ça fait combien ?} Learn each as if it were one word."),
      t("{it Ecco} y {fr voilà} acompañan el gesto de entregar algo. Quien da las gracias dice {pt obrigado} si es hombre y {pt obrigada} si es mujer.",
        "{it Ecco} and {fr voilà} go with the gesture of handing something over. To say thanks, a man says {pt obrigado} and a woman says {pt obrigada}."),
    ],
  },
  {
    id: "estacion", level: "A1",
    title: t("El tren de las nueve", "The nine o'clock train"),
    place: t("En la taquilla de la estación", "At the station ticket office"),
    lines: [
      A("Perdón, ¿a qué hora sale el tren para Roma?", "Desculpe, a que horas sai o trem para Roma?", "Scusi, a che ora parte il treno per Roma?", "Pardon, à quelle heure part le train pour Rome ?", "Excuse me, what time does the train to Rome leave?"),
      B("Sale a las nueve, pero hoy llega tarde.", "Sai às nove, mas hoje está atrasado.", "Parte alle nove, ma oggi è in ritardo.", "Il part à neuf heures, mais il a du retard aujourd'hui.", "It leaves at nine, but it's running late today."),
      A("¿Muy tarde?", "Muito atrasado?", "Molto in ritardo?", "Beaucoup de retard ?", "Very late?"),
      B("Veinte minutos. ¿Quiere un boleto de ida y vuelta?", "Vinte minutos. Quer uma passagem de ida e volta?", "Venti minuti. Vuole un biglietto di andata e ritorno?", "Vingt minutes. Vous voulez un billet aller-retour ?", "Twenty minutes. Would you like a return ticket?"),
      A("No, solo de ida.", "Não, só de ida.", "No, solo andata.", "Non, un aller simple.", "No, just one way."),
      B("Muy bien. Es la segunda puerta a la derecha.", "Muito bem. É a segunda porta à direita.", "Benissimo. È la seconda porta a destra.", "Très bien. C'est la deuxième porte à droite.", "Very well. It's the second door on the right."),
    ],
    questions: [
      { q: t("¿Qué pasa con el tren?", "What's going on with the train?"), options: [t("No sale hoy", "It isn't running today"), t("Llega con retraso", "It's running late"), t("Ya salió", "It has already left")], answer: 1 },
      { q: t("¿Qué boleto compra?", "Which ticket does the traveler buy?"), options: [t("Solo ida", "One way"), t("Ida y vuelta", "Return")], answer: 0 },
    ],
    notes: [
      t("Tres maneras de interrumpir con respeto: {pt desculpe}, {it scusi}, {fr pardon}. Úsalas antes de cualquier pregunta a un desconocido.",
        "Three polite ways to interrupt: {pt desculpe}, {it scusi}, {fr pardon}. Use one before asking a stranger anything."),
      t("El tren {pt sai} en portugués, como en español. En italiano y francés {it parte}, {fr part}: ellos parten.",
        "The train {pt sai} in Portuguese, as in Spanish. In Italian and French it {it parte}, {fr part}: it departs."),
      t("{it In ritardo} y {fr en retard} llevan dentro {es tardar}. El boleto se cuenta con el verbo ir: {fr un aller simple}, {it solo andata}.",
        "{it In ritardo} and {fr en retard} share a root with {en retarding}, holding back. Tickets are named after “going”: {fr un aller simple}, {it solo andata}."),
    ],
  },
  {
    id: "familia", level: "A1",
    title: t("La foto de la abuela", "Grandmother's photo"),
    place: t("En la cocina", "In the kitchen"),
    lines: [
      A("¿Quién es el hombre de la foto?", "Quem é o homem da foto?", "Chi è l'uomo nella foto?", "Qui est l'homme sur la photo ?", "Who is the man in the photo?"),
      B("Es mi abuelo cuando era joven.", "É meu avô quando era jovem.", "È mio nonno quando era giovane.", "C'est mon grand-père quand il était jeune.", "It's my grandfather when he was young."),
      A("Tiene tus ojos.", "Ele tem os seus olhos.", "Ha i tuoi occhi.", "Il a tes yeux.", "He has your eyes."),
      B("Eso dice mi madre. Trabajaba en un molino.", "É o que minha mãe diz. Ele trabalhava num moinho.", "Lo dice mia madre. Lavorava in un mulino.", "C'est ce que dit ma mère. Il travaillait dans un moulin.", "That's what my mother says. He worked in a mill."),
      A("¿Y la niña pequeña?", "E a menina pequena?", "E la bambina piccola?", "Et la petite fille ?", "And the little girl?"),
      B("Es mi tía. Hoy tiene ochenta años y todavía canta.", "É minha tia. Hoje ela tem oitenta anos e ainda canta.", "È mia zia. Oggi ha ottant'anni e canta ancora.", "C'est ma tante. Aujourd'hui, elle a quatre-vingts ans et elle chante encore.", "That's my aunt. She's eighty now and she still sings."),
    ],
    questions: [
      { q: t("¿Dónde trabajaba el abuelo?", "Where did the grandfather work?"), options: [t("En un molino", "In a mill"), t("En una escuela", "In a school"), t("En el mar", "At sea")], answer: 0 },
      { q: t("¿Qué hace todavía la tía?", "What does the aunt still do?"), options: [t("Cocina", "She cooks"), t("Canta", "She sings"), t("Trabaja", "She works")], answer: 1 },
    ],
    notes: [
      t("La familia italiana va sin artículo, {it mio nonno}, {it mia madre}, {it mia zia}. Los ojos no son familia: {it i tuoi occhi}.",
        "Italian family members take no article, {it mio nonno}, {it mia madre}, {it mia zia}. Eyes aren't family: {it i tuoi occhi}."),
      t("Todo lo que describe la foto va en imperfecto: {it era giovane}, {it lavorava}; {fr il était jeune}, {fr il travaillait}. No pasa nada, solo se mira.",
        "Everything that describes the photo is in the imperfect: {it era giovane}, {it lavorava}; {fr il était jeune}, {fr il travaillait}. Nothing happens; you're just looking."),
      t("La tía cumple {fr quatre-vingts ans}, cuatro veintes. En italiano, {it ottanta} pierde la vocal para no chocar con {it anni}: {it ottant'anni}.",
        "The aunt is {fr quatre-vingts ans}, four twenties. In Italian, {it ottanta} drops its vowel so it won't bump into {it anni}: {it ottant'anni}."),
    ],
  },
  {
    id: "lluvia", level: "A2",
    title: t("Planes con lluvia", "Plans in the rain"),
    place: t("Por teléfono, un sábado", "On the phone, on a Saturday"),
    lines: [
      A("¿Has visto el cielo? Va a llover todo el día.", "Você viu o céu? Vai chover o dia todo.", "Hai visto il cielo? Pioverà tutto il giorno.", "Tu as vu le ciel ? Il va pleuvoir toute la journée.", "Have you seen the sky? It's going to rain all day."),
      B("Entonces no vamos a la playa.", "Então não vamos à praia.", "Allora non andiamo in spiaggia.", "Alors on ne va pas à la plage.", "Then we're not going to the beach."),
      A("Podríamos ver una película en mi casa.", "Podíamos ver um filme na minha casa.", "Potremmo vedere un film a casa mia.", "On pourrait regarder un film chez moi.", "We could watch a film at my place."),
      B("Buena idea. Yo llevo la cena.", "Boa ideia. Eu levo o jantar.", "Buona idea. Porto io la cena.", "Bonne idée. J'apporte le dîner.", "Good idea. I'll bring dinner."),
      A("Ayer hice una sopa de ajo. Hay para dos.", "Ontem fiz uma sopa de alho. Dá para dois.", "Ieri ho fatto una zuppa d'aglio. Basta per due.", "Hier, j'ai fait une soupe à l'ail. Il y en a pour deux.", "Yesterday I made garlic soup. There's enough for two."),
      B("Entonces llevo helado. Llego a las ocho.", "Então levo sorvete. Chego às oito.", "Allora porto il gelato. Arrivo alle otto.", "Alors j'apporte de la glace. J'arrive à huit heures.", "Then I'll bring ice cream. I'll be there at eight."),
    ],
    questions: [
      { q: t("¿Qué van a hacer?", "What are they going to do?"), options: [t("Ir a la playa", "Go to the beach"), t("Ver una película", "Watch a film"), t("Salir a cenar", "Go out for dinner")], answer: 1 },
      { q: t("¿Qué lleva el invitado al final?", "What does the guest end up bringing?"), options: [t("La cena", "Dinner"), t("Sopa", "Soup"), t("Helado", "Ice cream")], answer: 2 },
    ],
    notes: [
      t("Cuatro futuros para la misma lluvia: {es va a llover}, {pt vai chover}, {it pioverà}, {fr il va pleuvoir}. Solo el italiano lo dice con una palabra.",
        "Four futures for the same rain: {es va a llover}, {pt vai chover}, {it pioverà}, {fr il va pleuvoir}. Only Italian does it in one word."),
      t("Para proponer sin imponer, el condicional: {it potremmo}, {fr on pourrait}. El portugués hablado prefiere el imperfecto, {pt podíamos}.",
        "To suggest without imposing, the conditional: {it potremmo}, {fr on pourrait}. Spoken Portuguese prefers the imperfect, {pt podíamos}."),
      t("{fr Il y en a pour deux}: ahí está la {fr en} que recoge la sopa ya nombrada. El español la calla, {es hay para dos}.",
        "{fr Il y en a pour deux}: there's the {fr en} that picks up the soup already mentioned. English leaves it out: there's enough for two."),
    ],
  },
  {
    id: "llaves", level: "A2",
    title: t("Las llaves perdidas", "The lost keys"),
    place: t("Delante de la puerta de casa", "Outside the front door"),
    lines: [
      A("No encuentro las llaves.", "Não encontro as chaves.", "Non trovo le chiavi.", "Je ne trouve pas les clés.", "I can't find the keys."),
      B("¿Dónde las viste por última vez?", "Onde você as viu pela última vez?", "Dove le hai viste l'ultima volta?", "Où les as-tu vues pour la dernière fois ?", "Where did you last see them?"),
      A("Las tenía en la mano cuando salimos de la tienda.", "Estavam na minha mão quando saímos da loja.", "Le avevo in mano quando siamo usciti dal negozio.", "Je les avais à la main quand nous sommes sortis du magasin.", "I had them in my hand when we left the shop."),
      B("¿Y después pagaste el autobús?", "E depois você pagou o ônibus?", "E poi hai pagato l'autobus?", "Et ensuite, tu as payé le bus ?", "And then you paid for the bus?"),
      A("Sí, con las monedas de la chaqueta. ¡Aquí están!", "Sim, com as moedas da jaqueta. Aqui estão!", "Sì, con le monete della giacca. Eccole!", "Oui, avec les pièces de ma veste. Les voilà !", "Yes, with the coins in my jacket. Here they are!"),
      B("Menos mal. Tengo frío y hambre.", "Ainda bem. Estou com frio e com fome.", "Meno male. Ho freddo e fame.", "Heureusement. J'ai froid et faim.", "Thank goodness. I'm cold and hungry."),
    ],
    questions: [
      { q: t("¿Dónde estaban las llaves?", "Where were the keys?"), options: [t("En la tienda", "In the shop"), t("En el autobús", "On the bus"), t("En la chaqueta", "In the jacket")], answer: 2 },
      { q: t("¿Con qué pagó el autobús?", "How was the bus paid for?"), options: [t("Con tarjeta", "By card"), t("Con monedas", "With coins")], answer: 1 },
    ],
    notes: [
      t("Sigue el rastro de las llaves: {es las viste}, {pt as viu}, {it le hai viste}, {fr les as-tu vues}. En las dos últimas, el participio está en femenino plural porque habla de ellas.",
        "Follow the trail of the keys: {es las viste}, {pt as viu}, {it le hai viste}, {fr les as-tu vues}. In the last two, the participle is feminine plural because it's about them."),
      t("{it Eccole!} y {fr les voilà !}: ¡aquí están! Al italiano se le pega el pronombre detrás y al francés, delante.",
        "{it Eccole!} and {fr les voilà !}: here they are! Italian sticks the pronoun on the end and French puts it in front."),
      t("{it Meno male} es «menos mal», palabra por palabra. El portugués dice {pt ainda bem}, y el francés, {fr heureusement}.",
        "{it Meno male} is literally “less bad”: thank goodness. Portuguese says {pt ainda bem}, and French, {fr heureusement}."),
    ],
  },
  {
    id: "entrevista", level: "B1",
    title: t("Cuatro lenguas", "Four languages"),
    place: t("En una entrevista de trabajo", "At a job interview"),
    lines: [
      A("Veo que habla cuatro lenguas. ¿Cómo las aprendió?", "Vejo que você fala quatro línguas. Como as aprendeu?", "Vedo che parla quattro lingue. Come le ha imparate?", "Je vois que vous parlez quatre langues. Comment les avez-vous apprises ?", "I see you speak four languages. How did you learn them?"),
      B("Empecé por una y usé lo que ya sabía para entender las demás.", "Comecei por uma e usei o que já sabia para entender as outras.", "Ho cominciato da una e ho usato quello che già sapevo per capire le altre.", "J'ai commencé par une et j'ai utilisé ce que je savais déjà pour comprendre les autres.", "I started with one and used what I already knew to understand the rest."),
      A("¿No las confunde?", "Você não as confunde?", "Non le confonde?", "Vous ne les confondez pas ?", "Don't you mix them up?"),
      B("Al principio, sí. Por eso espero a que una sea fuerte antes de añadir la siguiente.", "No começo, sim. Por isso espero que uma fique forte antes de acrescentar a próxima.", "All'inizio sì. Per questo aspetto che una sia forte prima di aggiungere la prossima.", "Au début, oui. C'est pourquoi j'attends que l'une soit solide avant d'ajouter la suivante.", "At first, yes. That's why I wait until one is strong before adding the next."),
      A("Si le ofreciéramos el puesto, ¿cuándo podría empezar?", "Se lhe oferecêssemos a vaga, quando poderia começar?", "Se Le offrissimo il posto, quando potrebbe cominciare?", "Si nous vous proposions le poste, quand pourriez-vous commencer ?", "If we offered you the position, when could you start?"),
      B("En cuanto termine el mes.", "Assim que terminar o mês.", "Appena finisce il mese.", "Dès la fin du mois.", "As soon as the month ends."),
    ],
    questions: [
      { q: t("¿Cómo evita confundir las lenguas?", "How does the candidate avoid mixing the languages up?"), options: [t("Estudia todas el mismo día", "Studying them all on the same day"), t("Espera a que una sea fuerte", "Waiting until one is strong"), t("No escribe nunca", "Never writing")], answer: 1 },
      { q: t("¿Cuándo podría empezar?", "When could the candidate start?"), options: [t("Mañana", "Tomorrow"), t("Al terminar el mes", "At the end of the month"), t("En un año", "In a year")], answer: 1 },
    ],
    notes: [
      t("Es una entrevista, y se nota en los pronombres: {it Le} con mayúscula, {fr vous}. En Brasil, {pt você} vale para una empresa y para un amigo.",
        "It's an interview, and the pronouns show it: {it Le} with a capital, {fr vous}. In Brazil, {pt você} works for a company and for a friend."),
      t("{pt Se lhe oferecêssemos}, {it se Le offrissimo}, {fr si nous vous proposions}: la condición imaginada. La oferta todavía no existe.",
        "{pt Se lhe oferecêssemos}, {it se Le offrissimo}, {fr si nous vous proposions}: the imagined condition. The offer doesn't exist yet."),
      t("{es En cuanto termine} lleva subjuntivo en español, y futuro de subjuntivo en portugués, {pt assim que terminar}. El francés esquiva el problema con un nombre: {fr dès la fin du mois}.",
        "{es En cuanto termine} takes the subjunctive in Spanish and the future subjunctive in Portuguese, {pt assim que terminar}. French dodges the problem with a noun: {fr dès la fin du mois}."),
    ],
  },
  ...DIALOGUES_B,
];
