import 'dart:math';
import 'package:flutter/material.dart';
import '../content/chapters.dart';
import '../state/badges.dart';
import '../state/game_state.dart';

const _xpPerCorrectAnswer = 10;

enum _Lang { es, pt, it, fr }

extension on _Lang {
  String get label => switch (this) {
        _Lang.es => 'Spanish',
        _Lang.pt => 'Portuguese',
        _Lang.it => 'Italian',
        _Lang.fr => 'French',
      };
}

class _Question {
  final String sentence;
  final _Lang answer;
  const _Question({required this.sentence, required this.answer});
}

/// "Guess the Language" — shown an isolated sentence, pick which of the
/// four languages it's from. Tests the pattern recognition that's the
/// actual point of learning these four comparatively, and needs no
/// authored quiz content: it's generated straight from the chapter's
/// own example sentences.
class QuizScreen extends StatefulWidget {
  final Chapter chapter;
  const QuizScreen({super.key, required this.chapter});

  @override
  State<QuizScreen> createState() => _QuizScreenState();
}

class _QuizScreenState extends State<QuizScreen> {
  late final List<_Question> _questions;
  int _index = 0;
  int _score = 0;
  _Lang? _picked;
  late Set<String> _badgesBeforeQuiz;

  @override
  void initState() {
    super.initState();
    _badgesBeforeQuiz = {...gameState.unlockedBadges};
    final questions = <_Question>[];
    for (final topic in widget.chapter.allTopics) {
      for (final example in topic.examples) {
        questions.add(_Question(sentence: example.es.text, answer: _Lang.es));
        questions.add(_Question(sentence: example.pt.text, answer: _Lang.pt));
        questions.add(_Question(sentence: example.it.text, answer: _Lang.it));
        questions.add(_Question(sentence: example.fr.text, answer: _Lang.fr));
      }
    }
    questions.shuffle(Random());
    _questions = questions;
  }

  void _pick(_Lang lang) {
    if (_picked != null) return;
    final correct = lang == _questions[_index].answer;
    setState(() {
      _picked = lang;
      if (correct) _score++;
    });
    if (correct) {
      gameState.addXp(_xpPerCorrectAnswer);
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(SnackBar(
          content: Text('+$_xpPerCorrectAnswer XP 🎉'),
          duration: const Duration(milliseconds: 700),
          behavior: SnackBarBehavior.floating,
          margin: const EdgeInsets.only(bottom: 96, left: 120, right: 120),
        ));
    }
  }

  void _next() {
    setState(() {
      _picked = null;
      _index++;
      if (_index >= _questions.length) {
        gameState.recordQuizResult(widget.chapter.id, _score, _questions.length);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    if (_questions.isEmpty || _index >= _questions.length) {
      final newBadges = gameState.unlockedBadges.difference(_badgesBeforeQuiz);
      final perfect = _questions.isNotEmpty && _score == _questions.length;
      return Scaffold(
        appBar: AppBar(title: Text('${widget.chapter.title} Practice')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(perfect ? '🎉' : '✅', style: const TextStyle(fontSize: 48)),
                const SizedBox(height: 12),
                Text('$_score / ${_questions.length} correct', style: theme.textTheme.headlineSmall),
                const SizedBox(height: 4),
                Text('+${_score * _xpPerCorrectAnswer} XP earned', style: theme.textTheme.bodyLarge),
                if (newBadges.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  Text('New badge!', style: theme.textTheme.titleMedium),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    children: [
                      for (final id in newBadges)
                        Chip(
                          avatar: Text(allBadges.firstWhere((b) => b.id == id).emoji),
                          label: Text(allBadges.firstWhere((b) => b.id == id).label),
                        ),
                    ],
                  ),
                ],
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: () => Navigator.of(context).popUntil((route) => route.isFirst),
                  child: const Text('Back to dashboard'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final question = _questions[_index];
    return Scaffold(
      appBar: AppBar(title: Text('${widget.chapter.title} Practice')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Question ${_index + 1} of ${_questions.length}', style: theme.textTheme.labelLarge),
            const SizedBox(height: 8),
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: LinearProgressIndicator(value: _index / _questions.length, minHeight: 6),
            ),
            const SizedBox(height: 32),
            Text('Which language is this?', style: theme.textTheme.titleMedium),
            const SizedBox(height: 12),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Text(
                  question.sentence,
                  style: theme.textTheme.headlineSmall,
                  textAlign: TextAlign.center,
                ),
              ),
            ),
            const SizedBox(height: 24),
            for (final lang in _Lang.values) _AnswerButton(
              lang: lang,
              question: question,
              picked: _picked,
              onTap: () => _pick(lang),
            ),
            const Spacer(),
            if (_picked != null)
              FilledButton(
                onPressed: _next,
                child: Text(_index + 1 == _questions.length ? 'See score' : 'Next'),
              ),
          ],
        ),
      ),
    );
  }
}

class _AnswerButton extends StatelessWidget {
  final _Lang lang;
  final _Question question;
  final _Lang? picked;
  final VoidCallback onTap;

  const _AnswerButton({
    required this.lang,
    required this.question,
    required this.picked,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    Color? bg;
    if (picked != null) {
      if (lang == question.answer) {
        bg = Colors.green.withValues(alpha: 0.25);
      } else if (lang == picked) {
        bg = theme.colorScheme.errorContainer;
      }
    }
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: OutlinedButton(
        onPressed: picked == null ? onTap : null,
        style: OutlinedButton.styleFrom(
          backgroundColor: bg,
          padding: const EdgeInsets.symmetric(vertical: 14),
        ),
        child: Text(lang.label),
      ),
    );
  }
}
