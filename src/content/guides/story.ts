import type { Guide } from "../../core/types";
import { t } from "../depth/kit";

export const STORY: Guide[] = [
  {
    id: "historia", group: "story",
    title: t("Una lengua que se partió en cuatro", "One language that split in four"),
    lead: t("No aprendes cuatro lenguas nuevas. Aprendes en qué se convirtió una sola.", "You aren't learning four new languages. You're learning what a single one turned into."),
    sections: [
      {
        title: t("El latín de la calle", "Street Latin"),
        body: [
          t("El latín de Cicerón no es el abuelo de estas lenguas. Lo es el que hablaban los soldados, las vendedoras y los niños. Aquel latín ya decía {la caballum} donde los libros ponían {la equum}, y {la casam} donde ponían {la domum}. De ahí {es caballo}, {pt cavalo}, {it cavallo}, {fr cheval}.",
            "Cicero's Latin isn't the grandfather of these languages. The Latin of soldiers, market sellers and children is. That Latin already said {la caballum} where books wrote {la equum}, and {la casam} where they wrote {la domum}. Hence {es caballo}, {pt cavalo}, {it cavallo}, {fr cheval}."),
          t("Los étimos que ves en la app acaban casi siempre en m, {la noctem}, {la lactem}. Es la forma que tenía el nombre cuando recibía la acción, la más frecuente al hablar y la que sobrevivió.",
            "The Latin forms you see in the app nearly always end in m, {la noctem}, {la lactem}. That's the shape a noun took when it was on the receiving end of the action, the most common one in speech and the one that survived."),
        ],
      },
      {
        title: t("Por qué se separaron", "Why they drifted apart"),
        body: [
          t("Cuando el Imperio dejó de unir los caminos, cada región siguió hablando a su manera, y cada vecino dejó algo. En el norte de Galia, los francos: {fr bleu}, {fr jardin}. En la Península, el árabe: {es azúcar}, {pt açúcar}, {es aceite}, {pt azeite}. Italia, más cerca del centro, cambió menos.",
            "Once the Empire stopped holding the roads together, each region went on speaking its own way, and every neighbor left something behind. In northern Gaul, the Franks: {fr bleu}, {fr jardin}. In Iberia, Arabic: {es azúcar}, {pt açúcar}, {es aceite}, {pt azeite}. Italy, closer to the center, changed less."),
          t("Nadie decidió cambiar de lengua. Durante siglos, la gente creyó que seguía hablando latín, solo que mal. En el año 842, dos nietos de Carlomagno juraron una alianza en Estrasburgo, y para que los soldados la entendieran hubo que escribirla en lo que hablaban. Es el texto francés más antiguo que se conserva.",
            "Nobody decided to switch languages. For centuries people thought they were still speaking Latin, just badly. In the year 842, two of Charlemagne's grandsons swore an alliance in Strasbourg, and for the soldiers to understand it, it had to be written in what they spoke. It's the oldest surviving text in French."),
        ],
      },
      {
        title: t("Las palabras que entraron dos veces", "The words that came in twice"),
        body: [
          t("Siglos después, médicos, juristas y poetas volvieron al latín a buscar palabras y las trajeron casi intactas. Por eso el español tiene {es noche} y {es nocturno}, {es hijo} y {es filial}, {es leche} y {es lácteo}. Una llegó andando y se gastó por el camino; la otra vino en un libro.",
            "Centuries later, doctors, lawyers and poets went back to Latin for words and brought them over almost untouched. That's why Spanish has {es noche} and {es nocturno}, {es hijo} and {es filial}, {es leche} and {es lácteo}. One came on foot and wore down along the way; the other came in a book."),
          t("De ahí salen los dos tipos de puentes. Los de sonido son para las palabras que vinieron andando, las de todos los días. Los de terminación, para las que vinieron en un libro, que son miles y casi iguales en las cuatro.",
            "That's where the two kinds of bridge come from. Sound bridges are for the words that came on foot, the everyday ones. Ending bridges are for the ones that came in a book, which number in the thousands and are nearly identical in all four."),
        ],
      },
      {
        title: t("Qué haces con esto", "What to do with it"),
        body: [
          t("Cuando una palabra nueva se parezca a una que ya sabes, no pienses «qué casualidad». Pregunta qué letra cambió. Si encuentras la misma en otras dos palabras, has descubierto un puente, y vale por todas las que vengan.",
            "When a new word looks like one you know, don't think “what a coincidence”. Ask which letter changed. If you find the same change in two other words, you've discovered a bridge, and it's good for all the words to come."),
          t("Y cuando no se parezca a nada, tampoco es azar: una de las lenguas eligió otra palabra latina, o la tomó de un vecino. Entonces no hay puente, y lo que necesitas es un gancho.",
            "And when it looks like nothing you know, that isn't chance either: one of the languages chose a different Latin word, or took one from a neighbor. Then there's no bridge, and what you need is a hook."),
        ],
      },
    ],
    now: t("Mira la palabra del día en Hoy y busca otra que haya cambiado igual. Con una basta.", "Look at the word of the day in Today and find another that changed the same way. One is enough."),
  },
];
