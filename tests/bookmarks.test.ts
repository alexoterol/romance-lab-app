import { describe, it, expect, beforeEach } from "vitest";
import { SavedItemStore, InMemoryAdapter } from "../src/core/bookmarks";

describe("SavedItemStore", () => {
  let store: SavedItemStore;

  beforeEach(async () => {
    store = new SavedItemStore(new InMemoryAdapter());
    await store.hydrate();
  });

  it("starts empty", () => {
    expect(store.list()).toHaveLength(0);
  });

  it("saves and lists an item", async () => {
    await store.add("vocab_card", "vocab_tree", ["chapter1"]);
    expect(store.list()).toHaveLength(1);
    expect(store.isSaved("vocab_tree")).toBe(true);
  });

  it("doesn't create duplicates for the same content", async () => {
    await store.add("vocab_card", "vocab_tree");
    await store.add("vocab_card", "vocab_tree");
    expect(store.list()).toHaveLength(1);
  });

  it("removes an item", async () => {
    await store.add("vocab_card", "vocab_tree");
    await store.remove("vocab_tree");
    expect(store.isSaved("vocab_tree")).toBe(false);
  });

  it("toggles save state", async () => {
    await store.toggle("comparison_row", "row_milk_divergence");
    expect(store.isSaved("row_milk_divergence")).toBe(true);
    await store.toggle("comparison_row", "row_milk_divergence");
    expect(store.isSaved("row_milk_divergence")).toBe(false);
  });

  it("filters by kind and by tag", async () => {
    await store.add("vocab_card", "vocab_tree", ["exam-prep"]);
    await store.add("cultural_note", "note_latin_neuter", ["fun-fact"]);
    expect(store.list("vocab_card")).toHaveLength(1);
    expect(store.byTag("exam-prep")).toHaveLength(1);
  });

  it("persists through the adapter across a fresh hydrate", async () => {
    const adapter = new InMemoryAdapter();
    const first = new SavedItemStore(adapter);
    await first.hydrate();
    await first.add("vocab_card", "vocab_book");

    const second = new SavedItemStore(adapter);
    await second.hydrate();
    expect(second.isSaved("vocab_book")).toBe(true);
  });
});
