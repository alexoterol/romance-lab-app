import '../models/grammar_topic.dart';

/// Chapter 1: Nouns — gender and plural formation, taught comparatively
/// across Spanish, Portuguese, Italian, and French.
const List<GrammarTopic> chapter1Nouns = [
  GrammarTopic(
    id: 'topic_gender_endings',
    name: 'Grammatical Gender & Noun Endings',
    cefrLevel: 'A1',
    ruleSummary:
        'Every noun carries a grammatical gender. In Spanish, Portuguese, '
        'and Italian, the ending is a strong hint: -o usually marks '
        'masculine, -a usually marks feminine. French gives no such hint — '
        'gender has to be memorized with the noun.',
    examples: [
      ExampleSet(
        es: GlossedSentence(
          text: 'El libro es nuevo.',
          literalGloss: 'The book is new.',
          naturalGloss: 'The book is new.',
        ),
        pt: GlossedSentence(
          text: 'O livro é novo.',
          literalGloss: 'The book is new.',
          naturalGloss: 'The book is new.',
        ),
        it: GlossedSentence(
          text: 'Il libro è nuovo.',
          literalGloss: 'The book is new.',
          naturalGloss: 'The book is new.',
        ),
        fr: GlossedSentence(
          text: 'Le livre est neuf.',
          literalGloss: 'The book is new.',
          naturalGloss: 'The book is new.',
        ),
      ),
      ExampleSet(
        es: GlossedSentence(
          text: 'La casa es vieja.',
          literalGloss: 'The house is old.',
          naturalGloss: 'The house is old.',
        ),
        pt: GlossedSentence(
          text: 'A casa é velha.',
          literalGloss: 'The house is old.',
          naturalGloss: 'The house is old.',
        ),
        it: GlossedSentence(
          text: 'La casa è vecchia.',
          literalGloss: 'The house is old.',
          naturalGloss: 'The house is old.',
        ),
        fr: GlossedSentence(
          text: 'La maison est vieille.',
          literalGloss: 'The house is old.',
          naturalGloss: 'The house is old.',
        ),
      ),
    ],
    watchOut:
        "livre is masculine in French despite ending in -e — exactly the "
        "kind of noun where the ES/PT/IT ending habit misleads you.",
  ),
  GrammarTopic(
    id: 'topic_plural_formation',
    name: 'Plural Formation',
    cefrLevel: 'A1',
    ruleSummary:
        'Spanish, Portuguese, and French pluralize by adding -s (or -es '
        'after a consonant). Italian is the outlier: it changes the final '
        'vowel instead (-o becomes -i, -a becomes -e) and never adds -s.',
    examples: [
      ExampleSet(
        es: GlossedSentence(
          text: 'los libros',
          literalGloss: 'the books',
          naturalGloss: 'the books',
        ),
        pt: GlossedSentence(
          text: 'os livros',
          literalGloss: 'the books',
          naturalGloss: 'the books',
        ),
        it: GlossedSentence(
          text: 'i libri',
          literalGloss: 'the books',
          naturalGloss: 'the books',
        ),
        fr: GlossedSentence(
          text: 'les livres',
          literalGloss: 'the books',
          naturalGloss: 'the books',
        ),
      ),
      ExampleSet(
        es: GlossedSentence(
          text: 'las casas',
          literalGloss: 'the houses',
          naturalGloss: 'the houses',
        ),
        pt: GlossedSentence(
          text: 'as casas',
          literalGloss: 'the houses',
          naturalGloss: 'the houses',
        ),
        it: GlossedSentence(
          text: 'le case',
          literalGloss: 'the houses',
          naturalGloss: 'the houses',
        ),
        fr: GlossedSentence(
          text: 'les maisons',
          literalGloss: 'the houses',
          naturalGloss: 'the houses',
        ),
      ),
    ],
    watchOut:
        'Because Italian plurals never add -s, plural nouns can\'t be '
        'taught as one shared rule across all four — teach ES/PT/FR '
        'together, then Italian as its own pattern.',
  ),
];
