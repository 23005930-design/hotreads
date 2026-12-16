// Keeps the reader's place when something above or beside the text changes size
// (Read/Learn switch, the Sổ tay drawer squeezing the column on desktop).
// It picks the first block visible under the sticky header and holds it at the same height on screen.

function anchor(): HTMLElement | null {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const top = (header ? header.getBoundingClientRect().bottom : 0) + 4;
  const blocks = document.querySelectorAll<HTMLElement>(
    'main p, main h1, main h2, main h3, main li, main figure, main summary, main fieldset, main button',
  );
  for (const el of blocks) {
    if (!el.getClientRects().length) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom > top && r.top < window.innerHeight) return el;
  }
  return null;
}

const jump = (y: number) => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });

/** Run `change`, then keep the anchored block in place for `ms` (for changes that animate). */
export function keepPlace(change: () => void, ms = 0) {
  const el = window.scrollY > 0 ? anchor() : null;
  const before = el?.getBoundingClientRect().top ?? 0;
  change();
  if (!el) return;
  const fix = () => {
    if (!el.getClientRects().length) return;
    const d = el.getBoundingClientRect().top - before;
    if (Math.abs(d) >= 1) jump(window.scrollY + d);
  };
  fix();
  if (ms > 0) {
    const end = performance.now() + ms;
    const loop = () => { fix(); if (performance.now() < end) requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}
