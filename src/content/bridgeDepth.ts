import type { Rich } from "../core/types";
import { t } from "./depth/kit";

/** Por qué ocurrió cada cambio, cómo usarlo y un truco para retenerlo. */
export const BRIDGE_DEPTH: Record<string, { more: Rich[]; memo: Rich }> = {
  ct: {
    more: [
      t("El grupo -ct- pide dos golpes seguidos, uno al fondo de la boca y otro en los dientes, y cada lengua buscó un atajo. El italiano se quedó con el segundo golpe, doble: {it notte}. El portugués y el francés ablandaron el primero hasta dejarlo en una i: {pt noite}, {fr nuit}. El español pasó por esa misma i y dio un paso más: la i mojó a la t y salió ch.",
        "The cluster -ct- calls for two taps in a row, one at the back of the mouth and one at the teeth, and each language found a shortcut. Italian kept the second tap, doubled: {it notte}. Portuguese and French softened the first one down to an i: {pt noite}, {fr nuit}. Spanish went through that same i and took one more step: the i softened the t into ch."),
      t("Úsalo al revés. Si ves {it tt} en una palabra italiana, prueba con ch: {it letto}, {es lecho}; {it tetto}, {es techo}; {it detto}, {es dicho}. El español guarda además la forma antigua en sus palabras cultas: {es noche} y {es nocturno}, {es leche} y {es lácteo}, {es ocho} y {es octavo}.",
        "Use it backwards. If you see {it tt} in an Italian word, try ch in Spanish: {it letto}, {es lecho}; {it tetto}, {es techo}; {it detto}, {es dicho}. English kept the old form in its learned words: {en nocturnal}, {en lactose}, {en October}, {en direct}."),
    ],
    memo: t("Una sola frase guarda la regla entera: {es ocho noches de leche}, {pt oito noites de leite}, {it otto notti di latte}, {fr huit nuits de lait}. Si la sabes de memoria en una lengua, puedes reconstruir las otras tres.",
      "One phrase holds the whole rule, “eight nights of milk”: {es ocho noches de leche}, {pt oito noites de leite}, {it otto notti di latte}, {fr huit nuits de lait}. Know it by heart in one language and you can rebuild the other three."),
  },
  pl: {
    more: [
      t("En el sur, la l de estos grupos se mojó y se volvió i. El italiano se paró ahí: {it pieno}, {it chiave}, {it fiamma}. El español lo fundió todo en ll y el portugués, en ch. El francés no movió nada: {fr plein}, {fr clé}, {fr flamme}.",
        "In the south, the l in these clusters turned soft and became an i. Italian stopped there: {it pieno}, {it chiave}, {it fiamma}. Spanish melted everything into ll and Portuguese into ch. French didn't move a thing: {fr plein}, {fr clé}, {fr flamme}."),
      t("El francés te dice cuál era el grupo original, y con él adivinas el italiano: {fr plein}, {it pieno}; {fr clé}, {it chiave}. En italiano la regla llega más lejos y alcanza palabras donde el español conservó la l: {es blanco}, {it bianco}; {es flor}, {it fiore}; {es plaza}, {it piazza}.",
        "French tells you what the original cluster was, and from it you can guess the Italian: {fr plein}, {it pieno}; {fr clé}, {it chiave}. In Italian the rule reaches further, into words where Spanish kept its l: {es blanco}, {it bianco}; {es flor}, {it fiore}; {es plaza}, {it piazza}."),
    ],
    memo: t("Escucha cómo cae la lluvia en cada lengua: {es llueve}, {pt chove}, {it piove}, {fr il pleut}. En portugués hace «sh», en italiano gotea «pio, pio» y en francés, «pl». El próximo día que llueva, di las cuatro mirando por la ventana.",
      "Listen to the rain fall in each language: {es llueve}, {pt chove}, {it piove}, {fr il pleut}. In Portuguese it goes “sh”, in Italian it drips “pyo, pyo”, and in French, “pl”. Next time it rains, say all four looking out of the window."),
  },
  f: {
    more: [
      t("En el norte de Castilla la f inicial se fue soltando hasta quedar en un soplo, y después en nada. Suele señalarse la influencia del vasco, que no tenía ese sonido, aunque se discute. Se escribió h y así quedó.",
        "In northern Castile the initial f loosened into a breath, and then into nothing. The influence of Basque, which lacked the sound, is often mentioned, though it's debated. It was written h, and h it stayed."),
      t("La f no se fue del todo: sigue en las palabras cultas del propio español. {es Hijo} y {es filial}, {es humo} y {es fumar}, {es hierro} y {es férreo}, {es hambre} y {es famélico}. Cuidado con las h que nunca fueron f, como {es hombre}, {es hora} y {es hospital}: en italiano desaparecen, {it uomo}, {it ora}, {it ospedale}.",
        "The f survives in English, which borrowed the learned forms: {es hijo} and {en filial}, {es humo} and {en fume}, {es hierro} and {en ferrous}, {es hambre} and {en famished}. Beware of h's that were never f's, such as {es hombre}, {es hora} and {es hospital}: in Italian they vanish, {it uomo}, {it ora}, {it ospedale}."),
    ],
    memo: t("Sopla. Cuando tengas una h española, sóplala como si fuera una f: {es harina}, {it farina}; {es hoja}, {pt folha}; {es hilo}, {fr fil}. Si al soplar aparece una palabra que te suena, había puente.",
      "Blow. When you meet a Spanish h, blow it as if it were an f: {es harina}, {it farina}; {es hoja}, {pt folha}; {es hilo}, {fr fil}. If a familiar word appears, there was a bridge."),
  },
  j: {
    more: [
      t("Dos grupos latinos distintos acabaron en el mismo sonido mojado, una l pegada al paladar. El portugués lo escribe {pt lh}; el italiano, {it gli}; el francés, {fr ill}, y ya lo ha convertido en una y. El español medieval también lo tuvo, pero siguió cambiando hasta la j de hoy.",
        "Two different Latin clusters ended up as the same soft sound, an l pressed against the palate. Portuguese writes it {pt lh}; Italian, {it gli}; French, {fr ill}, which has since become a y sound. Medieval Spanish had it too, but kept changing until it reached today's j."),
      t("El italiano es el único que distingue los dos orígenes: {it figlio} y {it foglia} por un lado, {it occhio}, {it vecchio} y {it orecchio} por otro. Los segundos son cosas pequeñas en latín, {la oculum}, {la auriculam}, y ese diminutivo dejó la cc.",
        "Italian is the only one that keeps the two origins apart: {it figlio} and {it foglia} on one side, {it occhio}, {it vecchio} and {it orecchio} on the other. The second group had a small extra syllable in Latin, {la oculum}, {la auriculam}, and that's what left the cc."),
    ],
    memo: t("Una frase con tres jotas: {es el ojo del hijo viejo}, {pt o olho do filho velho}, {it l'occhio del figlio vecchio}. Cada j es una {pt lh}. Cuéntalas con los dedos.",
      "A phrase with three j's, “the eye of the old son”: {es el ojo del hijo viejo}, {pt o olho do filho velho}, {it l'occhio del figlio vecchio}. Every j is a {pt lh}. Count them on your fingers."),
  },
  o: {
    more: [
      t("Era una o breve y abierta. Con el acento encima, el español la estiró hasta partirla: {es puerta}. Cuando el acento se muda a otra sílaba, la o vuelve: {es portero}. Míralo en {es fuego} y {es fogata}, {es cuerpo} y {es corporal}, {es nuevo} y {es novedad}.",
        "It was a short, open o. Under stress, Spanish stretched it until it split: {es puerta}. When the stress moves to another syllable, the o returns: {es portero}. English shows you the unsplit form: {en portal}, {en corporal}, {en novelty}, {en mortal}."),
      t("Por eso {es dormir} hace {es duermo} y {es poder} hace {es puedo}: es el mismo puente dentro de una conjugación. El portugués no parte nada, {pt posso}. El italiano parte solo si la sílaba acaba en vocal: {it fuoco}, {it nuovo}, pero {it porta}, {it corpo}.",
        "That's why {es dormir} gives {es duermo} and {es poder} gives {es puedo}: it's the same bridge inside a conjugation. Portuguese splits nothing, {pt posso}. Italian splits only when the syllable ends in a vowel: {it fuoco}, {it nuovo}, but {it porta}, {it corpo}."),
    ],
    memo: t("Del español al portugués, junta {es ue} en una sola {pt o}: {es puerta}, {pt porta}; {es muerte}, {pt morte}; {es fuerte}, {pt forte}. Haz el gesto de cerrar un acordeón. Del portugués al español, ábrelo.",
      "From Spanish to Portuguese, squeeze {es ue} into a single {pt o}: {es puerta}, {pt porta}; {es muerte}, {pt morte}; {es fuerte}, {pt forte}. Make the gesture of closing an accordion. From Portuguese to Spanish, open it."),
  },
  e: {
    more: [
      t("Es la gemela de la anterior, con la e. Bajo el acento se parte y sin él vuelve a ser una: {es tierra} y {es terreno}, {es diente} y {es dental}, {es siete} y {es setenta}, {es pienso} y {es pensar}.",
        "It's the twin of the previous one, with e. Under stress it splits, and without it it's whole again: {es tierra} and {es terreno}, {es diente} and {es dental}, {es siete} and {es setenta}. English has the whole form: {en terrain}, {en dental}, {en festive}."),
      t("El italiano parte solo si la sílaba queda abierta: {it pietra}, {it miele}, pero {it terra}, {it sette}. El francés sigue casi la misma idea: {fr miel}, {fr pied}, {fr hier}, pero {fr terre}, {fr sept}, {fr dent}.",
        "Italian splits only when the syllable is open: {it pietra}, {it miele}, but {it terra}, {it sette}. French follows nearly the same idea: {fr miel}, {fr pied}, {fr hier}, but {fr terre}, {fr sept}, {fr dent}."),
    ],
    memo: t("{es Siete piedras en la tierra}, {pt sete pedras na terra}, {it sette pietre nella terra}, {fr sept pierres dans la terre}. Lee solo las vocales en voz alta y oirás quién se parte y quién no.",
      "“Seven stones on the ground”: {es siete piedras en la tierra}, {pt sete pedras na terra}, {it sette pietre nella terra}, {fr sept pierres dans la terre}. Read just the vowels aloud and you'll hear who splits and who doesn't."),
  },
  ca: {
    more: [
      t("En el norte de Francia, la c se fue adelantando en la boca hasta sonar como la ch española, y más tarde se ablandó en el sonido de ahora. El inglés pidió la misma palabra prestada en los dos momentos: {en chief}, con el sonido antiguo, y {en chef}, con el nuevo.",
        "In northern France, the c moved forward in the mouth until it sounded like English ch, and later softened into today's sound. English borrowed the same word at both moments: {en chief}, with the old sound, and {en chef}, with the new one."),
      t("La vocal que venía detrás también se movió: {es cabra}, {fr chèvre}; {es caro}, {fr cher}; {es caballo}, {fr cheval}. Fíate de las consonantes, que son el esqueleto de la palabra, y perdona a las vocales.",
        "The vowel after it moved too: {es cabra}, {fr chèvre}; {es caro}, {fr cher}; {es caballo}, {fr cheval}. Trust the consonants, which are the word's skeleton, and forgive the vowels."),
    ],
    memo: t("{es El gato caro canta en el campo}, {it il gatto caro canta nel campo}, {fr le chat cher chante dans le champ}. Cuatro golpes duros que en francés son cuatro soplos. Dilo haciendo callar a alguien en cada {fr ch}.",
      "“The expensive cat sings in the field”: {es el gato caro canta en el campo}, {it il gatto caro canta nel campo}, {fr le chat cher chante dans le champ}. Four hard taps that become four hushes in French. Say it as if you were shushing someone at each {fr ch}."),
  },
  s: {
    more: [
      t("Arrancar con s y otra consonante cuesta si la lengua no está acostumbrada. Los hispanohablantes lo saben: dicen «estop» y «espray». Es un reflejo muy viejo, que ya asoma en inscripciones de época romana.",
        "Starting with s plus another consonant is hard if your tongue isn't used to it. That's why Spanish speakers say “estop” and “espray”. It's a very old reflex that already shows up in inscriptions from Roman times."),
      t("El francés hizo lo mismo y siglos después dejó caer la s. La {fr é} ocupa su sitio: {fr état}, {fr étude}, {fr épice}, {fr éponge}. Repón la s y aparecen {es estado}, {es estudio}, {es especia}, {es esponja}.",
        "French did the same and centuries later dropped the s. The {fr é} holds its place: {fr état}, {fr étude}, {fr épice}, {fr éponge}. Put the s back and English appears: {en state}, {en study}, {en spice}, {en sponge}."),
    ],
    memo: t("Tapa la {es e} y tienes italiano: {es escuela}, {it scuola}; {es estrella}, {it stella}. Tapa la {es s} y tienes francés: {es escuela}, {fr école}; {es estado}, {fr état}. Con un dedo pasas de una lengua a otra.",
      "Cover the {es e} and you get Italian: {es escuela}, {it scuola}; {es estrella}, {it stella}. Cover the {es s} and you get French: {es escuela}, {fr école}; {es estado}, {fr état}. One finger takes you from language to language."),
  },
  hat: {
    more: [
      t("En el siglo XVIII, la Academia Francesa generalizó el sombrero para señalar letras que ya nadie pronunciaba, y casi siempre era una s: {fr forêt}, {fr côte}, {fr île}. Es una lápida pequeña, puesta justo donde estaba la letra.",
        "In the 18th century, the French Academy spread the use of the hat to mark letters nobody pronounced any more, and it was nearly always an s: {fr forêt}, {fr côte}, {fr île}. It's a small gravestone, set right where the letter used to be."),
      t("El inglés se llevó muchas de estas palabras antes del cambio y todavía guarda la s: {en forest}, {en beast}, {en feast}, {en hospital}. Si sabes algo de inglés, tienes dos pistas en lugar de una.",
        "English took many of these words before the change and still keeps the s: {en forest}, {en beast}, {en feast}, {en hospital}. That makes English your best clue here."),
    ],
    memo: t("Cada vez que veas un sombrero, mete una s debajo con la imaginación: {fr fête}, {es fiesta}; {fr goût}, {es gusto}; {fr maître}, {es maestro}. Si no sale nada, como en {fr âge}, el sombrero era de adorno: sigue.",
      "Whenever you see a hat, slip an s under it: {fr fête}, {en feast}; {fr hôpital}, {en hospital}; {fr maître}, {en master}. If nothing turns up, as in {fr âge}, the hat was just for show: move on."),
  },
  n: {
    more: [
      t("El portugués aflojó las consonantes entre vocales más que el español, y la n y la l cayeron. De la l no quedó rastro: {pt céu}, {pt cor}, {pt voar}, {pt sair}. La n, antes de irse, dejó la vocal sonando por la nariz: {pt mão}, {pt lã}, {pt irmã}.",
        "Portuguese loosened consonants between vowels more than Spanish did, and n and l fell. The l left no trace: {pt céu}, {pt cor}, {pt voar}, {pt sair}. The n, before leaving, set the vowel ringing through the nose: {pt mão}, {pt lã}, {pt irmã}."),
      t("En algunas palabras también se apagó la nasal, {pt lua}, {pt areia}. En otras, junto a una i, se convirtió en {pt nh}: {pt vinho}, {pt farinha}, {pt moinho}. Si a una palabra portuguesa parece faltarle una letra, prueba primero con la n y después con la l.",
        "In some words the nasal faded too, {pt lua}, {pt areia}. In others, next to an i, it turned into {pt nh}: {pt vinho}, {pt farinha}, {pt moinho}. If a Portuguese word seems to be missing a letter, try n first and then l."),
    ],
    memo: t("Tápate la nariz y di {pt mão}. Si el sonido se atasca, lo estás haciendo bien: la n española se mudó ahí. Repite con {pt pão}, {pt irmã} y {pt leão}. Con {pt lua}, en cambio, no debe notarse nada.",
      "Pinch your nose and say {pt mão}. If the sound gets blocked, you're doing it right: that's where the n moved to. Repeat with {pt pão}, {pt irmã} and {pt leão}. With {pt lua}, on the other hand, you shouldn't feel anything."),
  },
  len: {
    more: [
      t("Es la ley del mínimo esfuerzo: entre dos vocales, la boca no quiere cerrarse del todo. En Italia casi no pasó. En la Península la consonante bajó un escalón, de t a d. En Francia bajó la escalera entera y a menudo desapareció.",
        "It's the law of least effort: between two vowels, the mouth doesn't want to close all the way. In Italy it hardly happened. In Iberia the consonant came down one step, from t to d. In France it went down the whole staircase and often vanished."),
      t("El español hablado sigue bajando: {es cansado} suena muchas veces «cansao». Y las palabras cultas guardan el piso de arriba, como {es vida} y {es vital}, {es lobo} y {es lupino}, {es saber} y {es sapiencia}.",
        "Spoken Spanish is still on its way down: {es cansado} often sounds like “cansao”. And English kept the top floor in its learned words: {en vital}, {en rotate}, {en monetary}."),
    ],
    memo: t("Baja la mano un escalón con cada lengua: {it vita}, {es vida}, {fr vie}. {it Ruota}, {es rueda}, {fr roue}. {it Seta}, {es seda}, {fr soie}. Cuando sepas en qué piso está una palabra, sabrás hacia dónde caen las otras.",
      "Lower your hand one step with each language: {it vita}, {es vida}, {fr vie}. {it Ruota}, {es rueda}, {fr roue}. {it Seta}, {es seda}, {fr soie}. Once you know which floor a word is on, you know which way the others fall."),
  },
  au: {
    more: [
      t("En {la aurum} se oían las dos vocales. En portugués siguen ahí, aunque la a se cerrara: {pt ouro}. El español y el italiano las fundieron en una, {es oro}, {it oro}, y el francés también, {fr or}.",
        "In {la aurum} you could hear both vowels. In Portuguese they're still there, though the a closed up: {pt ouro}. Spanish and Italian melted them into one, {es oro}, {it oro}, and so did French, {fr or}."),
      t("El español conserva la pareja en las palabras cultas: {es oro} y {es áureo}, {es toro} y {es tauro}, {es pobre} y {es paupérrimo}. Y el puente también conjuga: {es habló}, {pt falou}; {es llegó}, {pt chegou}.",
        "Learned words keep the pair: {es toro} and {en Taurus}, {es pobre} and {en pauper}, {es tesoro} and {en thesaurus}. And the bridge conjugates too: {es habló}, {pt falou}; {es llegó}, {pt chegou}."),
    ],
    memo: t("Un tesoro brasileño: {pt ouro}, {pt tesouro} y un {pt touro} que lo vigila. Donde brilla una o española, el portugués escribe {pt ou}. Al hablar, muchos brasileños dicen solo «o», así que la diferencia importa sobre todo al escribir.",
      "A Brazilian treasure: {pt ouro}, {pt tesouro} and a {pt touro} guarding it. Where a Spanish o shines, Portuguese writes {pt ou}. In speech many Brazilians just say “o”, so the difference matters mostly in writing."),
  },

  // ── Terminaciones ────────────────────────────────────────────────────────
  cion: {
    more: [t("Con cada palabra te llevas de regalo el género, el acento y el plural, porque nunca cambian: {es naciones}, {pt nações}, {it nazioni}, {fr nations}. Al oído, {fr -tion} suena «sión» e {it -zione}, «tsione».",
      "Each word comes with its gender, stress and plural thrown in, because they never change: {es naciones}, {pt nações}, {it nazioni}, {fr nations}. By ear, {fr -tion} sounds like “syon” and {it -zione} like “tsyoneh”.")],
    memo: t("Escribe diez palabras de tu trabajo o de tus estudios que acaben en {es -ción} y pásalas a las tres lenguas sin diccionario. Después compruébalas en el probador. Son treinta palabras tuyas, no de una lista.",
      "Write ten words from your work or studies that end in -tion and turn them into the other languages without a dictionary. Then check them in the tester. That's thirty words of your own, not from a list."),
  },
  sion: {
    more: [t("Muchas salen de verbos con d: {es decidir}, {es decisión}; {es expandir}, {es expansión}. La s viene del participio latino, y el italiano todavía la enseña: {it deciso}, {it decisione}; {it diviso}, {it divisione}.",
      "Many come from verbs with a d: {en decide}, {en decision}; {en expand}, {en expansion}. The s comes from the Latin participle, and Italian still shows it: {it deciso}, {it decisione}; {it diviso}, {it divisione}.")],
    memo: t("Participio con s, nombre con s. {it Deciso}, {it decisione}. El italiano te resuelve la ortografía de las cuatro.",
      "Participle with s, noun with s. {it Deciso}, {it decisione}. Italian settles the spelling for all four."),
  },
  dad: {
    more: [t("Viene de {la civitatem}, y cada lengua la fue gastando. El portugués conserva la e, {pt cidade}. El español la perdió, {es ciudad}. El italiano y el francés perdieron la cola entera y marcaron el corte con una tilde: {it libertà}, {fr liberté}.",
      "It comes from {la civitatem}, and each language wore it down. Portuguese keeps the e, {pt cidade}. Spanish lost it, {es ciudad}. Italian and French lost the whole tail and marked the cut with an accent: {it libertà}, {fr liberté}.")],
    memo: t("La tilde final es una cicatriz: ahí hubo una cola. {it Città}, {it libertà}, {it università}. Como ya está cortada, no admite plural: {it le città}.",
      "The final accent is a scar: there was a tail there. {it Città}, {it libertà}, {it università}. Since it's already been cut, it won't take a plural: {it le città}."),
  },
  mente: {
    more: [t("En latín era una expresión, «con mente tranquila», y como {la mente} es femenina, el adjetivo también: {es lentamente}, {fr lentement}. En español y en portugués, si van dos seguidos, solo el último lleva la terminación: {es lenta y claramente}, {pt lenta e claramente}.",
      "In Latin it was a phrase, “with a calm mind”, and since {la mente} is feminine, so is the adjective: {es lentamente}, {fr lentement}. In Spanish and Portuguese, when two come together, only the last takes the ending: {es lenta y claramente}, {pt lenta e claramente}.")],
    memo: t("Pon el adjetivo en femenino y añádele la mente: {fr heureuse}, {fr heureusement}; {it vera}, {it veramente}. Los franceses en {fr -ent} van por su cuenta: {fr récent}, {fr récemment}.",
      "Put the adjective in the feminine and add the mind: {fr heureuse}, {fr heureusement}; {it vera}, {it veramente}. French adjectives in {fr -ent} go their own way: {fr récent}, {fr récemment}."),
  },
  oso: {
    more: [t("Significa «lleno de»: {es famoso}, lleno de fama; {es peligroso}, lleno de peligro. En francés, {fr -eux} ya acaba en x y no cambia en plural: {fr un homme heureux}, {fr des hommes heureux}.",
      "It means “full of”: {es famoso}, full of fame; {es peligroso}, full of danger. In French, {fr -eux} already ends in x and doesn't change in the plural: {fr un homme heureux}, {fr des hommes heureux}.")],
    memo: t("Pregúntate de qué está lleno y tendrás la raíz: {es generoso}, {it generoso}, {fr généreux}; {es curioso}, {it curioso}, {fr curieux}.",
      "Ask what it's full of. English says -ous: {en nervous}, {en generous}, {en curious}; {it nervoso}, {it generoso}, {it curioso}; {fr nerveux}, {fr généreux}, {fr curieux}."),
  },
  ico: {
    more: [t("Son palabras griegas que pasaron por el latín y viajan casi sin equipaje. Lo que se mueve es el acento. En francés cae al final, {fr musique}, {fr typique}; en las otras tres va antes, {es música}, {pt música}, {it musica}.",
      "They're Greek words that came through Latin and travel light. What moves is the stress. In French it falls at the end, {fr musique}, {fr typique}; in the other three it comes earlier, {es música}, {pt música}, {it musica}.")],
    memo: t("Da un golpe con el pie en la sílaba fuerte: {es típico}, {pt típico}, {it tipico}, golpe al principio; {fr typique}, golpe al final. El cuerpo aprende el acento antes que la cabeza.",
      "Stamp your foot on the strong syllable: {es típico}, {pt típico}, {it tipico}, stamp at the start; {fr typique}, stamp at the end. Your body learns stress before your head does."),
  },
  ista: {
    more: [t("Sirve para oficios, ideas y aficiones, y no distingue hombre de mujer: {es el artista}, {es la artista}. El italiano recupera la diferencia en plural: {it i turisti}, {it le turiste}.",
      "It covers jobs, ideas and hobbies, and doesn't tell men from women: {es el artista}, {es la artista}. Italian brings the difference back in the plural: {it i turisti}, {it le turiste}.")],
    memo: t("Apréndelas con los dos artículos, como las dos caras de una moneda: {it il dentista}, {it la dentista}. El artículo hace todo el trabajo.",
      "Learn them with both articles, like two sides of a coin: {it il dentista}, {it la dentista}. The article does all the work."),
  },
  ismo: {
    more: [t("Donde hay un {es -ista} suele haber un {es -ismo}: {es turista}, {es turismo}; {es optimista}, {es optimismo}. Aprendes dos terminaciones por el precio de una.",
      "Where there's an {en -ist} there's usually an {en -ism}: {es turista}, {es turismo}; {es optimista}, {es optimismo}. You learn two endings for the price of one.")],
    memo: t("Son ideas con apellido, y las cuatro lenguas las ponen en masculino: {pt o turismo}, {it il turismo}, {fr le tourisme}.",
      "They're ideas with a surname, and all four languages make them masculine: {pt o turismo}, {it il turismo}, {fr le tourisme}."),
  },
  ario: {
    more: [t("En francés la i salta por encima de la r: {fr nécessaire}, {fr contraire}, {fr salaire}. Es el mismo salto de {fr histoire} y {fr gloire}. El portugués solo añade la tilde: {pt necessário}, {pt contrário}.",
      "In French the i jumps over the r: {fr nécessaire}, {fr contraire}, {fr salaire}. It's the same jump as in {fr histoire} and {fr gloire}. Portuguese just adds an accent: {pt necessário}, {pt contrário}.")],
    memo: t("Escribe {es ario} y mueve la i de sitio: {fr aire}. {es Aniversario}, {fr anniversaire}. {es Diccionario}, en cambio, se rebela: {fr dictionnaire}, con dos enes.",
      "Write {es ario} and move the i: {fr aire}. {es Aniversario} gives {fr anniversaire}, which means birthday as well."),
  },
  encia: {
    more: [t("Nombran cualidades y hacen pareja con adjetivos que ya conoces: {es paciente}, {es paciencia}; {es importante}, {es importancia}. El italiano escribe z y suena «ts»: {it pazienza}, {it importanza}.",
      "They name qualities and pair up with adjectives you already know: {en patient}, {en patience}; {en important}, {en importance}. Italian writes z and says “ts”: {it pazienza}, {it importanza}.")],
    memo: t("Guárdalas en pareja, adjetivo y nombre: {fr patient}, {fr patience}; {it paziente}, {it pazienza}; {pt paciente}, {pt paciência}. Quien tiene uno tiene el otro.",
      "Store them in pairs, adjective and noun: {fr patient}, {fr patience}; {it paziente}, {it pazienza}; {pt paciente}, {pt paciência}. If you have one, you have the other."),
  },
  ble: {
    more: [t("El latín {la possibilem} perdió la i del medio en español y en francés. El italiano la conserva, {it possibile}. El portugués cambió la terminación entera, y el plural es {pt -veis}: {pt possível}, {pt possíveis}.",
      "Latin {la possibilem} lost its middle i in Spanish and French. Italian keeps it, {it possibile}. Portuguese changed the whole ending, and its plural is {pt -veis}: {pt possível}, {pt possíveis}.")],
    memo: t("En portugués todas suben al mismo {pt nível}: {pt possível}, {pt terrível}, {pt incrível}. La palabra {pt nível}, que ya conoces como {es nivel}, te recuerda la terminación.",
      "In Portuguese they all reach the same level, {pt nível}: {pt possível}, {pt terrível}, {pt incrível}. The word for level gives you the ending."),
  },
  al: {
    more: [t("En singular casi no se distinguen, y en plural cada una enseña quién es: {es naturales}, {pt naturais}, {it naturali}. En francés, {fr -al} hace {fr -aux}, {fr nationaux}, y {fr -el} hace {fr -els}, {fr naturels}.",
      "In the singular they're nearly identical, and in the plural each shows who it is: {es naturales}, {pt naturais}, {it naturali}. In French, {fr -al} gives {fr -aux}, {fr nationaux}, and {fr -el} gives {fr -els}, {fr naturels}.")],
    memo: t("No hay regla para elegir entre {fr -al} y {fr -el}, así que memoriza un grupo y apuesta por {fr -al} en el resto: {fr naturel}, {fr personnel}, {fr culturel}, {fr professionnel}, {fr réel}.",
      "There's no rule for choosing between {fr -al} and {fr -el}, so memorize one group and bet on {fr -al} for the rest: {fr naturel}, {fr personnel}, {fr culturel}, {fr professionnel}, {fr réel}."),
  },
  ivo: {
    more: [t("En francés, la v que queda al final se endurece en f: {fr actif}. En cuanto lleva una e detrás, vuelve: {fr active}. Pasa igual con {fr neuf} y {fr neuve}, o {fr vif} y {fr vive}.",
      "In French, a v left at the end hardens into f: {fr actif}. As soon as an e follows, it returns: {fr active}. The same goes for {fr neuf} and {fr neuve}, or {fr vif} and {fr vive}.")],
    memo: t("La f y la v son el mismo gesto, una sin voz y otra con ella. Pon la mano en la garganta y di {fr actif}, {fr active}: solo vibra en femenino.",
      "F and v are the same gesture, one without voice and one with it. Put your hand on your throat and say {fr actif}, {fr active}: it only buzzes in the feminine."),
  },
  or: {
    more: [t("Aquí conviven dos familias. Personas que hacen algo: {es director}, {it direttore}, {fr directeur}. E ideas: {es valor}, {it valore}, {fr valeur}. Las mujeres de la primera suelen acabar en {it -trice}, {fr -trice}: {it attrice}, {fr actrice}, {es actriz}.",
      "Two families share this ending. People who do things: {es director}, {it direttore}, {fr directeur}. And ideas: {es valor}, {it valore}, {fr valeur}. Women in the first family usually end in {it -trice}, {fr -trice}: {it attrice}, {fr actrice}, {es actriz}.")],
    memo: t("En francés, pregúntate si lo puedes tocar. Un {fr directeur}, un {fr ordinateur}, un {fr ascenseur}: masculinos. La {fr valeur}, la {fr couleur}, la {fr peur}: femeninas. La {fr fleur} es la excepción bonita.",
      "In French, ask whether you can touch it. A {fr directeur}, an {fr ordinateur}, an {fr ascenseur}: masculine. {fr Valeur}, {fr couleur}, {fr peur}: feminine. {fr Fleur}, a flower, is the pretty exception."),
  },
  aje: {
    more: [t("Casi todas nacieron en Francia y viajaron al resto: {fr voyage}, {fr message}, {fr garage}. El portugués las trata como a {pt imagem}, en femenino: {pt a viagem}, {pt a mensagem}, {pt a garagem}.",
      "Nearly all of them were born in France and traveled to the rest: {fr voyage}, {fr message}, {fr garage}. Portuguese treats them like {pt imagem}, as feminine: {pt a viagem}, {pt a mensagem}, {pt a garagem}.")],
    memo: t("En portugués, si acaba en {pt -gem}, lleva {pt a}. Una frase las junta: {pt a mensagem sobre a viagem ficou na garagem}.",
      "In Portuguese, if it ends in {pt -gem}, it takes {pt a}. One sentence brings them together, “the message about the trip was left in the garage”: {pt a mensagem sobre a viagem ficou na garagem}."),
  },
  ura: {
    more: [t("Nombran el resultado de algo, o una cualidad. En francés la u es otro sonido: la lengua en posición de i y los labios en posición de u. {fr Nature}, {fr culture}, {fr aventure}.",
      "They name the result of something, or a quality. In French the u is a different sound: tongue placed for “ee”, lips placed for “oo”. {fr Nature}, {fr culture}, {fr aventure}.")],
    memo: t("Entrena la u francesa con palabras que ya entiendes. Di «i», no muevas la lengua y redondea los labios: {fr culture}. Si te sale «cultur» con u española, sonríe un poco más.",
      "Train the French u with words you already understand. Say “ee”, keep your tongue still and round your lips: {fr culture}. And {fr lecture} is reading, not a lecture."),
  },
  ia: {
    more: [t("En francés, la {es -ia} de {es historia} salta hacia delante: {fr histoire}. Si el acento va en la i, se queda y se escribe {fr -ie}: {es energía}, {fr énergie}. El italiano tiene los dos acentos y no los escribe: {it storia}, en la o; {it energia}, en la i.",
      "In French, the {es -ia} of {es historia} jumps forward: {fr histoire}. If the stress is on the i, it stays put and is written {fr -ie}: {es energía}, {fr énergie}. Italian has both stresses and writes neither: {it storia}, on the o; {it energia}, on the i.")],
    memo: t("Cuatro saltos iguales: {fr histoire}, {fr victoire}, {fr gloire}, {fr mémoire}. Léelas seguidas y la i cae siempre en el mismo sitio.",
      "Four identical jumps: {fr histoire}, {fr victoire}, {fr gloire}, {fr mémoire}. Read them in a row and the i always lands in the same spot."),
  },
  logia: {
    more: [t("Es el griego de los estudios. Todas son femeninas y el patrón apenas falla. Quien las estudia cambia más: {es biólogo}, {it biologo}, pero {fr biologiste}; {es psicólogo}, {it psicologo}, {fr psychologue}.",
      "This is the Greek of academic fields. They're all feminine and the pattern hardly ever fails. The people who study them vary more: {es biólogo}, {it biologo}, but {fr biologiste}; {es psicólogo}, {it psicologo}, {fr psychologue}.")],
    memo: t("Elige la que más te guste y apréndela en las cuatro; con ella tienes todas. {es Tecnología}, {pt tecnologia}, {it tecnologia}, {fr technologie}.",
      "Pick your favorite and learn it in all four; with it you have the rest. {es Tecnología}, {pt tecnologia}, {it tecnologia}, {fr technologie}."),
  },
  ente: {
    more: [t("En italiano el plural es en {it -i}: {it differente}, {it differenti}. En francés, la t calla en masculino y despierta en femenino, y el adverbio sale distinto: {fr récent}, {fr récente}, {fr récemment}.",
      "In Italian the plural is in {it -i}: {it differente}, {it differenti}. In French, the t is silent in the masculine and wakes up in the feminine, and the adverb is different: {fr récent}, {fr récente}, {fr récemment}.")],
    memo: t("En francés, {fr -ent} y {fr -ant} suenan igual, y muchos nativos dudan al escribir. Tú no: el español te dice la vocal. {es Diferente}, {fr différent}; {es importante}, {fr important}.",
      "In French, {fr -ent} and {fr -ant} sound the same, and many native speakers hesitate when writing. You needn't: English gives you the vowel. {en Different}, {fr différent}; {en important}, {fr important}."),
  },
  ante: {
    more: [t("Muchas eran una forma del verbo: {es cantante}, el que canta; {es habitante}, el que habita. El francés conserva el uso antiguo en {fr en chantant}, cantando.",
      "Many were once a verb form: {es cantante}, one who sings; {es habitante}, one who inhabits. French keeps the old use in {fr en chantant}, while singing.")],
    memo: t("Pregunta quién lo hace y sale solo: el que habita, {es habitante}, {it abitante}, {fr habitant}; el que ama, {es amante}, {it amante}, {fr amant}.",
      "Ask who does it and it appears: one who inhabits, {es habitante}, {it abitante}, {fr habitant}; one who loves, {es amante}, {it amante}, {fr amant}."),
  },
  ano: {
    more: [t("Sirve para gentes y cualidades. El francés se reparte: {fr romain}, {fr américain}, {fr mexicain}, pero con una i delante, {fr italien}, {fr colombien}, {fr brésilien}. En el portugués de todos los días la n cayó, {pt irmão}, {pt mão}; las palabras cultas la guardan, {pt humano}, {pt americano}.",
      "It covers peoples and qualities. French splits: {fr romain}, {fr américain}, {fr mexicain}, but after an i, {fr italien}, {fr colombien}, {fr brésilien}. In everyday Portuguese the n fell, {pt irmão}, {pt mão}; learned words keep it, {pt humano}, {pt americano}.")],
    memo: t("Empieza por tu propia nacionalidad en las cuatro lenguas y sigue con la de tres amigos. Son las palabras de este puente que de verdad vas a decir.",
      "Start with your own nationality in all four languages and go on to those of three friends. Those are the words on this bridge you'll actually say."),
  },
};
