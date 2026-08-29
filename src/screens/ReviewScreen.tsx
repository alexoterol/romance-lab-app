import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { getDueCards, gradeCard, Rating, type StudyCard } from "../core/srs";
import { buildDeckFromCurriculum } from "../core/deck";
import { loadDeck, saveDeck } from "../storage/asyncStorageAdapter";
import { curriculum, resolveContent } from "../content/index";
import type { VocabCard, ComparisonRow } from "../core/types";
import { colors, spacing, radius, typography, languageColors, languageNames } from "../theme";

const LANGS = ["es", "pt", "it", "fr"] as const;

function isVocabCard(content: VocabCard | ComparisonRow): content is VocabCard {
  return "answers" in content;
}

export default function ReviewScreen() {
  const [fullDeck, setFullDeck] = useState<StudyCard[] | null>(null);
  const [queue, setQueue] = useState<StudyCard[]>([]);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    (async () => {
      let deck = await loadDeck();
      if (deck.length === 0) {
        // First launch: seed the deck from the whole curriculum.
        deck = buildDeckFromCurriculum(curriculum);
        await saveDeck(deck);
      }
      setFullDeck(deck);
      setQueue(getDueCards(deck));
    })();
  }, []);

  const currentCard = queue[0];
  const content = currentCard ? resolveContent(currentCard.contentId) : undefined;

  const rate = useCallback(
    async (rating: Rating) => {
      if (!currentCard || !fullDeck) return;
      const updated = gradeCard(currentCard, rating as Exclude<Rating, Rating.Manual>);
      const nextDeck = fullDeck.map((c) => (c.id === updated.id ? updated : c));
      setFullDeck(nextDeck);
      await saveDeck(nextDeck);
      setQueue((q) => q.slice(1));
      setRevealed(false);
    },
    [currentCard, fullDeck]
  );

  if (fullDeck === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!currentCard || !content) {
    return (
      <View style={styles.center}>
        <Text style={typography.heading}>All caught up 🎉</Text>
        <Text style={styles.muted}>Come back later for your next review.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.progress}>{queue.length} card{queue.length === 1 ? "" : "s"} left today</Text>

      <View style={styles.card}>
        {isVocabCard(content) ? (
          <VocabCardFace card={content} revealed={revealed} />
        ) : (
          <ComparisonRowFace row={content} revealed={revealed} />
        )}
      </View>

      {!revealed ? (
        <TouchableOpacity style={styles.revealButton} onPress={() => setRevealed(true)}>
          <Text style={styles.revealButtonText}>Show answer</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.gradeRow}>
          <GradeButton label="Again" color={colors.danger} onPress={() => rate(Rating.Again)} />
          <GradeButton label="Hard" color={colors.warning} onPress={() => rate(Rating.Hard)} />
          <GradeButton label="Good" color={colors.success} onPress={() => rate(Rating.Good)} />
          <GradeButton label="Easy" color={colors.primary} onPress={() => rate(Rating.Easy)} />
        </View>
      )}
    </View>
  );
}

function VocabCardFace({ card, revealed }: { card: VocabCard; revealed: boolean }) {
  return (
    <View style={{ gap: spacing.md }}>
      <Text style={styles.prompt}>{card.prompt}</Text>
      {revealed &&
        LANGS.map((lang) => (
          <View key={lang} style={styles.answerRow}>
            <View style={[styles.langTag, { backgroundColor: languageColors[lang] }]}>
              <Text style={styles.langTagText}>{languageNames[lang]}</Text>
            </View>
            <Text style={styles.answerText}>{card.answers[lang]}</Text>
          </View>
        ))}
      {revealed && card.example && (
        <Text style={styles.exampleText}>e.g. "{card.example.enNatural}"</Text>
      )}
    </View>
  );
}

function ComparisonRowFace({ row, revealed }: { row: ComparisonRow; revealed: boolean }) {
  return (
    <View style={{ gap: spacing.md }}>
      <Text style={styles.prompt}>{row.concept}</Text>
      {revealed &&
        LANGS.map((lang) => (
          <View key={lang} style={styles.answerRow}>
            <View style={[styles.langTag, { backgroundColor: languageColors[lang] }]}>
              <Text style={styles.langTagText}>{languageNames[lang]}</Text>
            </View>
            <Text style={styles.answerText}>{row.rule[lang]}</Text>
          </View>
        ))}
      {revealed && <Text style={styles.exampleText}>e.g. "{row.example.enNatural}"</Text>}
    </View>
  );
}

function GradeButton({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.gradeButton, { borderColor: color }]} onPress={onPress}>
      <Text style={[styles.gradeButtonText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, gap: spacing.lg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm },
  muted: { ...typography.caption, color: colors.textMuted },
  progress: { ...typography.caption, color: colors.textMuted, textAlign: "center" },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    justifyContent: "center",
  },
  prompt: { ...typography.title, color: colors.text, textAlign: "center" },
  answerRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  langTag: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2, width: 90 },
  langTagText: { color: "#fff", fontSize: 12, fontWeight: "600", textAlign: "center" },
  answerText: { ...typography.body, color: colors.text, flexShrink: 1 },
  exampleText: { ...typography.caption, color: colors.textMuted, fontStyle: "italic", marginTop: spacing.sm },
  revealButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  revealButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  gradeRow: { flexDirection: "row", gap: spacing.sm },
  gradeButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  gradeButtonText: { fontWeight: "700" },
});
