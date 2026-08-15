import '../models/grammar_topic.dart';

/// Chapter 9: Reflexive Verbs — pronouns and the transitive/reflexive
/// meaning shift, taught comparatively across Spanish, Portuguese,
/// Italian, and French.
const List<LessonPart> chapter9Reflexives = [
  LessonPart(
    title: 'Reflexive Pronouns',
    topics: [
      GrammarTopic(
        id: 'topic_reflexive_pronouns',
        name: 'Reflexive Pronouns & Conjugation',
        cefrLevel: 'A2',
        ruleSummary:
            'Reflexive verbs take a pronoun matching the subject '
            '(myself, yourself...) placed before the conjugated verb, '
            'the same way other object pronouns behave. English rarely '
            'uses a reflexive for these meanings ("my name is," not "I '
            'call myself"), which is why dropping the pronoun is a '
            'common error regardless of a learner\'s native language.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Me levanto a las siete.',
              literalGloss: 'Myself I-get-up at the seven.',
              naturalGloss: 'I get up at seven.',
            ),
            pt: GlossedSentence(
              text: 'Eu me levanto às sete.',
              literalGloss: 'I myself get-up at seven.',
              naturalGloss: 'I get up at seven.',
            ),
            it: GlossedSentence(
              text: 'Mi alzo alle sette.',
              literalGloss: 'Myself I-get-up at-the seven.',
              naturalGloss: 'I get up at seven.',
            ),
            fr: GlossedSentence(
              text: 'Je me lève à sept heures.',
              literalGloss: 'I myself get-up at seven hours.',
              naturalGloss: 'I get up at seven.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Me llamo Ana.',
              literalGloss: 'Myself I-call Ana.',
              naturalGloss: 'My name is Ana.',
            ),
            pt: GlossedSentence(
              text: 'Eu me chamo Ana.',
              literalGloss: 'I myself call Ana.',
              naturalGloss: 'My name is Ana.',
            ),
            it: GlossedSentence(
              text: 'Mi chiamo Ana.',
              literalGloss: 'Myself I-call Ana.',
              naturalGloss: 'My name is Ana.',
            ),
            fr: GlossedSentence(
              text: "Je m'appelle Ana.",
              literalGloss: 'I myself-call Ana.',
              naturalGloss: 'My name is Ana.',
            ),
          ),
        ],
        watchOut:
            'llamarse/chamar-se/chiamarsi/s\'appeler is the single most '
            'common reflexive verb a beginner needs, and it has no '
            'reflexive-shaped English equivalent at all — memorize this '
            'one first, since intuition won\'t help you here.',
      ),
    ],
  ),
  LessonPart(
    title: 'Reflexive vs. Non-Reflexive',
    topics: [
      GrammarTopic(
        id: 'topic_reflexive_meaning_shift',
        name: 'Same Verb, Different Meaning',
        cefrLevel: 'A2',
        ruleSummary:
            'Many verbs pair a transitive form (action done to someone '
            'else) with a reflexive form (action done to oneself), and '
            'the shift is consistent — except in Portuguese, which '
            'often uses the same bare verb for both meanings, relying '
            'on context and the missing object instead of a reflexive '
            'pronoun.',
        examples: [
          ExampleSet(
            es: GlossedSentence(
              text: 'Despierto a mi hijo.',
              literalGloss: 'I-wake to my son.',
              naturalGloss: 'I wake up my son.',
            ),
            pt: GlossedSentence(
              text: 'Acordo meu filho.',
              literalGloss: 'I-wake my son.',
              naturalGloss: 'I wake up my son.',
            ),
            it: GlossedSentence(
              text: 'Sveglio mio figlio.',
              literalGloss: 'I-wake my son.',
              naturalGloss: 'I wake up my son.',
            ),
            fr: GlossedSentence(
              text: 'Je réveille mon fils.',
              literalGloss: 'I wake my son.',
              naturalGloss: 'I wake up my son.',
            ),
          ),
          ExampleSet(
            es: GlossedSentence(
              text: 'Me despierto temprano.',
              literalGloss: 'Myself I-wake early.',
              naturalGloss: 'I wake up early.',
            ),
            pt: GlossedSentence(
              text: 'Acordo cedo.',
              literalGloss: 'I-wake early.',
              naturalGloss: 'I wake up early.',
            ),
            it: GlossedSentence(
              text: 'Mi sveglio presto.',
              literalGloss: 'Myself I-wake early.',
              naturalGloss: 'I wake up early.',
            ),
            fr: GlossedSentence(
              text: 'Je me réveille tôt.',
              literalGloss: 'I myself wake early.',
              naturalGloss: 'I wake up early.',
            ),
          ),
        ],
        watchOut:
            'Portuguese is the outlier: it doesn\'t need -se to flip '
            'acordar from "wake someone" to "wake up (myself)" — the '
            'missing object already does that work. Adding "me" '
            '(Eu me acordo cedo) isn\'t wrong, just noticeably more '
            'formal/written than the bare form everyone actually says.',
      ),
    ],
  ),
];
