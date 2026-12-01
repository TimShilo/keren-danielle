import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { EN } from "@/i18n/en";
import { norm, useLang } from "@/lib/i18n";
import { useOverrides } from "@/lib/text-overrides";

const ATTRS = ["alt", "aria-label", "placeholder", "title"] as const;
const SKIP = "script,style,noscript,textarea,[data-no-i18n],[contenteditable='true']";

// remember the original of every text we replaced, so a text edited later (or a language change) starts from the original
const done = new WeakMap<Text, { base: string; out: string }>();

/**
 * English site: the page is built from Hebrew text, this layer swaps every known piece of UI text for its English
 * translation (text nodes, a few attributes, paragraphs with <strong>/<br>) and puts /en in front of internal links.
 * It runs after hydration and again whenever the page changes.
 */
export function EnglishLayer() {
  const lang = useLang();
  const href = useRouterState({ select: (s) => s.location.publicHref });
  const ov = useOverrides();
  useEffect(() => {
    // English: the whole page is translated; Hebrew: only the texts that were edited in the admin are swapped
    if (lang !== "en" && !Object.keys(ov.he).length) return;
    const look = (k: string): string | undefined => (lang === "en" ? (ov.en[k] ?? EN[k]) : ov.he[k]);
    const root = document.documentElement;
    if (lang === "en") {
      root.lang = "en";
      root.dir = "ltr";
    }

    const tText = (node: Text) => {
      const raw = node.nodeValue ?? "";
      const prev = done.get(node);
      const base = prev && prev.out === raw ? prev.base : raw; // unchanged since our replacement → still the same original
      if (!/[֐-׿]/.test(base)) return;
      const en = look(norm(base));
      if (en) {
        const lead = /^\s/.test(base) ? " " : "";
        const trail = /\s$/.test(base) ? " " : "";
        const out = lead + en + trail;
        if (raw !== out) node.nodeValue = out;
        done.set(node, { base, out });
      } else if (prev && prev.out === raw && raw !== base) {
        node.nodeValue = base; // the edit was removed: back to the original
        done.delete(node);
      }
    };
    const pass = (scope: ParentNode) => {
      // html strings first (they contain tags), then plain text nodes
      for (const el of scope.querySelectorAll<HTMLElement>(":is(p,li,h1,h2,h3,span,div):has(> strong, > br, > em)")) {
        if (el.closest(SKIP) || !/[֐-׿]/.test(el.textContent ?? "")) continue;
        const key = norm(el.innerHTML);
        const en = look(key);
        if (en) el.innerHTML = en;
      }
      const w = document.createTreeWalker(scope as Node, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      let n: Node | null;
      while ((n = w.nextNode())) tText(n as Text);
      for (const el of scope.querySelectorAll<HTMLElement>("[alt],[aria-label],[placeholder],[title]")) {
        for (const a of ATTRS) {
          const v = el.getAttribute(a);
          if (v && /[֐-׿]/.test(v)) {
            const en = look(norm(v));
            if (en) el.setAttribute(a, en);
          }
        }
      }
      if (lang === "en") for (const a of scope.querySelectorAll<HTMLAnchorElement>('a[href^="/"]:not([data-no-lang])')) {
        const h = a.getAttribute("href") ?? "";
        if (h.startsWith("//") || h === "/en" || h.startsWith("/en/") || h.startsWith("/admin") || /\.[a-z0-9]{2,5}($|\?)/i.test(h)) continue;
        a.setAttribute("href", `/en${h === "/" ? "" : h}`);
      }
      const title = look(norm(document.title));
      if (title && document.title !== title) document.title = title;
    };

    let raf = 0;
    let obs: MutationObserver | undefined;
    let titleObs: MutationObserver | undefined;
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        obs?.disconnect();
        pass(document.body);
        obs?.observe(document.body, { childList: true, subtree: true, characterData: true });
        root.removeAttribute("data-i18n-pending");
      });
    };
    const start = () => {
      pass(document.body);
      root.removeAttribute("data-i18n-pending");
      obs = new MutationObserver(schedule);
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
      titleObs = new MutationObserver(schedule);
      titleObs.observe(document.head, { childList: true, subtree: true, characterData: true });
    };
    // Wait for React to finish hydrating (the route code loads lazily): changing the DOM earlier would break hydration.
    let timer = 0;
    const begin = () => {
      timer = window.setTimeout(() => ("requestIdleCallback" in window ? (window as Window & typeof globalThis).requestIdleCallback(start, { timeout: 600 }) : start()), 150);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      window.removeEventListener("load", begin);
      window.clearTimeout(timer);
      obs?.disconnect();
      titleObs?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [lang, href, ov]);
  return null;
}
