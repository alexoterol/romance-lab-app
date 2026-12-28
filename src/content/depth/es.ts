import type { Lang, Riddle, Text } from "../../core/types";
import { riddle, t } from "./kit";

type DrillIn = [Lang, string, string, Text, Text];

/** El español como lengua que se estudia: un acertijo y dos huecos más por unidad. */
export const ES: Record<string, { riddle: Riddle; drills: DrillIn[] }> = {
  genero: {
    riddle: riddle("es",
      t("Casi todo lo que acaba en -a es femenino, pero se dice {es el problema} y {es el tema}. ¿Qué artículo llevará {es sistema}?", "Nearly everything ending in -a is feminine, yet it's {es el problema} and {es el tema}. Which article does {es sistema} take?"),
      "el|la|los",
      t("Las palabras griegas en -ma son masculinas: {es el sistema}, {es el clima}, {es el idioma}.", "Greek words in -ma are masculine: {es el sistema}, {es el clima}, {es el idioma}.")),
    drills: [
      ["es", "___ problema es el dinero.", "El|La|Lo", t("El problema es el dinero.", "The problem is money."), t("Las griegas en -ma son masculinas.", "Greek words in -ma are masculine.")],
      ["es", "Tengo ___ mano fría.", "la|el|lo", t("Tengo la mano fría.", "My hand is cold."), t("Mano acaba en -o y es femenina.", "Mano ends in -o and is feminine.")],
    ],
  },
  articulos: {
    riddle: riddle("es",
      t("{es Agua} es femenina: {es agua fría}. Aun así se dice {es el agua}. ¿Por qué?", "{es Agua} is feminine: {es agua fría}. And yet it's {es el agua}. Why?"),
      "para no juntar dos aes=to keep two a's apart|porque es masculina=because it's masculine|por costumbre de mar=because of the sea",
      t("{es La agua} se atraganta. Ante a tónica, {es el}; en plural vuelve {es las aguas}.", "{es La agua} sticks in the throat. Before a stressed a, use {es el}; in the plural, back to {es las aguas}.")),
    drills: [
      ["es", "Voy ___ cine esta noche.", "al|a el|en el", t("Voy al cine esta noche.", "I'm going to the movies tonight."), t("A + el = al.", "A + el = al.")],
      ["es", "___ agua está muy fría.", "El|La|Lo", t("El agua está muy fría.", "The water is very cold."), t("Ante a tónica, el, aunque sea femenina.", "Before a stressed a, el, even though it's feminine.")],
    ],
  },
  plurales: {
    riddle: riddle("es",
      t("{es Luz} hace {es luces}. ¿Cómo hará {es pez}?", "{es Luz} becomes {es luces}. What does {es pez} become?"),
      "peces|pezes|pezs",
      t("El español no escribe z ante e: la cambia por c y suena igual.", "Spanish doesn't write z before e: it swaps in a c and the sound stays put.")),
    drills: [
      ["es", "Hay tres ___ en el cielo.", "luces|luzes|luzs", t("Hay tres luces en el cielo.", "There are three lights in the sky."), t("Z ante e se escribe c.", "Z before e is written c.")],
      ["es", "Cierran los ___.", "lunes|luneses|lune", t("Cierran los lunes.", "They're closed on Mondays."), t("Los días en -s no cambian: el lunes, los lunes.", "Days ending in -s don't change: el lunes, los lunes.")],
    ],
  },
  ser: {
    riddle: riddle("es",
      t("{es Ana es lista} habla de su cabeza. ¿Qué dice {es Ana está lista}?", "{es Ana es lista} is about her brains. What does {es Ana está lista} say?"),
      "que ya puede salir=that she's ready to go|que es más inteligente=that she's cleverer|que está enferma=that she's ill",
      t("{es Ser} define; {es estar} dice cómo te encuentro ahora.", "{es Ser} defines; {es estar} says how I find you now.")),
    drills: [
      ["es", "Mi hermana ___ médica.", "es|está|hay", t("Mi hermana es médica.", "My sister is a doctor."), t("La profesión define: ser.", "A profession defines you: ser.")],
      ["es", "La sopa ___ fría.", "está|es|hay", t("La sopa está fría.", "The soup is cold."), t("Cómo la encuentras: estar.", "How you find it: estar.")],
    ],
  },
  presente: {
    riddle: riddle("es",
      t("{es Poder}: {es puedo}, {es puedes}, {es puede}, {es podemos}. ¿Cuándo aparece la ue?", "{es Poder}: {es puedo}, {es puedes}, {es puede}, {es podemos}. When does the ue show up?"),
      "cuando el acento cae ahí=when the stress falls there|solo en singular=only in the singular|al azar=at random",
      t("La vocal se rompe bajo el peso del acento. En {es podemos} el peso está más adelante, y aguanta.", "The vowel cracks under the weight of the stress. In {es podemos} the weight is further on, so it holds.")),
    drills: [
      ["es", "Yo no ___ venir hoy.", "puedo|podo|puede", t("Yo no puedo venir hoy.", "I can't come today."), t("Bajo el acento, o se abre en ue.", "Under stress, o opens to ue.")],
      ["es", "¿A qué hora ___ ustedes?", "cenan|cenáis|cenas", t("¿A qué hora cenan ustedes?", "What time do you have dinner?"), t("Ustedes va con la forma de ellos.", "Ustedes takes the ellos form.")],
    ],
  },
  adjetivos: {
    riddle: riddle("es",
      t("{es Un amigo viejo} tiene muchos años. ¿Y {es un viejo amigo}?", "{es Un amigo viejo} is an elderly friend. What about {es un viejo amigo}?"),
      "un amigo de hace tiempo=a friend from way back|un amigo enfermo=a sick friend|un examigo=a former friend",
      t("Detrás, el adjetivo describe; delante, opina.", "Behind the noun the adjective describes; in front, it gives an opinion.")),
    drills: [
      ["es", "Es un ___ profesor.", "buen|bueno|bien", t("Es un buen profesor.", "He's a good teacher."), t("Bueno pierde la o ante un nombre masculino.", "Bueno loses its o before a masculine noun.")],
      ["es", "Es una ___ ciudad.", "gran|grande|grandes", t("Es una gran ciudad.", "It's a great city."), t("Delante del nombre, gran, en los dos géneros.", "Before the noun, gran, for both genders.")],
    ],
  },
  negar: {
    riddle: riddle("es",
      t("{es No vino nadie} y {es nadie vino} dicen lo mismo. ¿Cuándo sobra el {es no}?", "{es No vino nadie} and {es nadie vino} mean the same. When can you drop the {es no}?"),
      "cuando nadie va delante=when nadie comes first|cuando es pregunta=in questions|nunca=never",
      t("Algo negativo tiene que ir antes del verbo. Si ya está {es nadie}, basta.", "Something negative must come before the verb. If {es nadie} is already there, that's enough.")),
    drills: [
      ["es", "No quiero ___, gracias.", "nada|algo|nadie", t("No quiero nada, gracias.", "I don't want anything, thanks."), t("Con no delante, nada detrás.", "With no in front, nada behind.")],
      ["es", "¿___ años tienes?", "Cuántos|Cuánto|Cuáles", t("¿Cuántos años tienes?", "How old are you?"), t("Cuánto concuerda con años.", "Cuánto agrees with años.")],
    ],
  },
  gustos: {
    riddle: riddle("es",
      t("{es Me gusta el pan}, {es me gustan los libros}. ¿Quién manda sobre el verbo?", "{es Me gusta el pan}, {es me gustan los libros}. Who's in charge of the verb?"),
      "la cosa que gusta=the thing that's liked|la persona=the person|nadie=nobody",
      t("Los libros te gustan a ti: ellos hacen la acción.", "The books please you: they do the acting.")),
    drills: [
      ["es", "Me ___ mucho los gatos.", "gustan|gusta|gusto", t("Me gustan mucho los gatos.", "I like cats a lot."), t("Los gatos son plural: gustan.", "Los gatos is plural: gustan.")],
      ["es", "A Luis le ___ bailar.", "gusta|gustan|gustar", t("A Luis le gusta bailar.", "Luis likes dancing."), t("Con infinitivo, singular.", "With an infinitive, singular.")],
    ],
  },
  numeros: {
    riddle: riddle("es",
      t("{es Doscientos}, {es trescientos}, {es cuatrocientos}. ¿Qué viene después?", "{es Doscientos}, {es trescientos}, {es cuatrocientos}. What comes next?"),
      "quinientos|cincocientos|cincuentos",
      t("Los cientos acaban en {es -cientos}, y {es quinientos} es el que se sale.", "The hundreds end in {es -cientos}, and {es quinientos} is the odd one out.")),
    drills: [
      ["es", "Tengo ___ años.", "veintiún|veintiuno|veinte uno", t("Tengo veintiún años.", "I'm twenty-one."), t("Uno pierde la o ante un nombre masculino.", "Uno loses its o before a masculine noun.")],
      ["es", "Hay ___ sillas.", "doscientas|doscientos|dos cientas", t("Hay doscientas sillas.", "There are two hundred chairs."), t("Los cientos concuerdan con el nombre.", "The hundreds agree with the noun.")],
    ],
  },
  pronombres: {
    riddle: riddle("es",
      t("{es Lo veo} es «lo veo a él». ¿Cómo dirás que la ves a ella?", "{es Lo veo} is “I see him”. How do you say you see her?"),
      "la veo|le veo|ella veo",
      t("{es Lo}, {es la}, {es los}, {es las}: el artículo con otra ropa.", "{es Lo}, {es la}, {es los}, {es las}: the article in different clothes.")),
    drills: [
      ["es", "¿María? ___ vi ayer.", "La|Le|Ella", t("¿María? La vi ayer.", "María? I saw her yesterday."), t("Complemento directo femenino: la.", "Feminine direct object: la.")],
      ["es", "___ escribo una carta a mi abuela.", "Le|La|Lo", t("Le escribo una carta a mi abuela.", "I'm writing my grandmother a letter."), t("A quién se la escribes: le.", "Who you're writing to: le.")],
    ],
  },
  preposiciones: {
    riddle: riddle("es",
      t("{es Lo hago por ti} y {es es para ti}. ¿Cuál mira a la causa y cuál al destino?", "{es Lo hago por ti} and {es es para ti}. Which looks at the cause and which at the destination?"),
      "por, la causa; para, el destino=por the cause, para the destination|al revés=the other way round|las dos a la causa=both the cause",
      t("{es Por} mira hacia atrás, al motivo. {es Para} mira hacia delante, a la meta.", "{es Por} looks back, at the reason. {es Para} looks ahead, at the goal.")),
    drills: [
      ["es", "Este regalo es ___ ti.", "para|por|a", t("Este regalo es para ti.", "This gift is for you."), t("Destino: para.", "Destination: para.")],
      ["es", "Vi ___ tu hermana en el mercado.", "a|en|con a", t("Vi a tu hermana en el mercado.", "I saw your sister at the market."), t("Ante una persona, el español pone a.", "Before a person, Spanish adds a.")],
    ],
  },
  pasado: {
    riddle: riddle("es",
      t("{es Hablo} y {es habló} solo se distinguen en una tilde. ¿Qué cambia?", "Only an accent separates {es hablo} from {es habló}. What changes?"),
      "la persona y el tiempo=the person and the tense|nada=nothing|solo el tono=only the tone",
      t("{es Hablo}, yo ahora; {es habló}, él ayer. La tilde es media frase.", "{es Hablo}, I speak now; {es habló}, he spoke yesterday. That accent is half a sentence.")),
    drills: [
      ["es", "Anoche ___ muy poco.", "dormí|duermo|dormía a", t("Anoche dormí muy poco.", "I slept very little last night."), t("Un hecho cerrado: pretérito.", "A finished event: simple past.")],
      ["es", "Ellos ___ una casa nueva.", "tuvieron|tenieron|tuveron", t("Ellos tuvieron una casa nueva.", "They had a new house."), t("Tener: tuve, tuviste, tuvo, tuvieron.", "Tener: tuve, tuviste, tuvo, tuvieron.")],
    ],
  },
  imperfecto: {
    riddle: riddle("es",
      t("{es Conocía a Ana} es que ya eran amigos. ¿Y {es conocí a Ana}?", "{es Conocía a Ana} means they were already friends. What about {es conocí a Ana}?"),
      "que ese día la vio por primera vez=that he met her that day|que la olvidó=that he forgot her|que la conocerá=that he will meet her",
      t("El imperfecto pinta; el pretérito pasa.", "The imperfect paints; the simple past happens.")),
    drills: [
      ["es", "Cuando ___ niño, vivía en el campo.", "era|fui|estaba", t("Cuando era niño, vivía en el campo.", "When I was a child, I lived in the country."), t("El fondo de la historia: era.", "The backdrop of the story: era.")],
      ["es", "Dormía cuando ___ el teléfono.", "sonó|sonaba|suena", t("Dormía cuando sonó el teléfono.", "I was asleep when the phone rang."), t("La acción que irrumpe: pretérito.", "The action that cuts in: simple past.")],
    ],
  },
  futuro: {
    riddle: riddle("es",
      t("{es Tener} hace {es tendré}. ¿Qué hará {es poner}?", "{es Tener} becomes {es tendré}. What does {es poner} become?"),
      "pondré|poneré|ponré",
      t("Se cae la vocal y entra una d para que no choquen n y r. {es Venir}, {es salir}: {es vendré}, {es saldré}.", "The vowel drops and a d steps in so n and r don't collide. {es Venir}, {es salir}: {es vendré}, {es saldré}.")),
    drills: [
      ["es", "El tren ___ a las ocho.", "saldrá|salirá|salará", t("El tren saldrá a las ocho.", "The train will leave at eight."), t("Salir: saldr-.", "Salir: saldr-.")],
      ["es", "Esta tarde ___ a estudiar.", "voy|iré de|vaya", t("Esta tarde voy a estudiar.", "I'm going to study this afternoon."), t("Al hablar: ir a + infinitivo.", "In speech: ir a + infinitive.")],
    ],
  },
  comparar: {
    riddle: riddle("es",
      t("{es Muy grande}, {es grandísimo}. ¿Cómo dirás «muy rico» en una palabra?", "{es Muy grande}, {es grandísimo}. How do you say “very rich” in one word?"),
      "riquísimo|ricísimo|ricoísimo",
      t("La c pasa a qu para seguir sonando igual. {es Largo} hace {es larguísimo}.", "The c turns into qu to keep its sound. {es Largo} becomes {es larguísimo}.")),
    drills: [
      ["es", "Ella es más alta ___ yo.", "que|de|como", t("Ella es más alta que yo.", "She's taller than me."), t("Más… que.", "Más… que.")],
      ["es", "Tengo ___ libros como tú.", "tantos|tanto|tan", t("Tengo tantos libros como tú.", "I have as many books as you."), t("Con un nombre, tanto concuerda.", "With a noun, tanto agrees.")],
    ],
  },
  ordenes: {
    riddle: riddle("es",
      t("{es Decir} da {es di}; {es hacer}, {es haz}; {es poner}, {es pon}. ¿Y {es salir}?", "{es Decir} gives {es di}; {es hacer}, {es haz}; {es poner}, {es pon}. What about {es salir}?"),
      "sal|sale|sali",
      t("Las órdenes que más se dan se han quedado en un golpe de voz.", "The commands people give most have been worn down to a single beat.")),
    drills: [
      ["es", "___ la puerta, por favor.", "Cierra|Cerra|Cierre tú", t("Cierra la puerta, por favor.", "Close the door, please."), t("Tú, afirmando: cierra.", "Tú, affirmative: cierra.")],
      ["es", "Señor, ___ aquí.", "siéntese|siéntate|sentarse", t("Señor, siéntese aquí.", "Sir, sit here."), t("Con usted, se: siéntese.", "With usted, se: siéntese.")],
    ],
  },
  subjuntivo: {
    riddle: riddle("es",
      t("{es Hablar}: {es hable}. {es Comer}: {es coma}. ¿Qué pasa con las vocales?", "{es Hablar}: {es hable}. {es Comer}: {es coma}. What happens to the vowels?"),
      "se intercambian=they swap|desaparecen=they disappear|se doblan=they double",
      t("Los de -ar toman la e y los demás toman la a. Es el mismo cambio en las cuatro lenguas.", "The -ar verbs take e and the rest take a. The other languages play the same trick.")),
    drills: [
      ["es", "Quiero que me ___.", "ayudes|ayudas|ayudar", t("Quiero que me ayudes.", "I want you to help me."), t("Querer que otro: subjuntivo.", "Wanting someone else to: subjunctive.")],
      ["es", "No creo que ___ verdad.", "sea|es|será que", t("No creo que sea verdad.", "I don't think it's true."), t("La duda pide subjuntivo.", "Doubt calls for the subjunctive.")],
    ],
  },
  condicion: {
    riddle: riddle("es",
      t("{es Si tengo tiempo, voy}. {es Si tuviera tiempo, iría}. ¿Cuál de los dos tiene más esperanza de ir?", "{es Si tengo tiempo, voy}. {es Si tuviera tiempo, iría}. Who's more hopeful of going?"),
      "el primero=the first|el segundo=the second|los dos igual=both the same",
      t("El presente deja la puerta abierta; {es tuviera} la da por cerrada.", "The present leaves the door open; {es tuviera} takes it as shut.")),
    drills: [
      ["es", "Si ___ rico, viajaría siempre.", "fuera|sería|soy", t("Si fuera rico, viajaría siempre.", "If I were rich, I'd travel all the time."), t("Lo imaginado: fuera, viajaría.", "Imagined: fuera, viajaría.")],
      ["es", "Si llueve, nos ___ en casa.", "quedamos|quedaríamos|quedáramos", t("Si llueve, nos quedamos en casa.", "If it rains, we're staying home."), t("Lo probable va en presente.", "Likely things stay in the present.")],
    ],
  },
  relativos: {
    riddle: riddle("es",
      t("El inglés dice {en the woman I talk to}. ¿Dónde pone el español ese «to»?", "English says {en the woman I talk to}. Where does Spanish put that “to”?"),
      "delante: con la que hablo=in front: con la que hablo|al final: que hablo con=at the end: que hablo con|lo quita=it drops it",
      t("La preposición nunca se queda colgando: {es la mujer con la que hablo}.", "Prepositions never dangle: {es la mujer con la que hablo}.")),
    drills: [
      ["es", "La casa en ___ vivo es vieja.", "la que|que la|quien", t("La casa en la que vivo es vieja.", "The house I live in is old."), t("Preposición + la que.", "Preposition + la que.")],
      ["es", "Es la calle ___ nací.", "donde|que|cual", t("Es la calle donde nací.", "It's the street where I was born."), t("Un lugar: donde.", "A place: donde.")],
    ],
  },
  yen: {
    riddle: riddle("es",
      t("Te preguntan si tienes hermanos. En francés dirían {fr j'en ai deux}. ¿Qué dices en español?", "Someone asks if you have siblings. In French you'd say {fr j'en ai deux}. What do you say in Spanish?"),
      "tengo dos|los tengo dos|tengo de ellos dos",
      t("El español deja el hueco vacío y nadie lo echa de menos.", "Spanish leaves the gap empty and nobody misses it.")),
    drills: [
      ["es", "¿El mercado? ___ mañana.", "Voy|Le voy|Lo voy", t("¿El mercado? Voy mañana.", "The market? I'm going tomorrow."), t("El lugar ya nombrado se calla.", "A place already named goes unsaid.")],
      ["es", "No hablemos ___.", "de eso|eso|lo", t("No hablemos de eso.", "Let's not talk about it."), t("Hablar de: de eso.", "Hablar de: de eso.")],
    ],
  },
};
