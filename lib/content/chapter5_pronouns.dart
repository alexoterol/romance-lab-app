import '../models/grammar_topic.dart';

/// Chapter 5: Pronouns — subject, object, possessive, and demonstrative,
/// taught comparatively across Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter5Pronouns = [
  LessonPart(
    title: 'Subject Pronouns',
    topics: [
      GrammarTopic(
        id: 'topic_subject_pronouns',
        name: 'Subject Pronouns & Pro-Drop',
        cefrLevel: 'A1',
        ruleSummary:
            'Spanish, Portuguese, and Italian are pro-drop: the verb '
            'ending already encodes the subject, so the pronoun is '
            'normally left out. French is not pro-drop — the subject '
            'pronoun is grammatically required.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Hablo español.',
              literalGloss: '(I-)speak Spanish.',
              naturalGloss: 'I speak Spanish.',
            ),
            pt: GlossedSentence(
              text: 'Falo português.',
              literalGloss: '(I-)speak Portuguese.',
              naturalGloss: 'I speak Portuguese.',
            ),
            it: GlossedSentence(
              text: 'Parlo italiano.',
              literalGloss: '(I-)speak Italian.',
              naturalGloss: 'I speak Italian.',
            ),
            fr: GlossedSentence(
              text: 'Je parle français.',
              literalGloss: 'I speak French.',
              naturalGloss: 'I speak French.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: '¿Dónde vives?',
              literalGloss: 'Where (you-)live?',
              naturalGloss: 'Where do you live?',
            ),
            pt: GlossedSentence(
              text: 'Onde você mora?',
              literalGloss: 'Where you live?',
              naturalGloss: 'Where do you live?',
            ),
            it: GlossedSentence(
              text: 'Dove abiti?',
              literalGloss: 'Where (you-)live?',
              naturalGloss: 'Where do you live?',
            ),
            fr: GlossedSentence(
              text: 'Où habites-tu ?',
              literalGloss: 'Where live-you?',
              naturalGloss: 'Where do you live?',
            ),
          ),
        ],
        watchOut:
            'Learners coming from French (or English) over-use subject '
            'pronouns in ES/PT/IT — grammatically tolerated but marked '
            'and unnatural, and in some contexts it changes emphasis.',
      ),
    ],
  ),
  LessonPart(
    title: 'Object Pronouns',
    topics: [
      GrammarTopic(
        id: 'topic_direct_object_pronouns',
        name: 'Direct Object Pronouns',
        cefrLevel: 'A2',
        ruleSummary:
            'A direct object pronoun replaces the direct object noun '
            'and, in all four languages, goes before the conjugated '
            'verb — unlike English, which puts it after.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Lo veo.',
              literalGloss: 'It I-see.',
              naturalGloss: 'I see it.',
            ),
            pt: GlossedSentence(
              text: 'Eu o vejo.',
              literalGloss: 'I it see.',
              naturalGloss: 'I see it.',
            ),
            it: GlossedSentence(
              text: 'Lo vedo.',
              literalGloss: 'It I-see.',
              naturalGloss: 'I see it.',
            ),
            fr: GlossedSentence(
              text: 'Je le vois.',
              literalGloss: 'I it see.',
              naturalGloss: 'I see it.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Las compro.',
              literalGloss: 'Them(f) I-buy.',
              naturalGloss: "I'm buying them.",
            ),
            pt: GlossedSentence(
              text: 'Eu as compro.',
              literalGloss: 'I them(f) buy.',
              naturalGloss: "I'm buying them.",
            ),
            it: GlossedSentence(
              text: 'Le compro.',
              literalGloss: 'Them(f) I-buy.',
              naturalGloss: "I'm buying them.",
            ),
            fr: GlossedSentence(
              text: 'Je les achète.',
              literalGloss: 'I them buy.',
              naturalGloss: "I'm buying them.",
            ),
          ),
        ],
        watchOut:
            'With an infinitive, Spanish, Portuguese, and Italian all '
            'attach the pronoun onto the end of it (verlo, vê-lo, '
            'vederlo) — French keeps it separate and still in front '
            '(le voir). Attaching a pronoun to a French infinitive is a '
            'very ES/PT/IT-shaped mistake.',
      ),
      GrammarTopic(
        id: 'topic_indirect_object_pronouns',
        name: 'Indirect Object Pronouns',
        cefrLevel: 'A2',
        ruleSummary:
            'Indirect object pronouns ("to/for someone") also precede '
            'the conjugated verb in all four. In the third person, all '
            'four use a form that\'s distinct from the direct object '
            'pronoun for the same person — le/lhe/gli/lui.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Le doy el libro.',
              literalGloss: 'To-him/her I-give the book.',
              naturalGloss: 'I give him/her the book.',
            ),
            pt: GlossedSentence(
              text: 'Eu lhe dou o livro.',
              literalGloss: 'I to-him give the book.',
              naturalGloss: 'I give him the book.',
            ),
            it: GlossedSentence(
              text: 'Gli do il libro.',
              literalGloss: 'To-him I-give the book.',
              naturalGloss: 'I give him the book.',
            ),
            fr: GlossedSentence(
              text: 'Je lui donne le livre.',
              literalGloss: 'I to-him give the book.',
              naturalGloss: 'I give him the book.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Nos escriben.',
              literalGloss: 'To-us (they-)write.',
              naturalGloss: 'They write to us.',
            ),
            pt: GlossedSentence(
              text: 'Eles nos escrevem.',
              literalGloss: 'They to-us write.',
              naturalGloss: 'They write to us.',
            ),
            it: GlossedSentence(
              text: 'Ci scrivono.',
              literalGloss: 'To-us (they-)write.',
              naturalGloss: 'They write to us.',
            ),
            fr: GlossedSentence(
              text: 'Ils nous écrivent.',
              literalGloss: 'They to-us write.',
              naturalGloss: 'They write to us.',
            ),
          ),
        ],
        watchOut:
            'Notice the first/second-person forms (nos/nous, ci) are '
            'identical whether the pronoun is direct or indirect — only '
            'the third person (le/lhe/gli/lui vs. lo/o/lo/le) actually '
            'distinguishes the two roles in any of these languages.',
      ),
    ],
  ),
  LessonPart(
    title: 'Possessives',
    topics: [
      GrammarTopic(
        id: 'topic_possessive_adjectives',
        name: 'Possessive Adjectives',
        cefrLevel: 'A1',
        ruleSummary:
            'Possessive adjectives agree with the thing possessed, not '
            'the possessor — true in all four, unlike English "his/her." '
            'Portuguese, Italian, and French show this with full gender '
            'agreement (meu/minha, mio/mia, mon/ma). Spanish is the '
            'outlier: mi/tu/su don\'t change for gender at all, only for '
            'number (mis/tus/sus).',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Mi hermano es alto.',
              literalGloss: 'My brother is tall.',
              naturalGloss: 'My brother is tall.',
            ),
            pt: GlossedSentence(
              text: 'Meu irmão é alto.',
              literalGloss: 'My(m) brother is tall.',
              naturalGloss: 'My brother is tall.',
            ),
            it: GlossedSentence(
              text: 'Mio fratello è alto.',
              literalGloss: 'My(m) brother is tall.',
              naturalGloss: 'My brother is tall.',
            ),
            fr: GlossedSentence(
              text: 'Mon frère est grand.',
              literalGloss: 'My(m) brother is tall.',
              naturalGloss: 'My brother is tall.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Mi hermana es alta.',
              literalGloss: 'My brother is tall. (mi unchanged)',
              naturalGloss: 'My sister is tall.',
            ),
            pt: GlossedSentence(
              text: 'Minha irmã é alta.',
              literalGloss: 'My(f) sister is tall.',
              naturalGloss: 'My sister is tall.',
            ),
            it: GlossedSentence(
              text: 'Mia sorella è alta.',
              literalGloss: 'My(f) sister is tall.',
              naturalGloss: 'My sister is tall.',
            ),
            fr: GlossedSentence(
              text: 'Ma sœur est grande.',
              literalGloss: 'My(f) sister is tall.',
              naturalGloss: 'My sister is tall.',
            ),
          ),
        ],
        watchOut:
            'mi stayed exactly the same in both Spanish examples above — '
            'that\'s not a mistake, Spanish singular possessives simply '
            'don\'t inflect for gender. Expect the opposite instinct to '
            'misfire in both directions: Spanish speakers forgetting to '
            'change meu/mio/mon for gender, and PT/IT/FR speakers '
            'inventing a nonexistent "mia" in Spanish.',
      ),
    ],
  ),
  LessonPart(
    title: 'Demonstratives',
    topics: [
      GrammarTopic(
        id: 'topic_demonstratives',
        name: 'This, That, and That Over There',
        cefrLevel: 'A2',
        ruleSummary:
            'Demonstratives agree in gender and number in all four. '
            'Spanish and Portuguese keep a full three-way distance '
            'distinction (this / that / that-over-there). Italian and '
            'French only distinguish two degrees, with French needing '
            'an extra -ci/-là suffix to be explicit about distance.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Este libro es mío.',
              literalGloss: 'This book is mine.',
              naturalGloss: 'This book is mine.',
            ),
            pt: GlossedSentence(
              text: 'Este livro é meu.',
              literalGloss: 'This book is mine.',
              naturalGloss: 'This book is mine.',
            ),
            it: GlossedSentence(
              text: 'Questo libro è mio.',
              literalGloss: 'This book is mine.',
              naturalGloss: 'This book is mine.',
            ),
            fr: GlossedSentence(
              text: 'Ce livre-ci est à moi.',
              literalGloss: 'This book-here is to me.',
              naturalGloss: 'This book is mine.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Aquel libro es interesante.',
              literalGloss: 'That book (over there) is interesting.',
              naturalGloss: 'That book over there is interesting.',
            ),
            pt: GlossedSentence(
              text: 'Aquele livro é interessante.',
              literalGloss: 'That book (over there) is interesting.',
              naturalGloss: 'That book over there is interesting.',
            ),
            it: GlossedSentence(
              text: 'Quel libro è interessante.',
              literalGloss: 'That book is interesting.',
              naturalGloss: 'That book is interesting.',
            ),
            fr: GlossedSentence(
              text: 'Ce livre-là est intéressant.',
              literalGloss: 'That book-there is interesting.',
              naturalGloss: 'That book over there is interesting.',
            ),
          ),
        ],
        watchOut:
            'Italian\'s quel covers both "that" and "that over there" — '
            'it doesn\'t mark the extra distance the way aquel/aquele '
            'do. Don\'t go looking for a third Italian demonstrative '
            'word; it simply doesn\'t have one in everyday use.',
      ),
    ],
  ),
];
