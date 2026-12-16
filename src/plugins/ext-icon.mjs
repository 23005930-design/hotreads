// Small "external link" icon for source links (D033). Drawn with currentColor, so it takes the link's
// own text colour and adds no new colour. Decorative only: the link text already names the source.
export const EXT_ICON =
  '<svg class="ext-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

export const isExternal = (url) => /^https?:\/\//i.test(String(url ?? ''));

// Split a label so its last word can be kept on the same line as the icon.
export const splitLast = (label) => {
  const m = String(label).match(/^([\s\S]*?)(\S+)\s*$/);
  return m ? [m[1], m[2]] : ['', String(label)];
};
