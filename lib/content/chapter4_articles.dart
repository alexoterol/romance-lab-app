import '../models/grammar_topic.dart';

/// Chapter 4: Articles — definite, indefinite, and partitive, taught
/// comparatively across Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter4Articles = [
  LessonPart(
    title: 'Definite Article',
    topics: [
      GrammarTopic(
        id: 'topic_article_contraction',
        name: 'Definite Article + Preposition Contraction',
        cefrLevel: 'A1',
        ruleSummary:
            'The definite article fuses with certain prepositions. '
            'Portuguese contracts the most pervasively; Spanish and '
            'Italian contract narrowly (a/de + el/il); French contracts '
            'only à and de with le. All four converge on the same '
            'underlying idea, which makes this one of the best "teach '
            'once" points in the curriculum.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Vengo del mercado.',
              literalGloss: 'I-come of-the market.',
              naturalGloss: "I'm coming from the market.",
            ),
            pt: GlossedSentence(
              text: 'Venho do mercado.',
              literalGloss: 'I-come of-the market.',
              naturalGloss: "I'm coming from the market.",
            ),
            it: GlossedSentence(
              text: 'Vengo dal mercato.',
              literalGloss: 'I-come from-the market.',
              naturalGloss: "I'm coming from the market.",
            ),
            fr: GlossedSentence(
              text: 'Je viens du marché.',
              literalGloss: 'I come of-the market.',
              naturalGloss: "I'm coming from the market.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Voy al cine.',
              literalGloss: 'I-go to-the cinema.',
              naturalGloss: "I'm going to the movies.",
            ),
            pt: GlossedSentence(
              text: 'Vou ao cinema.',
              literalGloss: 'I-go to-the cinema.',
              naturalGloss: "I'm going to the movies.",
            ),
            it: GlossedSentence(
              text: 'Vado al cinema.',
              literalGloss: 'I-go to-the cinema.',
              naturalGloss: "I'm going to the movies.",
            ),
            fr: GlossedSentence(
              text: 'Je vais au cinéma.',
              literalGloss: 'I go to-the cinema.',
              naturalGloss: "I'm going to the movies.",
            ),
          ),
        ],
      ),
      GrammarTopic(
        id: 'topic_article_omission_professions',
        name: 'Dropping the Article with Professions',
        cefrLevel: 'A1',
        ruleSummary:
            'After "to be," a bare, unmodified profession drops the '
            'article in all four languages — this is a genuine '
            'Romance-wide convergence, not just an ES/PT/IT pattern. The '
            'article comes back the moment the profession is modified '
            'by an adjective.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Soy médico.',
              literalGloss: '(I-)am doctor.',
              naturalGloss: "I'm a doctor.",
            ),
            pt: GlossedSentence(
              text: 'Sou médico.',
              literalGloss: '(I-)am doctor.',
              naturalGloss: "I'm a doctor.",
            ),
            it: GlossedSentence(
              text: 'Sono medico.',
              literalGloss: '(I-)am doctor.',
              naturalGloss: "I'm a doctor.",
            ),
            fr: GlossedSentence(
              text: 'Je suis médecin.',
              literalGloss: 'I am doctor.',
              naturalGloss: "I'm a doctor.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Es un buen médico.',
              literalGloss: '(He-)is a good doctor.',
              naturalGloss: 'He is a good doctor.',
            ),
            pt: GlossedSentence(
              text: 'É um bom médico.',
              literalGloss: '(He-)is a good doctor.',
              naturalGloss: 'He is a good doctor.',
            ),
            it: GlossedSentence(
              text: 'È un buon medico.',
              literalGloss: '(He-)is a good doctor.',
              naturalGloss: 'He is a good doctor.',
            ),
            fr: GlossedSentence(
              text: "C'est un bon médecin.",
              literalGloss: 'It-is a good doctor.',
              naturalGloss: 'He is a good doctor.',
            ),
          ),
        ],
        watchOut:
            "French adds its own extra wrinkle here: once the noun "
            "phrase carries an article, French switches from il est to "
            "c'est. Spanish, Portuguese, and Italian have no equivalent "
            "choice to make — ser/estar-type verbs stay the same either "
            "way.",
      ),
    ],
  ),
  LessonPart(
    title: 'Indefinite & Partitive',
    topics: [
      GrammarTopic(
        id: 'topic_indefinite_partitive',
        name: 'The Indefinite Article & Partitive "Some"',
        cefrLevel: 'A2',
        ruleSummary:
            'For a single countable thing ("a coffee"), all four line '
            'up closely. For an unspecified amount ("some coffee"), '
            'Italian and French require a partitive article (del/della, '
            'du/de la) — Spanish and Portuguese instead just drop the '
            'article entirely.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Quiero un café.',
              literalGloss: 'I-want a coffee.',
              naturalGloss: 'I want a coffee.',
            ),
            pt: GlossedSentence(
              text: 'Quero um café.',
              literalGloss: 'I-want a coffee.',
              naturalGloss: 'I want a coffee.',
            ),
            it: GlossedSentence(
              text: 'Voglio un caffè.',
              literalGloss: 'I-want a coffee.',
              naturalGloss: 'I want a coffee.',
            ),
            fr: GlossedSentence(
              text: 'Je veux un café.',
              literalGloss: 'I want a coffee.',
              naturalGloss: 'I want a coffee.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Quiero café.',
              literalGloss: 'I-want coffee.',
              naturalGloss: 'I want (some) coffee.',
            ),
            pt: GlossedSentence(
              text: 'Quero café.',
              literalGloss: 'I-want coffee.',
              naturalGloss: 'I want (some) coffee.',
            ),
            it: GlossedSentence(
              text: 'Voglio del caffè.',
              literalGloss: 'I-want some-the coffee.',
              naturalGloss: 'I want some coffee.',
            ),
            fr: GlossedSentence(
              text: 'Je veux du café.',
              literalGloss: 'I want of-the coffee.',
              naturalGloss: 'I want some coffee.',
            ),
          ),
        ],
        watchOut:
            'This is the reverse of most patterns in this app: Spanish '
            'and Portuguese are the ones that agree with each other '
            'here, while Italian sides with French, not with its usual '
            'ES/PT partners. Dropping del/du in Italian or French reads '
            'as terse and foreign, not just informal.',
      ),
    ],
  ),
];
