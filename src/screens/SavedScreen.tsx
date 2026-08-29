import React, { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SavedItemStore, type SavedItem } from "../core/bookmarks";
import { bookmarksAdapter } from "../storage/asyncStorageAdapter";
import { resolveContent } from "../content/index";
import type { VocabCard, ComparisonRow } from "../core/types";
import { colors, spacing, radius, typography } from "../theme";

const store = new SavedItemStore(bookmarksAdapter);

function isVocabCard(content: VocabCard | ComparisonRow): content is VocabCard {
  return "answers" in content;
}

export default function SavedScreen() {
  const [items, setItems] = useState<SavedItem[]>([]);

  const refresh = useCallback(async () => {
    await store.hydrate();
    setItems(store.list());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  async function remove(contentId: string) {
    await store.remove(contentId);
    await refresh();
  }

  if (items.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={typography.heading}>Nothing saved yet</Text>
        <Text style={styles.muted}>Tap the ☆ on any grammar point or word to save it here.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        const content = resolveContent(item.contentId);
        if (!content) return null;
        const label = isVocabCard(content) ? content.prompt : content.concept;
        return (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.muted}>{isVocabCard(content) ? "Vocabulary" : "Grammar point"}</Text>
            </View>
            <TouchableOpacity onPress={() => remove(item.contentId)}>
              <Text style={styles.remove}>Remove</Text>
            </TouchableOpacity>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg, gap: spacing.xs },
  muted: { ...typography.caption, color: colors.textMuted, textAlign: "center" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  label: { ...typography.body, fontWeight: "600", color: colors.text },
  remove: { color: colors.danger, fontWeight: "600" },
});
