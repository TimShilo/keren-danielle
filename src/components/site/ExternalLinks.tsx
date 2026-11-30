import { useEffect } from "react";

const isExternal = (a: HTMLAnchorElement) => {
  const raw = a.getAttribute("href") ?? "";
  if (!/^(https?:)?\/\//i.test(raw)) return false; // relative links, #, mailto:, tel: stay as they are
  try {
    return new URL(raw, window.location.href).host !== window.location.host;
  } catch {
    return false;
  }
};

/**
 * Every link that leaves the site opens in a new tab (with noopener). Works for links written in the code and for links
 * inside posts / editor text, also when they appear later (the page is watched for new links).
 */
export function ExternalLinks() {
  useEffect(() => {
    const mark = (root: ParentNode) => {
      for (const a of root.querySelectorAll<HTMLAnchorElement>("a[href]")) {
        if (a.target === "_blank" || a.hasAttribute("data-same-tab") || !isExternal(a)) continue;
        a.target = "_blank";
        a.rel = Array.from(new Set(`${a.rel} noopener noreferrer`.trim().split(/\s+/))).join(" ");
      }
    };
    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        mark(document.body);
      });
    };
    mark(document.body);
    const obs = new MutationObserver(schedule);
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    // a click that happens before the next pass is handled right away
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.target !== "_blank" && !a.hasAttribute("data-same-tab") && isExternal(a)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
    };
    document.addEventListener("click", onClick, true);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
