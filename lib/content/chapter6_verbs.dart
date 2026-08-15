import '../models/grammar_topic.dart';

/// Chapter 6: Verbs — "to be," regular present tense, and key
/// irregulars, taught comparatively across Spanish, Portuguese, Italian,
/// and French.
const List<LessonPart> chapter6Verbs = [
  LessonPart(
    title: '"To Be"',
    topics: [
      GrammarTopic(
        id: 'topic_ser_estar',
        name: '"To Be" — the ser/estar Split',
        cefrLevel: 'A1',
        ruleSummary:
            'Spanish and Portuguese split "to be" into two verbs: ser '
            '(identity, inherent traits) vs. estar (state, location, '
            'temporary condition). Italian and French use a single verb '
            '(essere/être) for both meanings — the distinction is '
            'expressed by context, not a different verb.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Soy profesor.',
              literalGloss: 'I-am(perm.) teacher.',
              naturalGloss: "I'm a teacher.",
            ),
            pt: GlossedSentence(
              text: 'Sou professor.',
              literalGloss: 'I-am(perm.) teacher.',
              naturalGloss: "I'm a teacher.",
            ),
            it: GlossedSentence(
              text: 'Sono professore.',
              literalGloss: 'I-am teacher.',
              naturalGloss: "I'm a teacher.",
            ),
            fr: GlossedSentence(
              text: 'Je suis professeur.',
              literalGloss: 'I am teacher.',
              naturalGloss: "I'm a teacher.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Estoy cansado.',
              literalGloss: 'I-am(temp.) tired.',
              naturalGloss: "I'm tired.",
            ),
            pt: GlossedSentence(
              text: 'Estou cansado.',
              literalGloss: 'I-am(temp.) tired.',
              naturalGloss: "I'm tired.",
            ),
            it: GlossedSentence(
              text: 'Sono stanco.',
              literalGloss: 'I-am tired.',
              naturalGloss: "I'm tired.",
            ),
            fr: GlossedSentence(
              text: 'Je suis fatigué.',
              literalGloss: 'I am tired.',
              naturalGloss: "I'm tired.",
            ),
          ),
        ],
        watchOut:
            'Highest-value flag in the whole curriculum: this is the '
            'single point most likely to cause interference errors '
            'between Spanish and Portuguese speakers learning '
            'Italian/French (over-analyzing which "to be" to use where '
            'none exists) and from Italian/French speakers learning '
            'Spanish/Portuguese (picking the wrong one, with no '
            'instinct to draw on).',
      ),
    ],
  ),
  LessonPart(
    title: 'Present Tense',
    topics: [
      GrammarTopic(
        id: 'topic_present_regular',
        name: 'Present Tense — Regular Verb Classes',
        cefrLevel: 'A1',
        ruleSummary:
            'Each language groups regular verbs by infinitive ending — '
            'Spanish/Portuguese: -ar/-er/-ir; Italian: -are/-ere/-ire; '
            'French: -er/-ir/-re — each with its own present-tense '
            'endings. Class membership for the same word isn\'t '
            'guaranteed to line up across languages, only the internal '
            'regularity within each one.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Nosotros hablamos español.',
              literalGloss: 'We speak Spanish.',
              naturalGloss: 'We speak Spanish.',
            ),
            pt: GlossedSentence(
              text: 'Nós falamos português.',
              literalGloss: 'We speak Portuguese.',
              naturalGloss: 'We speak Portuguese.',
            ),
            it: GlossedSentence(
              text: 'Noi parliamo italiano.',
              literalGloss: 'We speak Italian.',
              naturalGloss: 'We speak Italian.',
            ),
            fr: GlossedSentence(
              text: 'Nous parlons français.',
              literalGloss: 'We speak French.',
              naturalGloss: 'We speak French.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Nosotros comemos pan.',
              literalGloss: 'We eat bread.',
              naturalGloss: 'We eat bread.',
            ),
            pt: GlossedSentence(
              text: 'Nós comemos pão.',
              literalGloss: 'We eat bread.',
              naturalGloss: 'We eat bread.',
            ),
            it: GlossedSentence(
              text: 'Noi mangiamo pane.',
              literalGloss: 'We eat bread.',
              naturalGloss: 'We eat bread.',
            ),
            fr: GlossedSentence(
              text: 'Nous mangeons du pain.',
              literalGloss: 'We eat of-the bread.',
              naturalGloss: 'We eat bread.',
            ),
          ),
        ],
        watchOut:
            'French requires the partitive article (du/de la/des) '
            'before uncountable or plural nouns in object position — '
            '"bread" can\'t stand bare the way it does in the other '
            'three. Systematic French rule, not a random exception (see '
            'Chapter 4\'s partitive topic).',
      ),
    ],
  ),
  LessonPart(
    title: 'Key Irregulars',
    topics: [
      GrammarTopic(
        id: 'topic_key_irregulars',
        name: '"To Go" & "To Want" — Frequent, Irregular, Not Cognate-Safe',
        cefrLevel: 'A1',
        ruleSummary:
            'A small set of extremely common verbs — go, want, can, do — '
            'are irregular in all four. Even where the infinitives are '
            'obvious cognates, the irregular stems often aren\'t: don\'t '
            'assume an irregular pattern transfers just because the '
            'verb\'s dictionary form looks the same.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Voy al mercado.',
              literalGloss: 'I-go to-the market.',
              naturalGloss: "I'm going to the market.",
            ),
            pt: GlossedSentence(
              text: 'Vou ao mercado.',
              literalGloss: 'I-go to-the market.',
              naturalGloss: "I'm going to the market.",
            ),
            it: GlossedSentence(
              text: 'Vado al mercato.',
              literalGloss: 'I-go to-the market.',
              naturalGloss: "I'm going to the market.",
            ),
            fr: GlossedSentence(
              text: 'Je vais au marché.',
              literalGloss: 'I go to-the market.',
              naturalGloss: "I'm going to the market.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Queremos viajar.',
              literalGloss: 'We-want to-travel.',
              naturalGloss: 'We want to travel.',
            ),
            pt: GlossedSentence(
              text: 'Queremos viajar.',
              literalGloss: 'We-want to-travel.',
              naturalGloss: 'We want to travel.',
            ),
            it: GlossedSentence(
              text: 'Vogliamo viaggiare.',
              literalGloss: 'We-want to-travel.',
              naturalGloss: 'We want to travel.',
            ),
            fr: GlossedSentence(
              text: 'Nous voulons voyager.',
              literalGloss: 'We want to travel.',
              naturalGloss: 'We want to travel.',
            ),
          ),
        ],
        watchOut:
            'querer/querer/volere/vouloir share a Latin root and look '
            'like safe cognates, but their irregular stems don\'t '
            'match: Spanish and Italian both stem-change in the '
            'singular (quiero/voglio) while Portuguese and French use a '
            'different irregular pattern (quero/veux). The infinitive '
            'transfers; the conjugation doesn\'t.',
      ),
    ],
  ),
];
