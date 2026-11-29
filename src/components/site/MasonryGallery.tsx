import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { loadGsap } from "@/lib/gsap";

export interface MasonryPhoto {
  src: string;
  alt?: string;
}

interface Placed {
  x: number;
  y: number;
  w: number;
  h: number;
}

const GAP = 16;
const FRAME = 10; // white outline around every photo
const colsFor = (w: number) => (w >= 1100 ? 4 : w >= 700 ? 3 : w >= 420 ? 2 : 1);

/**
 * Mosaic gallery (React Bits "Masonry" behaviour): photos keep their own proportions and are packed into columns,
 * they rise in from the bottom out of a blur one after another, shrink slightly on hover, and a click opens the photo
 * large (with previous / next). No titles on the photos.
 */
export function MasonryGallery({ photos, label }: { photos: MasonryPhoto[]; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const played = useRef(false);

  // natural proportions, so the layout never jumps while the photos load
  useEffect(() => {
    let dead = false;
    photos.forEach((p) => {
      const im = new Image();
      im.onload = () => {
        if (!dead && im.naturalWidth) setRatios((r) => (r[p.src] ? r : { ...r, [p.src]: im.naturalHeight / im.naturalWidth }));
      };
      im.onerror = () => {
        if (!dead) setRatios((r) => (r[p.src] ? r : { ...r, [p.src]: 1 }));
      };
      im.src = p.src;
    });
    return () => {
      dead = true;
    };
  }, [photos]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const ready = photos.length > 0 && photos.every((p) => ratios[p.src]);
  let height = 0;
  const placed: Placed[] = [];
  if (ready && width) {
    const cols = colsFor(width);
    const cw = (width - GAP * (cols - 1)) / cols;
    const heights = new Array<number>(cols).fill(0);
    photos.forEach((p) => {
      let c = 0;
      for (let i = 1; i < cols; i++) if ((heights[i] ?? 0) < (heights[c] ?? 0)) c = i;
      const h = Math.round((cw - FRAME * 2) * (ratios[p.src] ?? 1)) + FRAME * 2;
      placed.push({ x: c * (cw + GAP), y: heights[c] ?? 0, w: cw, h });
      heights[c] = (heights[c] ?? 0) + h + GAP;
    });
    height = Math.max(...heights) - GAP;
  }

  // entrance: rise from the bottom, out of a blur, one after another (when first seen)
  useEffect(() => {
    const el = box.current;
    if (!el || !ready || !width || played.current) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-m]"));
    if (!items.length) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      played.current = true;
      return;
    }
    items.forEach((i) => {
      i.style.opacity = "0";
    });
    let dead = false;
    let io: IntersectionObserver | undefined;
    loadGsap().then(({ gsap }) => {
      if (dead) return;
      gsap.set(items, { opacity: 0, y: 90, filter: "blur(10px)" });
      io = new IntersectionObserver(
        (en) => {
          if (!en.some((e) => e.isIntersecting) || played.current) return;
          played.current = true;
          gsap.to(items, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out", stagger: 0.05, clearProps: "filter" });
          io?.disconnect();
        },
        { threshold: 0.05 },
      );
      io.observe(el);
    });
    return () => {
      dead = true;
      io?.disconnect();
    };
  }, [ready, width]);

  const hover = (e: React.PointerEvent<HTMLElement>, on: boolean) => {
    if (e.pointerType === "touch") return;
    const t = e.currentTarget.firstElementChild as HTMLElement | null;
    if (!t) return;
    loadGsap().then(({ gsap }) => gsap.to(t, { scale: on ? 0.95 : 1, duration: 0.3, ease: "power2.out" }));
  };

  // lightbox
  useEffect(() => {
    if (open === null) return;
    const n = photos.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o + 1) % n));
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o - 1 + n) % n));
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, photos.length]);

  const n = photos.length;
  const cur = open !== null ? photos[open] : undefined;
  const lightbox =
    cur && typeof document !== "undefined"
      ? createPortal(
          <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[200] grid place-items-center bg-[#05090b]/85 p-4 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <img src={cur.src} alt={cur.alt ?? ""} className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl" />
            <button type="button" aria-label="סגירה" onClick={() => setOpen(null)} className="absolute right-4 top-4 grid size-11 cursor-pointer place-items-center rounded-full bg-white text-navy transition-transform hover:scale-105">
              <X className="size-5" />
            </button>
            {n > 1 && (
              <>
                <button type="button" aria-label="התמונה הקודמת" onClick={() => setOpen((o) => (o === null ? o : (o - 1 + n) % n))} className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white text-navy transition-transform hover:scale-105 sm:right-8">
                  <ChevronRight className="size-6" />
                </button>
                <button type="button" aria-label="התמונה הבאה" onClick={() => setOpen((o) => (o === null ? o : (o + 1) % n))} className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white text-navy transition-transform hover:scale-105 sm:left-8">
                  <ChevronLeft className="size-6" />
                </button>
              </>
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div ref={box} role="list" aria-label={label} className="relative w-full" style={{ height: ready ? height : 320 }}>
        {ready &&
          photos.map((p, i) => {
            const pl = placed[i];
            if (!pl) return null;
            return (
              <div
                key={p.src}
                role="listitem"
                data-m
                className="absolute cursor-pointer"
                style={{ left: pl.x, top: pl.y, width: pl.w, height: pl.h }}
                onPointerEnter={(e) => hover(e, true)}
                onPointerLeave={(e) => hover(e, false)}
                onClick={() => setOpen(i)}
              >
                <div className="size-full overflow-hidden rounded-[10px] border-[10px] border-white bg-white shadow-[0_6px_18px_rgba(10,27,55,0.18)] will-change-transform">
                  <img src={p.src} alt={p.alt ?? ""} loading="lazy" draggable={false} className="block size-full object-cover" />
                </div>
              </div>
            );
          })}
      </div>
      {lightbox}
    </>
  );
}
