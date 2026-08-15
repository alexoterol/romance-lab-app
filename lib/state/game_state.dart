import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../content/chapters.dart';

class QuizResult {
  final int bestScore;
  final int totalQuestions;
  const QuizResult({required this.bestScore, required this.totalQuestions});

  bool get isPerfect => totalQuestions > 0 && bestScore == totalQuestions;
}

/// XP/level/streak/badges/quiz-history, held in one place and persisted
/// locally. This is a single global instance (not DI'd through the tree)
/// on purpose — there's one learner, one device, no auth yet.
class GameState extends ChangeNotifier {
  static const _kXp = 'xp';
  static const _kStreak = 'streak';
  static const _kLastActive = 'last_active';
  static const _kBadges = 'badges';
  static const _kResultPrefix = 'quiz_result_';

  int xp = 0;
  int streak = 0;
  DateTime? _lastActive;
  Set<String> unlockedBadges = {};
  Map<String, QuizResult> quizResults = {};

  late SharedPreferences _prefs;

  int get level => (xp ~/ 100) + 1;
  double get levelProgress => (xp % 100) / 100;

  Future<void> load() async {
    _prefs = await SharedPreferences.getInstance();
    xp = _prefs.getInt(_kXp) ?? 0;
    streak = _prefs.getInt(_kStreak) ?? 0;
    final lastActiveStr = _prefs.getString(_kLastActive);
    _lastActive = lastActiveStr != null ? DateTime.tryParse(lastActiveStr) : null;
    unlockedBadges = (_prefs.getStringList(_kBadges) ?? []).toSet();

    for (final chapter in chapters) {
      final raw = _prefs.getString('$_kResultPrefix${chapter.id}');
      if (raw == null) continue;
      final parts = raw.split('/');
      quizResults[chapter.id] = QuizResult(
        bestScore: int.parse(parts[0]),
        totalQuestions: int.parse(parts[1]),
      );
    }

    await _bumpStreakForToday();
    notifyListeners();
  }

  Future<void> _bumpStreakForToday() async {
    final today = _dateOnly(DateTime.now());
    if (_lastActive == null) {
      streak = 1;
    } else {
      final diff = today.difference(_dateOnly(_lastActive!)).inDays;
      if (diff == 1) {
        streak += 1;
      } else if (diff > 1) {
        streak = 1;
      }
      // diff == 0 (already active today): leave streak as-is.
    }
    _lastActive = today;
    await _prefs.setInt(_kStreak, streak);
    await _prefs.setString(_kLastActive, today.toIso8601String());
    if (streak >= 3) await _unlock('streak_3');
  }

  DateTime _dateOnly(DateTime d) => DateTime(d.year, d.month, d.day);

  Future<void> addXp(int amount) async {
    xp += amount;
    await _prefs.setInt(_kXp, xp);
    notifyListeners();
  }

  /// XP for correct answers is awarded per-question via [addXp] as the
  /// quiz is played; this only records the best score and unlocks badges,
  /// so it never double-counts XP already given during the run.
  Future<void> recordQuizResult(String chapterId, int score, int total) async {
    final previous = quizResults[chapterId];
    if (previous == null || score > previous.bestScore) {
      quizResults[chapterId] = QuizResult(bestScore: score, totalQuestions: total);
      await _prefs.setString('$_kResultPrefix$chapterId', '$score/$total');
    }

    await _unlock('first_steps');
    if (total > 0 && score == total) await _unlock('perfectionist');
    if (quizResults.length >= chapters.length) await _unlock('completionist');

    notifyListeners();
  }

  Future<void> _unlock(String id) async {
    if (unlockedBadges.add(id)) {
      await _prefs.setStringList(_kBadges, unlockedBadges.toList());
    }
  }
}

final gameState = GameState();
