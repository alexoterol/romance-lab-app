import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import { topicsById } from "../content/index";
import { SavedItemStore } from "../core/bookmarks";
import { bookmarksAdapter } from "../storage/asyncStorageAdapter";
import { colors, spacing, radius, typography, languageColors, languageNames } from "../theme";

const LANGS = ["es", "pt", "it", "fr"] as const;
const store = new SavedItemStore(bookmarksAdapter);

type Props = NativeStackScreenProps<RootStackParamList, "Lesson">;

export default function LessonScreen({ route }: Props) {
  const topic = topicsById.get(route.params.topicId);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      await store.hydrate();
      setSavedIds(new Set(store.list().map((i) => i.contentId)));
    })();
  }, []);

  if (!topic) {
    return (
      <View style={styles.center}>
        <Text>Lesson not found.</Text>
      </View>
    );
  }

  async function toggleSave(kind: "vocab_card" | "comparison_row", id: string) {
    await store.toggle(kind, id, [topic!.id]);
    setSavedIds(new Set(store.list().map((i) => i.contentId)));
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.chapter}>Chapter {topic.chapterNumber} · {topic.cefr}</Text>
      <Text style={typography.title}>{topic.title}</Text>
      <Text style={styles.intro}>{topic.introduction}</Text>

      <Text style={styles.sectionHeading}>Comparison</Text>
      {topic.comparisonTable.map((row) => (
        <View key={row.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.concept}>{row.concept}</Text>
            <TouchableOpacity onPress={() => toggleSave("comparison_row", row.id)}>
              <Text style={styles.saveIcon}>{savedIds.has(row.id) ? "★" : "☆"}</Text>
            </TouchableOpacity>
          </View>
          {LANGS.map((lang) => (
            <View key={lang} style={styles.langBlock}>
              <View style={[styles.langTag, { backgroundColor: languageColors[lang] }]}>
                <Text style={styles.langTagText}>{languageNames[lang]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rule}>{row.rule[lang]}</Text>
                <Text style={styles.example}>{row.example[lang]}</Text>
              </View>
            </View>
          ))}
          <Text style={styles.gloss}>"{row.example.enNatural}"</Text>
          {row.note && <Text style={styles.note}>Note: {row.note}</Text>}
        </View>
      ))}

      <Text style={styles.sectionHeading}>Vocabulary</Text>
      {topic.vocabCards.map((v) => (
        <View key={v.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.concept}>{v.prompt}</Text>
            <TouchableOpacity onPress={() => toggleSave("vocab_card", v.id)}>
              <Text style={styles.saveIcon}>{savedIds.has(v.id) ? "★" : "☆"}</Text>
            </TouchableOpacity>
          </View>
          {LANGS.map((lang) => (
            <Text key={lang} style={styles.vocabLine}>
              <Text style={{ color: languageColors[lang], fontWeight: "700" }}>{languageNames[lang]}: </Text>
              {v.answers[lang]}
            </Text>
          ))}
        </View>
      ))}

      {topic.culturalNotes.length > 0 && (
        <>
          <Text style={styles.sectionHeading}>Did you know?</Text>
          {topic.culturalNotes.map((note) => (
            <View key={note.id} style={styles.card}>
              <Text style={styles.concept}>{note.title}</Text>
              <Text style={styles.example}>{note.body}</Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  chapter: { ...typography.caption, color: colors.textMuted },
  intro: { ...typography.body, color: colors.textMuted },
  sectionHeading: { ...typography.heading, marginTop: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  concept: { ...typography.heading, fontSize: 17, flex: 1 },
  saveIcon: { fontSize: 22, color: colors.primary, paddingLeft: spacing.sm },
  langBlock: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" },
  langTag: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2, width: 90, marginTop: 2 },
  langTagText: { color: "#fff", fontSize: 12, fontWeight: "600", textAlign: "center" },
  rule: { ...typography.body, color: colors.text },
  example: { ...typography.caption, color: colors.textMuted, fontStyle: "italic" },
  gloss: { ...typography.caption, color: colors.textMuted, textAlign: "right" },
  note: { ...typography.caption, color: colors.warning },
  vocabLine: { ...typography.body, color: colors.text },
});
