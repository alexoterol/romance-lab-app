import type { Dialogue, Sentence, Text } from "../core/types";

const t = (es: string, en: string): Text => ({ es, en });
const A = (es: string, pt: string, it: string, fr: string, en: string): { who: "A"; s: Sentence } => ({ who: "A", s: { es, pt, it, fr, en } });
const B = (es: string, pt: string, it: string, fr: string, en: string): { who: "B"; s: Sentence } => ({ who: "B", s: { es, pt, it, fr, en } });

/** Conversaciones más largas, de A2 a B2. */
export const DIALOGUES_B: Dialogue[] = [
  {
    id: "mercado", level: "A2",
    title: t("Un kilo de tomates", "A kilo of tomatoes"),
    place: t("En un puesto del mercado, el sábado", "At a market stall on Saturday"),
    lines: [
      A("¡Buenos días! ¿Qué le pongo?", "Bom dia! O que vai querer?", "Buongiorno! Che cosa Le do?", "Bonjour ! Qu'est-ce que je vous sers ?", "Good morning! What can I get you?"),
      B("Un kilo de tomates, pero que estén maduros.", "Um quilo de tomates, mas que estejam maduros.", "Un chilo di pomodori, ma che siano maturi.", "Un kilo de tomates, mais bien mûres.", "A kilo of tomatoes, but ripe ones."),
      A("Estos son de hoy. ¿Algo más?", "Estes são de hoje. Mais alguma coisa?", "Questi sono di oggi. Altro?", "Celles-ci sont d'aujourd'hui. Et avec ça ?", "These came in today. Anything else?"),
      B("¿A cuánto están las fresas?", "Quanto estão os morangos?", "Quanto costano le fragole?", "Elles sont à combien, les fraises ?", "How much are the strawberries?"),
      A("A cuatro la caja. Si se lleva dos, siete.", "Quatro a caixa. Se levar duas, sete.", "Quattro euro a cassetta. Se ne prende due, gliele faccio sette.", "Quatre la barquette. Si vous en prenez deux, sept.", "Four a box. Seven if you take two."),
      B("Entonces deme dos. ¿Las puedo probar?", "Então me dê duas. Posso provar?", "Allora me ne dia due. Le posso assaggiare?", "Alors donnez-m'en deux. Je peux les goûter ?", "Give me two, then. Can I try them?"),
      A("Claro, tome. Son dulces como la miel.", "Claro, tome. São doces como mel.", "Certo, prenda. Sono dolci come il miele.", "Bien sûr, tenez. Elles sont sucrées comme du miel.", "Of course, here. They're as sweet as honey."),
      B("Tiene razón. ¿Cuánto es todo?", "Tem razão. Quanto dá tudo?", "Ha ragione. Quant'è in tutto?", "Vous avez raison. Ça fait combien en tout ?", "You're right. How much is it all together?"),
    ],
    questions: [
      { q: t("¿Cuánto cuestan dos cajas de fresas?", "How much are two boxes of strawberries?"), options: [t("Siete", "Seven"), t("Ocho", "Eight"), t("Cuatro", "Four")], answer: 0 },
      { q: t("¿Qué pide antes de pagar?", "What does the customer ask to do before paying?"), options: [t("Probar las fresas", "Try the strawberries"), t("Una bolsa", "Have a bag"), t("Un descuento", "Get a discount")], answer: 0 },
    ],
    notes: [
      t("Fíjate en cómo cada lengua resuelve «deme dos»: {pt me dê duas}, {it me ne dia due}, {fr donnez-m'en deux}. En italiano y en francés, {it ne} y {fr en} hacen el trabajo de «de ellas».", "Look at how each language handles “give me two”: {pt me dê duas}, {it me ne dia due}, {fr donnez-m'en deux}. In Italian and French, {it ne} and {fr en} do the work of “of them”."),
      t("{it Altro?} y {fr et avec ça ?} son las preguntas de todo vendedor. Para terminar, {pt é só}, {it basta così}, {fr ce sera tout}.", "{it Altro?} and {fr et avec ça ?} are every seller's question. To finish, {pt é só}, {it basta così}, {fr ce sera tout}."),
    ],
  },
  {
    id: "alquiler", level: "B1",
    title: t("Se alquila apartamento", "Apartment for rent"),
    place: t("Una visita a un apartamento, con la propietaria", "Viewing an apartment with the owner"),
    lines: [
      A("Pase, por favor. Esta es la sala; da al parque.", "Entre, por favor. Esta é a sala; dá para o parque.", "Prego, entri. Questo è il soggiorno; dà sul parco.", "Entrez, je vous en prie. Voici le salon ; il donne sur le parc.", "Please come in. This is the living room; it looks onto the park."),
      B("Tiene mucha luz. ¿Es ruidoso por la noche?", "Tem muita luz. É barulhento à noite?", "È molto luminoso. È rumoroso di notte?", "C'est très lumineux. C'est bruyant la nuit ?", "It gets a lot of light. Is it noisy at night?"),
      A("No, los vecinos son tranquilos. El último inquilino vivió aquí seis años.", "Não, os vizinhos são tranquilos. O último inquilino morou aqui seis anos.", "No, i vicini sono tranquilli. L'ultimo inquilino ha vissuto qui sei anni.", "Non, les voisins sont tranquilles. Le dernier locataire a habité ici six ans.", "No, the neighbors are quiet. The last tenant lived here for six years."),
      B("¿Los gastos están incluidos en el alquiler?", "As despesas estão incluídas no aluguel?", "Le spese sono incluse nell'affitto?", "Les charges sont comprises dans le loyer ?", "Are the bills included in the rent?"),
      A("El agua sí; la luz y el gas, no.", "A água sim; a luz e o gás, não.", "L'acqua sì; la luce e il gas no.", "L'eau, oui ; l'électricité et le gaz, non.", "Water is; electricity and gas aren't."),
      B("Me interesa, pero me gustaría pensarlo. ¿Hasta cuándo puedo contestar?", "Tenho interesse, mas gostaria de pensar. Até quando posso responder?", "Mi interessa, ma vorrei pensarci. Fino a quando posso rispondere?", "Ça m'intéresse, mais j'aimerais y réfléchir. Jusqu'à quand je peux répondre ?", "I'm interested, but I'd like to think about it. How long do I have to answer?"),
      A("Hasta el viernes. Hay otra persona que quiere que se lo reserve.", "Até sexta. Há outra pessoa que quer que eu reserve para ela.", "Fino a venerdì. C'è un'altra persona che vuole che glielo tenga.", "Jusqu'à vendredi. Il y a une autre personne qui veut que je le lui garde.", "Until Friday. There's someone else who wants me to hold it for them."),
      B("Entiendo. La llamo antes del jueves, sin falta.", "Entendo. Eu ligo para a senhora antes de quinta, sem falta.", "Capisco. La chiamo prima di giovedì, senz'altro.", "Je comprends. Je vous appelle avant jeudi, sans faute.", "I understand. I'll call you before Thursday without fail."),
    ],
    questions: [
      { q: t("¿Qué está incluido en el alquiler?", "What's included in the rent?"), options: [t("El agua", "Water"), t("La luz", "Electricity"), t("Todo", "Everything")], answer: 0 },
      { q: t("¿Por qué hay algo de prisa?", "Why is there some urgency?"), options: [t("Otra persona lo quiere", "Someone else wants it"), t("La dueña se va de viaje", "The owner is leaving on a trip"), t("El precio va a subir", "The price is going up")], answer: 0 },
    ],
    notes: [
      t("«Da a» se traduce igual en las cuatro: {pt dá para}, {it dà su}, {fr donne sur}. Las ventanas romances no miran: dan.", "“It looks onto” is said with “give” in all of them: {pt dá para}, {it dà su}, {fr donne sur}. Romance windows don't look, they give."),
      t("«Pensarlo» esconde la partícula del verbo: {it pensarci}, {fr y réfléchir}. En portugués basta {pt pensar}.", "“Think about it” hides the verb's particle: {it pensarci}, {fr y réfléchir}. In Portuguese {pt pensar} is enough."),
      t("Mira la frase larga del final, {it vuole che glielo tenga}, {fr veut que je le lui garde}: subjuntivo y dos pronombres. Si la entiendes al oírla, estás en B1 de sobra.", "Look at the long sentence near the end, {it vuole che glielo tenga}, {fr veut que je le lui garde}: a subjunctive and two pronouns. If you catch it by ear, you're comfortably at B1."),
    ],
  },
  {
    id: "consulta", level: "B1",
    title: t("Tres noches sin dormir", "Three nights without sleep"),
    place: t("En la consulta de la médica", "At the doctor's office"),
    lines: [
      A("Cuénteme, ¿qué le pasa?", "Me conte, o que está sentindo?", "Mi dica, che cosa Le succede?", "Dites-moi, qu'est-ce qui vous arrive ?", "Tell me, what's the matter?"),
      B("Llevo tres noches sin dormir y me duele la cabeza.", "Há três noites que não durmo e estou com dor de cabeça.", "Sono tre notti che non dormo e ho mal di testa.", "Ça fait trois nuits que je ne dors pas et j'ai mal à la tête.", "I haven't slept for three nights and I have a headache."),
      A("¿Ha cambiado algo últimamente? ¿El trabajo, los horarios?", "Mudou alguma coisa ultimamente? O trabalho, os horários?", "È cambiato qualcosa ultimamente? Il lavoro, gli orari?", "Quelque chose a changé dernièrement ? Le travail, les horaires ?", "Has anything changed lately? Work, your schedule?"),
      B("Empecé un trabajo nuevo. Miro el celular hasta tarde.", "Comecei um trabalho novo. Fico no celular até tarde.", "Ho cominciato un lavoro nuovo. Guardo il cellulare fino a tardi.", "J'ai commencé un nouveau travail. Je regarde mon portable jusque tard.", "I started a new job. I'm on my phone until late."),
      A("Eso no ayuda. Le aconsejo que lo deje en otra habitación.", "Isso não ajuda. Aconselho que o deixe em outro quarto.", "Questo non aiuta. Le consiglio di lasciarlo in un'altra stanza.", "Ça n'aide pas. Je vous conseille de le laisser dans une autre pièce.", "That doesn't help. I'd advise you to leave it in another room."),
      B("¿No me va a recetar nada?", "Não vai me receitar nada?", "Non mi prescrive niente?", "Vous ne me prescrivez rien ?", "Aren't you going to prescribe anything?"),
      A("Todavía no. Si en dos semanas sigue igual, vuelva y lo miramos.", "Ainda não. Se em duas semanas continuar igual, volte e a gente vê.", "Non ancora. Se tra due settimane è ancora così, torni e vediamo.", "Pas encore. Si dans deux semaines c'est pareil, revenez et on verra.", "Not yet. If it's the same in two weeks, come back and we'll look into it."),
      B("De acuerdo. Ojalá funcione.", "Está bem. Tomara que funcione.", "D'accordo. Speriamo che funzioni.", "D'accord. Pourvu que ça marche.", "All right. I hope it works."),
    ],
    questions: [
      { q: t("¿Desde cuándo no duerme?", "How long has the patient not been sleeping?"), options: [t("Desde hace tres noches", "Three nights"), t("Desde hace dos semanas", "Two weeks"), t("Desde ayer", "Since yesterday")], answer: 0 },
      { q: t("¿Qué le aconseja la médica?", "What does the doctor advise?"), options: [t("Dejar el celular en otra habitación", "Leave the phone in another room"), t("Tomar pastillas", "Take pills"), t("Cambiar de trabajo", "Change jobs")], answer: 0 },
    ],
    notes: [
      t("Tres maneras de medir lo que dura: {pt há três noites que}, {it sono tre notti che}, {fr ça fait trois nuits que}. El verbo va en presente en todas, porque el problema sigue.", "Three ways of measuring how long: {pt há três noites que}, {it sono tre notti che}, {fr ça fait trois nuits que}. The verb stays in the present in all of them, because the problem is still going on."),
      t("El consejo cambia de forma: el español y el portugués usan {es que} y subjuntivo; {it Le consiglio di} y {fr je vous conseille de}, un infinitivo.", "Advice changes shape: Spanish and Portuguese use “that” plus the subjunctive; {it Le consiglio di} and {fr je vous conseille de} take an infinitive."),
      t("La esperanza del final tiene su palabra en cada lengua: {pt tomara que}, {it speriamo che}, {fr pourvu que}.", "The closing hope has its own word in each language: {pt tomara que}, {it speriamo che}, {fr pourvu que}."),
    ],
  },
  {
    id: "malentendido", level: "B1",
    title: t("No quise decir eso", "That's not what I meant"),
    place: t("Dos amigas, por teléfono, después de una fiesta", "Two friends on the phone after a party"),
    lines: [
      A("¿Estás enojada conmigo?", "Você está brava comigo?", "Sei arrabbiata con me?", "Tu es fâchée contre moi ?", "Are you mad at me?"),
      B("Un poco. Dijiste delante de todos que cocino mal.", "Um pouco. Você disse na frente de todos que eu cozinho mal.", "Un po'. Hai detto davanti a tutti che cucino male.", "Un peu. Tu as dit devant tout le monde que je cuisine mal.", "A bit. You said in front of everyone that I'm a bad cook."),
      A("No quise decir eso. Era una broma.", "Não foi isso que eu quis dizer. Era uma brincadeira.", "Non volevo dire questo. Era uno scherzo.", "Ce n'est pas ce que je voulais dire. C'était une blague.", "That's not what I meant. It was a joke."),
      B("Pues a mí me dio vergüenza.", "Pois eu fiquei com vergonha.", "Beh, io mi sono vergognata.", "Eh bien moi, j'ai eu honte.", "Well, I was embarrassed."),
      A("Tienes razón, no debería haberlo dicho. Perdóname.", "Você tem razão, eu não deveria ter dito isso. Me perdoe.", "Hai ragione, non avrei dovuto dirlo. Perdonami.", "Tu as raison, je n'aurais pas dû le dire. Pardonne-moi.", "You're right, I shouldn't have said it. Forgive me."),
      B("Ya está, no pasa nada. Me alegro de que hayas llamado.", "Já passou, não foi nada. Fico feliz que você tenha ligado.", "È passata, non fa niente. Sono contenta che tu abbia chiamato.", "C'est oublié, ce n'est rien. Je suis contente que tu aies appelé.", "It's over, it's nothing. I'm glad you called."),
      A("El sábado cocino yo y te ríes tú.", "No sábado eu cozinho e você ri.", "Sabato cucino io e ridi tu.", "Samedi, c'est moi qui cuisine et toi qui ris.", "On Saturday I'll cook and you can do the laughing."),
      B("Trato hecho. Llevo los bomberos.", "Combinado. Eu levo os bombeiros.", "Affare fatto. Porto i pompieri.", "Marché conclu. J'amène les pompiers.", "Deal. I'll bring the fire brigade."),
    ],
    questions: [
      { q: t("¿Por qué estaba molesta?", "Why was she upset?"), options: [t("Por una broma sobre su cocina", "A joke about her cooking"), t("Porque nadie la llamó", "Nobody called her"), t("Porque llegó tarde", "She arrived late")], answer: 0 },
      { q: t("¿Cómo termina la llamada?", "How does the call end?"), options: [t("En paz y con otra broma", "At peace, with another joke"), t("Con un grito", "With a shout"), t("Sin acuerdo", "Without agreement")], answer: 0 },
    ],
    notes: [
      t("«Querer decir» es de todas: {pt querer dizer}, {it voler dire}, {fr vouloir dire}. Sirve para aclarar y para preguntar qué significa una palabra.", "“Want to say” is how all of them express meaning: {pt querer dizer}, {it voler dire}, {fr vouloir dire}. Use it to clarify and to ask what a word means."),
      t("Aquí están el reproche hacia uno mismo, {it non avrei dovuto dirlo}, {fr je n'aurais pas dû le dire}, y la alegría por algo ya hecho, {it che tu abbia chiamato}, {fr que tu aies appelé}.", "Here's a reproach aimed at oneself, {it non avrei dovuto dirlo}, {fr je n'aurais pas dû le dire}, and gladness about something done, {it che tu abbia chiamato}, {fr que tu aies appelé}."),
      t("{pt Combinado}, {it affare fatto}, {fr marché conclu}: para cerrar un plan entre amigos.", "{pt Combinado}, {it affare fatto}, {fr marché conclu}: for sealing a plan between friends."),
    ],
  },
  {
    id: "reclamo", level: "B2",
    title: t("El vuelo cancelado", "The canceled flight"),
    place: t("En el mostrador de una aerolínea", "At an airline desk"),
    lines: [
      A("Lamento informarle de que su vuelo ha sido cancelado.", "Lamento informar que o seu voo foi cancelado.", "Mi dispiace informarLa che il Suo volo è stato cancellato.", "J'ai le regret de vous informer que votre vol a été annulé.", "I'm sorry to inform you that your flight has been canceled."),
      B("¿Cómo que cancelado? Si me lo hubieran dicho antes, habría tomado el tren.", "Como assim, cancelado? Se tivessem me avisado antes, eu teria pegado o trem.", "Come, cancellato? Se me l'avessero detto prima, avrei preso il treno.", "Comment ça, annulé ? Si on me l'avait dit avant, j'aurais pris le train.", "What do you mean, canceled? If I'd been told earlier, I would have taken the train."),
      A("Lo entiendo perfectamente. Se debe al mal tiempo.", "Entendo perfeitamente. É por causa do mau tempo.", "La capisco perfettamente. È dovuto al maltempo.", "Je vous comprends parfaitement. C'est dû au mauvais temps.", "I understand completely. It's due to the bad weather."),
      B("Con todo respeto, otros aviones están saliendo.", "Com todo o respeito, outros aviões estão saindo.", "Con tutto il rispetto, altri aerei stanno partendo.", "Avec tout le respect que je vous dois, d'autres avions décollent.", "With all due respect, other planes are taking off."),
      A("Puedo ofrecerle un asiento mañana a primera hora, o el reembolso.", "Posso lhe oferecer um assento amanhã bem cedo, ou o reembolso.", "Posso offrirLe un posto domani mattina presto, oppure il rimborso.", "Je peux vous proposer une place demain à la première heure, ou le remboursement.", "I can offer you a seat first thing tomorrow, or a refund."),
      B("Acepto el asiento, siempre que se hagan cargo del hotel.", "Aceito o assento, desde que vocês paguem o hotel.", "Accetto il posto, a patto che paghiate l'albergo.", "J'accepte la place, à condition que vous preniez l'hôtel en charge.", "I'll take the seat, provided you cover the hotel."),
      A("Por supuesto. Permítame que lo consulte.", "Claro. Permita-me verificar.", "Certamente. Mi permetta di verificare.", "Bien entendu. Permettez-moi de vérifier.", "Of course. Let me check."),
      B("Se lo agradezco. Y quisiera que me lo dieran por escrito.", "Agradeço. E gostaria que me dessem isso por escrito.", "La ringrazio. E vorrei che me lo metteste per iscritto.", "Je vous remercie. Et j'aimerais que vous me le mettiez par écrit.", "Thank you. And I'd like that in writing."),
    ],
    questions: [
      { q: t("¿Qué condición pone el pasajero?", "What condition does the passenger set?"), options: [t("Que paguen el hotel", "That they pay for the hotel"), t("Que le den primera clase", "That he gets first class"), t("Salir hoy mismo", "Leaving today")], answer: 0 },
      { q: t("¿Qué habría hecho de saberlo antes?", "What would he have done had he known?"), options: [t("Tomar el tren", "Taken the train"), t("Quedarse en casa", "Stayed home"), t("Alquilar un auto", "Rented a car")], answer: 0 },
    ],
    notes: [
      t("Observa la escalera de cortesía: nadie grita y todo se pide en condicional, {pt gostaria que}, {it vorrei che}, {fr j'aimerais que}. En una reclamación, la gramática vale más que el volumen.", "Watch the politeness: nobody shouts and everything is asked in the conditional, {pt gostaria que}, {it vorrei che}, {fr j'aimerais que}. In a complaint, grammar beats volume."),
      t("Tres condiciones con letra pequeña: {pt desde que}, {it a patto che}, {fr à condition que}. Detrás, subjuntivo.", "Three conditions with small print: {pt desde que}, {it a patto che}, {fr à condition que}. The subjunctive follows."),
      t("El reproche del principio es una condición imposible entera: {it se me l'avessero detto prima, avrei preso il treno}, {fr si on me l'avait dit avant, j'aurais pris le train}.", "The opening reproach is a full impossible condition: {it se me l'avessero detto prima, avrei preso il treno}, {fr si on me l'avait dit avant, j'aurais pris le train}."),
    ],
  },
  {
    id: "debate", level: "B2",
    title: t("¿Ciudades sin carros?", "Cities without cars?"),
    place: t("Dos compañeras de trabajo, a la hora del almuerzo", "Two coworkers at lunch"),
    lines: [
      A("¿Has visto que quieren cerrar el centro a los carros?", "Você viu que querem fechar o centro para os carros?", "Hai visto che vogliono chiudere il centro alle macchine?", "Tu as vu qu'on veut fermer le centre aux voitures ?", "Did you see they want to close the center to cars?"),
      B("Sí, y me parece una idea excelente, aunque llegue tarde.", "Vi, e acho uma ideia excelente, mesmo que chegue tarde.", "Sì, e mi sembra un'idea eccellente, anche se arriva tardi.", "Oui, et je trouve l'idée excellente, même si elle arrive tard.", "Yes, and I think it's an excellent idea, even if it comes late."),
      A("Es verdad que habría menos ruido, pero ¿y las tiendas?", "É verdade que haveria menos barulho, mas e as lojas?", "È vero che ci sarebbe meno rumore, ma i negozi?", "C'est vrai qu'il y aurait moins de bruit, mais les magasins ?", "It's true there'd be less noise, but what about the stores?"),
      B("En otras ciudades vendieron más: la gente camina y entra.", "Em outras cidades venderam mais: as pessoas caminham e entram.", "In altre città hanno venduto di più: la gente cammina ed entra.", "Dans d'autres villes, ils ont vendu davantage : les gens marchent et entrent.", "In other cities they sold more: people walk and come in."),
      A("Depende de cómo se haga. Sin buenos autobuses, no servirá de nada.", "Depende de como for feito. Sem bons ônibus, não vai adiantar nada.", "Dipende da come si fa. Senza buoni autobus non servirà a niente.", "Ça dépend de la manière dont c'est fait. Sans de bons bus, ça ne servira à rien.", "It depends how it's done. Without good buses it won't be any use."),
      B("En eso estamos de acuerdo. Primero el transporte y después las prohibiciones.", "Nisso estamos de acordo. Primeiro o transporte e depois as proibições.", "Su questo siamo d'accordo. Prima i trasporti e poi i divieti.", "Là-dessus, on est d'accord. D'abord les transports, ensuite les interdictions.", "We agree on that. Transport first, bans later."),
      A("Y que alguien piense en los que viven lejos.", "E que alguém pense em quem mora longe.", "E che qualcuno pensi a chi abita lontano.", "Et que quelqu'un pense à ceux qui habitent loin.", "And let someone think of the people who live far away."),
      B("Deberías escribirle a la alcaldesa. Te expresas mejor que el periódico.", "Você deveria escrever para a prefeita. Você se expressa melhor que o jornal.", "Dovresti scrivere alla sindaca. Ti esprimi meglio del giornale.", "Tu devrais écrire à la maire. Tu t'exprimes mieux que le journal.", "You should write to the mayor. You put it better than the newspaper."),
    ],
    questions: [
      { q: t("¿En qué están de acuerdo las dos?", "What do they both agree on?"), options: [t("Primero hay que mejorar el transporte", "Transport must improve first"), t("Hay que cerrar las tiendas", "The stores should close"), t("Todo debe seguir igual", "Nothing should change")], answer: 0 },
      { q: t("¿Qué argumento da la segunda sobre las tiendas?", "What does the second speaker say about stores?"), options: [t("En otras ciudades vendieron más", "They sold more in other cities"), t("Son demasiado caras", "They're too expensive"), t("Nadie va a pie", "Nobody walks there")], answer: 0 },
    ],
    notes: [
      t("Mira cómo se discute sin pelear: se concede, {it è vero che}, {fr c'est vrai que}, {pt é verdade que}, y luego llega el «pero».", "See how to argue without fighting: first concede, {it è vero che}, {fr c'est vrai que}, {pt é verdade que}, and then comes the “but”."),
      t("{pt Que alguém pense}, {it che qualcuno pensi}, {fr que quelqu'un pense}: un «que» al principio y subjuntivo son un deseo o una orden a quien no está presente.", "{pt Que alguém pense}, {it che qualcuno pensi}, {fr que quelqu'un pense}: “that” at the start plus the subjunctive makes a wish or an order to someone who isn't there."),
      t("«No sirve de nada» tiene su verbo en cada una: {pt não adianta}, {it non serve a niente}, {fr ça ne sert à rien}.", "“It's no use” has its own verb in each: {pt não adianta}, {it non serve a niente}, {fr ça ne sert à rien}."),
    ],
  },
];
