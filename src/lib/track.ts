// Site statistics without cookies: one anonymous row per page view (path, referrer host, device type, language).
// Nothing identifies the visitor. The first page of a visit (per tab) is marked as an entry, which counts the visits.
import { supabase } from "@/integrations/supabase/client";

const OFF_KEY = "kd_no_track";

export function trackingOff(): boolean {
  try {
    return localStorage.getItem(OFF_KEY) === "1";
  } catch {
    return false;
  }
}
export function setTrackingOff(off: boolean) {
  try {
    if (off) localStorage.setItem(OFF_KEY, "1");
    else localStorage.removeItem(OFF_KEY);
  } catch {
    /* ignore */
  }
}

const isBot = () => {
  const ua = navigator.userAgent || "";
  return navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i.test(ua);
};
const privatePath = (p: string) => /^\/(en\/)?(admin|login|reset-password)(\/|$)/.test(p);
const stripLang = (p: string) => (p === "/en" ? "/" : p.startsWith("/en/") ? p.slice(3) : p);

export function trackView(pathname: string) {
  if (typeof window === "undefined") return;
  try {
    if (isBot() || privatePath(pathname) || trackingOff()) return;
    let entry = false;
    try {
      if (!sessionStorage.getItem("kd_visit")) {
        sessionStorage.setItem("kd_visit", "1");
        entry = true;
      }
    } catch {
      /* no storage: every view counts as a view only */
    }
    let referrer: string | null = null;
    if (entry && document.referrer) {
      try {
        const host = new URL(document.referrer).hostname.replace(/^www\./, "");
        if (host && host !== window.location.hostname.replace(/^www\./, "")) referrer = host;
      } catch {
        /* ignore */
      }
    }
    const ua = navigator.userAgent || "";
    const device = /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop";
    const lang = pathname === "/en" || pathname.startsWith("/en/") ? "en" : "he";
    // a supabase-js rpc() call is only sent when it is awaited (.then)
    supabase.rpc("track_view" as never, { _path: stripLang(pathname), _referrer: referrer, _device: device, _entry: entry, _lang: lang } as never).then(
      () => undefined,
      () => undefined,
    );
  } catch {
    /* statistics never break the site */
  }
}

// What visitors do: clicks on a phone number, WhatsApp, an email address or a link that leaves the site. The number or address
// is never stored; for an outside link only its host (for example instagram.com).
export function trackClicks() {
  if (typeof window === "undefined") return () => {};
  const onClick = (e: MouseEvent) => {
    try {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const path = window.location.pathname;
      if (privatePath(path) || trackingOff() || isBot()) return;
      let kind: string | null = null;
      let target: string | null = null;
      if (/^tel:/i.test(href)) kind = "phone";
      else if (/^mailto:/i.test(href)) kind = "email";
      else if (/^https?:\/\//i.test(href)) {
        const u = new URL(href);
        if (/(^|\.)(wa\.me|whatsapp\.com)$/i.test(u.hostname)) kind = "whatsapp";
        else if (u.hostname.replace(/^www\./, "") !== window.location.hostname.replace(/^www\./, "")) {
          kind = "link";
          target = u.hostname.replace(/^www\./, "");
        }
      }
      if (kind) supabase.rpc("track_event" as never, { _kind: kind, _path: stripLang(path), _target: target } as never).then(() => undefined, () => undefined);
    } catch {
      /* never breaks the site */
    }
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
