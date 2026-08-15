import '../models/grammar_topic.dart';

/// Chapter 10: The Conversational Past — compound-past formation and
/// auxiliary choice, taught comparatively across Spanish, Portuguese,
/// Italian, and French.
const List<LessonPart> chapter10PastTense = [
  LessonPart(
    title: 'Forming the Past',
    topics: [
      GrammarTopic(
        id: 'topic_compound_past',
        name: 'The Compound Past — and Portuguese\'s Exception',
        cefrLevel: 'A2',
        ruleSummary:
            'Spanish, Italian, and French form their everyday past tense '
            'with an auxiliary verb ("have") plus a past participle. '
            'Portuguese can build the same-looking form, but it means '
            'something different there — for a simple completed action, '
            'Portuguese instead uses a one-word simple past.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'He comido.',
              literalGloss: 'I-have eaten.',
              naturalGloss: 'I have eaten / I ate.',
            ),
            pt: GlossedSentence(
              text: 'Comi.',
              literalGloss: 'I-ate.',
              naturalGloss: 'I ate.',
            ),
            it: GlossedSentence(
              text: 'Ho mangiato.',
              literalGloss: 'I-have eaten.',
              naturalGloss: 'I have eaten / I ate.',
            ),
            fr: GlossedSentence(
              text: "J'ai mangé.",
              literalGloss: 'I have eaten.',
              naturalGloss: 'I have eaten / I ate.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Hemos trabajado mucho.',
              literalGloss: 'We-have worked a-lot.',
              naturalGloss: 'We have worked a lot.',
            ),
            pt: GlossedSentence(
              text: 'Trabalhamos muito.',
              literalGloss: 'We-worked a-lot.',
              naturalGloss: 'We worked a lot.',
            ),
            it: GlossedSentence(
              text: 'Abbiamo lavorato molto.',
              literalGloss: 'We-have worked a-lot.',
              naturalGloss: 'We have worked a lot.',
            ),
            fr: GlossedSentence(
              text: 'Nous avons beaucoup travaillé.',
              literalGloss: 'We have a-lot worked.',
              naturalGloss: 'We have worked a lot.',
            ),
          ),
        ],
        watchOut:
            'Portuguese\'s compound form ("Tenho comido") isn\'t a '
            'direct translation of he comido/ho mangiato/j\'ai mangé — '
            'it means "I have been eating (repeatedly/habitually)," a '
            'different meaning entirely. Reaching for it as the '
            'everyday past is the single most common ES/IT/FR-speaker '
            'mistake in Portuguese.',
      ),
    ],
  ),
  LessonPart(
    title: 'Auxiliary Choice',
    topics: [
      GrammarTopic(
        id: 'topic_auxiliary_choice',
        name: 'Have vs. Be as the Auxiliary',
        cefrLevel: 'B1',
        ruleSummary:
            'Italian and French choose between two auxiliary verbs '
            '("have" or "be") depending on the main verb — "be" mostly '
            'for motion/change-of-state verbs, "have" for everything '
            'else. Spanish and Portuguese never make this choice: they '
            'use a single auxiliary (haber/ter) for every compound '
            'tense.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'He comido pan.',
              literalGloss: 'I-have eaten bread.',
              naturalGloss: 'I have eaten bread.',
            ),
            pt: GlossedSentence(
              text: 'Comi pão.',
              literalGloss: 'I-ate bread.',
              naturalGloss: 'I ate bread.',
            ),
            it: GlossedSentence(
              text: 'Ho mangiato pane.',
              literalGloss: 'I-have(avere) eaten bread.',
              naturalGloss: 'I have eaten bread.',
            ),
            fr: GlossedSentence(
              text: "J'ai mangé du pain.",
              literalGloss: 'I have(avoir) eaten of-the bread.',
              naturalGloss: 'I have eaten bread.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'He ido al cine.',
              literalGloss: 'I-have gone to-the cinema.',
              naturalGloss: 'I have gone to the movies.',
            ),
            pt: GlossedSentence(
              text: 'Fui ao cinema.',
              literalGloss: 'I-went to-the cinema.',
              naturalGloss: 'I went to the movies.',
            ),
            it: GlossedSentence(
              text: 'Sono andato al cinema.',
              literalGloss: 'I-am(essere) gone to-the cinema.',
              naturalGloss: 'I have gone to the movies.',
            ),
            fr: GlossedSentence(
              text: 'Je suis allé au cinéma.',
              literalGloss: 'I am(être) gone to-the cinema.',
              naturalGloss: 'I have gone to the movies.',
            ),
          ),
        ],
        watchOut:
            'Italian and French switch to "be" specifically for motion '
            'verbs like "go" — and once "be" is the auxiliary, the '
            'participle also agrees in gender/number with the subject '
            '(andato/andata, allé/allée), which never happens with '
            '"have." Spanish and Portuguese never have to think about '
            'either of these.',
      ),
    ],
  ),
];
