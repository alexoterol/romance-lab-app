import 'package:flutter/material.dart';
import '../content/chapters.dart';
import '../state/badges.dart';
import '../state/game_state.dart';
import 'lesson_screen.dart';

const _accentColors = [Colors.teal, Colors.deepOrange, Colors.indigo, Colors.pink];

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Romance Lab')),
      body: ListenableBuilder(
        listenable: gameState,
        builder: (context, _) {
          final nextChapter = chapters.firstWhere(
            (c) => gameState.quizResults[c.id] == null,
            orElse: () => chapters.first,
          );
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const _StatusHeader(),
              const SizedBox(height: 16),
              const _BadgeRow(),
              const SizedBox(height: 24),
              Text('Continue learning', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              _ContinueCard(chapter: nextChapter),
              const SizedBox(height: 24),
              Text('All chapters', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              for (var i = 0; i < chapters.length; i++)
                _ChapterTile(chapter: chapters[i], accent: _accentColors[i % _accentColors.length]),
            ],
          );
        },
      ),
    );
  }
}

class _StatusHeader extends StatelessWidget {
  const _StatusHeader();

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      color: theme.colorScheme.primaryContainer,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Level ${gameState.level}', style: theme.textTheme.headlineSmall),
                if (gameState.streak > 0)
                  Chip(
                    avatar: const Text('🔥'),
                    label: Text('${gameState.streak}-day streak'),
                    backgroundColor: theme.colorScheme.surface,
                  ),
              ],
            ),
            const SizedBox(height: 12),
            TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: gameState.levelProgress),
              duration: const Duration(milliseconds: 500),
              curve: Curves.easeOut,
              builder: (context, value, _) => ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(value: value, minHeight: 10),
              ),
            ),
            const SizedBox(height: 6),
            Text('${gameState.xp} XP · ${100 - gameState.xp % 100} XP to level ${gameState.level + 1}',
                style: theme.textTheme.bodySmall),
            const Divider(height: 28),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Curriculum progress', style: theme.textTheme.labelLarge),
                Text('${gameState.quizResults.length} / ${chapters.length} chapters',
                    style: theme.textTheme.labelLarge),
              ],
            ),
            const SizedBox(height: 6),
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: TweenAnimationBuilder<double>(
                tween: Tween(begin: 0, end: gameState.quizResults.length / chapters.length),
                duration: const Duration(milliseconds: 500),
                curve: Curves.easeOut,
                builder: (context, value, _) => LinearProgressIndicator(
                  value: value,
                  minHeight: 8,
                  color: theme.colorScheme.tertiary,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _BadgeRow extends StatelessWidget {
  const _BadgeRow();

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return SizedBox(
      height: 88,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: allBadges.length,
        separatorBuilder: (_, __) => const SizedBox(width: 12),
        itemBuilder: (context, index) {
          final badge = allBadges[index];
          final unlocked = gameState.unlockedBadges.contains(badge.id);
          return Opacity(
            opacity: unlocked ? 1 : 0.35,
            child: Tooltip(
              message: badge.description,
              child: SizedBox(
                width: 76,
                child: Column(
                  children: [
                    CircleAvatar(
                      radius: 24,
                      backgroundColor: unlocked ? theme.colorScheme.secondaryContainer : theme.colorScheme.surfaceContainerHighest,
                      child: Text(badge.emoji, style: const TextStyle(fontSize: 20)),
                    ),
                    const SizedBox(height: 4),
                    Text(badge.label, style: theme.textTheme.labelSmall, textAlign: TextAlign.center, maxLines: 2),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

class _ContinueCard extends StatelessWidget {
  final Chapter chapter;
  const _ContinueCard({required this.chapter});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: CircleAvatar(child: Icon(chapter.icon)),
        title: Text(chapter.title),
        subtitle: Text(chapter.subtitle),
        trailing: const Icon(Icons.arrow_forward),
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute(builder: (_) => LessonScreen(chapter: chapter)),
        ),
      ),
    );
  }
}

class _ChapterTile extends StatelessWidget {
  final Chapter chapter;
  final Color accent;
  const _ChapterTile({required this.chapter, required this.accent});

  @override
  Widget build(BuildContext context) {
    final result = gameState.quizResults[chapter.id];
    final theme = Theme.of(context);
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: CircleAvatar(
          backgroundColor: accent.withValues(alpha: 0.15),
          child: Icon(chapter.icon, color: accent),
        ),
        title: Text(chapter.title, style: theme.textTheme.titleMedium),
        subtitle: Text(chapter.subtitle),
        trailing: result == null
            ? const Icon(Icons.chevron_right)
            : Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (result.isPerfect) const Text('⭐', style: TextStyle(fontSize: 16)),
                  const SizedBox(width: 4),
                  Text('${result.bestScore}/${result.totalQuestions}', style: theme.textTheme.labelLarge),
                ],
              ),
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute(builder: (_) => LessonScreen(chapter: chapter)),
        ),
      ),
    );
  }
}
