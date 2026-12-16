// Remark plugin for HotReads articles.
//  1. {{shown text|key}}  -> <span class="gloss" role="button"> (a span, so long phrases wrap inside the sentence), key must exist in frontmatter `phrases`.
//     [[shown text|key]] -> <span class="vocab" role="button">, key must exist in frontmatter `words`.
//  2. "> vi: ..." right after a paragraph -> hidden Vietnamese translation for "Song ngữ" mode.
//  3. A paragraph that only holds an image -> <figure> with the alt text as caption.
//     Images whose src starts with PLACEHOLDER are removed until the real file arrives.
//  4. External source links get a small icon after the text, glued to the last word so it never wraps alone (D033).
import { visit, SKIP } from 'unist-util-visit';
import { EXT_ICON, isExternal, splitLast } from './ext-icon.mjs';

const MARK = /\{\{([^{}|]+)\|([a-z0-9-]+)\}\}|\[\[([^\[\]|]+)\|([a-z0-9-]+)\]\]/g;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const textOf = (node) =>
  node.type === 'text' || node.type === 'inlineCode'
    ? node.value
    : (node.children || []).map(textOf).join('');

export default function remarkHotReads() {
  return (tree, file) => {
    const fm = file.data?.astro?.frontmatter ?? {};
    const isArticle = Array.isArray(fm.phrases);
    if (!isArticle) return;

    const where = file.path ? file.path.split('/').slice(-1)[0] : 'article';
    const phraseKeys = new Set(fm.phrases.map((p) => p.key));
    const wordKeys = new Set((fm.words ?? []).map((w) => w.key));
    const usedPhrases = new Set();
    const usedWords = new Set();

    // 1. Phrase marks {{shown|key}} and vocabulary marks [[shown|key]]
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index == null) return;
      if (!node.value.includes('{{') && !node.value.includes('[[')) return;
      const parts = [];
      let last = 0;
      for (const m of node.value.matchAll(MARK)) {
        const isPhrase = m[1] !== undefined;
        const shown = isPhrase ? m[1] : m[3];
        const key = isPhrase ? m[2] : m[4];
        if (isPhrase && !phraseKeys.has(key)) {
          throw new Error(
            `[HotReads] ${where}: cụm "${shown}" dùng key "${key}" nhưng key này không có trong "phrases" ở đầu file.`,
          );
        }
        if (!isPhrase && !wordKeys.has(key)) {
          throw new Error(
            `[HotReads] ${where}: từ "${shown}" dùng key "${key}" nhưng key này không có trong "words" ở đầu file.`,
          );
        }
        (isPhrase ? usedPhrases : usedWords).add(key);
        if (m.index > last) parts.push({ type: 'text', value: node.value.slice(last, m.index) });
        parts.push({
          type: 'html',
          value: isPhrase
            ? `<span class="gloss" role="button" tabindex="0" data-key="${esc(key)}" aria-haspopup="dialog" aria-expanded="false">${esc(shown)}</span>`
            : `<span class="vocab" role="button" tabindex="0" data-wkey="${esc(key)}" aria-haspopup="dialog" aria-expanded="false">${esc(shown)}</span>`,
        });
        last = m.index + m[0].length;
      }
      if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });
      const leftover = parts.find((p) => p.type === 'text' && (p.value.includes('{{') || p.value.includes('[[')));
      if (leftover) {
        throw new Error(`[HotReads] ${where}: có một dấu {{...}} hoặc [[...]] viết sai cú pháp gần: "${leftover.value.slice(0, 80)}". Đúng mẫu là {{chữ hiện ra|key}} hoặc [[chữ hiện ra|key]].`);
      }
      if (!parts.some((p) => p.type === 'html')) return;
      parent.children.splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });

    const unused = [...phraseKeys].filter((k) => !usedPhrases.has(k));
    if (unused.length) {
      throw new Error(
        `[HotReads] ${where}: các cụm sau có trong "phrases" nhưng chưa được đánh dấu {{...|key}} trong bài: ${unused.join(', ')}`,
      );
    }
    const unusedWords = [...wordKeys].filter((k) => !usedWords.has(k));
    if (unusedWords.length) {
      throw new Error(
        `[HotReads] ${where}: các từ sau có trong "words" nhưng chưa được đánh dấu [[...|key]] trong bài: ${unusedWords.join(', ')}`,
      );
    }

    // 2. Translations and 3. figures
    let hasTranslations = false;
    visit(tree, (node, index, parent) => {
      if (!parent || index == null) return;

      if (node.type === 'blockquote') {
        const first = node.children[0];
        const raw = first ? textOf(first) : '';
        if (/^vi:\s*/i.test(raw)) {
          hasTranslations = true;
          const text = raw.replace(/^vi:\s*/i, '');
          parent.children.splice(index, 1, {
            type: 'html',
            value: `<p class="tr" lang="vi">${esc(text)}</p>`,
          });
          return [SKIP, index + 1];
        }
      }

      if (node.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'image') {
        const img = node.children[0];
        if (String(img.url).startsWith('PLACEHOLDER')) {
          parent.children.splice(index, 1);
          return [SKIP, index];
        }
        const caption = img.title || img.alt || '';
        parent.children.splice(index, 1, {
          type: 'html',
          value: `<figure class="article-figure"><img src="${esc(img.url)}" alt="${esc(img.alt || '')}" loading="lazy" decoding="async" />${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`,
        });
        return [SKIP, index + 1];
      }
    });

    // 4. External link icon
    visit(tree, 'link', (node) => {
      if (!isExternal(node.url) || !node.children.length) return;
      const lastNode = node.children[node.children.length - 1];
      if (lastNode.type === 'text') {
        const [head, word] = splitLast(lastNode.value);
        const glued = { type: 'html', value: `<span class="ext">${esc(word)}${EXT_ICON}</span>` };
        node.children.splice(-1, 1, ...(head ? [{ type: 'text', value: head }] : []), glued);
      } else {
        node.children.push({ type: 'html', value: `<span class="ext">${EXT_ICON}</span>` });
      }
      return SKIP;
    });

    fm.has_translations = hasTranslations;
  };
}
