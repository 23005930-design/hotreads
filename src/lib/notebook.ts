// Sổ tay (notebook): everything is kept in this browser's localStorage. Nothing is sent anywhere.
// Shape is versioned so a later change can migrate old notebooks instead of losing them.

export type SavedItem = {
  id: string;            // `${slug}:${kind}:${key}`, so the same phrase is never saved twice
  kind: 'phrase' | 'word' | 'quote'; // quote = a sentence the reader highlighted
  slug: string;
  articleTitle: string;
  title: string;         // e.g. "come up with sth", or the highlighted sentence
  meaning: string;       // Vietnamese meaning
  example: string;       // English example
  savedAt: number;
};

type Notebook = {
  v: 1;
  items: SavedItem[];
  // One page of notes per article slug, plus the "Chung" page under GENERAL (D027).
  notes: Record<string, { text: string; articleTitle: string; updatedAt: number }>;
  // The page the reader last chose in the Sổ tay panel. Optional: notebooks saved before D027 simply don't have it.
  page?: string;
};

// The "Chung" page. Article slugs only use a-z, 0-9 and "-", so this key can never clash with an article.
export const GENERAL = '_chung';
export const GENERAL_TITLE = 'Chung';

const KEY = 'hr-notebook';
const EVENT = 'notebook:change';

const empty = (): Notebook => ({ v: 1, items: [], notes: {} });

export function load(): Notebook {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const nb = JSON.parse(raw);
    if (nb?.v !== 1) return empty();
    return {
      v: 1,
      items: Array.isArray(nb.items) ? nb.items : [],
      notes: nb.notes ?? {},
      ...(typeof nb.page === 'string' ? { page: nb.page } : {}),
    };
  } catch {
    return empty();
  }
}

function save(nb: Notebook) {
  try { localStorage.setItem(KEY, JSON.stringify(nb)); } catch { /* storage full or blocked: keep working in memory */ }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export const onChange = (fn: () => void) => window.addEventListener(EVENT, fn);

export const has = (id: string) => load().items.some((i) => i.id === id);

export function addItem(item: Omit<SavedItem, 'savedAt'>) {
  const nb = load();
  if (nb.items.some((i) => i.id === item.id)) return;
  nb.items.unshift({ ...item, savedAt: Date.now() });
  save(nb);
}

export function removeItem(id: string) {
  const nb = load();
  nb.items = nb.items.filter((i) => i.id !== id);
  save(nb);
}

export const getNote = (slug: string) => load().notes[slug]?.text ?? '';

export function setNote(slug: string, articleTitle: string, text: string) {
  const nb = load();
  if (text.trim()) nb.notes[slug] = { text, articleTitle, updatedAt: Date.now() };
  else delete nb.notes[slug];
  save(nb);
}

// The Sổ tay page last chosen (kept across articles, Read/Learn and closing the panel). First use: Chung.
export const getPage = () => load().page ?? GENERAL;

export function setPage(page: string) {
  const nb = load();
  if (nb.page === page) return;
  nb.page = page;
  try { localStorage.setItem(KEY, JSON.stringify(nb)); } catch { /* blocked: the choice lasts for this visit */ }
}

// A short stable id for a highlighted sentence, so saving it twice does nothing
export function quoteId(slug: string, text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return `${slug}:quote:${(h >>> 0).toString(36)}`;
}

