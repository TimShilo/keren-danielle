import { ChevronLeft, ChevronRight, Facebook, Link2, MessageCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { groupPostImages, tidyPostHtml } from "@/lib/post-html";
import type { NewsPost } from "@/lib/news-post";
import { GlowSection } from "./GlowSection";
import { PageHero, type Crumb } from "./PageHero";
import { RevealStripes } from "./RevealStripes";

const SHARE_BTN =
  "grid size-11 cursor-pointer place-items-center rounded-full bg-white/15 text-white transition-colors duration-300 hover:bg-brand-yellow hover:text-navy";

function SharePanel({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.href), []);
  const u = encodeURIComponent(url);
  return (
    <div className="flex h-full flex-col justify-between bg-[linear-gradient(to_bottom,#082944_26%,#0c448a_95%)] px-8 py-10 text-start text-white lg:py-[calc(var(--u)*50)] lg:pl-[calc(var(--u)*150)] lg:pr-[calc(var(--u)*50)]">
      <h2 className="text-[clamp(26px,5vw,40px)] font-bold leading-[1.15] lg:text-[calc(var(--u)*40)]">{title}</h2>
      <div className="my-8 flex items-center gap-4" aria-hidden>
        <span className="h-0.5 flex-1 bg-white" />
        <img src="/images/home/black-bird.svg" alt="" className="w-7 brightness-0 invert" />
        <span className="h-0.5 flex-1 bg-white" />
      </div>
      <div>
        <p className="text-lg lg:text-[calc(var(--u)*22)]">שיתוף</p>
        <div className="mt-4 flex items-center justify-start gap-3">
          <a className={SHARE_BTN} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" aria-label="שיתוף בפייסבוק">
            <Facebook className="size-5" />
          </a>
          <a className={SHARE_BTN} href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="שיתוף בוואטסאפ">
            <MessageCircle className="size-5" />
          </a>
          <button
            type="button"
            className={SHARE_BTN}
            aria-label="העתקת קישור"
            onClick={() => {
              void navigator.clipboard?.writeText(url).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              });
            }}
          >
            <Link2 className="size-5" />
          </button>
        </div>
        <p aria-live="polite" className="mt-2 h-5 text-sm text-brand-yellow">
          {copied ? "הקישור הועתק" : ""}
        </p>
      </div>
    </div>
  );
}

/** The pictures of a post, opened large (previous / next / Esc). */
function PostLightbox({ srcs, index, onClose, onIndex }: { srcs: string[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const n = srcs.length;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onIndex((index + 1) % n);
      if (e.key === "ArrowRight") onIndex((index - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, n, onClose, onIndex]);
  const btn = "absolute grid cursor-pointer place-items-center rounded-full bg-white text-navy transition-transform hover:scale-105";
  return createPortal(
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[200] grid place-items-center bg-[#05090b]/85 p-4 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <img src={srcs[index]} alt="" className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl" />
      <button type="button" aria-label="סגירה" onClick={onClose} className={`${btn} right-4 top-4 size-11`}>
        <X className="size-5" />
      </button>
      {n > 1 && (
        <>
          <button type="button" aria-label="התמונה הקודמת" onClick={() => onIndex((index - 1 + n) % n)} className={`${btn} right-4 top-1/2 size-12 -translate-y-1/2 sm:right-8`}>
            <ChevronRight className="size-6" />
          </button>
          <button type="button" aria-label="התמונה הבאה" onClick={() => onIndex((index + 1) % n)} className={`${btn} left-4 top-1/2 size-12 -translate-y-1/2 sm:left-8`}>
            <ChevronLeft className="size-6" />
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}

export function PostView({ post, crumbs: given }: { post: NewsPost; crumbs?: Crumb[] }) {
  const body = useMemo(() => groupPostImages(tidyPostHtml(post.html)), [post.html]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const srcs = useMemo(() => Array.from(body.matchAll(/<img\b[^>]*\bdata-zoom[^>]*>/gi)).map((m) => /src="([^"]*)"/.exec(m[0])?.[1] ?? "").filter(Boolean), [body]);
  const crumbs = given ?? [
    { label: "בית", href: "/" },
    { label: "חדשות ועדכונים", href: "/news" },
    ...(post.sub ? [{ label: post.sub.name, href: post.sub.href }] : []),
    { label: post.title },
  ];
  const date = post.date ? new Date(post.date).toLocaleDateString("he-IL") : "";
  return (
    <>
      <PageHero title={post.title} crumbs={crumbs} />
      <GlowSection curveTop aria-label={post.title} className="px-[5%] pb-[100px] pt-[100px]">
        {/* 80vw wide (the size of the Danielle / prize area on the home page), flush with the right edge of the screen; the left end is a half circle */}
        <div className={`grid items-stretch gap-0 overflow-hidden lg:-mr-[5vw] lg:w-[80vw] lg:rounded-l-full ${post.image ? "lg:grid-cols-2" : "lg:min-h-[32vw]"}`}>
          {post.image && (
            <RevealStripes src={post.image} alt={post.title} aspect="5 / 4" className="w-full" />
          )}
          <SharePanel title={post.title} />
        </div>

        {(date || post.sub) && (
          <p className="mt-10 flex flex-wrap items-center justify-start gap-x-4 text-lg text-navy lg:text-[calc(var(--u)*20)]">
            {post.sub && (
              <a href={post.sub.href} className="font-bold underline-offset-4 hover:underline">
                {post.sub.name}
              </a>
            )}
            {date && <span>{date}</span>}
          </p>
        )}

        <div
          dir="rtl"
          className="rte-content post-body mx-auto mt-8 max-w-[1100px] text-lg leading-[1.6] text-navy lg:mt-[calc(var(--u)*40)] lg:text-[calc(var(--u)*22)]"
          ref={bodyRef}
          onClick={(e) => {
            const t = e.target as HTMLElement;
            if (t.tagName !== "IMG" || !t.hasAttribute("data-zoom")) return;
            const all = Array.from(bodyRef.current?.querySelectorAll("img[data-zoom]") ?? []);
            const i = all.indexOf(t);
            if (i >= 0) setZoom(i);
          }}
          dangerouslySetInnerHTML={{ __html: body }}
        />
        {zoom !== null && srcs.length > 0 && <PostLightbox srcs={srcs} index={Math.min(zoom, srcs.length - 1)} onClose={() => setZoom(null)} onIndex={setZoom} />}

        {(post.prev || post.next) && (
          <nav aria-label="חדשות נוספות" className="mx-auto mt-[100px] grid max-w-[1500px] gap-6 sm:grid-cols-[1fr_auto_1fr] sm:gap-0">
            {post.prev ? (
              <a href={post.prev.href} className="group flex items-center gap-4 text-navy">
                <ChevronRight className="size-6 shrink-0 text-navy/50 transition-colors group-hover:text-brand-yellow" />
                <span>
                  <span className="block text-base">הקודם</span>
                  <span className="block text-xl font-bold transition-colors group-hover:text-[#b99a00]">{post.prev.title}</span>
                </span>
              </a>
            ) : (
              <span />
            )}
            <span aria-hidden className="mx-8 hidden w-0.5 bg-brand-yellow sm:block" />
            {post.next ? (
              <a href={post.next.href} className="group flex items-center justify-end gap-4 text-end text-navy">
                <span>
                  <span className="block text-base">הבא</span>
                  <span className="block text-xl font-bold transition-colors group-hover:text-[#b99a00]">{post.next.title}</span>
                </span>
                <ChevronLeft className="size-6 shrink-0 text-navy/50 transition-colors group-hover:text-brand-yellow" />
              </a>
            ) : (
              <span />
            )}
          </nav>
        )}
      </GlowSection>
    </>
  );
}

