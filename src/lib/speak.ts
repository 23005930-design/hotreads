// Nói và xem lại: count only what a machine can count reliably.
// 1. Which target phrases appear in the transcript (with simple verb forms and contractions).
// 2. How many words were said.
// 3. Filler words (um, you know…). Speech recognition often drops "um", so this is a lower bound.

export type Range = { start: number; end: number; kind: 'phrase' | 'filler'; label: string };
export type Analysis = {
  words: number;
  used: { phrase: string; found: boolean }[];
  fillers: { word: string; count: number }[];
  fillerTotal: number;
  ranges: Range[];
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Irregular verbs that show up in our phrases; regular ones get -s/-ed/-ing below
const IRREGULAR: Record<string, string[]> = {
  come: ['came', 'comes', 'coming'],
  bring: ['brought', 'brings', 'bringing'],
  take: ['took', 'taken', 'takes', 'taking'],
  see: ['saw', 'seen', 'sees', 'seeing'],
  make: ['made', 'makes', 'making'],
  get: ['got', 'gotten', 'gets', 'getting'],
  go: ['went', 'gone', 'goes', 'going'],
  think: ['thought', 'thinks', 'thinking'],
  read: ['reads', 'reading'],
  have: ['has', 'had', 'having'],
  do: ['does', 'did', 'done', 'doing'],
  say: ['said', 'says', 'saying'],
  dig: ['dug', 'digs', 'digging'],
  wave: ['waved', 'waves', 'waving'],
};
const BE = ['be', 'is', 'are', 'was', 'were', 'am', 'been', 'being'];

function verbForms(w: string): string[] {
  if (IRREGULAR[w]) return [w, ...IRREGULAR[w]];
  const out = [w, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing'];
  if (w.endsWith('e')) out.push(w.slice(0, -1) + 'ing');
  if (w.endsWith('y')) out.push(w.slice(0, -1) + 'ies', w.slice(0, -1) + 'ied');
  return out;
}

// One written word -> a regex that also accepts the spoken/expanded form
function wordRe(w: string): string {
  const lw = w.toLowerCase();
  const special: Record<string, string> = {
    "i'm": "i(?:'m| am)", "you're": "you(?:'re| are)", "we're": "we(?:'re| are)", "they're": "they(?:'re| are)",
    "there's": "there(?:'s| is)", "it's": "it(?:'s| is)", "that's": "that(?:'s| is)",
    "doesn't": "does(?:n't| not)", "don't": "do(?:n't| not)", "isn't": "is(?:n't| not)", "can't": "(?:can't|cannot|can not)",
    "won't": "(?:won't|will not)", "didn't": "did(?:n't| not)", "hadn't": "had(?:n't| not)",
  };
  return special[lw] ?? esc(lw);
}

const SEP = `[\\s,.;:!?…"“”()-]+`;
const WORD = `[^\\s,.;:!?…"“”()]+`;

// "come up with sth" / "I'm not really the ___ type" / "Just because A doesn't mean B" -> RegExp
export function phraseRegex(phrase: string): RegExp | null {
  const toks = phrase
    .replace(/[’‘]/g, "'")
    .replace(/\+.*$/, '')          // "+ mệnh đề"
    .replace(/…|\.\.\./g, ' ')
    .replace(/[,.;:!?"“”()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  // A/B and X/Y are free slots ("What I find particularly interesting about X is Y", D037)
  const isGap = (t: string) => /^(A|B|X|Y|_+)$/.test(t);
  const isObj = (t: string) => /^(sth|sb|something|someone)$/i.test(t);
  // trailing placeholders say nothing; trailing "but"/"that" are often left out when speaking
  while (toks.length && (isGap(toks[toks.length - 1]) || isObj(toks[toks.length - 1]))) toks.pop();
  const tail: string[] = [];
  while (toks.length > 2 && /^(but|that)$/i.test(toks[toks.length - 1])) tail.unshift(toks.pop()!);
  if (!toks.length) return null;

  // "Just because A doesn't mean B": A may run to 12 words (D038 sample, "an idea doesn't lead to a work of art"
  // is 9). A technical limit of this matcher only, not a rule about correct English. Every other gap stays at 8.
  const justBecause = toks.length > 2 && toks[0].toLowerCase() === 'just' && toks[1].toLowerCase() === 'because';
  let src = '';
  let needSep = false;
  toks.forEach((t, i) => {
    const lw = t.toLowerCase();
    if (isGap(t) || isObj(t)) {
      // a few free words in between (the "A" in "Just because A doesn't mean B")
      const max = isGap(t) ? (justBecause && i === 2 ? 12 : 8) : 4;
      src += `(?:${SEP}${WORD}){1,${max}}?`;
      needSep = true;
      return;
    }
    if (i === 0 && lw === 'be') {
      src += `(?:(?:${BE.join('|')})${SEP})?`; // "is the exception", or just "the exception"
      needSep = false;
      return;
    }
    const re = i === 0 && /^[a-z]+$/.test(lw) && !['i', 'it', 'there', 'just', 'so', 'what'].includes(lw)
      ? `(?:${verbForms(lw).map(esc).join('|')})`
      : wordRe(t);
    src += (needSep ? SEP : '') + re;
    needSep = true;
  });
  if (tail.length) src += `(?:${SEP}${tail.map(wordRe).join(SEP)})?`;
  try { return new RegExp(`(?<![\\w'])${src}(?![\\w'])`, 'gi'); } catch { return null; }
}

const FILLERS: { word: string; re: RegExp }[] = [
  { word: 'um', re: /\b(?:um+|umm+)\b/gi },
  { word: 'uh', re: /\b(?:uh+|er+m?|ah+)\b/gi },
  { word: 'you know', re: /\byou know\b(?!\s+(?:what|how|why|when|where|who|that|the|a|it|him|her|them|me))/gi },
  { word: 'I mean', re: /\bi mean\b(?!\s+(?:it|that|to))/gi },
  { word: 'like', re: /(?<=\b(?:was|is|were|and|so|um|uh|it's|like)\s)like\b/gi },
  { word: 'kind of', re: /\b(?:kind|sort) of\b/gi },
  { word: 'basically', re: /\bbasically\b/gi },
  { word: 'actually', re: /\bactually\b/gi },
  { word: 'literally', re: /\bliterally\b/gi },
];

export function analyze(raw: string, targets: string[]): Analysis {
  const text = raw.replace(/[’‘]/g, "'");
  const ranges: Range[] = [];
  const used = targets.map((phrase) => {
    const re = phraseRegex(phrase);
    let found = false;
    if (re) {
      re.lastIndex = 0;
      for (let m = re.exec(text); m; m = re.exec(text)) {
        if (!m[0]) { re.lastIndex++; continue; }
        found = true;
        ranges.push({ start: m.index, end: m.index + m[0].length, kind: 'phrase', label: phrase });
      }
    }
    return { phrase, found };
  });
  const fillers = FILLERS.map(({ word, re }) => {
    re.lastIndex = 0;
    let count = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      const start = m.index, end = start + m[0].length;
      if (ranges.some((r) => r.kind === 'phrase' && start < r.end && end > r.start)) continue;
      count++;
      ranges.push({ start, end, kind: 'filler', label: word });
    }
    return { word, count };
  }).filter((f) => f.count > 0);
  ranges.sort((a, b) => a.start - b.start || (a.kind === 'phrase' ? -1 : 1));
  // drop overlaps, phrases first
  const clean: Range[] = [];
  for (const r of ranges) if (!clean.length || r.start >= clean[clean.length - 1].end) clean.push(r);
  const words = text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
  return { words, used, fillers, fillerTotal: fillers.reduce((s, f) => s + f.count, 0), ranges: clean };
}
