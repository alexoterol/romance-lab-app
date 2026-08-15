import '../models/grammar_topic.dart';

/// Chapter 13: Simple Future & Conditional — the synthetic future tense
/// and the mood built on the same stems, taught comparatively across
/// Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter13FutureConditional = [
  LessonPart(
    title: 'Simple Future',
    topics: [
      GrammarTopic(
        id: 'topic_simple_future',
        name: 'The Synthetic Future',
        cefrLevel: 'B1',
        ruleSummary:
            'All four build a one-word future tense by adding endings '
            'directly onto (mostly) the infinitive — the endings '
            'themselves are close cognates across all four, making this '
            'an easy "teach once" tense once the near-future from '
            'Chapter 11 is solid.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Viajaré el próximo año.',
              literalGloss: 'I-will-travel the next year.',
              naturalGloss: 'I will travel next year.',
            ),
            pt: GlossedSentence(
              text: 'Viajarei no próximo ano.',
              literalGloss: 'I-will-travel in-the next year.',
              naturalGloss: 'I will travel next year.',
            ),
            it: GlossedSentence(
              text: 'Viaggerò il prossimo anno.',
              literalGloss: 'I-will-travel the next year.',
              naturalGloss: 'I will travel next year.',
            ),
            fr: GlossedSentence(
              text: "Je voyagerai l'année prochaine.",
              literalGloss: 'I will-travel the-year next.',
              naturalGloss: 'I will travel next year.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Tendré tiempo mañana.',
              literalGloss: 'I-will-have time tomorrow.',
              naturalGloss: 'I will have time tomorrow.',
            ),
            pt: GlossedSentence(
              text: 'Terei tempo amanhã.',
              literalGloss: 'I-will-have time tomorrow.',
              naturalGloss: 'I will have time tomorrow.',
            ),
            it: GlossedSentence(
              text: 'Avrò tempo domani.',
              literalGloss: 'I-will-have time tomorrow.',
              naturalGloss: 'I will have time tomorrow.',
            ),
            fr: GlossedSentence(
              text: "J'aurai le temps demain.",
              literalGloss: 'I will-have the time tomorrow.',
              naturalGloss: 'I will have time tomorrow.',
            ),
          ),
        ],
        watchOut:
            'The endings transfer almost perfectly, but a handful of '
            'very common verbs (have, be, go, do) use an irregular stem '
            'in the future in every one of the four — tendré/terei/'
            'avrò/aurai above is exactly that case. The endings are '
            'free; the irregular stems still have to be memorized per '
            'verb, per language.',
      ),
    ],
  ),
  LessonPart(
    title: 'Conditional',
    topics: [
      GrammarTopic(
        id: 'topic_conditional',
        name: 'The Conditional Mood',
        cefrLevel: 'B1',
        ruleSummary:
            'The conditional is built the same way as the future — '
            'infinitive plus ending — with a different but related set '
            'of endings. Critically, it reuses the exact same irregular '
            'stems as the future, so a stem memorized for one tense is '
            'free for the other.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Viajaría si tuviera dinero.',
              literalGloss: '(I-)would-travel if (I-)had money.',
              naturalGloss: 'I would travel if I had money.',
            ),
            pt: GlossedSentence(
              text: 'Viajaria se tivesse dinheiro.',
              literalGloss: '(I-)would-travel if (I-)had money.',
              naturalGloss: 'I would travel if I had money.',
            ),
            it: GlossedSentence(
              text: 'Viaggerei se avessi soldi.',
              literalGloss: 'I-would-travel if I-had money.',
              naturalGloss: 'I would travel if I had money.',
            ),
            fr: GlossedSentence(
              text: "Je voyagerais si j'avais de l'argent.",
              literalGloss: 'I would-travel if I had of the-money.',
              naturalGloss: 'I would travel if I had money.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: '¿Podrías ayudarme?',
              literalGloss: '(You-)would-can help-me?',
              naturalGloss: 'Could you help me?',
            ),
            pt: GlossedSentence(
              text: 'Você poderia me ajudar?',
              literalGloss: 'You would-can me help?',
              naturalGloss: 'Could you help me?',
            ),
            it: GlossedSentence(
              text: 'Potresti aiutarmi?',
              literalGloss: '(You-)would-can help-me?',
              naturalGloss: 'Could you help me?',
            ),
            fr: GlossedSentence(
              text: "Pourrais-tu m'aider ?",
              literalGloss: 'Would-can-you me-help?',
              naturalGloss: 'Could you help me?',
            ),
          ),
        ],
        watchOut:
            'poder/poder/potere/pouvoir uses the same irregular stem in '
            'the conditional (podr-/poder-/potr-/pourr-) that it uses '
            'in the future — if you\'ve already memorized a verb\'s '
            'irregular future stem, its conditional is nearly free in '
            'every one of the four.',
      ),
    ],
  ),
];
