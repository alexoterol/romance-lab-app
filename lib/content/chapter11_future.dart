import '../models/grammar_topic.dart';

/// Chapter 11: Future & Progressive — the "going to" future and the
/// continuous present, taught comparatively across Spanish, Portuguese,
/// Italian, and French.
const List<LessonPart> chapter11Future = [
  LessonPart(
    title: 'Near Future',
    topics: [
      GrammarTopic(
        id: 'topic_near_future',
        name: '"Going to" — and Italian\'s Exception',
        cefrLevel: 'A2',
        ruleSummary:
            'Spanish, Portuguese, and French all commonly build a near '
            'future with "to go" + infinitive (Spanish and French need '
            'a linking preposition, Portuguese doesn\'t). Italian '
            'doesn\'t extend andare this way — Italians default to the '
            'simple future, or just the present tense, for the same '
            'meaning.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Voy a viajar mañana.',
              literalGloss: 'I-go to to-travel tomorrow.',
              naturalGloss: "I'm going to travel tomorrow.",
            ),
            pt: GlossedSentence(
              text: 'Vou viajar amanhã.',
              literalGloss: 'I-go travel tomorrow.',
              naturalGloss: "I'm going to travel tomorrow.",
            ),
            it: GlossedSentence(
              text: 'Viaggerò domani.',
              literalGloss: 'I-will-travel tomorrow.',
              naturalGloss: "I'm going to travel tomorrow.",
            ),
            fr: GlossedSentence(
              text: 'Je vais voyager demain.',
              literalGloss: 'I go to-travel tomorrow.',
              naturalGloss: "I'm going to travel tomorrow.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Voy a llamar a mi madre.',
              literalGloss: 'I-go to to-call to my mother.',
              naturalGloss: "I'm going to call my mother.",
            ),
            pt: GlossedSentence(
              text: 'Vou ligar para minha mãe.',
              literalGloss: 'I-go call for my mother.',
              naturalGloss: "I'm going to call my mother.",
            ),
            it: GlossedSentence(
              text: 'Chiamerò mia madre.',
              literalGloss: 'I-will-call my mother.',
              naturalGloss: "I'm going to call my mother.",
            ),
            fr: GlossedSentence(
              text: 'Je vais appeler ma mère.',
              literalGloss: 'I go to-call my mother.',
              naturalGloss: "I'm going to call my mother.",
            ),
          ),
        ],
        watchOut:
            '"Vado a viaggiare domani" is not idiomatic Italian the way '
            'the ES/PT/FR pattern would suggest — it reads as "I\'m '
            'going somewhere in order to travel," not as a stated plan. '
            'Reach for the simple future in Italian instead of forcing '
            'this pattern across.',
      ),
    ],
  ),
  LessonPart(
    title: 'Progressive Tense',
    topics: [
      GrammarTopic(
        id: 'topic_progressive',
        name: 'The Progressive — and French\'s Missing Tense',
        cefrLevel: 'A2',
        ruleSummary:
            'Spanish, Portuguese, and Italian form the progressive with '
            '"to be" + gerund. French has no grammaticalized progressive '
            'tense at all — the simple present covers it, with être en '
            'train de + infinitive available when the "actively in '
            'progress" nuance needs to be spelled out.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Estoy comiendo.',
              literalGloss: 'I-am eating(ger).',
              naturalGloss: 'I am eating.',
            ),
            pt: GlossedSentence(
              text: 'Estou comendo.',
              literalGloss: 'I-am eating(ger).',
              naturalGloss: 'I am eating.',
            ),
            it: GlossedSentence(
              text: 'Sto mangiando.',
              literalGloss: 'I-am eating(ger).',
              naturalGloss: 'I am eating.',
            ),
            fr: GlossedSentence(
              text: 'Je mange.',
              literalGloss: 'I eat.',
              naturalGloss: 'I am eating.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Están estudiando.',
              literalGloss: 'They-are studying(ger).',
              naturalGloss: 'They are studying.',
            ),
            pt: GlossedSentence(
              text: 'Estão estudando.',
              literalGloss: 'They-are studying(ger).',
              naturalGloss: 'They are studying.',
            ),
            it: GlossedSentence(
              text: 'Stanno studiando.',
              literalGloss: 'They-are studying(ger).',
              naturalGloss: 'They are studying.',
            ),
            fr: GlossedSentence(
              text: 'Ils étudient.',
              literalGloss: 'They study.',
              naturalGloss: 'They are studying.',
            ),
          ),
        ],
        watchOut:
            '"Je suis mangeant" is not correct French — unlike ES/PT/IT, '
            'there is no gerund-based progressive to reach for. Note '
            'also: the Portuguese examples above are Brazilian; '
            'European Portuguese typically says Estou a comer instead '
            'of Estou comendo for the same meaning.',
      ),
    ],
  ),
];
