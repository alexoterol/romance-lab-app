/**
 * Save/bookmark system.
 *
 * Kept storage-agnostic on purpose: this module has no dependency on
 * AsyncStorage, SQLite, etc. The mobile app wires a persistence adapter
 * (see `SavedItemStore.persist` below) into whichever offline storage it
 * uses; this file just owns the logic so it's independently testable.
 */

export type SavedItemKind = "vocab_card" | "comparison_row" | "cultural_note" | "grammar_topic";

export interface SavedItem {
  id: string;
  kind: SavedItemKind;
  contentId: string;
  /** User-created labels, e.g. "verbs to drill before my DELE exam". */
  tags: string[];
  savedAt: string; // ISO date string, so this is trivially JSON-serializable
  note?: string;
}

export interface PersistenceAdapter {
  load(): Promise<SavedItem[]>;
  save(items: SavedItem[]): Promise<void>;
}

/** Simple in-memory adapter — used in tests and as a safe default. */
export class InMemoryAdapter implements PersistenceAdapter {
  private items: SavedItem[] = [];
  async load(): Promise<SavedItem[]> {
    return this.items;
  }
  async save(items: SavedItem[]): Promise<void> {
    this.items = items;
  }
}

export class SavedItemStore {
  private items: SavedItem[] = [];
  constructor(private adapter: PersistenceAdapter = new InMemoryAdapter()) {}

  async hydrate(): Promise<void> {
    this.items = await this.adapter.load();
  }

  private async persist(): Promise<void> {
    await this.adapter.save(this.items);
  }

  list(kind?: SavedItemKind): SavedItem[] {
    return kind ? this.items.filter((i) => i.kind === kind) : [...this.items];
  }

  isSaved(contentId: string): boolean {
    return this.items.some((i) => i.contentId === contentId);
  }

  async add(kind: SavedItemKind, contentId: string, tags: string[] = [], note?: string) {
    if (this.isSaved(contentId)) return;
    const item: SavedItem = {
      id: `saved_${contentId}_${Date.now()}`,
      kind,
      contentId,
      tags,
      note,
      savedAt: new Date().toISOString(),
    };
    this.items.push(item);
    await this.persist();
  }

  async remove(contentId: string) {
    this.items = this.items.filter((i) => i.contentId !== contentId);
    await this.persist();
  }

  async toggle(kind: SavedItemKind, contentId: string, tags: string[] = []) {
    if (this.isSaved(contentId)) {
      await this.remove(contentId);
    } else {
      await this.add(kind, contentId, tags);
    }
  }

  byTag(tag: string): SavedItem[] {
    return this.items.filter((i) => i.tags.includes(tag));
  }
}
