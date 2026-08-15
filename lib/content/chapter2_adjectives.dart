import '../models/grammar_topic.dart';

/// Chapter 2: Adjectives — agreement and position, taught comparatively
/// across Spanish, Portuguese, Italian, and French.
const List<GrammarTopic> chapter2Adjectives = [
  GrammarTopic(
    id: 'topic_adjective_agreement',
    name: 'Adjective Agreement',
    cefrLevel: 'A1',
    ruleSummary:
        'Adjectives agree in gender and number with the noun they modify '
        'in all four languages — the feminine and plural endings largely '
        'mirror the noun endings from Chapter 1.',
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
        'Notice the adjective takes the plural too, not just the noun — '
        'a single plural noun with a singular adjective is wrong in all '
        'four languages, unlike English where "red" never changes.',
  ),
  GrammarTopic(
    id: 'topic_adjective_position',
    name: 'Adjective Position & Meaning Shift',
    cefrLevel: 'A1',
    ruleSummary:
        'Spanish, Portuguese, and Italian normally place descriptive '
        'adjectives after the noun. French places many short, common '
        'adjectives (beauty, age, goodness, size) before it instead. In '
        'Spanish, Portuguese, and Italian, a handful of adjectives — '
        'including this one — flip meaning depending on which side of the '
        'noun they land on.',
    examples: [
      ExampleSet(
        es: GlossedSentence(
          text: 'Leo un libro interesante.',
          literalGloss: 'I-read a book interesting.',
          naturalGloss: 'I\'m reading an interesting book.',
        ),
        pt: GlossedSentence(
          text: 'Leio um livro interessante.',
          literalGloss: 'I-read a book interesting.',
          naturalGloss: 'I\'m reading an interesting book.',
        ),
        it: GlossedSentence(
          text: 'Leggo un libro interessante.',
          literalGloss: 'I-read a book interesting.',
          naturalGloss: 'I\'m reading an interesting book.',
        ),
        fr: GlossedSentence(
          text: 'Je lis un livre intéressant.',
          literalGloss: 'I read a book interesting.',
          naturalGloss: 'I\'m reading an interesting book.',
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
        'French does not postpose grand for people to mean "physically '
        'big" the way ES/PT/IT postpose grande — French rephrases instead '
        '(Cet homme est grand). Don\'t force this one into the shared '
        'pattern; it genuinely stops transferring at French.',
  ),
];
