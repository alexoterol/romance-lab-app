import type { Lang, Rich } from "../../core/types";

const k = (es: string, en: string): Rich => ({ es, en });

/**
 * Trucos por lengua. El de cada patrón (`memo`) suele hablar de una sola lengua;
 * aquí están los de las demás, para que en una lección de portugués no salga un truco de francés.
 */
export const TIPS: Record<string, Partial<Record<Lang, Rich>>> = {
  "genero.1": {
    pt: k("Fíate de la vocal: {pt -o} masculina, {pt -a} femenina, como en español. Y añade una pista que el español no tiene: todo lo que acaba en {pt -gem} es de {pt a}: {pt a viagem}, {pt a garagem}.", "Trust the vowel: {pt -o} masculine, {pt -a} feminine. And add one more clue: everything in {pt -gem} belongs to {pt a}: {pt a viagem}, {pt a garagem}."),
    it: k("La que no avisa es {it -e}: puede ser cualquiera de los dos. {it Il ponte}, {it la notte}. Esas, y solo esas, apréndelas siempre con el artículo pegado.", "The one that gives no warning is {it -e}: it can be either. {it Il ponte}, {it la notte}. Those, and only those, always need learning with the article attached."),
  },
  "genero.4": {
    it: k("En italiano no hay sorpresas: todos los {it -ore} son de {it il} o de {it l'}. {it Il colore}, {it il dolore}, {it l'amore}. La única trampa es {it il fiore}, que en las otras tres es femenina.", "No surprises in Italian: every {it -ore} takes {it il} or {it l'}. {it Il colore}, {it il dolore}, {it l'amore}. The only trap is {it il fiore}, feminine in the other three."),
    fr: k("Cierra los ojos y nombra lo que sientes: {fr la douleur}, {fr la chaleur}, {fr la peur}, {fr la couleur}. Todo lo que entra por los sentidos y acaba en {fr -eur} es de {fr la}.", "Close your eyes and name what you feel: {fr la douleur}, {fr la chaleur}, {fr la peur}, {fr la couleur}. Whatever comes in through the senses and ends in {fr -eur} takes {fr la}."),
  },
  "articulos.1": {
    pt: k("Toma los artículos españoles y quítales la l: {es lo}, {pt o}; {es la}, {pt a}; {es los}, {pt os}; {es las}, {pt as}. Son cuatro vocales, y las usarás en cada frase.", "Take the Spanish articles and remove the l: {es la}, {pt a}; {es los}, {pt os}; {es las}, {pt as}. Four little vowels, and you'll use them in every sentence."),
    fr: k("En francés, el oído manda: si dos vocales van a chocar, el artículo se encoge. {no la école} te haría tropezar, así que {fr l'école}. Dilo mal a propósito una vez y notarás el tropiezo.", "In French the ear decides: if two vowels are about to collide, the article shrinks. {no la école} would trip you up, so {fr l'école}. Say it wrong on purpose once and you'll feel the stumble."),
  },
  "articulos.2": {
    pt: k("Es siempre la misma suma: la letra de la preposición y la vocal del artículo. D con o, {pt do}; d con a, {pt da}; n con o, {pt no}; n con a, {pt na}. Cuatro sílabas que se cantan como un tambor: {pt do, da, no, na}.", "It's always the same sum: the preposition's letter plus the article's vowel. D and o, {pt do}; d and a, {pt da}; n and o, {pt no}; n and a, {pt na}. Four syllables you can drum: {pt do, da, no, na}."),
    fr: k("Solo se funden dos: {fr le} y {fr les}. {fr La} y {fr l'} no se dejan. Apréndelo como una pareja que cede, {fr du}, {fr des}, {fr au}, {fr aux}, y otra que no: {fr de la}, {fr à la}.", "Only two melt: {fr le} and {fr les}. {fr La} and {fr l'} refuse. Think of one pair that gives in, {fr du}, {fr des}, {fr au}, {fr aux}, and another that won't: {fr de la}, {fr à la}."),
  },
  "articulos.3": {
    it: k("{it Nel} lleva una n de «dentro» y {it sul}, una s de «sobre». Mete la mano en un vaso y di {it nel bicchiere}. Ponla encima de la mesa y di {it sul tavolo}.", "{it Nel} has the n of “in” and {it sul} the s of “surface”. Put your hand in a glass and say {it nel bicchiere}. Rest it on the table and say {it sul tavolo}."),
    fr: k("{fr Dans} tiene paredes: un vaso, una caja, una casa. {fr En} no las tiene: el invierno, la ciudad, un país. Si puedes tocar las paredes, {fr dans}.", "{fr Dans} has walls: a glass, a box, a house. {fr En} doesn't: winter, town, a country. If you can touch the walls, use {fr dans}."),
  },
  "articulos.4": {
    pt: k("Aquí el portugués te da vacaciones: {pt quero pão}, {pt bebo água}. Nada delante, igual que en español. Si te sale un {it del} o un {fr du}, es que se ha colado una hermana.", "Portuguese gives you the day off here: {pt quero pão}, {pt bebo água}. Nothing in front. If an Italian {it del} or a French {fr du} slips out, a sister has sneaked in."),
    it: k("Piensa en {it del pane} como «un poco de pan» y ponlo cuando quieras decir justo eso. Si no lo pones, nadie se entera: {it voglio pane} también es correcto.", "Think of {it del pane} as “some bread” and use it when you mean exactly that. Leave it out and nobody will notice: {it voglio pane} is fine too."),
  },
  "plurales.1": {
    pt: k("Con vocal, una s y ya está. La única que se disfraza es la m, que se vuelve n para poder sumar la s: {pt homem}, {pt homens}; {pt bom}, {pt bons}; {pt um}, {pt uns}.", "After a vowel, add s and you're done. The only one in disguise is m, which turns into n so the s can fit: {pt homem}, {pt homens}; {pt bom}, {pt bons}; {pt um}, {pt uns}."),
    fr: k("Aprende el nombre francés con {fr les}, no con {fr le}: {fr les chats}, {fr les amis}. Ahí es donde el plural se oye, y de paso ensayas el enlace.", "Practice French nouns with {fr les}, not only {fr le}: {fr les chats}, {fr les amis}. That's where the plural can be heard, and you rehearse the link at the same time."),
  },
  "plurales.2": {
    it: k("{it Leoni}, {it mani}, {it pani}: donde el portugués duda entre tres, el italiano pone {it -i} y sigue su camino. Ojo solo con {it la mano}, {it le mani}: acaba en o y es femenina.", "{it Leoni}, {it mani}, {it pani}: where Portuguese hesitates between three, Italian puts {it -i} and moves on. Just watch {it la mano}, {it le mani}: it ends in o and it's feminine."),
    fr: k("En francés estos plurales son una s muda y nada más: {fr lions}, {fr mains}, {fr pains}. Suenan igual que en singular, así que escucha el artículo: {fr le pain}, {fr les pains}.", "In French these plurals are a silent s and nothing else: {fr lions}, {fr mains}, {fr pains}. They sound just like the singular, so listen to the article: {fr le pain}, {fr les pains}."),
  },
  "plurales.3": {
    it: k("La l italiana nunca queda al final, siempre lleva una vocal detrás, y por eso el plural no da problemas: {it animale}, {it animali}; {it ospedale}, {it ospedali}.", "An Italian l is never left at the end, there's always a vowel behind it, so the plural is no trouble: {it animale}, {it animali}; {it ospedale}, {it ospedali}."),
  },
  "plurales.4": {
    pt: k("En portugués no hay rebeldes aquí, pero sí una sorpresa al oído: {pt ovo} tiene la o cerrada, y {pt ovos}, abierta. Lo mismo {pt olho}, {pt olhos}. Escúchalas por parejas.", "No rebels here in Portuguese, but there's a surprise for the ear: {pt ovo} has a closed o, and {pt ovos} an open one. The same with {pt olho}, {pt olhos}. Listen to them in pairs."),
    fr: k("{fr Un œil} mira solo; {fr des yeux} miran juntos y no se parecen en nada. Tócate un párpado y di la primera; tócate los dos y di la segunda.", "{fr Un œil} looks alone; {fr des yeux} look together and share nothing. Touch one eyelid and say the first; touch both and say the second."),
  },
  "ser.1": {
    pt: k("{pt Sou}, {pt estou}, {pt vou}, {pt dou}: cuatro verbos de cada día con el mismo final. En español son {es soy}, {es estoy}, {es voy}, {es doy}. Cambia una sola letra y los tienes todos.", "{pt Sou}, {pt estou}, {pt vou}, {pt dou}: I am, I am, I go, I give. Four everyday verbs with the same ending. Rhyme them and you'll have all four."),
  },
  "ser.2": {
    pt: k("Reparte así: tú estás, las cosas quietas se quedan. {pt Eu estou no banco}, pero {pt o banco fica na praça}. {pt Ficar} es también quedarse, y un edificio no hace otra cosa.", "Split it this way: you are, buildings stay. {pt Eu estou no banco}, but {pt o banco fica na praça}. {pt Ficar} also means to stay, and that's all a building ever does."),
    fr: k("Un verbo para todo, {fr être}, y una excepción que oirás cada mañana: la salud va andando. {fr Ça va ? Je vais bien}. En francés no estás bien, vas bien.", "One verb for everything, {fr être}, and one exception you'll hear every morning: health is on the move. {fr Ça va ? Je vais bien}. In French you don't feel fine, you go fine."),
  },
  "ser.3": {
    pt: k("Del español al portugués, quita la i: {es comiendo}, {pt comendo}; {es viviendo}, {pt vivendo}. Solo los verbos en {pt -ir} la recuperan: {pt dormindo}, {pt abrindo}.", "Go by the infinitive's vowel: {pt falar}, {pt falando}; {pt comer}, {pt comendo}; {pt dormir}, {pt dormindo}. Take off the r and add {pt -ndo}. It never fails."),
    it: k("{it Sto} y el gerundio, solo para lo que ocurre en este segundo. Si puedes señalarlo con el dedo, {it sto leggendo}. Si es una costumbre, {it leggo}.", "{it Sto} plus the gerund, only for what's happening this second. If you could point at it, {it sto leggendo}. If it's a habit, {it leggo}."),
  },
  "ser.4": {
    it: k("Une cada sensación a un gesto y dila en voz alta: mano en la barriga, {it ho fame}; mano en la garganta, {it ho sete}; bostezo, {it ho sonno}; escalofrío, {it ho freddo}.", "Tie each sensation to a gesture and say it aloud: hand on belly, {it ho fame}; hand on throat, {it ho sete}; a yawn, {it ho sonno}; a shiver, {it ho freddo}."),
    fr: k("{fr J'ai} abre todas las quejas: {fr j'ai faim}, {fr j'ai soif}, {fr j'ai froid}, {fr j'ai sommeil}, {fr j'ai peur}. Dilas seguidas con voz de niño cansado en un viaje largo.", "{fr J'ai} opens every complaint: {fr j'ai faim}, {fr j'ai soif}, {fr j'ai froid}, {fr j'ai sommeil}, {fr j'ai peur}. Say them in a row like a tired child on a long drive."),
  },
  "presente.1": {
    pt: k("Con {pt você}, {pt ele} y {pt a gente} usas la misma forma, así que en Brasil te bastan cuatro: {pt falo}, {pt fala}, {pt falamos}, {pt falam}. Apréndelas en ese orden, como una escalera.", "{pt Você}, {pt ele} and {pt a gente} share a form, so in Brazil four are enough: {pt falo}, {pt fala}, {pt falamos}, {pt falam}. Learn them in that order, like a staircase."),
  },
  "presente.3": {
    pt: k("En Brasil, {pt você} para casi todos y {pt o senhor}, {pt a senhora} para quien peina canas. En Portugal, cuando dudes, usa el nombre: {pt a Ana quer café?} Suena raro y es lo más amable.", "In Brazil, {pt você} for nearly everyone and {pt o senhor}, {pt a senhora} for your elders. In Portugal, when in doubt, use the person's name: {pt a Ana quer café?} It sounds odd and it's the kindest option."),
    fr: k("{fr Vous} con quien llamarías «señor» o «señora», {fr tu} con quien llamarías por su nombre. Y nunca des el paso tú: espera a oír {fr on peut se tutoyer}.", "{fr Vous} for anyone you'd call sir or madam, {fr tu} for anyone on first-name terms. And don't make the switch yourself: wait to hear {fr on peut se tutoyer}."),
  },
  "presente.4": {
    it: k("El italiano no se disfraza: nosotros es {it noi} y su verbo acaba siempre en {it -iamo}, en las tres familias: {it parliamo}, {it leggiamo}, {it dormiamo}. Es la terminación más fiable de la lengua.", "Italian doesn't dress up: we is {it noi} and its verb always ends in {it -iamo}, in all three families: {it parliamo}, {it leggiamo}, {it dormiamo}. It's the most reliable ending in the language."),
  },
  "adjetivos.1": {
    pt: k("Dos irregulares valen por todos, porque los dirás cada día: {pt bom}, {pt boa} y {pt mau}, {pt má}. Guárdalos en un saludo: {pt bom dia}, {pt boa noite}.", "Two irregulars cover most of your needs, because you'll say them daily: {pt bom}, {pt boa} and {pt mau}, {pt má}. Store them in a greeting: {pt bom dia}, {pt boa noite}."),
    it: k("Pregunta cómo acaba el adjetivo, no el nombre. En {it -o}, cuatro formas; en {it -e}, dos. {it Case rosse}, pero {it case verdi}: no hace falta que rimen.", "Ask how the adjective ends, not the noun. In {it -o}, four forms; in {it -e}, two. {it Case rosse}, but {it case verdi}: they don't have to rhyme."),
  },
  "adjetivos.2": {
    pt: k("Detrás es lo normal, y {pt grande} es la prueba: {pt um homem grande} es alto, {pt um grande homem} es admirable. Imagina una estatua: delante del nombre, el adjetivo se sube al pedestal.", "After the noun is normal, and {pt grande} proves it: {pt um homem grande} is tall, {pt um grande homem} is admirable. Picture a statue: before the noun, the adjective climbs on the pedestal."),
    it: k("{it Un vecchio amico} es de toda la vida; {it un amico vecchio} tiene años. Delante cuenta la historia; detrás, el carnet de identidad.", "{it Un vecchio amico} is a lifelong friend; {it un amico vecchio} is getting on in years. In front it tells the story; behind, it shows the ID card."),
  },
  "adjetivos.3": {
    pt: k("Señala siempre a la persona: {pt o meu}, el mío; {pt o seu}, el tuyo; {pt o dele}, el de él; {pt o dela}, el de ella. Con el dedo, la duda de {es su} desaparece.", "Always point at the person: {pt o meu}, mine; {pt o seu}, yours; {pt o dele}, his; {pt o dela}, hers. Portuguese puts the owner's gender on show, just like English."),
    fr: k("Son tres parejas con la misma música: {fr mon}, {fr ma}, {fr mes}; {fr ton}, {fr ta}, {fr tes}; {fr son}, {fr sa}, {fr ses}. Cambia la primera letra y el resto no se mueve.", "Three sets with one tune: {fr mon}, {fr ma}, {fr mes}; {fr ton}, {fr ta}, {fr tes}; {fr son}, {fr sa}, {fr ses}. Change the first letter and the rest stays put. And {fr son} is both his and her."),
  },
  "adjetivos.4": {
    pt: k("Al portugués no le molestan dos vocales juntas: {pt minha amiga}, {pt minha irmã}, {pt minha escola}. Una sola forma femenina para todo. Disfrútalo.", "Portuguese doesn't mind two vowels together: {pt minha amiga}, {pt minha irmã}, {pt minha escola}. One feminine form for everything. Enjoy it."),
    it: k("El italiano quita vocales en el artículo y deja en paz al posesivo: {it l'amica}, pero {it la mia amica}. En cuanto {it mia} se pone en medio, el artículo respira y recupera su a.", "Italian trims vowels in the article and leaves the possessive alone: {it l'amica}, but {it la mia amica}. As soon as {it mia} steps in between, the article gets its a back."),
  },
  "negar.1": {
    pt: k("{pt Não} es la respuesta y también la negación: {pt não, não falo}. Como en español. Dilo por la nariz, porque si te sale {pt no}, has dicho «en el».", "{pt Não} is both “no” and “not”: {pt não, não falo}. Say it through your nose, because if {pt no} comes out, you've said “in the”."),
    it: k("Dos palabras y dos trabajos: {it no} responde y {it non} niega. {it No, non parlo francese}. La n de más es la que se agarra al verbo.", "Two words for two jobs: {it no} answers and {it non} negates. {it No, non parlo francese}. The extra n is the one that grabs hold of the verb."),
  },
  "negar.3": {
    pt: k("Añade {pt né?} al final de cualquier frase y ya es una pregunta: {pt está frio, né?} Es la manera más rápida de empezar una conversación en Brasil.", "Add {pt né?} to the end of any sentence and it's a question: {pt está frio, né?} It's the fastest way to start a conversation in Brazil."),
    it: k("Solo cambia la melodía. Di {it vieni} como quien informa y luego {it vieni?} subiendo las cejas. Si las cejas suben, la voz las sigue.", "Only the melody changes. Say {it vieni} as if you were reporting a fact, then {it vieni?} raising your eyebrows. If the eyebrows go up, the voice follows."),
  },
  "negar.4": {
    pt: k("La mayoría son las españolas con otro sombrero: {pt quem}, {pt onde}, {pt quando}, {pt como}, {pt quanto}. La única que añade una pieza es {pt o que}.", "Learn them as a reporter's list: {pt quem}, {pt onde}, {pt quando}, {pt como}, {pt quanto}, {pt por que}. Only “what” has an extra piece: {pt o que}."),
  },
  "gustos.1": {
    it: k("Mira a quién mira el verbo. {it Mi piace il gelato}: un helado. {it Mi piacciono i gelati}: varios. Funciona igual que {es me gusta} y {es me gustan}, hasta en el orden.", "Watch what the verb is looking at. {it Mi piace il gelato}: one ice cream. {it Mi piacciono i gelati}: several. The ice cream does the pleasing; you just receive it."),
    fr: k("En francés tú haces el trabajo: {fr j'aime le café}. Y el artículo no se cae nunca, porque te gusta todo el café del mundo: {fr j'aime les chats}, {fr j'aime la pluie}.", "In French you do the work, just as in English: {fr j'aime le café}. But the article never drops, because you like all the coffee in the world: {fr j'aime les chats}, {fr j'aime la pluie}."),
  },
  "gustos.2": {
    pt: k("Al hablar en Brasil, {pt tem} sirve para casi todo: {pt tem café}, {pt tem gente}, {pt não tem problema}. Quédate con la última: la oirás diez veces al día.", "In spoken Brazilian, {pt tem} does nearly everything: {pt tem café}, {pt tem gente}, {pt não tem problema}. Keep the last one, no problem: you'll hear it ten times a day."),
  },
  "gustos.4": {
    pt: k("Tres distancias y tres lugares: {pt aqui}, {pt aí}, {pt ali}. {pt Isto aqui}, {pt isso aí}, {pt aquilo ali}. Dilas señalando, como quien reparte cartas.", "Three distances and three places: {pt aqui}, {pt aí}, {pt ali}. {pt Isto aqui}, {pt isso aí}, {pt aquilo ali}. Say them while pointing, as if you were dealing cards."),
    fr: k("{fr Ça} lo arregla todo cuando no sabes el nombre: señala y di {fr ça}. {fr C'est quoi, ça ?} es la pregunta que más vocabulario te va a dar.", "{fr Ça} fixes everything when you don't know the word: point and say {fr ça}. {fr C'est quoi, ça ?} is the question that will bring you the most vocabulary."),
  },
  "numeros.2": {
    pt: k("Hasta el 999, el portugués no se salta ni una y: {pt setenta e cinco}, {pt cento e vinte e um}. Cuenta en voz alta y marca cada {pt e} con una palmada.", "Up to 999, Portuguese never skips an “and”: {pt setenta e cinco}, {pt cento e vinte e um}. Count aloud and clap on every {pt e}."),
    it: k("Piensa en trenes sin espacio entre vagones: {it settantacinque}, {it centoventuno}. Al chocar dos vocales, la primera se cae: {it venti} y {it uno}, {it ventuno}.", "Think of trains with no gap between the cars: {it settantacinque}, {it centoventuno}. When two vowels crash, the first falls off: {it venti} and {it uno}, {it ventuno}."),
  },
  "numeros.4": {
    it: k("Son los días en español con una luz al final: {it lunedì}, {it martedì}, {it mercoledì}, {it giovedì}, {it venerdì}. Esa {it dì} es «día», y el acento cae siempre en ella.", "{it Lunedì}, {it martedì}, {it mercoledì}, {it giovedì}, {it venerdì}: that final {it dì} means day, and the stress always lands on it. Hit it like a doorbell."),
    fr: k("Seis días acaban en {fr di}, y uno empieza por él: {fr lundi}, {fr mardi}, {fr mercredi}, {fr jeudi}, {fr vendredi}, {fr samedi}, y después {fr dimanche}. El domingo todo va al revés.", "Six days end in {fr di}, and one starts with it: {fr lundi}, {fr mardi}, {fr mercredi}, {fr jeudi}, {fr vendredi}, {fr samedi}, and then {fr dimanche}. On Sunday everything's back to front."),
  },
  "pronombres.1": {
    pt: k("En Brasil, delante y sin pensar: {pt te amo}, {pt me espera}, {pt me liga}. Si lees {pt amo-te}, con guion, quien escribe es de Portugal o es poeta.", "In Brazil, in front and without thinking: {pt te amo}, {pt me espera}, {pt me liga}. If you read {pt amo-te}, with a hyphen, the writer is Portuguese or a poet."),
    fr: k("Los pronombres franceses se agarran al verbo como una mochila, y nada los separa, ni la negación: {fr je ne t'aime pas}. Lo primero que toca al verbo es siempre el pronombre.", "French pronouns cling to the verb like a backpack, and nothing comes between them, not even the negative: {fr je ne t'aime pas}. The first thing touching the verb is always the pronoun."),
  },
  "pronombres.3": {
    pt: k("La r se cae y deja un sombrero o una tilde donde estaba: {pt comprar}, {pt comprá-lo}; {pt vender}, {pt vendê-lo}; {pt abrir}, {pt abri-lo}. Esto es para escribir. Al hablar, {pt quero comprar} y listo.", "The r falls and leaves an accent where it stood: {pt comprar}, {pt comprá-lo}; {pt vender}, {pt vendê-lo}; {pt abrir}, {pt abri-lo}. That's for writing. In speech, {pt quero comprar} will do."),
  },
  "pronombres.4": {
    pt: k("El portugués hablado no junta dos pronombres nunca. Uno delante y {pt isso} detrás: {pt me dá isso}, {pt te conto isso}. Es la solución más cómoda de las cuatro lenguas.", "Spoken Portuguese never stacks two pronouns. One in front and {pt isso} behind: {pt me dá isso}, {pt te conto isso}. It's the most comfortable solution of the four."),
    it: k("Cuando dos pronombres se juntan, la i se abre en e para hacer sitio: {it mi}, {it me lo}; {it ti}, {it te lo}; {it ci}, {it ce lo}. Di «mi, me; ti, te; ci, ce» como una canción de infancia.", "When two pronouns meet, the i opens into an e to make room: {it mi}, {it me lo}; {it ti}, {it te lo}; {it ci}, {it ce lo}. Chant them like a nursery rhyme."),
  },
  "preposiciones.1": {
    pt: k("{pt Para} si te quedas, {pt a} si vuelves: {pt vou para casa}, {pt vou ao mercado}. Muchos brasileños no hacen la diferencia, pero te ayuda a elegir cuando dudas.", "{pt Para} if you're staying, {pt a} if you're coming back: {pt vou para casa}, {pt vou ao mercado}. Many Brazilians don't make the distinction, but it helps you choose when in doubt."),
    fr: k("Una puerta, {fr chez}; un punto en el mapa, {fr à}. Si detrás hay una persona, {fr chez}: {fr chez Marie}, {fr chez le médecin}. Nunca {fr à}.", "A front door, {fr chez}; a dot on the map, {fr à}. If a person comes next, use {fr chez}: {fr chez Marie}, {fr chez le médecin}. Never {fr à}."),
  },
  "preposiciones.2": {
    pt: k("Aprende cada país con su artículo, como a una persona con su apellido: {pt o Brasil}, {pt a Itália}, {pt o Equador}, {pt os Estados Unidos}. Los que van sin él son pocos, y el primero es {pt Portugal}.", "Learn each country with its article, like a person with a title: {pt o Brasil}, {pt a Itália}, {pt o Equador}, {pt os Estados Unidos}. Few go without, and the first of them is {pt Portugal}."),
    it: k("Cuanto más pequeño el lugar, más pequeña la preposición: ciudad, {it a}, una letra; país, {it in}, dos. {it Vivo a Roma, in Italia}.", "The smaller the place, the smaller the preposition: city, {it a}, one letter; country, {it in}, two. {it Vivo a Roma, in Italia}."),
  },
  "preposiciones.3": {
    pt: k("La pregunta es {pt como você vai?}, y la respuesta empieza siempre por {pt de}: {pt de carro}, {pt de trem}, {pt de avião}. Solo tus pies y el caballo piden otra: {pt a pé}, {pt a cavalo}.", "The question is {pt como você vai?}, and the answer always starts with {pt de}: {pt de carro}, {pt de trem}, {pt de avião}. Only your feet and a horse want something else: {pt a pé}, {pt a cavalo}."),
    it: k("Con motor o con pedales, {it in}: {it in treno}, {it in macchina}, {it in bicicletta}. Con patas o con piernas, {it a}: {it a cavallo}, {it a piedi}.", "With an engine or pedals, {it in}: {it in treno}, {it in macchina}, {it in bicicletta}. With legs, yours or a horse's, {it a}: {it a cavallo}, {it a piedi}."),
  },
  "preposiciones.4": {
    pt: k("Una frase guarda las dos: {pt obrigado por tudo, isto é para você}. Lo de atrás, {pt por}; lo que entregas, {pt para}. Dila la próxima vez que lleves un regalo.", "One sentence holds both: {pt obrigado por tudo, isto é para você}. What's behind you takes {pt por}; what you're handing over takes {pt para}. Say it next time you bring a present."),
    it: k("Una sola palabra para dos ideas, así que no elijas: {it per te}, {it per imparare}, {it grazie per tutto}. Reserva {it da} para quien lo hizo: {it fatto da me}.", "One word for both ideas, so there's no choosing: {it per te}, {it per imparare}, {it grazie per tutto}. Save {it da} for whoever made it: {it fatto da me}."),
  },
  "pasado.1": {
    pt: k("Un solo verbo, sin auxiliar. Piensa en el final como en una firma: {pt -ei}, lo hice yo; {pt -ou}, lo hizo otro; {pt -aram}, lo hicieron ellos. {pt Falei}, {pt falou}, {pt falaram}.", "A single verb, no auxiliary. Think of the ending as a signature: {pt -ei}, I did it; {pt -ou}, someone else did; {pt -aram}, they did. {pt Falei}, {pt falou}, {pt falaram}."),
  },
  "pasado.2": {
    pt: k("El portugués no tiene este problema: {pt cheguei}, {pt nasci}, {pt fiquei}, {pt saí}. Un verbo y punto. Si te oyes buscar un auxiliar, es que se ha colado el italiano.", "Portuguese doesn't have this problem: {pt cheguei}, {pt nasci}, {pt fiquei}, {pt saí}. One verb and that's it. If you catch yourself looking for an auxiliary, Italian has sneaked in."),
    it: k("Pregúntate si al acabar estás en otro sitio o eres otra persona. {it Sono andato}, {it sono nato}, {it sono cresciuto}: sí. {it Ho dormito}, {it ho mangiato}: no.", "Ask whether you ended up somewhere else, or someone else. {it Sono andato}, {it sono nato}, {it sono cresciuto}: yes. {it Ho dormito}, {it ho mangiato}: no."),
  },
  "pasado.3": {
    pt: k("Aquí los participios sirven sobre todo de adjetivo: {pt a porta está aberta}, {pt o trabalho está feito}. Aprende los raros pegados a algo que veas: puerta {pt aberta}, carta {pt escrita}, mesa {pt posta}.", "Here participles work mostly as adjectives: {pt a porta está aberta}, {pt o trabalho está feito}. Learn the odd ones stuck to something you can see: an open door, {pt aberta}; a written letter, {pt escrita}."),
  },
  "pasado.4": {
    it: k("En italiano, el equivalente es siempre el mismo molde: {it ho} y el participio. {it Ho avuto}, {it ho fatto}, {it ho detto}, {it ho potuto}. El verbo irregular ya no se conjuga: solo hay que saber una palabra.", "In Italian it's always the same mold: {it ho} plus the participle. {it Ho avuto}, {it ho fatto}, {it ho detto}, {it ho potuto}. The irregular verb is no longer conjugated: there's just one word to know."),
    fr: k("Cinco participios cortísimos que valen oro: {fr eu}, {fr fait}, {fr dit}, {fr pu}, {fr mis}. Ponles {fr j'ai} delante y ya has contado medio día.", "Five tiny participles worth their weight in gold: {fr eu}, {fr fait}, {fr dit}, {fr pu}, {fr mis}. Put {fr j'ai} in front and you've told half your day."),
  },
  "imperfecto.1": {
    pt: k("Dos finales para todo: {pt -ava} con los verbos en {pt -ar}, {pt -ia} con los demás. {pt Eu falava}, {pt eu comia}, {pt eu dormia}. Di «ava, ia» como quien suspira por los viejos tiempos.", "Two endings for everything: {pt -ava} with {pt -ar} verbs, {pt -ia} with the rest. {pt Eu falava}, {pt eu comia}, {pt eu dormia}. Say “ava, ia” like someone sighing for the old days."),
  },
  "imperfecto.2": {
    pt: k("Tres irregulares y los tres con {pt nh}: {pt tinha}, {pt vinha}, {pt punha}. El cuarto es {pt era}, el de los cuentos: {pt era uma vez um rei que tinha três filhas}. Dos de cuatro en una frase.", "Three irregulars, all with {pt nh}: {pt tinha}, {pt vinha}, {pt punha}. The fourth is {pt era}, from fairy tales, “once there was a king who had three daughters”: {pt era uma vez um rei que tinha três filhas}. Two out of four in one sentence."),
    fr: k("{fr C'était} vale para todo lo que recuerdes: {fr c'était bon}, {fr c'était beau}, {fr c'était loin}. Una palabra y ya estás contando tus vacaciones.", "{fr C'était} works for anything you remember: {fr c'était bon}, {fr c'était beau}, {fr c'était loin}. One word and you're already telling people about your vacation."),
  },
  "futuro.1": {
    it: k("Presente y una palabra de tiempo: {it domani parto}, {it stasera mangiamo fuori}. Si lo traduces con ir, {it vado a mangiare}, has dicho que te levantas y te vas al comedor.", "Present plus a time word: {it domani parto}, {it stasera mangiamo fuori}. Translate it with “going to”, {it vado a mangiare}, and you've said you're getting up and heading to the table."),
    fr: k("Dos flechas con verbos de movimiento: {fr je vais manger}, voy hacia ello; {fr je viens de manger}, vengo de ello. Futuro y pasado cercanos, con ir y venir.", "Two arrows made of motion verbs: {fr je vais manger}, I'm heading for it; {fr je viens de manger}, I'm coming from it. Near future and near past, coming and going."),
  },
  "futuro.2": {
    pt: k("Al hablar casi no lo necesitas, porque usas {pt vou}. Pero lo oirás en promesas, canciones y noticias: {pt falarei}, {pt será}, {pt voltarei}. Si eres hispanohablante, solo cambia yo: {es -é}, {pt -ei}.", "In speech you hardly need it, because you'll use {pt vou}. But you'll hear it in promises, songs and the news: {pt falarei}, {pt será}, {pt voltarei}. The “I” ending, {pt -ei}, is the one from {pt sei}, I know."),
    it: k("El acento final es el sello del futuro: {it parlerò}, {it parlerà}. Golpéalo al decirlo. Sin ese golpe, {it parlo} es hoy; con él, {it parlerò} es mañana.", "The final stress is the future's stamp: {it parlerò}, {it parlerà}. Hit it as you say it. Without that beat, {it parlo} is today; with it, {it parlerò} is tomorrow."),
  },
  "futuro.3": {
    pt: k("Es el imperfecto de los verbos en {pt -er} subido al infinitivo: {pt falar} y {pt ia}, {pt falaria}. Vale para todos, y al hablar puedes cambiarlo por {pt ia falar}.", "It's {pt ia} riding on the infinitive: {pt falar} and {pt ia}, {pt falaria}. It works for every verb, and in speech you can swap it for {pt ia falar}."),
    fr: k("Una s de sueño separa la promesa del deseo: {fr je parlerai}, lo haré; {fr je parlerais}, lo haría. Aprende {fr j'aimerais} primero: es la que más usarás.", "An s, for “suppose”, separates the promise from the wish: {fr je parlerai}, I will; {fr je parlerais}, I would. Learn {fr j'aimerais} first: it's the one you'll use most."),
  },
  "futuro.4": {
    pt: k("Tres verbos pierden el {pt ze} de en medio: {pt fazer}, {pt farei}; {pt dizer}, {pt direi}; {pt trazer}, {pt trarei}. Hacer, decir y traer: imagina que llevan prisa y dejan caer la z.", "Three verbs drop the {pt ze} in the middle: {pt fazer}, {pt farei}; {pt dizer}, {pt direi}; {pt trazer}, {pt trarei}. Do, say and bring: imagine them in such a hurry that the z falls out."),
  },
  "comparar.1": {
    pt: k("{pt Do que} te salva siempre: detrás de {pt mais} y de {pt menos}, dilo entero, {pt mais alto do que eu}. Quitar {pt do} es correcto; ponerlo nunca es un error.", "{pt Do que} always saves you: after {pt mais} and {pt menos}, say it in full, {pt mais alto do que eu}. Dropping the {pt do} is fine; keeping it is never wrong."),
    fr: k("Un solo molde y tres palabras: {fr plus grand que}, {fr moins grand que}, {fr aussi grand que}. Más, menos, igual, y detrás siempre {fr que}.", "One mold and three words: {fr plus grand que}, {fr moins grand que}, {fr aussi grand que}. More, less, equal, and always {fr que} behind."),
  },
  "comparar.3": {
    pt: k("Los cuatro acaban en r: {pt melhor}, {pt pior}, {pt maior}, {pt menor}. Dos opuestos y otros dos opuestos. Di {pt melhor ou pior}, {pt maior ou menor} como si pesaras fruta.", "All four end in r: {pt melhor}, {pt pior}, {pt maior}, {pt menor}. Two opposites and two more. Say {pt melhor ou pior}, {pt maior ou menor} as if you were weighing fruit."),
  },
  "comparar.4": {
    fr: k("En lugar de alargar el adjetivo, sube escalones delante: {fr assez bon}, {fr bon}, {fr très bon}, {fr vraiment bon}. Puntúa así cada cosa que comas esta semana.", "Instead of stretching the adjective, climb steps in front of it: {fr assez bon}, {fr bon}, {fr très bon}, {fr vraiment bon}. Rate everything you eat this week that way."),
  },
  "ordenes.1": {
    pt: k("Para un amigo brasileño, usa la forma de él: {pt ele fala}, {pt fala!}; {pt ele vem}, {pt vem!} Si la situación es formal, cruza la vocal: {pt fale}, {pt venha}.", "For a Brazilian friend, use the “he” form: {pt ele fala}, {pt fala!}; {pt ele vem}, {pt vem!} If it's formal, cross the vowel: {pt fale}, {pt venha}."),
    fr: k("Toma la frase con {fr tu} y bórrale el pronombre: {fr tu viens}, {fr viens !}; {fr tu fais}, {fr fais !} Con los verbos en {fr -er}, la s se va con él: {fr tu manges}, {fr mange !}", "Take the {fr tu} sentence and erase the pronoun: {fr tu viens}, {fr viens !}; {fr tu fais}, {fr fais !} With {fr -er} verbs, the s leaves with it: {fr tu manges}, {fr mange !}"),
  },
  "ordenes.2": {
    pt: k("La vocal se cruza igual que en español: {es no hables}, {pt não fale}; {es no comas}, {pt não coma}. Quita la s española y ya casi está.", "The vowel crosses over: {pt fala}, {pt não fale}; {pt come}, {pt não coma}. A verbs take e, e verbs take a. They swap coats to say no."),
    fr: k("Pon el pan al sándwich y no toques el relleno: {fr parle}, {fr ne parle pas}; {fr viens}, {fr ne viens pas}. Es la negación más fácil de las cuatro.", "Put the bread around the sandwich and leave the filling alone: {fr parle}, {fr ne parle pas}; {fr viens}, {fr ne viens pas}. It's the easiest negative of the four."),
  },
  "ordenes.3": {
    pt: k("{pt Vamos} y cualquier infinitivo: {pt vamos comer}, {pt vamos ver}, {pt vamos embora}. Con esa palabra ya puedes proponer cualquier plan.", "{pt Vamos} and any infinitive: {pt vamos comer}, {pt vamos ver}, {pt vamos embora}. With that one word you can suggest any plan."),
    fr: k("Casi todas acaban en {fr -ez}, que suena «e»: {fr entrez}, {fr attendez}, {fr écoutez}. Dos se escapan, y son las que más oirás: {fr dites} y {fr faites}.", "Nearly all of them end in {fr -ez}, which sounds like “ay”: {fr entrez}, {fr attendez}, {fr écoutez}. Two escape, and you'll hear them most: {fr dites} and {fr faites}."),
  },
  "subjuntivo.1": {
    fr: k("Casi siempre suena igual que el presente: {fr il parle}, {fr qu'il parle}. Memoriza solo los que cambian, en grupo de tres: {fr soit}, {fr ait}, {fr fasse}. Ser, tener, hacer.", "It nearly always sounds the same as the present: {fr il parle}, {fr qu'il parle}. Memorize only the ones that change, in a set of three: {fr soit}, {fr ait}, {fr fasse}. Be, have, do."),
  },
  "subjuntivo.3": {
    it: k("El italiano lo pone fácil: si es futuro, futuro. {it Quando arriverai}, {it quando avrò tempo}. Al hablar, hasta el presente vale: {it quando arrivi, chiamami}.", "Italian keeps it simple: if it's future, use the future. {it Quando arriverai}, {it quando avrò tempo}. In speech even the present will do: {it quando arrivi, chiamami}."),
    fr: k("{fr Quand} mira al reloj y el reloj marca el futuro: {fr quand tu arriveras}, {fr quand j'aurai le temps}. {fr Si} no tiene reloj y se queda en presente: {fr si tu arrives}.", "{fr Quand} looks at the clock, and the clock says future: {fr quand tu arriveras}, {fr quand j'aurai le temps}. {fr Si} has no clock and stays in the present: {fr si tu arrives}."),
  },
  "subjuntivo.4": {
    pt: k("Empieza por la más corta, {pt tomara que}, «ojalá»: {pt tomara que chova}, {pt tomara que ele venha}. Es muy brasileña, y detrás siempre va subjuntivo.", "Start with the shortest, {pt tomara que}, “I hope”: {pt tomara que chova}, {pt tomara que ele venha}. It's very Brazilian, and the subjunctive always follows."),
    it: k("{it Bisogna} no cambia nunca y pide subjuntivo si nombras a alguien: {it bisogna che tu venga}. Si te cuesta, esquívalo como los italianos: {it devi venire}.", "{it Bisogna} never changes and takes the subjunctive if you name someone: {it bisogna che tu venga}. If that's hard, dodge it the way Italians do: {it devi venire}."),
  },
  "condicion.1": {
    pt: k("Detrás de {pt se}, mira al futuro con {pt for}, {pt tiver}, {pt puder}, {pt quiser}. La oirás en cada invitación: {pt se você quiser}. Apréndela como un «por favor».", "After {pt se}, look ahead with {pt for}, {pt tiver}, {pt puder}, {pt quiser}. You'll hear it in every invitation: {pt se você quiser}, if you like. Learn it as a kind of “please”."),
    it: k("{it Se puoi, vieni}. {it Se vuoi, mangiamo}. {it Se piove, resto}. Presente en los dos lados: es la condición más corta que existe. Inventa tres sobre esta noche.", "{it Se puoi, vieni}. {it Se vuoi, mangiamo}. {it Se piove, resto}. Present on both sides: the shortest condition there is. Make up three about tonight."),
  },
  "condicion.2": {
    fr: k("Dos terminaciones que casi riman: {fr si j'avais}, {fr j'achèterais}. La primera mitad recuerda, la segunda sueña, y la segunda siempre lleva una r de más.", "Two endings that nearly rhyme: {fr si j'avais}, {fr j'achèterais}. The first half remembers, the second dreams, and the second always has an extra r."),
  },
  "relativos.1": {
    pt: k("{pt Que} para todo: personas, cosas, sujeto y objeto. {pt O homem que fala}, {pt o livro que leio}. Es igual que en español, y puedes gastar tu energía en otra cosa.", "{pt Que} for everything: people, things, subject and object. {pt O homem que fala}, {pt o livro que leio}. Who, which and that all in one, so spend your energy elsewhere."),
    it: k("{it Che} une sin cambiar nunca, y {it chi} es solo para preguntar o para «quien»: {it chi parla?}, {it l'uomo che parla}. Con i, interrogación; con e, enlace.", "{it Che} links and never changes, while {it chi} is for asking: {it chi parla?}, {it l'uomo che parla}. With an i, a question; with an e, a link."),
  },
  "relativos.2": {
    pt: k("Con personas, {pt quem}; con cosas, {pt que}: {pt a amiga com quem moro}, {pt a casa em que moro}. Si dudas, {pt onde} resuelve cualquier lugar.", "With people, {pt quem}; with things, {pt que}: {pt a amiga com quem moro}, {pt a casa em que moro}. When in doubt, {pt onde} handles any place."),
    fr: k("Personas, {fr qui}: {fr avec qui}, {fr à qui}. Cosas, {fr lequel}, que es {fr le} y {fr quel} pegados. Quien sabe {fr quel}, {fr quelle}, sabe las cuatro formas.", "People, {fr qui}: {fr avec qui}, {fr à qui}. Things, {fr lequel}, which is {fr le} and {fr quel} stuck together. Know {fr quel}, {fr quelle}, and you know all four forms."),
  },
  "relativos.3": {
    pt: k("{pt Onde} para lugares y {pt em que} para momentos: {pt a cidade onde moro}, {pt o dia em que cheguei}. {pt Cujo} déjalo para los libros: al hablar, {pt o homem que o filho dele é médico}.", "{pt Onde} for places and {pt em que} for moments: {pt a cidade onde moro}, {pt o dia em que cheguei}. Leave {pt cujo}, whose, for books: in speech people go round it."),
    it: k("{it Dove} para el sitio, {it in cui} para el sitio y el momento, {it di cui} para «del que». Si solo recuerdas {it cui} con su preposición, ya puedes decirlo todo.", "{it Dove} for the place, {it in cui} for place and time, {it di cui} for “of which”. If all you remember is {it cui} with its preposition, you can already say everything."),
  },
  "yen.1": {
    pt: k("{pt Lá} es tu comodín: {pt vou lá}, {pt moro lá}, {pt estive lá}. Es opcional, como «allí», así que no te preocupes por olvidarlo. Preocúpate por no llevártelo al francés.", "{pt Lá} is your wild card: {pt vou lá}, {pt moro lá}, {pt estive lá}. It works like “there”, so it holds no surprises."),
    it: k("Este {it ci} ya lo conoces: es el de {it c'è}, «allí es». {it Ci vado}, {it ci abito}, {it ci penso}: el mismo dedo que señala.", "You already know this {it ci}: it's the one in {it c'è}, there is. {it Ci vado}, {it ci abito}, {it ci penso}: the same pointing finger."),
  },
  "yen.2": {
    pt: k("El portugués no llena el hueco: {pt quantos você quer? Quero dois}. Igual que en español. Si estudias también francés o italiano, usa esta frase para recordar dónde hay que añadir algo.", "Portuguese leaves the gap empty: {pt quantos você quer? Quero dois}, I want two. Just like English. If you're also learning French or Italian, use this sentence to remember where something has to go in."),
  },
  "yen.3": {
    pt: k("El verbo elige: {pt precisar de}, {pt disso}; {pt pensar em}, {pt nisso}; {pt gostar de}, {pt disso}. Aprende el verbo con su preposición y la palabra se forma sola.", "The verb decides: {pt precisar de}, {pt disso}; {pt pensar em}, {pt nisso}; {pt gostar de}, {pt disso}. Learn the verb with its preposition and the word builds itself."),
  },
  "yen.4": {
    pt: k("Aquí basta con {pt há dois} o {pt tem dois}. Nada delante y nada detrás. Es un buen momento para descansar y mirar cómo sufren las hermanas.", "Here {pt há dois} or {pt tem dois} is enough. Nothing in front and nothing behind. A good moment to rest and watch the sisters struggle."),
    it: k("{it Ce ne sono due}, {it ce n'è uno}: hay dos, hay uno. Apréndelas como la respuesta a una sola pregunta, {it quanti ce ne sono?}, y contéstala delante de la nevera.", "{it Ce ne sono due}, {it ce n'è uno}: there are two, there's one. Learn them as the answer to a single question, {it quanti ce ne sono?}, and answer it in front of the fridge."),
  },
};
