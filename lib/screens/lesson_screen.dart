import 'package:flutter/material.dart';
import '../content/chapters.dart';
import '../models/grammar_topic.dart';
import 'quiz_screen.dart';

const _languageLabels = ['Spanish', 'Portuguese', 'Italian', 'French'];

class LessonScreen extends StatelessWidget {
  final Chapter chapter;

  const LessonScreen({super.key, required this.chapter});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(chapter.title)),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: chapter.topics.length + 1,
        itemBuilder: (context, index) {
          if (index == chapter.topics.length) {
            return Padding(
              padding: const EdgeInsets.only(top: 8, bottom: 24),
              child: FilledButton.icon(
                icon: const Icon(Icons.quiz_outlined),
                label: const Text('Practice this chapter'),
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => QuizScreen(chapter: chapter)),
                ),
              ),
            );
          }
          return _TopicCard(topic: chapter.topics[index]);
        },
      ),
    );
  }
}

class _TopicCard extends StatelessWidget {
  final GrammarTopic topic;
  const _TopicCard({required this.topic});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      margin: const EdgeInsets.only(bottom: 20),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(topic.name, style: theme.textTheme.titleLarge),
                ),
                Chip(label: Text(topic.cefrLevel)),
              ],
            ),
            const SizedBox(height: 8),
            Text(topic.ruleSummary, style: theme.textTheme.bodyMedium),
            const SizedBox(height: 16),
            for (final example in topic.examples) ...[
              _ExampleCard(example: example),
              const SizedBox(height: 16),
            ],
            if (topic.watchOut != null) _WatchOut(text: topic.watchOut!),
          ],
        ),
      ),
    );
  }
}

/// Sentences are visible up front so learners can compare the four side
/// by side; the glosses stay hidden until tapped, so reading the row is
/// a quick "can I work out what this means?" check, not just a table.
class _ExampleCard extends StatefulWidget {
  final ExampleSet example;
  const _ExampleCard({required this.example});

  @override
  State<_ExampleCard> createState() => _ExampleCardState();
}

class _ExampleCardState extends State<_ExampleCard> {
  bool _revealed = false;

  @override
  Widget build(BuildContext context) {
    final sentences = [widget.example.es, widget.example.pt, widget.example.it, widget.example.fr];
    final theme = Theme.of(context);
    return InkWell(
      borderRadius: BorderRadius.circular(8),
      onTap: () => setState(() => _revealed = !_revealed),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Table(
            border: TableBorder.all(color: theme.dividerColor),
            columnWidths: const {
              0: FlexColumnWidth(),
              1: FlexColumnWidth(),
              2: FlexColumnWidth(),
              3: FlexColumnWidth(),
            },
            children: [
              TableRow(
                decoration: BoxDecoration(color: theme.colorScheme.surfaceContainerHighest),
                children: [
                  for (final label in _languageLabels)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 8),
                      child: Text(
                        label,
                        style: theme.textTheme.labelMedium?.copyWith(fontWeight: FontWeight.bold),
                      ),
                    ),
                ],
              ),
              TableRow(
                children: [
                  for (final s in sentences)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 8),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(s.text, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
                          AnimatedCrossFade(
                            duration: const Duration(milliseconds: 200),
                            crossFadeState: _revealed ? CrossFadeState.showFirst : CrossFadeState.showSecond,
                            firstChild: Padding(
                              padding: const EdgeInsets.only(top: 2),
                              child: Text(
                                s.literalGloss,
                                style: theme.textTheme.bodySmall?.copyWith(
                                  fontStyle: FontStyle.italic,
                                  color: theme.colorScheme.onSurfaceVariant,
                                ),
                              ),
                            ),
                            secondChild: const SizedBox(height: 0, width: double.infinity),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              Icon(
                _revealed ? Icons.visibility_off_outlined : Icons.visibility_outlined,
                size: 16,
                color: theme.colorScheme.primary,
              ),
              const SizedBox(width: 6),
              Expanded(
                child: AnimatedCrossFade(
                  duration: const Duration(milliseconds: 200),
                  crossFadeState: _revealed ? CrossFadeState.showFirst : CrossFadeState.showSecond,
                  firstChild: Text(
                    '→ ${widget.example.es.naturalGloss}',
                    style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.primary),
                  ),
                  secondChild: Text(
                    'Tap to reveal translation',
                    style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.primary),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _WatchOut extends StatelessWidget {
  final String text;
  const _WatchOut({required this.text});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      margin: const EdgeInsets.only(top: 4),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: theme.colorScheme.errorContainer.withValues(alpha: 0.4),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('⚠️ '),
          Expanded(child: Text(text, style: theme.textTheme.bodySmall)),
        ],
      ),
    );
  }
}
