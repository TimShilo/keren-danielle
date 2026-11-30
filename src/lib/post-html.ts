/**
 * Post body: standalone pictures (a paragraph that holds nothing but images) are collected into groups, so the page can lay
 * them out as a small mosaic (3 columns; with one or two pictures they take two columns) instead of full-width pictures.
 * Works on the HTML string, so it is the same on the server and in the browser.
 */
const IMG = /<img\b[^>]*>/gi;
const attr = (tag: string, name: string) => new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i").exec(tag)?.[2] ?? new RegExp(`\\b${name}\\s*=\\s*'([^']*)'`, "i").exec(tag)?.[1] ?? "";

function onlyImages(inner: string) {
  const rest = inner.replace(IMG, "").replace(/<\/?(a|span|strong|em|br|figure)\b[^>]*>/gi, "").replace(/&nbsp;| /g, "").trim();
  return !rest && IMG.test(inner.replace(/^/, "")) && ((IMG.lastIndex = 0), true);
}

export function groupPostImages(html: string): string {
  if (!html) return html;
  const parts: string[] = [];
  let run: string[] = [];
  const flush = () => {
    if (!run.length) return;
    const imgs = run
      .map((tag) => {
        const src = attr(tag, "src");
        return src ? `<img src="${src}" alt="${attr(tag, "alt")}" loading="lazy" decoding="async" data-zoom="">` : "";
      })
      .filter(Boolean);
    if (imgs.length) parts.push(`<div class="post-gallery" data-count="${Math.min(imgs.length, 4)}">${imgs.join("")}</div>`);
    run = [];
  };
  // split into top-level blocks we care about: <p>…</p>, a bare <img>, and everything else
  const re = /<p\b[^>]*>([\s\S]*?)<\/p>|<img\b[^>]*>|<div\b[^>]*class="[^"]*\bwp-block-image\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const between = html.slice(last, m.index);
    const isImgBlock = /^<img\b/i.test(m[0]) || /^<div\b/i.test(m[0]) || (m[1] !== undefined && onlyImages(m[1]));
    const gap = between.replace(/\s+/g, "");
    if (isImgBlock) {
      if (gap) {
        flush();
        parts.push(between);
      }
      run.push(...(m[0].match(IMG) ?? []));
    } else {
      // an empty paragraph (&nbsp;) between pictures does not break the group
      const empty = m[1] !== undefined && !m[1].replace(/<br\s*\/?>|&nbsp;| |\s/gi, "");
      if (!(empty && run.length && !gap)) {
        flush();
        parts.push(between, m[0]);
      }
    }
    last = m.index + m[0].length;
  }
  flush();
  parts.push(html.slice(last));
  return parts.join("");
}

/**
 * One look for every post: the inline styling that came from the old editor (font sizes, fonts, colours, alignment, spans, <font>)
 * is removed, every heading level becomes the same heading, empty paragraphs go away. The page styles then do the rest.
 */
export function tidyPostHtml(html: string): string {
  if (!html) return html;
  let h = html;
  h = h.replace(/<\/?font\b[^>]*>/gi, "").replace(/<\/?span\b[^>]*>/gi, "");
  // inline styling and presentational attributes (pictures and video keep their size attributes)
  h = h.replace(/<(?!img\b|iframe\b|video\b|source\b)([a-z][a-z0-9]*)\b([^>]*)>/gi, (m, tag: string, attrs: string) => {
    const clean = attrs.replace(/\s(style|align|face|size|color|bgcolor|width|height|class|id|dir|lang)\s*=\s*("[^"]*"|'[^']*')/gi, (a: string, n: string) =>
      /^(class)$/i.test(n) && /flex-video|wp-block-image/.test(a) ? a : "",
    );
    return `<${tag}${clean}>`;
  });
  // links that leave the site open in a new tab
  h = h.replace(/<a\b([^>]*\bhref\s*=\s*["']https?:\/\/[^"']+["'][^>]*)>/gi, (m, attrs: string) =>
    /\btarget\s*=/i.test(attrs) ? m : `<a${attrs} target="_blank" rel="noopener noreferrer">`,
  );
  // one heading level
  h = h.replace(/<(\/?)h[1-6]\b[^>]*>/gi, (_m, close: string) => `<${close}h2>`);
  // empty paragraphs / headings
  h = h.replace(/<(p|h2|div)\b[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/\1>/gi, "");
  return h;
}
