import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { State, type StudyCard } from "../core/srs";
import { loadDeck } from "../storage/asyncStorageAdapter";
import { curriculum } from "../content/index";
import { colors, spacing, radius, typography } from "../theme";

export default function ProgressScreen() {
  const [deck, setDeck] = useState<StudyCard[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadDeck().then(setDeck);
    }, [])
  );

  const total = deck.length;
  const counts = {
    new: deck.filter((c) => c.state === State.New).length,
    learning: deck.filter((c) => c.state === State.Learning || c.state === State.Relearning).length,
    review: deck.filter((c) => c.state === State.Review).length,
  };
  const matured = counts.review;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={typography.title}>Your progress</Text>

      <View style={styles.card}>
        <Text style={styles.bigNumber}>{total === 0 ? "—" : `${Math.round((matured / total) * 100)}%`}</Text>
        <Text style={styles.muted}>of your deck is in long-term review</Text>
        <ProgressBar new_={counts.new} learning={counts.learning} review={counts.review} total={total} />
      </View>

      <View style={styles.card}>
        <Text style={typography.heading}>By chapter</Text>
        {curriculum.topics.map((topic) => {
          const topicCardIds = new Set([
            ...topic.vocabCards.map((v) => `deck_${v.id}`),
            ...topic.comparisonTable.map((r) => `deck_${r.id}`),
          ]);
          const topicCards = deck.filter((c) => topicCardIds.has(c.id));
          const topicMatured = topicCards.filter((c) => c.state === State.Review).length;
          return (
            <View key={topic.id} style={styles.chapterRow}>
              <Text style={styles.chapterLabel}>
                Ch. {topic.chapterNumber} · {topic.title}
              </Text>
              <Text style={styles.muted}>
                {topicCards.length === 0 ? "not started" : `${topicMatured}/${topicCards.length} mastered`}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function ProgressBar({
  new_,
  learning,
  review,
  total,
}: {
  new_: number;
  learning: number;
  review: number;
  total: number;
}) {
  if (total === 0) return null;
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barSegment, { flex: review, backgroundColor: colors.success }]} />
      <View style={[styles.barSegment, { flex: learning, backgroundColor: colors.warning }]} />
      <View style={[styles.barSegment, { flex: new_, backgroundColor: colors.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  bigNumber: { fontSize: 40, fontWeight: "700", color: colors.primary },
  muted: { ...typography.caption, color: colors.textMuted },
  barTrack: { flexDirection: "row", height: 10, borderRadius: 5, overflow: "hidden", marginTop: spacing.sm },
  barSegment: { height: "100%" },
  chapterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  chapterLabel: { ...typography.body, color: colors.text },
});
