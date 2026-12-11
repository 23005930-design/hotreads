// Article difficulty labels. An article's frontmatter sets only `level`;
// the IELTS range shown next to it comes from this list, so every card and header stays in step.
// To add a level, add a line here, then use its code in an article's frontmatter.
export const ARTICLE_LEVELS = {
  B1: 'IELTS 5.0–5.5',
  B2: 'IELTS 6.0–6.5',
  'B2+': 'IELTS 6.5–7.0',
  C1: 'IELTS 7.0+',
} as const;

export type ArticleLevel = keyof typeof ARTICLE_LEVELS;
export const ARTICLE_LEVEL_CODES = Object.keys(ARTICLE_LEVELS) as [ArticleLevel, ...ArticleLevel[]];

export const ieltsFor = (level: ArticleLevel) => ARTICLE_LEVELS[level];

/** Vocabulary words use plain CEFR (A1–C2); "B2+" compares as B2 when deciding which words to list. */
export const cefrBase = (level: ArticleLevel) => (level === 'B2+' ? 'B2' : level);
