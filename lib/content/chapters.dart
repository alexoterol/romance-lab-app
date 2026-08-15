import '../models/grammar_topic.dart';
import 'chapter1_nouns.dart';
import 'chapter2_adjectives.dart';

class Chapter {
  final String id;
  final String title;
  final String subtitle;
  final List<GrammarTopic> topics;

  const Chapter({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.topics,
  });
}

const List<Chapter> chapters = [
  Chapter(
    id: 'ch1',
    title: 'Chapter 1',
    subtitle: 'Nouns — gender & plurals',
    topics: chapter1Nouns,
  ),
  Chapter(
    id: 'ch2',
    title: 'Chapter 2',
    subtitle: 'Adjectives — agreement & position',
    topics: chapter2Adjectives,
  ),
];
