import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { EN } from "@/i18n/en";
import { norm, useLang } from "@/lib/i18n";

const ATTRS = ["alt", "aria-label", "placeholder", "title"] as const;
const SKIP = "script,style,noscript,textarea,[data-no-i18n],[contenteditable='true']";
const HTML_KEYS = Object.keys(EN).filter((k) => /<[a-z]/i.test(k));

/**
 * English site: the page is built from Hebrew text, this layer swaps every known piece of UI text for its English
 * translation (text nodes, a few attributes, paragraphs with <strong>/<br>) and puts /en in front of internal links.
 * It runs after hydration and again whenever the page changes.
 */
export function EnglishLayer() {
  const lang = useLang();
  const href = useRouterState({ select: (s) => s.location.publicHref });
  useEffect(() => {
    if (lang !== "en") return;
    const root = document.documentElement;
    root.lang = "en";
    root.dir = "ltr";

    const tText = (node: Text) => {
      const raw = node.nodeValue ?? "";
      if (!/[֐-׿]/.test(raw)) return;
      const en = EN[norm(raw)];
      if (en) {
        const lead = /^\s/.test(raw) ? " " : "";
        const trail = /\s$/.test(raw) ? " " : "";
        node.nodeValue = lead + en + trail;
      }
    };
    const pass = (scope: ParentNode) => {
      // html strings first (they contain tags), then plain text nodes
      for (const el of scope.querySelectorAll<HTMLElement>(":is(p,li,h1,h2,h3,span,div):has(> strong, > br, > em)")) {
        if (el.closest(SKIP) || !/[֐-׿]/.test(el.textContent ?? "")) continue;
        const key = norm(el.innerHTML);
        const en = HTML_KEYS.length ? EN[key] : undefined;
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
            const en = EN[norm(v)];
            if (en) el.setAttribute(a, en);
          }
        }
      }
      for (const a of scope.querySelectorAll<HTMLAnchorElement>('a[href^="/"]:not([data-no-lang])')) {
        const h = a.getAttribute("href") ?? "";
        if (h.startsWith("//") || h === "/en" || h.startsWith("/en/") || h.startsWith("/admin") || /\.[a-z0-9]{2,5}($|\?)/i.test(h)) continue;
        a.setAttribute("href", `/en${h === "/" ? "" : h}`);
      }
      const title = EN[norm(document.title)];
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
  }, [lang, href]);
  return null;
}
