import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:romance_lab/main.dart';

void main() {
  testWidgets('Home lists both chapters and opens Chapter 1', (WidgetTester tester) async {
    await tester.pumpWidget(const RomanceLabApp());

    expect(find.text('Chapter 1'), findsOneWidget);
    expect(find.text('Chapter 2'), findsOneWidget);

    await tester.tap(find.text('Chapter 1'));
    await tester.pumpAndSettle();

    expect(find.text('Grammatical Gender & Noun Endings'), findsOneWidget);
    expect(find.text('El libro es nuevo.'), findsOneWidget);
  });

  testWidgets('Tapping an example reveals its glosses', (WidgetTester tester) async {
    await tester.pumpWidget(const RomanceLabApp());
    await tester.tap(find.text('Chapter 1'));
    await tester.pumpAndSettle();

    expect(find.text('Tap to reveal translation'), findsWidgets);

    await tester.tap(find.text('El libro es nuevo.'));
    await tester.pumpAndSettle();

    expect(find.text('→ The book is new.'), findsOneWidget);
  });

  testWidgets('Practice quiz scores an answer', (WidgetTester tester) async {
    await tester.pumpWidget(const RomanceLabApp());
    await tester.tap(find.text('Chapter 1'));
    await tester.pumpAndSettle();

    await tester.dragUntilVisible(
      find.text('Practice this chapter'),
      find.byType(ListView),
      const Offset(0, -300),
    );
    await tester.tap(find.text('Practice this chapter'));
    await tester.pumpAndSettle();

    expect(find.text('Which language is this?'), findsOneWidget);
    expect(find.text('Spanish'), findsOneWidget);

    // Answering any option should reveal a "Next" or "See score" action.
    await tester.tap(find.text('Spanish'));
    await tester.pumpAndSettle();

    expect(find.textContaining('Next').evaluate().isNotEmpty || find.textContaining('See score').evaluate().isNotEmpty, isTrue);
  });
}
