import '../models/grammar_topic.dart';

/// Chapter 7: Prepositions — location and accompaniment, taught
/// comparatively across Spanish, Portuguese, Italian, and French.
const List<LessonPart> chapter7Prepositions = [
  LessonPart(
    title: 'Location',
    topics: [
      GrammarTopic(
        id: 'topic_location_prepositions',
        name: 'Location Prepositions ("in," "at," "to" + place names)',
        cefrLevel: 'A1',
        ruleSummary:
            'One of the least transferable patterns in the curriculum — '
            'each language carves it differently. Spanish and '
            'Portuguese use one preposition (en/em) for both cities and '
            'countries. Italian splits by type: a for cities, in for '
            'countries. French splits by the grammatical gender of the '
            'country name: à for cities, en for feminine countries, au '
            'for masculine ones.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Vivo en Madrid.',
              literalGloss: 'I-live in Madrid.',
              naturalGloss: 'I live in Madrid.',
            ),
            pt: GlossedSentence(
              text: 'Moro em Lisboa.',
              literalGloss: 'I-live in Lisbon.',
              naturalGloss: 'I live in Lisbon.',
            ),
            it: GlossedSentence(
              text: 'Vivo a Roma.',
              literalGloss: 'I-live in Rome.',
              naturalGloss: 'I live in Rome.',
            ),
            fr: GlossedSentence(
              text: "J'habite à Paris.",
              literalGloss: 'I live at Paris.',
              naturalGloss: 'I live in Paris.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Vivo en España.',
              literalGloss: 'I-live in Spain.',
              naturalGloss: 'I live in Spain.',
            ),
            pt: GlossedSentence(
              text: 'Moro em Portugal.',
              literalGloss: 'I-live in Portugal.',
              naturalGloss: 'I live in Portugal.',
            ),
            it: GlossedSentence(
              text: 'Vivo in Italia.',
              literalGloss: 'I-live in Italy.',
              naturalGloss: 'I live in Italy.',
            ),
            fr: GlossedSentence(
              text: "J'habite en France.",
              literalGloss: 'I live in France.',
              naturalGloss: 'I live in France.',
            ),
          ),
        ],
        watchOut:
            'Do not treat this as a shared rule — forcing one '
            'explanation across all four would actively mislead. Teach '
            'ES/PT together as one pattern, then IT and FR each as '
            'their own rule.',
      ),
    ],
  ),
  LessonPart(
    title: 'Accompaniment',
    topics: [
      GrammarTopic(
        id: 'topic_accompaniment_preposition',
        name: '"With" — con/com/con/avec',
        cefrLevel: 'A1',
        ruleSummary:
            'The preposition for "with" is a near-perfect cognate '
            'across all four and behaves identically — one of the '
            'simplest, most transferable prepositions in the '
            'curriculum. Spanish\'s only quirk: con fuses with mí/ti/sí '
            'into special forms (conmigo, contigo, consigo).',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Voy contigo.',
              literalGloss: 'I-go with-you(fused).',
              naturalGloss: "I'm going with you.",
            ),
            pt: GlossedSentence(
              text: 'Vou com você.',
              literalGloss: 'I-go with you.',
              naturalGloss: "I'm going with you.",
            ),
            it: GlossedSentence(
              text: 'Vado con te.',
              literalGloss: 'I-go with you.',
              naturalGloss: "I'm going with you.",
            ),
            fr: GlossedSentence(
              text: 'Je vais avec toi.',
              literalGloss: 'I go with you.',
              naturalGloss: "I'm going with you.",
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Trabajo con mi hermano.',
              literalGloss: 'I-work with my brother.',
              naturalGloss: 'I work with my brother.',
            ),
            pt: GlossedSentence(
              text: 'Trabalho com meu irmão.',
              literalGloss: 'I-work with my brother.',
              naturalGloss: 'I work with my brother.',
            ),
            it: GlossedSentence(
              text: 'Lavoro con mio fratello.',
              literalGloss: 'I-work with my brother.',
              naturalGloss: 'I work with my brother.',
            ),
            fr: GlossedSentence(
              text: 'Je travaille avec mon frère.',
              literalGloss: 'I work with my brother.',
              naturalGloss: 'I work with my brother.',
            ),
          ),
        ],
        watchOut:
            'Spanish uniquely fuses con with the first/second-person and '
            'reflexive pronouns (conmigo, contigo, consigo) — '
            'Portuguese, Italian, and French just place com/con/avec in '
            'front of the ordinary pronoun, no fusion involved.',
      ),
    ],
  ),
];
