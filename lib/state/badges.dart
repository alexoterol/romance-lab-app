class BadgeDef {
  final String id;
  final String label;
  final String emoji;
  final String description;

  const BadgeDef({
    required this.id,
    required this.label,
    required this.emoji,
    required this.description,
  });
}

const List<BadgeDef> allBadges = [
  BadgeDef(
    id: 'first_steps',
    label: 'First Steps',
    emoji: '👣',
    description: 'Finish your first practice quiz.',
  ),
  BadgeDef(
    id: 'perfectionist',
    label: 'Perfectionist',
    emoji: '💯',
    description: 'Score 100% on a practice quiz.',
  ),
  BadgeDef(
    id: 'streak_3',
    label: 'On a Roll',
    emoji: '🔥',
    description: 'Come back 3 days in a row.',
  ),
  BadgeDef(
    id: 'completionist',
    label: 'Completionist',
    emoji: '🏆',
    description: 'Complete a quiz for every chapter.',
  ),
];
