import '../models/grammar_topic.dart';

/// Chapter 12: The Imperfect — formation and its contrast with the
/// preterite/compound past, taught comparatively across Spanish,
/// Portuguese, Italian, and French.
const List<LessonPart> chapter12Imperfect = [
  LessonPart(
    title: 'The Imperfect',
    topics: [
      GrammarTopic(
        id: 'topic_imperfect_formation',
        name: 'The Imperfect — the Reliable Past Tense',
        cefrLevel: 'B1',
        ruleSummary:
            'All four have a dedicated past tense for ongoing, habitual, '
            'or background actions — the imperfect. Unlike the compound '
            'past (Chapter 10), all four, including Portuguese, build it '
            'as a single synthetic form. No exceptions to flag here: '
            'this is one of the most reliably convergent tenses in the '
            'curriculum.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Cuando era niño, jugaba mucho.',
              literalGloss: 'When (I-)was child, (I-)played a-lot.',
              naturalGloss: 'When I was a kid, I used to play a lot.',
            ),
            pt: GlossedSentence(
              text: 'Quando era criança, jogava muito.',
              literalGloss: 'When (I-)was child, (I-)played a-lot.',
              naturalGloss: 'When I was a kid, I used to play a lot.',
            ),
            it: GlossedSentence(
              text: 'Quando ero bambino, giocavo molto.',
              literalGloss: 'When I-was child, I-played a-lot.',
              naturalGloss: 'When I was a kid, I used to play a lot.',
            ),
            fr: GlossedSentence(
              text: "Quand j'étais enfant, je jouais beaucoup.",
              literalGloss: 'When I-was child, I played a-lot.',
              naturalGloss: 'When I was a kid, I used to play a lot.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Llovía cuando salí.',
              literalGloss: '(It-)was-raining when (I-)left.',
              naturalGloss: 'It was raining when I left.',
            ),
            pt: GlossedSentence(
              text: 'Chovia quando eu saí.',
              literalGloss: '(It-)was-raining when I left.',
              naturalGloss: 'It was raining when I left.',
            ),
            it: GlossedSentence(
              text: 'Pioveva quando sono uscito.',
              literalGloss: '(It-)was-raining when I-am(essere) gone-out.',
              naturalGloss: 'It was raining when I left.',
            ),
            fr: GlossedSentence(
              text: 'Il pleuvait quand je suis parti.',
              literalGloss: 'It was-raining when I am(être) left.',
              naturalGloss: 'It was raining when I left.',
            ),
          ),
        ],
        watchOut:
            'Notice the second example already combines this chapter '
            "with Chapter 10's auxiliary-choice pattern (sono uscito, "
            'je suis parti) — a background imperfect action interrupted '
            'by a completed past event is one of the most common '
            'sentence shapes in all four languages.',
      ),
    ],
  ),
  LessonPart(
    title: 'Preterite vs. Imperfect',
    topics: [
      GrammarTopic(
        id: 'topic_preterite_vs_imperfect',
        name: 'Completed Event vs. Ongoing Background',
        cefrLevel: 'B1',
        ruleSummary:
            'Completed, bounded past actions use the preterite/compound '
            'past; ongoing, habitual, or background actions use the '
            'imperfect. All four make this exact aspectual split — a '
            'distinction English past tense doesn\'t make at all, which '
            'is why it has to be learned as a concept first, not just '
            'drilled as vocabulary.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Comía cuando sonó el teléfono.',
              literalGloss: '(I-)was-eating when rang the phone.',
              naturalGloss: 'I was eating when the phone rang.',
            ),
            pt: GlossedSentence(
              text: 'Eu comia quando o telefone tocou.',
              literalGloss: 'I was-eating when the phone rang.',
              naturalGloss: 'I was eating when the phone rang.',
            ),
            it: GlossedSentence(
              text: 'Mangiavo quando è squillato il telefono.',
              literalGloss: 'I-was-eating when is(essere) rung the phone.',
              naturalGloss: 'I was eating when the phone rang.',
            ),
            fr: GlossedSentence(
              text: 'Je mangeais quand le téléphone a sonné.',
              literalGloss: 'I was-eating when the phone has(avoir) rung.',
              naturalGloss: 'I was eating when the phone rang.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Le llamé ayer. / Le llamaba cada semana.',
              literalGloss: 'To-him I-called yesterday. / To-him I-was-calling each week.',
              naturalGloss: 'I called him yesterday. / I used to call him every week.',
            ),
            pt: GlossedSentence(
              text: 'Liguei para ele ontem. / Ligava para ele toda semana.',
              literalGloss: 'I-called for him yesterday. / I-was-calling for him every week.',
              naturalGloss: 'I called him yesterday. / I used to call him every week.',
            ),
            it: GlossedSentence(
              text: "L'ho chiamato ieri. / Lo chiamavo ogni settimana.",
              literalGloss: 'Him-I-have called yesterday. / Him I-was-calling every week.',
              naturalGloss: 'I called him yesterday. / I used to call him every week.',
            ),
            fr: GlossedSentence(
              text: "Je l'ai appelé hier. / Je l'appelais chaque semaine.",
              literalGloss: 'I him-have called yesterday. / I him-was-calling every week.',
              naturalGloss: 'I called him yesterday. / I used to call him every week.',
            ),
          ),
        ],
        watchOut:
            'The second example is a true minimal pair: the exact same '
            'verb and object, with meaning hinging entirely on which '
            'past tense is chosen. Get comfortable with this pair in '
            'one language and the same mental test — "one completed '
            'event, or a repeated/ongoing one?" — transfers directly to '
            'the other three.',
      ),
    ],
  ),
];
