import { useRouterState } from "@tanstack/react-router";
import { EN } from "@/i18n/en";
import { getOverrides, useOverrides } from "@/lib/text-overrides";

export type Lang = "he" | "en";

/** The English site lives under /en (the router strips the prefix, so every page exists once). */
export const stripLang = (path: string) => (path === "/en" ? "/" : path.startsWith("/en/") ? path.slice(3) : path);
export const withLang = (path: string, lang: Lang) => (lang === "en" && !path.startsWith("/en") ? `/en${path === "/" ? "" : path}` : path);

/** whitespace collapsed; the leftovers of the old site's serialised fields (";s:25:"video_rpeater_name_singer";s:0:") removed */
export const norm = (s: string) => s.replace(/"?;s:\d+:"[a-z_]+";s:\d+:"?/g, "").replace(/\s+/g, " ").trim();

/** Hebrew text → English (or the text itself when there is no translation / the site is in Hebrew). */
export const translate = (s: string, lang: Lang) => {
  const k = norm(s);
  const ov = getOverrides();
  return lang === "en" ? (ov.en[k] ?? EN[k] ?? s) : (ov.he[k] ?? s);
};

/** Rich text (HTML): every paragraph / heading / list item whose Hebrew text is in the dictionary is replaced by its English translation. */
export function translateHtml(html: string, lang: Lang, extra?: Record<string, string>) {
  const ov = getOverrides();
  if (lang !== "en" && !Object.keys(ov.he).length) return html;
  return html.replace(/<(p|h[1-6]|li|blockquote|figcaption)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (m, tag: string, attrs: string | undefined, inner: string) => {
    const k = norm(inner);
    const en = lang === "en" ? (extra?.[k] ?? ov.en[k] ?? EN[k]) : ov.he[k];
    return en ? `<${tag}${attrs ?? ""}>${en}</${tag}>` : m;
  });
}

export function useLang(): Lang {
  const href = useRouterState({ select: (s) => s.location.publicHref });
  return href === "/en" || href.startsWith("/en/") || href.startsWith("/en?") ? "en" : "he";
}

/** `t("עברית")` → English on the English site. */
export function useT() {
  const lang = useLang();
  useOverrides(); // re-render when edited texts arrive
  return (s: string) => translate(s, lang);
}
