import { defineCollection } from 'astro:content';
import { ARTICLE_LEVEL_CODES } from './lib/levels';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const phrase = z.object({
  key: z.string().regex(/^[a-z0-9-]+$/, 'key: chỉ dùng chữ thường, số và dấu gạch ngang'),
  phrase: z.string(),
  base: z.string(),
  form: z.string(),
  meaning_vi: z.string(),
  example_en: z.string(),
  example_vi: z.string(),
  sentence_in_text: z.string(),
  // New sentences for the "Ôn 2 phút" game, in situations outside the article.
  // Mark the phrase with {{ }}: "He can't {{read the room}}."
  review: z.array(z.string().regex(/\{\{[^{}]+\}\}/, 'review: đánh dấu cụm bằng {{ }}')).default([]),
});

// Extra vocabulary (beyond the 5 phrases). Marked in the body as [[shown text|key]].
// Words below the article's level stay hoverable but are left out of any list or count.
// `level` may be left out when the sense-level CEFR is not verified yet (D037): the card then shows no level.
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
const word = z.object({
  key: z.string().regex(/^[a-z0-9-]+$/, 'key: chỉ dùng chữ thường, số và dấu gạch ngang'),
  word: z.string(),
  kind: z.enum(['word', 'phrase']),
  level: z.enum(LEVELS).optional(),
  pos: z.string(),
  meaning_vi: z.string(),
  example_en: z.string(),
  example_vi: z.string(),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    category: z.enum(['deep', 'hot']),
    subtitle_vi: z.string(),
    // Difficulty label: B1, B2, B2+ or C1. The IELTS range shown beside it lives in src/lib/levels.ts.
    level: z.enum(ARTICLE_LEVEL_CODES),
    read_minutes: z.number().int().positive(),
    date: z.coerce.date(),
    outcome_vi: z.string(),
    cover: z.object({
      src: z.string(),
      alt: z.string(),
      credit: z.string(),
      caption: z.string().optional(),
    }),
    sources: z
      .array(z.object({ label: z.string(), url: z.string().url().nullable() }))
      .default([]),
    phrases: z.array(phrase).min(1),
    words: z.array(word).default([]),
    // Short excerpt for the home-page demo. Uses the same {{shown|key}} marks as the body (keys from `phrases`).
    teaser: z.string().optional(),
    speaking: z.object({
      prompt: z.string(),
      try_using: z.array(z.string()).default([]),
      sample_script: z.string().optional(),
      // Sample answer split by PREP. Mark the article's phrases with {{ }} to highlight them.
      sample_prep: z.object({
        point: z.string(), reason: z.string(), example: z.string(), point_again: z.string(),
      }).optional(),
      sample_video: z.string().nullable().optional(),
    }),
    // A2 learning layer (D024–D026). An article with `learn` gets the Read/Learn switch; one without keeps the old layout.
    // approved: false = new content not yet approved for public, shown only on localhost (npm run dev).
    learn: z.object({
      approved: z.boolean().default(false),
      outcome_vi: z.string(),
      thinking: z.object({
        question: z.string(),
        question_vi: z.string(),
        prompts: z.array(z.object({ en: z.string(), vi: z.string() })).default([]),
        hint_en: z.string(),
        hint_vi: z.string(),
        hint_more_vi: z.string().optional(),
      }),
      // Take It Further. The D037 fields (title … closing) are optional so an older `transfer` with only `hint` still works.
      transfer: z.object({
        title: z.string().optional(),
        invite: z.string().optional(),
        // Only for a state that really shows the reader expressed an idea in English (D035). Not shown today.
        invite_done: z.string().optional(),
        cta: z.string().optional(),
        question: z.string(),
        question_vi: z.string(),
        instruction: z.string().optional(),
        // Optional supports, each opened on its own and closed at first
        supports: z.array(z.object({
          label: z.string(),
          inline: z.boolean().default(false),
          items: z.array(z.object({ en: z.string(), vi: z.string() })),
        })).default([]),
        closing: z.string().optional(),
        hint: z.string().optional(),
      }).optional(),
    }).optional(),
    footnote: z.string().nullable().optional(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { articles };
