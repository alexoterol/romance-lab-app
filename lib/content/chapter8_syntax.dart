import '../models/grammar_topic.dart';

/// Chapter 8: Syntax — negation and question formation, taught
/// comparatively across Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter8Syntax = [
  LessonPart(
    title: 'Negation',
    topics: [
      GrammarTopic(
        id: 'topic_negation',
        name: 'Negation',
        cefrLevel: 'A1',
        ruleSummary:
            'All four are SVO with a preverbal negator — French is the '
            'outlier with two-part negation (ne...pas) where the others '
            'use one word.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'No hablo francés.',
              literalGloss: 'Not (I-)speak French.',
              naturalGloss: "I don't speak French.",
            ),
            pt: GlossedSentence(
              text: 'Não falo francês.',
              literalGloss: 'Not (I-)speak French.',
              naturalGloss: "I don't speak French.",
            ),
            it: GlossedSentence(
              text: 'Non parlo francese.',
              literalGloss: 'Not (I-)speak French.',
              naturalGloss: "I don't speak French.",
            ),
            fr: GlossedSentence(
              text: 'Je ne parle pas français.',
              literalGloss: 'I not speak not French.',
              naturalGloss: "I don't speak French.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'No como nada.',
              literalGloss: 'Not (I-)eat nothing.',
              naturalGloss: "I don't eat anything.",
            ),
            pt: GlossedSentence(
              text: 'Não como nada.',
              literalGloss: 'Not (I-)eat nothing.',
              naturalGloss: "I don't eat anything.",
            ),
            it: GlossedSentence(
              text: 'Non mangio niente.',
              literalGloss: 'Not (I-)eat nothing.',
              naturalGloss: "I don't eat anything.",
            ),
            fr: GlossedSentence(
              text: 'Je ne mange rien.',
              literalGloss: 'I not eat nothing.',
              naturalGloss: "I don't eat anything.",
            ),
          ),
        ],
        watchOut:
            'Two things at once here: first, no...nada / não...nada / '
            'non...niente is the required, standard structure in those '
            'three — not a mistake to avoid, unlike English\'s single-'
            'negative rule. Second, French swaps pas out entirely for '
            'rien rather than stacking them — French negation is a '
            'slot (ne + pas/rien/jamais/personne...), not "always add '
            'pas."',
      ),
    ],
  ),
  LessonPart(
    title: 'Questions',
    topics: [
      GrammarTopic(
        id: 'topic_questions',
        name: 'Question Formation',
        cefrLevel: 'A1',
        ruleSummary:
            'Yes/no questions are formed by intonation alone in ES/PT/'
            'IT. French allows formal subject-verb inversion, and — '
            'more common in speech — wraps the sentence in est-ce que '
            'instead of inverting at all.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: '¿Hablas inglés?',
              literalGloss: '(You-)speak English?',
              naturalGloss: 'Do you speak English?',
            ),
            pt: GlossedSentence(
              text: 'Você fala inglês?',
              literalGloss: 'You speak English?',
              naturalGloss: 'Do you speak English?',
            ),
            it: GlossedSentence(
              text: 'Parli inglese?',
              literalGloss: '(You-)speak English?',
              naturalGloss: 'Do you speak English?',
            ),
            fr: GlossedSentence(
              text: 'Parles-tu anglais ?',
              literalGloss: 'Speak-you English?',
              naturalGloss: 'Do you speak English?',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: '¿Qué comes?',
              literalGloss: 'What (you-)eat?',
              naturalGloss: 'What are you eating?',
            ),
            pt: GlossedSentence(
              text: 'O que você come?',
              literalGloss: 'What you eat?',
              naturalGloss: 'What are you eating?',
            ),
            it: GlossedSentence(
              text: 'Cosa mangi?',
              literalGloss: 'What (you-)eat?',
              naturalGloss: 'What are you eating?',
            ),
            fr: GlossedSentence(
              text: "Qu'est-ce que tu manges ?",
              literalGloss: 'What-is-it-that you eat?',
              naturalGloss: 'What are you eating?',
            ),
          ),
        ],
        watchOut:
            'Est-ce que looks intimidating but is just a fixed wrapper '
            'that lets French ask a question without inverting the '
            'verb — in casual speech it\'s actually more common than '
            'inversion (Que manges-tu ?). Portuguese, notably, doesn\'t '
            'invert for questions at all, even with a question word — '
            'it keeps ordinary SVO order and relies on the word itself '
            'and intonation.',
      ),
    ],
  ),
];
