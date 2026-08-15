import 'package:flutter/material.dart';
import '../models/grammar_topic.dart';
import 'chapter1_nouns.dart';
import 'chapter2_adjectives.dart';
import 'chapter3_adverbs.dart';
import 'chapter4_articles.dart';
import 'chapter5_pronouns.dart';
import 'chapter6_verbs.dart';
import 'chapter7_prepositions.dart';
import 'chapter8_syntax.dart';
import 'chapter9_reflexives.dart';
import 'chapter10_past_tense.dart';
import 'chapter11_future.dart';
import 'chapter12_imperfect.dart';
import 'chapter13_future_conditional.dart';
import 'chapter14_relative_pronouns.dart';

class Chapter {
  final String id;
  final String title;
  final String subtitle;
  final IconData icon;
  final List<LessonPart> parts;

  const Chapter({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.parts,
  });

  /// Flattened topics across every part — used by the quiz generator and
  /// anywhere else that doesn't care about part boundaries.
  List<GrammarTopic> get allTopics => [for (final p in parts) ...p.topics];
}

const List<Chapter> chapters = [
  Chapter(
    id: 'ch1',
    title: 'Chapter 1',
    subtitle: 'Nouns — gender & plurals',
    icon: Icons.menu_book_outlined,
    parts: chapter1Nouns,
  ),
  Chapter(
    id: 'ch2',
    title: 'Chapter 2',
    subtitle: 'Adjectives — agreement, position & comparison',
    icon: Icons.palette_outlined,
    parts: chapter2Adjectives,
  ),
  Chapter(
    id: 'ch3',
    title: 'Chapter 3',
    subtitle: 'Adverbs — formation, position & irregulars',
    icon: Icons.speed_outlined,
    parts: chapter3Adverbs,
  ),
  Chapter(
    id: 'ch4',
    title: 'Chapter 4',
    subtitle: 'Articles — definite, indefinite & partitive',
    icon: Icons.article_outlined,
    parts: chapter4Articles,
  ),
  Chapter(
    id: 'ch5',
    title: 'Chapter 5',
    subtitle: 'Pronouns — subject, object, possessive & demonstrative',
    icon: Icons.people_outline,
    parts: chapter5Pronouns,
  ),
  Chapter(
    id: 'ch6',
    title: 'Chapter 6',
    subtitle: 'Verbs — to be, present tense & key irregulars',
    icon: Icons.bolt_outlined,
    parts: chapter6Verbs,
  ),
  Chapter(
    id: 'ch7',
    title: 'Chapter 7',
    subtitle: 'Prepositions — location & accompaniment',
    icon: Icons.explore_outlined,
    parts: chapter7Prepositions,
  ),
  Chapter(
    id: 'ch8',
    title: 'Chapter 8',
    subtitle: 'Syntax — negation & questions',
    icon: Icons.forum_outlined,
    parts: chapter8Syntax,
  ),
  Chapter(
    id: 'ch9',
    title: 'Chapter 9',
    subtitle: 'Reflexive Verbs — pronouns & meaning shift',
    icon: Icons.loop_outlined,
    parts: chapter9Reflexives,
  ),
  Chapter(
    id: 'ch10',
    title: 'Chapter 10',
    subtitle: 'The Conversational Past — formation & auxiliaries',
    icon: Icons.history_outlined,
    parts: chapter10PastTense,
  ),
  Chapter(
    id: 'ch11',
    title: 'Chapter 11',
    subtitle: 'Future & Progressive — plans & ongoing actions',
    icon: Icons.trending_up_outlined,
    parts: chapter11Future,
  ),
  Chapter(
    id: 'ch12',
    title: 'Chapter 12',
    subtitle: 'The Imperfect — habitual & background past',
    icon: Icons.history_edu_outlined,
    parts: chapter12Imperfect,
  ),
  Chapter(
    id: 'ch13',
    title: 'Chapter 13',
    subtitle: 'Simple Future & Conditional',
    icon: Icons.update_outlined,
    parts: chapter13FutureConditional,
  ),
  Chapter(
    id: 'ch14',
    title: 'Chapter 14',
    subtitle: 'Relative Pronouns — that, which, whose & where',
    icon: Icons.link_outlined,
    parts: chapter14RelativePronouns,
  ),
];
