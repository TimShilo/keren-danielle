import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";

export interface StackPhoto {
  src: string;
  alt: string;
}

/**
 * A stack of white-framed photos: the top one flies off to the right and fades, the others slide forward,
 * every card leaning a little to a random side. Autoplays, pauses while the pointer is over it or when it is
 * off screen, and a click or a swipe moves to the next photo. (Same mechanism as the Biznest community gallery.)
 */
const CFG = { visible: 5, autoplay: 1800, duration: 0.5, minRot: 3.5, maxRot: 9, rightSpread: 29, verticalSpread: 12, swipe: 45 };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const rot = () => (Math.random() > 0.5 ? 1 : -1) * rnd(CFG.minRot, CFG.maxRot);

export interface StackControls {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

export function CardStack({
  photos,
  label,
  className = "",
  controlsRef,
  onChange,
}: {
  photos: StackPhoto[];
  label: string;
  className?: string;
  /** filled with next / prev / goTo so a pager can drive the stack */
  controlsRef?: React.MutableRefObject<StackControls | null>;
  /** called with the index of the photo that is on top whenever it changes */
  onChange?: (index: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));
    if (cards.length < 2) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let dead = false;
    let cleanup: (() => void) | undefined;

    loadGsap().then(({ gsap }) => {
      if (dead) return;
      const vis = Math.min(CFG.visible, cards.length);
      let order = cards.slice();
      let busy = false;
      let timer: number | undefined;
      let hover = false;
      let onScreen = true;
      let down = false;
      let sx = 0;
      let sy = 0;
      let tl: { kill: () => void } | null = null;
      let queue = 0; // pending steps from the pager: >0 forward, <0 backward
      const idx = (c: HTMLElement | undefined) => Number(c?.dataset["card"] ?? 0);

      // only the cards that are about to be seen get their picture (the stack can hold a hundred photos)
      const ensure = (c: HTMLElement | undefined) => {
        const im = c?.querySelector<HTMLImageElement>("img[data-src]");
        if (im) {
          im.src = im.dataset["src"] ?? "";
          im.removeAttribute("data-src");
        }
      };
      const layout = () => {
        order.forEach((c, i) => {
          if (i < vis + 3) ensure(c);
        });
        ensure(order[order.length - 1]);
        const m = new Map<HTMLElement, gsap.TweenVars>();
        order.forEach((c, i) => {
          if (i === 0) m.set(c, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, zIndex: 100 });
          else if (i < vis) {
            const w = 0.7 + i * 0.27;
            m.set(c, { xPercent: -50, yPercent: -50, x: rnd(-11, CFG.rightSpread) * w, y: i * 4 + rnd(-12, CFG.verticalSpread), rotation: rot(), scale: 1 - i * 0.018, autoAlpha: 1, zIndex: 100 - i });
          } else m.set(c, { xPercent: -50, yPercent: -50, x: 10, y: 15, rotation: 0, scale: 0.91, autoAlpha: 0, zIndex: 0 });
        });
        return m;
      };

      const stop = () => window.clearTimeout(timer);
      const plan = () => {
        stop();
        if (reduced || hover || !onScreen || document.hidden) return;
        timer = window.setTimeout(next, CFG.autoplay);
      };

      const finish = () => {
        busy = false;
        if (queue !== 0) {
          const dir = queue > 0 ? 1 : -1;
          queue -= dir;
          if (dir > 0) next(true);
          else prev(true);
        } else plan();
      };

      function next(fast = false) {
        if (busy) return;
        busy = true;
        stop();
        const top = order.shift();
        if (!top) return;
        order.push(top);
        onChangeRef.current?.(idx(order[0]));
        const target = layout();
        const d = fast ? CFG.duration * 0.55 : CFG.duration;
        const t = gsap.timeline({
          defaults: { duration: d, ease: "power3.inOut" },
          onComplete: () => {
            gsap.set(top, target.get(top) ?? {});
            finish();
          },
        });
        tl = t;
        t.to(top, { xPercent: -50, yPercent: -50, x: Math.max(el!.offsetWidth * 0.68, 280), y: rnd(-40, 18), rotation: rnd(13, 18), scale: 0.97, autoAlpha: 0, duration: d * 0.9, ease: "power2.in" }, 0);
        order.forEach((c) => {
          if (c !== top) t.to(c, target.get(c) ?? {}, 0);
        });
      }

      // back: the last card comes in again from the right and lands on top
      function prev(fast = false) {
        if (busy) return;
        busy = true;
        stop();
        const back = order.pop();
        if (!back) return;
        order.unshift(back);
        onChangeRef.current?.(idx(back));
        const target = layout();
        const d = fast ? CFG.duration * 0.55 : CFG.duration;
        gsap.set(back, { xPercent: -50, yPercent: -50, x: Math.max(el!.offsetWidth * 0.68, 280), y: rnd(-40, 18), rotation: rnd(13, 18), scale: 0.97, autoAlpha: 0, zIndex: 200 });
        const t = gsap.timeline({
          defaults: { duration: d, ease: "power3.inOut" },
          onComplete: () => {
            gsap.set(back, target.get(back) ?? {});
            finish();
          },
        });
        tl = t;
        order.forEach((c) => t.to(c, c === back ? { ...(target.get(c) ?? {}), zIndex: 200 } : (target.get(c) ?? {}), 0));
      }

      if (controlsRef) {
        controlsRef.current = {
          next: () => (busy ? (queue += 1) : next()),
          prev: () => (busy ? (queue -= 1) : prev()),
          goTo: (target) => {
            const n = order.length;
            const diff = (((target - idx(order[0])) % n) + n) % n;
            if (!diff) return;
            const steps = diff <= n / 2 ? diff : diff - n;
            if (Math.abs(steps) > 3 && !busy) {
              // far jump (slider): rearrange at once instead of flipping through every photo
              stop();
              const k = ((steps % n) + n) % n;
              order = order.slice(k).concat(order.slice(0, k));
              onChangeRef.current?.(idx(order[0]));
              const t2 = layout();
              order.forEach((c) => gsap.set(c, t2.get(c) ?? {}));
              plan();
              return;
            }
            const dir = steps > 0 ? 1 : -1;
            queue += steps - dir;
            if (busy) queue += dir;
            else if (dir > 0) next(Math.abs(steps) > 1);
            else prev(Math.abs(steps) > 1);
          },
        };
      }

      const onDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        down = true;
        sx = e.clientX;
        sy = e.clientY;
        stop();
      };
      const onUp = (e: PointerEvent) => {
        if (!down) return;
        down = false;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        const swipe = dx > CFG.swipe && Math.abs(dx) > Math.abs(dy);
        const tap = Math.abs(dx) < 8 && Math.abs(dy) < 8;
        if (swipe || tap) next();
        else plan();
      };
      const onCancel = () => {
        down = false;
        plan();
      };
      const onEnter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        hover = true;
        stop();
      };
      const onLeave = () => {
        hover = false;
        plan();
      };
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onCancel);
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", plan);
      const io = new IntersectionObserver(
        (en) => {
          onScreen = !!en[0]?.isIntersecting;
          if (onScreen) plan();
          else stop();
        },
        { threshold: 0.15 },
      );
      io.observe(el);

      const first = layout();
      order.forEach((c) => gsap.set(c, first.get(c) ?? {}));
      plan();

      cleanup = () => {
        if (controlsRef) controlsRef.current = null;
        stop();
        tl?.kill();
        io.disconnect();
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onCancel);
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        document.removeEventListener("visibilitychange", plan);
        gsap.killTweensOf(cards);
      };
    });

    return () => {
      dead = true;
      cleanup?.();
    };
  }, [photos.length]);

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="קרוסלה"
      aria-label={label}
      className={`relative isolate mx-auto aspect-[4/3] w-[92%] cursor-pointer select-none sm:aspect-[3/2] sm:w-full sm:max-w-[780px] lg:max-w-[max(780px,calc(var(--u)*900))] ${className}`}
    >
      {photos.map((p, i) => (
        <div
          key={p.src}
          data-card={i}
          className="invisible absolute left-1/2 top-1/2 m-0 size-full touch-pan-y overflow-hidden rounded-[3px] bg-white p-[5px] opacity-0 shadow-[0_22px_45px_rgba(10,27,55,0.16),0_5px_14px_rgba(10,27,55,0.10)] will-change-transform sm:p-[8px]"
        >
          <img {...(photos.length > 12 ? { "data-src": p.src } : { src: p.src, loading: i < 3 ? undefined : "lazy" })} alt={p.alt} draggable={false} className="pointer-events-none block size-full select-none object-cover" />
        </div>
      ))}
    </div>
  );
}
