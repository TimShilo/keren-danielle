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

export function CardStack({ photos, label, className = "" }: { photos: StackPhoto[]; label: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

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

      const layout = () => {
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

      function next() {
        if (busy) return;
        busy = true;
        stop();
        const top = order.shift();
        if (!top) return;
        order.push(top);
        const target = layout();
        const t = gsap.timeline({
          defaults: { duration: CFG.duration, ease: "power3.inOut" },
          onComplete: () => {
            gsap.set(top, target.get(top) ?? {});
            busy = false;
            plan();
          },
        });
        tl = t;
        t.to(top, { xPercent: -50, yPercent: -50, x: Math.max(el!.offsetWidth * 0.68, 280), y: rnd(-40, 18), rotation: rnd(13, 18), scale: 0.97, autoAlpha: 0, duration: CFG.duration * 0.9, ease: "power2.in" }, 0);
        order.forEach((c) => {
          if (c !== top) t.to(c, target.get(c) ?? {}, 0);
        });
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
          data-card
          className="invisible absolute left-1/2 top-1/2 m-0 size-full touch-pan-y overflow-hidden rounded-[3px] bg-white p-[5px] opacity-0 shadow-[0_22px_45px_rgba(10,27,55,0.16),0_5px_14px_rgba(10,27,55,0.10)] will-change-transform sm:p-[8px]"
        >
          <img src={p.src} alt={p.alt} draggable={false} loading={i < 3 ? undefined : "lazy"} className="pointer-events-none block size-full select-none object-cover" />
        </div>
      ))}
    </div>
  );
}
