import { getCollection, type CollectionEntry } from 'astro:content';
import { cefrBase } from './levels';

export type Article = CollectionEntry<'articles'>;

export const CATEGORIES = {
  hot: { en: "What's Hot?", vi: 'Chuyện đang hot' },
  deep: { en: 'Deep Reads', vi: 'Những điều mình tự hỏi' },
} as const;

/** All published articles, newest first. */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const articleUrl = (a: Article) => `/bai-viet/${a.data.slug}`;

export const formatDate = (d: Date) =>
  `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;

export const metaLine = (a: Article) =>
  `${a.data.read_minutes} phút đọc · ${a.data.phrases.length} cụm từ · Nói 60 giây`;

const LEVEL_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 } as const;

/** Extra words worth listing/counting: at or above the article's level. Easier ones stay hover-only. */
export const listedWords = (a: Article) =>
  a.data.words.filter((w) => LEVEL_RANK[w.level] >= LEVEL_RANK[cefrBase(a.data.level)]);

export const isEasyWord = (wordLevel: keyof typeof LEVEL_RANK, articleLevel: Article['data']['level']) =>
  LEVEL_RANK[wordLevel] < LEVEL_RANK[cefrBase(articleLevel)];
