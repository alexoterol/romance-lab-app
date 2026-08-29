import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import { reviewSummary } from "../core/srs";
import { loadDeck } from "../storage/asyncStorageAdapter";
import { colors, spacing, radius, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  const [summary, setSummary] = useState({ dueCount: 0, newCount: 0, learningCount: 0, reviewCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", refresh);
    return unsubscribe;
  }, [navigation]);

  async function refresh() {
    setLoading(true);
    const deck = await loadDeck();
    setSummary(reviewSummary(deck));
    setLoading(false);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Buongiorno. Bonjour. Bom dia. Buenos días.</Text>
      <Text style={styles.subtitle}>One system, four languages.</Text>

      <View style={styles.card}>
        <Text style={typography.heading}>Today's review</Text>
        {loading ? (
          <Text style={styles.muted}>Loading…</Text>
        ) : (
          <>
            <Text style={styles.dueCount}>{summary.dueCount}</Text>
            <Text style={styles.muted}>
              {summary.newCount} new · {summary.learningCount} learning · {summary.reviewCount} review
            </Text>
          </>
        )}
        <TouchableOpacity
          style={[styles.button, summary.dueCount === 0 && styles.buttonDisabled]}
          onPress={() => navigation.navigate("Review")}
          disabled={summary.dueCount === 0 && !loading}
        >
          <Text style={styles.buttonText}>
            {summary.dueCount > 0 ? "Start review" : "All caught up 🎉"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.row}>
        <QuickLink label="Lessons" onPress={() => navigation.navigate("Lesson", { topicId: "topic_01_nouns_gender" })} />
        <QuickLink label="Saved" onPress={() => navigation.navigate("Saved")} />
        <QuickLink label="Progress" onPress={() => navigation.navigate("Progress")} />
      </View>
    </ScrollView>
  );
}

function QuickLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.quickLink} onPress={onPress}>
      <Text style={styles.quickLinkText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  greeting: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: -spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  muted: { ...typography.caption, color: colors.textMuted },
  dueCount: { fontSize: 48, fontWeight: "700", color: colors.primary },
  button: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonDisabled: { backgroundColor: colors.border },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  row: { flexDirection: "row", gap: spacing.sm },
  quickLink: {
    flex: 1,
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  quickLinkText: { color: colors.primary, fontWeight: "600" },
});
