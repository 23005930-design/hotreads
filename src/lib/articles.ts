import { getCollection, type CollectionEntry } from 'astro:content';
import { cefrBase } from './levels';

export type Article = CollectionEntry<'articles'>;

export const CATEGORIES = {
  // desc: approved copy C12 (14/12/2026), shown under the filter when a category is picked
  hot: { en: "What's Hot?", vi: 'Chuyện đang hot', desc: 'Những câu chuyện và hiện tượng đang được nhiều người bàn luận.' },
  deep: { en: 'Deep Reads', vi: 'Những điều mình tự hỏi', desc: 'Những câu hỏi về bản thân và thế giới xung quanh, không nhất thiết phải bắt đầu từ một chuyện đang hot.' },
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
  a.data.words.filter((w) => !w.level || LEVEL_RANK[w.level] >= LEVEL_RANK[cefrBase(a.data.level)]);

// A word without a verified level is never treated as easy.
export const isEasyWord = (wordLevel: keyof typeof LEVEL_RANK | undefined, articleLevel: Article['data']['level']) =>
  !!wordLevel && LEVEL_RANK[wordLevel] < LEVEL_RANK[cefrBase(articleLevel)];
