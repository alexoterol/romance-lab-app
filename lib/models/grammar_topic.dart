/// One example sentence in one language, with both a word-for-word and
/// a natural English gloss so learners can see *why* the words are ordered
/// that way, not just what the sentence means.
class GlossedSentence {
  final String text;
  final String literalGloss;
  final String naturalGloss;

  const GlossedSentence({
    required this.text,
    required this.literalGloss,
    required this.naturalGloss,
  });
}

/// The same idea expressed in all four languages side by side — the
/// comparative unit the whole app is built around.
class ExampleSet {
  final GlossedSentence es;
  final GlossedSentence pt;
  final GlossedSentence it;
  final GlossedSentence fr;

  const ExampleSet({
    required this.es,
    required this.pt,
    required this.it,
    required this.fr,
  });
}

/// One grammar rule taught once, across all four languages, with an
/// optional flag for where the pattern stops transferring cleanly.
class GrammarTopic {
  final String id;
  final String name;
  final String cefrLevel;
  final String ruleSummary;
  final List<ExampleSet> examples;
  final String? watchOut;

  const GrammarTopic({
    required this.id,
    required this.name,
    required this.cefrLevel,
    required this.ruleSummary,
    required this.examples,
    this.watchOut,
  });
}

/// A chapter is chopped into parts so a lesson reads as a handful of
/// short sittings (with a progress bar) instead of one long scroll.
class LessonPart {
  final String title;
  final List<GrammarTopic> topics;

  const LessonPart({required this.title, required this.topics});
}
