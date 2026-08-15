import '../models/grammar_topic.dart';

/// Chapter 3: Adverbs — formation, position, and irregulars, taught
/// comparatively across Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter3Adverbs = [
  LessonPart(
    title: 'Formation & Position',
    topics: [
      GrammarTopic(
        id: 'topic_adverb_formation',
        name: 'Forming Adverbs from Adjectives',
        cefrLevel: 'A1',
        ruleSummary:
            'All four languages build manner adverbs the same way: take '
            'the feminine form of the adjective and add a suffix — '
            '-mente in Spanish, Portuguese, and Italian; -ment in '
            'French. Near-perfect cognates, one of the cleanest "teach '
            'once" rules in the whole curriculum.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Ella camina lentamente.',
              literalGloss: 'She walks slowly.',
              naturalGloss: 'She walks slowly.',
            ),
            pt: GlossedSentence(
              text: 'Ela caminha lentamente.',
              literalGloss: 'She walks slowly.',
              naturalGloss: 'She walks slowly.',
            ),
            it: GlossedSentence(
              text: 'Lei cammina lentamente.',
              literalGloss: 'She walks slowly.',
              naturalGloss: 'She walks slowly.',
            ),
            fr: GlossedSentence(
              text: 'Elle marche lentement.',
              literalGloss: 'She walks slowly.',
              naturalGloss: 'She walks slowly.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Habla claramente.',
              literalGloss: '(You) speak clearly.',
              naturalGloss: 'Speak clearly.',
            ),
            pt: GlossedSentence(
              text: 'Fala claramente.',
              literalGloss: '(You) speak clearly.',
              naturalGloss: 'Speak clearly.',
            ),
            it: GlossedSentence(
              text: 'Parla chiaramente.',
              literalGloss: '(You) speak clearly.',
              naturalGloss: 'Speak clearly.',
            ),
            fr: GlossedSentence(
              text: 'Parle clairement.',
              literalGloss: '(You) speak clearly.',
              naturalGloss: 'Speak clearly.',
            ),
          ),
        ],
        watchOut:
            "Italian's root here is chiar-, not clar- like the other "
            "three — the suffix mechanism transfers perfectly, the "
            "underlying word doesn't always look identical.",
      ),
      GrammarTopic(
        id: 'topic_adverb_position',
        name: 'Adverb Position',
        cefrLevel: 'A2',
        ruleSummary:
            'A manner adverb normally follows the verb it modifies in '
            'all four. But with a compound past tense, Italian and '
            'French typically insert short adverbs like "already" '
            'between the auxiliary and the participle — Spanish and '
            'Portuguese instead place the equivalent word before the '
            'whole verb phrase.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Ya he comido.',
              literalGloss: 'Already I-have eaten.',
              naturalGloss: 'I have already eaten.',
            ),
            pt: GlossedSentence(
              text: 'Já comi.',
              literalGloss: 'Already I-ate.',
              naturalGloss: 'I have already eaten.',
            ),
            it: GlossedSentence(
              text: 'Ho già mangiato.',
              literalGloss: 'I-have already eaten.',
              naturalGloss: 'I have already eaten.',
            ),
            fr: GlossedSentence(
              text: "J'ai déjà mangé.",
              literalGloss: 'I have already eaten.',
              naturalGloss: 'I have already eaten.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Habla bien.',
              literalGloss: '(He) speaks well.',
              naturalGloss: 'He speaks well.',
            ),
            pt: GlossedSentence(
              text: 'Fala bem.',
              literalGloss: '(He) speaks well.',
              naturalGloss: 'He speaks well.',
            ),
            it: GlossedSentence(
              text: 'Parla bene.',
              literalGloss: '(He) speaks well.',
              naturalGloss: 'He speaks well.',
            ),
            fr: GlossedSentence(
              text: 'Il parle bien.',
              literalGloss: 'He speaks well.',
              naturalGloss: 'He speaks well.',
            ),
          ),
        ],
        watchOut:
            'Notice já/ya sits before the whole verb phrase in '
            'Portuguese and Spanish, while già/déjà slot inside it in '
            'Italian and French — copying one pair\'s word order onto '
            'the other pair reads as foreign, even though the meaning '
            'survives either way.',
      ),
    ],
  ),
  LessonPart(
    title: 'Irregular Adverbs',
    topics: [
      GrammarTopic(
        id: 'topic_irregular_adverbs',
        name: 'Well & Badly — the Adverbs That Break the Rule',
        cefrLevel: 'A1',
        ruleSummary:
            'A handful of the most common adverbs are irregular: they '
            'never take -mente/-ment, and their form doesn\'t visually '
            'derive from the matching adjective the way lenta→lentamente '
            'does. "Well" and "badly" are the two you\'ll use constantly.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Canta bien.',
              literalGloss: '(He) sings well.',
              naturalGloss: 'He sings well.',
            ),
            pt: GlossedSentence(
              text: 'Canta bem.',
              literalGloss: '(He) sings well.',
              naturalGloss: 'He sings well.',
            ),
            it: GlossedSentence(
              text: 'Canta bene.',
              literalGloss: '(He) sings well.',
              naturalGloss: 'He sings well.',
            ),
            fr: GlossedSentence(
              text: 'Il chante bien.',
              literalGloss: 'He sings well.',
              naturalGloss: 'He sings well.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Canta mal.',
              literalGloss: '(He) sings badly.',
              naturalGloss: 'He sings badly.',
            ),
            pt: GlossedSentence(
              text: 'Canta mal.',
              literalGloss: '(He) sings badly.',
              naturalGloss: 'He sings badly.',
            ),
            it: GlossedSentence(
              text: 'Canta male.',
              literalGloss: '(He) sings badly.',
              naturalGloss: 'He sings badly.',
            ),
            fr: GlossedSentence(
              text: 'Il chante mal.',
              literalGloss: 'He sings badly.',
              naturalGloss: 'He sings badly.',
            ),
          ),
        ],
        watchOut:
            'The good news: this exception is aligned across all four — '
            'none of them build "well" from bueno/bom/buono/bon with a '
            'suffix, so once you\'ve learned it\'s irregular in one, '
            'expect irregular in all four, not just the one you\'re '
            'studying.',
      ),
    ],
  ),
];
