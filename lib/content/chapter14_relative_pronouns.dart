import '../models/grammar_topic.dart';

/// Chapter 14: Relative Pronouns — "that/which/who" and "whose/where,"
/// taught comparatively across Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter14RelativePronouns = [
  LessonPart(
    title: '"That / Which / Who"',
    topics: [
      GrammarTopic(
        id: 'topic_relative_que',
        name: 'The All-Purpose Relative Pronoun',
        cefrLevel: 'B1',
        ruleSummary:
            'Spanish, Portuguese, and Italian use the same word — que/'
            'que/che — as the relative pronoun whether it\'s the subject '
            'or the object of its clause. French is the odd one out: it '
            'distinguishes qui (subject) from que (object), a '
            'distinction the other three don\'t make at all.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'El libro que compré es interesante.',
              literalGloss: 'The book that (I-)bought is interesting.',
              naturalGloss: 'The book that I bought is interesting.',
            ),
            pt: GlossedSentence(
              text: 'O livro que comprei é interessante.',
              literalGloss: 'The book that (I-)bought is interesting.',
              naturalGloss: 'The book that I bought is interesting.',
            ),
            it: GlossedSentence(
              text: 'Il libro che ho comprato è interessante.',
              literalGloss: 'The book that I-have bought is interesting.',
              naturalGloss: 'The book that I bought is interesting.',
            ),
            fr: GlossedSentence(
              text: "Le livre que j'ai acheté est intéressant.",
              literalGloss: 'The book that I have bought is interesting.',
              naturalGloss: 'The book that I bought is interesting.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'La mujer que habla español es mi profesora.',
              literalGloss: 'The woman that speaks Spanish is my teacher.',
              naturalGloss: 'The woman who speaks Spanish is my teacher.',
            ),
            pt: GlossedSentence(
              text: 'A mulher que fala português é minha professora.',
              literalGloss: 'The woman that speaks Portuguese is my teacher.',
              naturalGloss: 'The woman who speaks Portuguese is my teacher.',
            ),
            it: GlossedSentence(
              text: 'La donna che parla italiano è la mia insegnante.',
              literalGloss: 'The woman that speaks Italian is the my teacher.',
              naturalGloss: 'The woman who speaks Italian is my teacher.',
            ),
            fr: GlossedSentence(
              text: 'La femme qui parle français est mon professeur.',
              literalGloss: 'The woman who(subject) speaks French is my teacher.',
              naturalGloss: 'The woman who speaks French is my teacher.',
            ),
          ),
        ],
        watchOut:
            'Compare the two French examples: que in the first (object '
            'of "bought"), qui in the second (subject of "speaks") — '
            'the other three use the exact same word, que/que/che, in '
            'both sentences. Spanish, Portuguese, and Italian speakers '
            'moving into French have to learn a distinction their own '
            'language doesn\'t make; French speakers moving the other '
            'way can safely collapse qui/que into one word.',
      ),
    ],
  ),
  LessonPart(
    title: '"Whose" & "Where"',
    topics: [
      GrammarTopic(
        id: 'topic_relative_whose_where',
        name: '"Whose" and "Where" in a Relative Clause',
        cefrLevel: 'B1',
        ruleSummary:
            'All four have dedicated relative words for location '
            '("where") and possession ("whose") — but French\'s dont is '
            'unusually broad and restructures the sentence around it, '
            'rather than slotting a possessive word in before the noun '
            'the way the other three do.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'La ciudad donde nací es pequeña.',
              literalGloss: 'The city where (I-)was-born is small.',
              naturalGloss: 'The city where I was born is small.',
            ),
            pt: GlossedSentence(
              text: 'A cidade onde nasci é pequena.',
              literalGloss: 'The city where (I-)was-born is small.',
              naturalGloss: 'The city where I was born is small.',
            ),
            it: GlossedSentence(
              text: 'La città dove sono nato è piccola.',
              literalGloss: 'The city where I-am(essere) born is small.',
              naturalGloss: 'The city where I was born is small.',
            ),
            fr: GlossedSentence(
              text: 'La ville où je suis né est petite.',
              literalGloss: 'The city where I am(être) born is small.',
              naturalGloss: 'The city where I was born is small.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'El escritor cuyo libro leí es famoso.',
              literalGloss: 'The writer whose book (I-)read is famous.',
              naturalGloss: 'The writer whose book I read is famous.',
            ),
            pt: GlossedSentence(
              text: 'O escritor cujo livro li é famoso.',
              literalGloss: 'The writer whose book (I-)read is famous.',
              naturalGloss: 'The writer whose book I read is famous.',
            ),
            it: GlossedSentence(
              text: 'Lo scrittore il cui libro ho letto è famoso.',
              literalGloss: 'The writer the whose book I-have read is famous.',
              naturalGloss: 'The writer whose book I read is famous.',
            ),
            fr: GlossedSentence(
              text: "L'écrivain dont j'ai lu le livre est célèbre.",
              literalGloss: 'The-writer of-whom I-have read the book is famous.',
              naturalGloss: 'The writer whose book I read is famous.',
            ),
          ),
        ],
        watchOut:
            'Spanish, Portuguese, and Italian all insert a possessive '
            'relative word directly before the possessed noun (cuyo '
            'libro, cujo livro, il cui libro) — French instead keeps '
            '"le livre" as an ordinary direct object and moves dont to '
            'the front of the clause. Translating word-for-word from '
            'the other three into French produces the wrong sentence '
            'shape, not just a wrong word.',
      ),
    ],
  ),
];
