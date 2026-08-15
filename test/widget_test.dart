import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:romance_lab/main.dart';
import 'package:romance_lab/state/game_state.dart';

void main() {
  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    await gameState.load();
  });

  testWidgets('Dashboard shows level/XP and opens Chapter 1 on its first part', (WidgetTester tester) async {
    await tester.pumpWidget(const RomanceLabApp());
    await tester.pumpAndSettle();

    expect(find.text('Level 1'), findsOneWidget);
    expect(find.textContaining('0 XP'), findsOneWidget);
    expect(find.textContaining('0 / 14 chapters'), findsOneWidget);

    await tester.tap(find.text('Chapter 1').first);
    await tester.pumpAndSettle();

    expect(find.text('Part 1 of 2'), findsOneWidget);
    expect(find.text('Grammatical Gender & Noun Endings'), findsOneWidget);
    expect(find.text('El libro es nuevo.'), findsOneWidget);
  });

  testWidgets('Tapping an example reveals its glosses', (WidgetTester tester) async {
    await tester.pumpWidget(const RomanceLabApp());
    await tester.pumpAndSettle();
    await tester.tap(find.text('Chapter 1').first);
    await tester.pumpAndSettle();

    expect(find.text('Tap to reveal translation'), findsWidgets);

    await tester.tap(find.text('El libro es nuevo.'));
    await tester.pumpAndSettle();

    expect(find.text('→ The book is new.'), findsOneWidget);
  });

  testWidgets('Next part advances the progress bar to the last part', (WidgetTester tester) async {
    await tester.pumpWidget(const RomanceLabApp());
    await tester.pumpAndSettle();
    await tester.tap(find.text('Chapter 1').first);
    await tester.pumpAndSettle();

    expect(find.text('Part 1 of 2'), findsOneWidget);
    await tester.tap(find.text('Next part'));
    await tester.pumpAndSettle();

    expect(find.text('Part 2 of 2'), findsOneWidget);
    expect(find.text('Plural Formation'), findsOneWidget);

    await tester.dragUntilVisible(
      find.text('Practice this chapter'),
      find.byType(ListView).last,
      const Offset(0, -300),
    );
    expect(find.text('Practice this chapter'), findsOneWidget);
  });

  testWidgets('Finishing a quiz awards XP and unlocks First Steps', (WidgetTester tester) async {
    await tester.pumpWidget(const RomanceLabApp());
    await tester.pumpAndSettle();
    await tester.tap(find.text('Chapter 1').first);
    await tester.pumpAndSettle();

    await tester.tap(find.text('Next part'));
    await tester.pumpAndSettle();
    await tester.dragUntilVisible(
      find.text('Practice this chapter'),
      find.byType(ListView).last,
      const Offset(0, -300),
    );
    await tester.tap(find.text('Practice this chapter'));
    await tester.pumpAndSettle();

    // Answer every question (correct or not, quiz still finishes).
    for (var i = 0; i < 40; i++) {
      if (find.text('Back to dashboard').evaluate().isNotEmpty) break;
      await tester.tap(find.text('Spanish'));
      await tester.pump(const Duration(milliseconds: 800)); // let the XP SnackBar clear
      final nextBtn = find.text('Next');
      final scoreBtn = find.text('See score');
      if (nextBtn.evaluate().isNotEmpty) {
        await tester.tap(nextBtn);
      } else if (scoreBtn.evaluate().isNotEmpty) {
        await tester.tap(scoreBtn);
      }
      await tester.pumpAndSettle();
    }

    expect(find.textContaining('XP earned'), findsOneWidget);

    await tester.tap(find.text('Back to dashboard'));
    await tester.pumpAndSettle();

    expect(gameState.xp, greaterThan(0));
    expect(gameState.unlockedBadges.contains('first_steps'), isTrue);
  });
}
