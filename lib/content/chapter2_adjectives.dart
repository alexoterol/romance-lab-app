import '../models/grammar_topic.dart';

/// Chapter 2: Adjectives — agreement, position, and comparison, taught
/// comparatively across Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter2Adjectives = [
  LessonPart(
    title: 'Agreement & Position',
    topics: [
      GrammarTopic(
        id: 'topic_adjective_agreement',
        name: 'Adjective Agreement',
        cefrLevel: 'A1',
        ruleSummary:
            'Adjectives agree in gender and number with the noun they '
            'modify in all four languages — the feminine and plural '
            'endings largely mirror the noun endings from Chapter 1.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Tengo un coche rojo.',
              literalGloss: 'I-have a car red.',
              naturalGloss: 'I have a red car.',
            ),
            pt: GlossedSentence(
              text: 'Tenho um carro vermelho.',
              literalGloss: 'I-have a car red.',
              naturalGloss: 'I have a red car.',
            ),
            it: GlossedSentence(
              text: 'Ho una macchina rossa.',
              literalGloss: 'I-have a car red.',
              naturalGloss: 'I have a red car.',
            ),
            fr: GlossedSentence(
              text: "J'ai une voiture rouge.",
              literalGloss: 'I have a car red.',
              naturalGloss: 'I have a red car.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Los coches rojos son rápidos.',
              literalGloss: 'The cars red are fast.',
              naturalGloss: 'The red cars are fast.',
            ),
            pt: GlossedSentence(
              text: 'Os carros vermelhos são rápidos.',
              literalGloss: 'The cars red are fast.',
              naturalGloss: 'The red cars are fast.',
            ),
            it: GlossedSentence(
              text: 'Le macchine rosse sono veloci.',
              literalGloss: 'The cars red are fast.',
              naturalGloss: 'The red cars are fast.',
            ),
            fr: GlossedSentence(
              text: 'Les voitures rouges sont rapides.',
              literalGloss: 'The cars red are fast.',
              naturalGloss: 'The red cars are fast.',
            ),
          ),
        ],
        watchOut:
            'Notice the adjective takes the plural too, not just the '
            'noun — a single plural noun with a singular adjective is '
            'wrong in all four languages, unlike English where "red" '
            'never changes.',
      ),
      GrammarTopic(
        id: 'topic_adjective_position',
        name: 'Adjective Position & Meaning Shift',
        cefrLevel: 'A1',
        ruleSummary:
            'Spanish, Portuguese, and Italian normally place descriptive '
            'adjectives after the noun. French places many short, '
            'common adjectives (beauty, age, goodness, size) before it '
            'instead. In Spanish, Portuguese, and Italian, a handful of '
            'adjectives — including this one — flip meaning depending on '
            'which side of the noun they land on.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Leo un libro interesante.',
              literalGloss: 'I-read a book interesting.',
              naturalGloss: "I'm reading an interesting book.",
            ),
            pt: GlossedSentence(
              text: 'Leio um livro interessante.',
              literalGloss: 'I-read a book interesting.',
              naturalGloss: "I'm reading an interesting book.",
            ),
            it: GlossedSentence(
              text: 'Leggo un libro interessante.',
              literalGloss: 'I-read a book interesting.',
              naturalGloss: "I'm reading an interesting book.",
            ),
            fr: GlossedSentence(
              text: 'Je lis un livre intéressant.',
              literalGloss: 'I read a book interesting.',
              naturalGloss: "I'm reading an interesting book.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'un gran hombre / un hombre grande',
              literalGloss: 'a great man / a big man',
              naturalGloss: 'same word, meaning flips with position.',
            ),
            pt: GlossedSentence(
              text: 'um grande homem / um homem grande',
              literalGloss: 'a great man / a big man',
              naturalGloss: 'same word, meaning flips with position.',
            ),
            it: GlossedSentence(
              text: "un grand'uomo / un uomo grande",
              literalGloss: 'a great man / a big man',
              naturalGloss: 'same word, meaning flips with position.',
            ),
            fr: GlossedSentence(
              text: 'un grand homme (no postposed equivalent)',
              literalGloss: 'a great/tall man',
              naturalGloss: 'French doesn\'t move "grand" after homme for size.',
            ),
          ),
        ],
        watchOut:
            'French does not postpose grand for people to mean '
            '"physically big" the way ES/PT/IT postpose grande — French '
            'rephrases instead (Cet homme est grand). Don\'t force this '
            'one into the shared pattern; it genuinely stops '
            'transferring at French.',
      ),
    ],
  ),
  LessonPart(
    title: 'Comparison',
    topics: [
      GrammarTopic(
        id: 'topic_comparatives_superlatives',
        name: 'Comparatives & Superlatives',
        cefrLevel: 'A2',
        ruleSummary:
            'All four build a comparative the same way: a word meaning '
            '"more" placed before the adjective, plus a word for "than." '
            'The superlative just adds the definite article in front. '
            'One of the cleanest structural matches across all four '
            'languages.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Ana es más alta que Juan.',
              literalGloss: 'Ana is more tall than Juan.',
              naturalGloss: 'Ana is taller than Juan.',
            ),
            pt: GlossedSentence(
              text: 'Ana é mais alta que Juan.',
              literalGloss: 'Ana is more tall than Juan.',
              naturalGloss: 'Ana is taller than Juan.',
            ),
            it: GlossedSentence(
              text: 'Ana è più alta di Juan.',
              literalGloss: 'Ana is more tall than Juan.',
              naturalGloss: 'Ana is taller than Juan.',
            ),
            fr: GlossedSentence(
              text: 'Ana est plus grande que Juan.',
              literalGloss: 'Ana is more tall than Juan.',
              naturalGloss: 'Ana is taller than Juan.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Ana es la más alta de la clase.',
              literalGloss: 'Ana is the more tall of the class.',
              naturalGloss: 'Ana is the tallest in the class.',
            ),
            pt: GlossedSentence(
              text: 'Ana é a mais alta da turma.',
              literalGloss: 'Ana is the more tall of-the class.',
              naturalGloss: 'Ana is the tallest in the class.',
            ),
            it: GlossedSentence(
              text: 'Ana è la più alta della classe.',
              literalGloss: 'Ana is the more tall of-the class.',
              naturalGloss: 'Ana is the tallest in the class.',
            ),
            fr: GlossedSentence(
              text: 'Ana est la plus grande de la classe.',
              literalGloss: 'Ana is the more tall of the class.',
              naturalGloss: 'Ana is the tallest in the class.',
            ),
          ),
        ],
        watchOut:
            'Italian breaks from the other three on the word for "than" '
            'before a noun or pronoun: it uses di (contracting with the '
            'article, as in della), not che. Che is reserved for '
            'comparing two clauses or two adjectives about the same '
            'subject — using it here is a very common learner slip.',
      ),
    ],
  ),
];
