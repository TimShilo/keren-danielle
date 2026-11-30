import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { useContentList, usePageItem, usePressArchive, type ListItem, type PressItem } from "@/lib/content-list";
import { shortTitle } from "./PageHero";
import type { VideoCardData } from "@/lib/home-feed";
import { FoldHeading } from "./FoldHeading";
import { FxButton, trackPointer } from "./FxButton";
import { Eyebrow } from "./HomeHero";
import { CandleFlame } from "./CandleFlame";
import { CardStack, type StackControls } from "./CardStack";
import { MasonryGallery } from "./MasonryGallery";
import { DanielleCards } from "./InfoPages";
import { MoreArrow, VideoCard } from "./HomeFeedSections";
import { PageHero, type Crumb } from "./PageHero";
import { PageSections } from "./PageSections";
import { RichScrollText } from "./RichScrollText";
import { VideoModal } from "./VideoModal";

const H2 = "mt-4 text-[clamp(36px,8vw,64px)] font-bold leading-none lg:mt-[calc(var(--u)*30)] lg:text-[calc(var(--u)*64)]";
const CARD = "shadow-[4px_4px_9px_rgba(0,0,0,0.25)]";
const HOME: Crumb = { label: "בית", href: "/" };
const ABOUT: Crumb = { label: "אודות", href: "/about" };
const DANIELLE: Crumb = { label: 'על דניאלי ע"ה', href: "/danielle" };

const DANIELLE_LINKS = [
  { label: "חברים כותבים על דניאלי", href: "/danielle/friends" },
  { label: "רגעים מחייה של דניאלי", href: "/danielle/moments" },
  { label: "יצירות של דניאלי", href: "/danielle/creations" },
  { label: "השירים של דניאלי", href: "/danielle/songs" },
  { label: "הספר – דניאלי שלי", href: "/danielle/book" },
];

function Head({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className={H2}>
        <FoldHeading text={title} />
      </h2>
      {intro && <p className="mt-6 max-w-[900px] text-lg text-navy lg:text-[calc(var(--u)*24)]">{intro}</p>}
    </div>
  );
}

/** Links to the other "about Danielle" pages, on the dark curved band that closes the page. */
function OtherPages({ current }: { current: string }) {
  return (
    <>
      <Head eyebrow="עוד" title="להמשיך להכיר את דניאלי" />
      <div className="mt-10 lg:mt-[calc(var(--u)*50)]">
        <DanielleCards skip={current} />
      </div>
    </>
  );
}

function ItemDialog({ item, onClose }: { item: ListItem | null; onClose: () => void }) {
  const imgs = item ? (item.gallery.length ? item.gallery.map((g) => g.src) : item.image ? [item.image] : []) : [];
  return (
    <DialogPrimitive.Root open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 cursor-pointer bg-navy/85 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
         
          aria-describedby={undefined}
          className="site-theme fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[92vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[25px] bg-white p-6 text-navy shadow-2xl outline-none lg:p-10"
        >
          <DialogPrimitive.Title className="pe-12 text-[28px] font-bold leading-[1.2] lg:text-[32px]">{item?.title}</DialogPrimitive.Title>
          {item?.date && <p className="mt-2 text-base text-navy/70">{new Date(item.date).toLocaleDateString("he-IL")}</p>}
          {imgs.length > 0 && (
            <div className={`mt-6 grid gap-4 ${imgs.length > 1 ? "sm:grid-cols-2" : ""}`}>
              {imgs.map((s, i) => (
                <img key={i} src={s} alt="" loading="lazy" className="w-full rounded-xl object-cover" />
              ))}
            </div>
          )}
          <div className="rte-content mt-6 text-lg leading-[1.6] [&_img]:hidden" dangerouslySetInnerHTML={{ __html: item?.html ?? "" }} />
          <DialogPrimitive.Close aria-label="סגירה" onPointerEnter={trackPointer} onPointerMove={trackPointer} className="fx-btn fx-yellow absolute end-4 top-4 size-10 items-center justify-center">
            <X className="size-5" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** A grid of cards; a click opens the full text (and photos) in a dialog. */
function ItemGrid({ items, onOpen, quote = false, contain = false }: { items: ListItem[]; onOpen: (i: ListItem) => void; quote?: boolean; contain?: boolean }) {
  return (
    <ul className="mx-auto mt-10 grid max-w-[1500px] grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-[calc(var(--u)*50)] lg:grid-cols-3 lg:gap-[calc(var(--u)*30)]">
      {items.map((it) => (
        <li key={it.id} className="flex">
          <button
            type="button"
            onClick={() => onOpen(it)}
            className={`group flex w-full cursor-pointer flex-col overflow-hidden rounded-[25px] bg-white text-start text-navy transition-transform duration-300 hover:-translate-y-1 ${CARD}`}
          >
            {it.image && !quote && contain ? (
              // a book cover: shown whole (never cropped or blown up) in front of a soft blurred copy of itself
              <span className="relative block aspect-[414/290] w-full overflow-hidden bg-[#eef3f8]">
                <img src={it.image} alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-xl" />
                <img src={it.image} alt={it.title} loading="lazy" className="relative size-full object-contain p-3 drop-shadow-[0_6px_14px_rgba(0,0,0,0.28)]" />
              </span>
            ) : (
              it.image && !quote && <img src={it.image} alt="" loading="lazy" className="aspect-[414/290] w-full object-cover" />
            )}
            <span className="flex flex-1 flex-col p-6">
              {it.date && <span className="text-base text-navy/70">{new Date(it.date).toLocaleDateString("he-IL")}</span>}
              <span className={`line-clamp-3 font-bold leading-[1.2] ${quote ? "text-[24px]" : "text-[22px]"}`}>{it.title}</span>
              {!quote && it.excerpt && <span className="mt-4 line-clamp-3 text-[18px] leading-[1.2]">{it.excerpt}</span>}
              <span className="mt-auto pt-4 font-bold underline-offset-4 group-hover:underline">לקריאה ←</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ListPage({
  title,
  crumbs,
  eyebrow,
  heading,
  intro,
  type,
  current,
  quote,
  empty = "התוכן יתווסף בקרוב.",
  children,
}: {
  title: string;
  crumbs: Crumb[];
  eyebrow: string;
  heading: string;
  intro?: string;
  type: string;
  current?: string;
  quote?: boolean;
  empty?: string;
  children?: ReactNode;
}) {
  const q = useContentList(type);
  const [open, setOpen] = useState<ListItem | null>(null);
  const items = q.data ?? [];
  return (
    <>
      <PageHero title={title} crumbs={crumbs} />
      <PageSections
        sections={[
          {
            key: "list",
            label: heading,
            tone: "glow",
            children: (
              <>
                <Head eyebrow={eyebrow} title={heading} {...(intro ? { intro } : {})} />
                {children}
                {items.length ? <ItemGrid items={items} onOpen={setOpen} quote={!!quote} contain={type === "book"} /> : !q.isLoading && <p className="mt-10 text-xl">{empty}</p>}
              </>
            ),
          },
          ...(current
            ? [{ key: "other", label: "עוד על דניאלי", tone: "dark" as const, edge: "sag" as const, children: <OtherPages current={current} /> }]
            : []),
        ]}
      />
      <ItemDialog item={open} onClose={() => setOpen(null)} />
    </>
  );
}

/** four words at most, then "…" */
const fourWords = (t: string) => {
  const w = t.trim().replace(/\s+/g, " ").split(" ");
  return w.length > 4 ? `${w.slice(0, 4).join(" ")}…` : t;
};

function FriendCard({ it }: { it: ListItem }) {
  return (
    <a
      href={`/danielle/friends/${it.slug || it.id}`}
      className="group/card relative flex flex-col rounded-[20px] bg-[#f7f5f2] px-7 pb-5 pt-6 text-navy transition-transform duration-300 hover:-translate-y-1 shadow-[2px_6px_14px_rgba(0,0,0,0.18)] lg:px-[calc(var(--u)*34)]"
    >
      <h3 className="truncate text-[22px] font-bold leading-[1.2] lg:text-[calc(var(--u)*24)]">{fourWords(it.title)}</h3>
      <div className="mt-3 flex items-start gap-4">
        <CandleFlame className="h-[110px] lg:h-[calc(var(--u)*123)]" />
        <p className="line-clamp-4 min-h-[5.2em] flex-1 text-[16px] leading-[1.3] lg:text-[calc(var(--u)*17)]">{it.excerpt}</p>
      </div>
      <MoreArrow className="mt-3 justify-end" />
    </a>
  );
}

export function FriendsPage() {
  const q = useContentList("friend_story");
  const items = q.data ?? [];
  return (
    <>
      <PageHero title="חברים כותבים על דניאלי" crumbs={[HOME, ABOUT, DANIELLE, { label: "חברים כותבים על דניאלי" }]} />
      <PageSections
        sections={[
          {
            key: "list",
            label: "חברים כותבים על דניאלי",
            tone: "glow",
            children: (
              <>
                <Head eyebrow="מה החברים מספרים" title="חברים מספרים על דניאלי" />
                <ul className="mx-auto mt-10 grid max-w-[1720px] grid-cols-1 gap-6 md:grid-cols-2 lg:mt-[calc(var(--u)*60)] lg:grid-cols-3 lg:gap-[calc(var(--u)*36)]">
                  {items.map((it) => (
                    <li key={it.id} className="flex">
                      <FriendCard it={it} />
                    </li>
                  ))}
                </ul>
                {!items.length && !q.isLoading && <p className="mt-10 text-xl">התוכן יתווסף בקרוב.</p>}
              </>
            ),
          },
          { key: "other", label: "עוד על דניאלי", tone: "dark", edge: "sag", children: <OtherPages current="/danielle/friends" /> },
        ]}
      />
    </>
  );
}
const MOMENT_PHOTOS = [7, 1, 20, 14, 19, 22, 8, 12, 21, 16, 3, 23, 15, 13, 24, 17, 2, 9, 18, 5, 4, 11, 6, ...Array.from({ length: 120 }, (_, i) => 25 + i)].map((n) => ({ src: `/images/moments/m-${n}.webp`, alt: "דניאלי – רגע מחייה" }));

/** Pager under the stack: arrows, "03 / 19" and a row of dashes (the current one yellow). */
function StackPager({ total, current, controls }: { total: number; current: number; controls: React.MutableRefObject<StackControls | null> }) {
  const two = (n: number) => String(n).padStart(2, "0");
  const btn = "grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-[linear-gradient(to_bottom,#082944_26%,#0c448a_95%)] text-white transition-transform duration-200 hover:scale-110 lg:size-[calc(var(--u)*64)] lg:min-h-12 lg:min-w-12";
  return (
    <div className="relative z-10 mx-auto mt-24 flex w-full max-w-[640px] items-center justify-between gap-4 px-2 lg:mt-[calc(var(--u)*110)]">
      <button type="button" aria-label="התמונה הבאה" onClick={() => controls.current?.next()} className={btn}>
        <ChevronRight className="size-5" />
      </button>
      <div className="flex min-w-0 flex-col items-center gap-3">
        <span className="text-lg font-bold tabular-nums text-navy" dir="ltr">
          {two(current + 1)} / {two(total)}
        </span>
        {total > 30 ? (
          <div
            role="slider"
            aria-label="מעבר בין התמונות"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={current + 1}
            tabIndex={0}
            className="relative h-4 w-[min(360px,60vw)] cursor-pointer"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const f = Math.min(1, Math.max(0, (r.right - e.clientX) / r.width)); // RTL: starts on the right
              controls.current?.goTo(Math.min(total - 1, Math.floor(f * total)));
            }}
          >
            <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-navy/20" />
            <span className="absolute right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand-yellow transition-[width] duration-300" style={{ width: `${((current + 1) / total) * 100}%` }} />
          </div>
        ) : (
        <div className="flex max-w-full flex-nowrap items-center justify-center gap-0.5" role="tablist" aria-label="מעבר בין התמונות">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-label={`תמונה ${i + 1}`}
              onClick={() => controls.current?.goTo(i)}
              className="grid h-4 w-3.5 cursor-pointer place-items-center"
            >
              <span className={`block h-1 rounded-full transition-all duration-300 ${i === current ? "w-3.5 bg-brand-yellow" : "w-2.5 bg-navy/25 hover:bg-navy/50"}`} />
            </button>
          ))}
        </div>
        )}
      </div>
      <button type="button" aria-label="התמונה הקודמת" onClick={() => controls.current?.prev()} className={btn}>
        <ChevronLeft className="size-5" />
      </button>
    </div>
  );
}

export function MomentsPage() {
  const controls = useRef<StackControls | null>(null);
  const [cur, setCur] = useState(0);
  const q = useContentList("moment");
  const [open, setOpen] = useState<ListItem | null>(null);
  const items = q.data ?? [];
  return (
    <>
      <PageHero title="רגעים מחייה של דניאלי" crumbs={[HOME, ABOUT, DANIELLE, { label: "רגעים מחייה של דניאלי" }]} />
      <PageSections
        sections={[
          {
            key: "gallery",
            label: "גלריה",
            tone: "glow",
            children: (
              <>
                <Head eyebrow={'על דניאלי ע"ה'} title="רגעים מחייה של דניאלי" />
                <div className="mt-12 lg:mt-[calc(var(--u)*70)]">
                  <CardStack photos={MOMENT_PHOTOS} label="גלריית רגעים מחייה של דניאלי" controlsRef={controls} onChange={setCur} />
                </div>
                <StackPager total={MOMENT_PHOTOS.length} current={cur} controls={controls} />
              </>
            ),
          },
          {
            key: "posts",
            label: "הסיפורים מאחורי הרגעים",
            tone: "white",
            children: (
              <>
                <Head eyebrow="רגעים וסיפורים" title="הסיפורים מאחורי הרגעים" />
                {items.length ? <ItemGrid items={items} onOpen={setOpen} /> : !q.isLoading && <p className="mt-10 text-xl">התוכן יתווסף בקרוב.</p>}
              </>
            ),
          },
          { key: "other", label: "עוד על דניאלי", tone: "dark", edge: "sag", children: <OtherPages current="/danielle/moments" /> },
        ]}
      />
      <ItemDialog item={open} onClose={() => setOpen(null)} />
    </>
  );
}
/** Scanned booklet pages shown on a brown "desk" with a pencil – not plain pictures, so they stay out of the gallery. */
const CREATIONS_HIDDEN = ["e745d3bb8f", "fa403b183d", "b2e09df9f4", "59ca9823a3", "7128ed1062", "15d219434c", "c6d9f644c1", "97e424c02c", "58f43ed2a5", "cfb32da45c", "3820c020a8", "bc9a40ef4e", "c874911dc9"];

export function CreationsPage() {
  const q = useContentList("creation");
  // every picture of every creation (the cover first, then the rest), each one once
  const seen = new Set<string>();
  const photos: { src: string; alt: string }[] = [];
  for (const it of q.data ?? []) {
    for (const src of [it.image, ...it.gallery.map((g) => g.src)]) {
      if (src && !seen.has(src) && !CREATIONS_HIDDEN.some((h) => src.includes(h))) {
        seen.add(src);
        photos.push({ src, alt: "יצירה של דניאלי" });
      }
    }
  }
  // drawings added from the family's folder (not stored in the database)
  for (const n of [1, 2]) photos.push({ src: `/images/creations/extra-${n}.webp`, alt: "איור של דניאלי" });
  return (
    <>
      <PageHero title="יצירות של דניאלי" crumbs={[HOME, ABOUT, DANIELLE, { label: "יצירות של דניאלי" }]} />
      <PageSections
        sections={[
          {
            key: "gallery",
            label: "יצירות של דניאלי",
            tone: "glow",
            children: (
              <>
                <Head eyebrow={'על דניאלי ע"ה'} title="יצירות של דניאלי" />
                <div className="mx-auto mt-12 max-w-[1500px] lg:mt-[calc(var(--u)*70)]">
                  {photos.length ? <MasonryGallery photos={photos} label="גלריית יצירות של דניאלי" /> : !q.isLoading && <p className="text-center text-xl">התוכן יתווסף בקרוב.</p>}
                </div>
              </>
            ),
          },
          { key: "other", label: "עוד על דניאלי", tone: "dark", edge: "sag", children: <OtherPages current="/danielle/creations" /> },
        ]}
      />
    </>
  );
}
export const BooksPage = () => (
  <ListPage title="ראו אור" crumbs={[HOME, { label: "ראו אור" }]} eyebrow="ספרים ופרסומים" heading="ראו אור" intro="ספרים, חוברות ופרסומים שיצאו לאור לזכרה של דניאלי." type="book" />
);
export const EventsPage = () => (
  <ListPage title="אירועים" crumbs={[HOME, { label: "אירועים" }]} eyebrow="אירועים וכנסים" heading="אירועים" type="event" />
);

/* ───────── שירים ───────── */
const SONGS: VideoCardData[] = [
  ["M8AWTCTMpRM", "יונתן רזאל – להביע אהבה"],
  ["0dNFEk-jnUs", "ישי ריבו – מספר על דניאלי"],
  ["rIA_VEftaII", "ישי לפידות – לאמא"],
  ["QBC-WZtSTBg", "גלעד שגב – ללכת קדימה"],
  ["czXVK16pryI", "ישי לפידות – פאר העולם"],
  ["sLQdjbtEjfM", "אביתר בנאי – פסיעות רגל"],
  ["5vQNUiptCpU", "עקיבא – צא מן העיר"],
  ["7Jo-3u7lHWQ", "אמיר דדון"],
].map(([youtubeId, title]) => ({ id: youtubeId as string, youtubeId: youtubeId as string, title: title as string })) as VideoCardData[];

export function SongsPage() {
  const [open, setOpen] = useState<VideoCardData | null>(null);
  return (
    <>
      <PageHero title="השירים של דניאלי" crumbs={[HOME, ABOUT, DANIELLE, { label: "השירים של דניאלי" }]} />
      <PageSections
        sections={[
          {
            key: "songs",
            label: "השירים של דניאלי",
            tone: "glow",
            children: (
              <>
                <Head eyebrow={'על דניאלי ע"ה'} title="השירים של דניאלי" intro="שירים שנכתבו, הולחנו ובוצעו לזכרה." />
                <ul className="mx-auto mt-10 grid max-w-[1500px] gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-[calc(var(--u)*50)] lg:grid-cols-4 lg:gap-x-[calc(var(--u)*30)]">
                  {SONGS.map((v) => (
                    <li key={v.id}>
                      <VideoCard v={v} onOpen={() => setOpen(v)} />
                    </li>
                  ))}
                </ul>
              </>
            ),
          },
          { key: "other", label: "עוד על דניאלי", tone: "dark", edge: "sag", children: <OtherPages current="/danielle/songs" /> },
        ]}
      />
      <VideoModal youtubeId={open?.youtubeId ?? ""} title={open?.title ?? ""} open={!!open} onOpenChange={(o) => !o && setOpen(null)} />
    </>
  );
}

/* ───────── הספר ───────── */
const BOOKS = [
  { code: "004444046841f27cf6b7b", lang: "בעברית", title: "דניאלי שלי", cover: null as string | null },
  { code: "005420165fb40d93c2777", lang: "בפורטוגזית", title: "Minha Danielle", cover: "/images/pages/book-minha-cover.webp" },
];

function BookCard({ b }: { b: (typeof BOOKS)[number] }) {
  return (
    <div className="flex w-full max-w-[460px] flex-col items-start text-start">
      <a
        href={`https://www.calameo.com/read/${b.code}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`לקריאת הספר ${b.lang}`}
        className="group/book relative block aspect-square w-full cursor-pointer overflow-hidden rounded-[10px] border-[10px] border-white bg-white shadow-[0_22px_45px_rgba(10,27,55,0.18),0_5px_14px_rgba(10,27,55,0.10)] transition-transform duration-300 hover:-translate-y-1.5"
      >
        {b.cover ? (
          <img src={b.cover} alt={b.title} className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center bg-[linear-gradient(to_bottom,#082944_26%,#0c448a_95%)] px-6 text-white">
            <span className="flex flex-col items-center gap-5">
              <img src="/images/home/svg/logo-heart-light.svg" alt="" className="h-16 w-auto opacity-90" onError={(e) => (e.currentTarget.style.display = "none")} />
              <span className="text-[44px] font-bold leading-none lg:text-[calc(var(--u)*56)]">{b.title}</span>
              <span className="h-1 w-16 rounded-full bg-brand-yellow" />
            </span>
          </span>
        )}
      </a>
      <h3 className="mt-7 text-[30px] font-bold leading-none text-navy lg:text-[calc(var(--u)*34)]">הספר {b.lang}</h3>
      <FxButton href={`https://www.calameo.com/read/${b.code}`} target="_blank" rel="noopener noreferrer" variant="yellow" className="mt-6 h-[50px] text-xl lg:h-[calc(var(--u)*50)] lg:text-[calc(var(--u)*20)] [&_.fx-label]:leading-none lg:[&_.fx-label]:px-[calc(var(--u)*34)]">
        לקריאת הספר
      </FxButton>
    </div>
  );
}

export function BookPage() {
  return (
    <>
      <PageHero title="הספר – דניאלי שלי" crumbs={[HOME, ABOUT, DANIELLE, { label: "הספר – דניאלי שלי" }]} />
      <PageSections
        sections={[
          {
            key: "book",
            label: "הספר",
            tone: "glow",
            children: (
              <>
                <Head eyebrow={'על דניאלי ע"ה'} title="דניאלי שלי" intro="הספר לזכרה של דניאלי – אפשר לקרוא אותו בעברית ובפורטוגזית. הקריאה נפתחת בלשונית חדשה." />
                <div className="mt-12 flex flex-wrap items-start justify-start gap-12 lg:mt-[calc(var(--u)*70)] lg:gap-[calc(var(--u)*100)]">
                  {BOOKS.map((b) => (
                    <BookCard key={b.code} b={b} />
                  ))}
                </div>
              </>
            ),
          },
          { key: "other", label: "עוד על דניאלי", tone: "dark", edge: "sag", children: <OtherPages current="/danielle/book" /> },
        ]}
      />
    </>
  );
}

/* ───────── כתבו עלינו – ארכיון ───────── */
const PER_PAGE = 20; // five rows of four

/** Logos of the papers / channels (shown on articles that have no picture of their own). */
const OUTLET_LOGOS: Record<string, { src: string; name: string; fit: "cover" | "contain" }> = {
  makor: { src: "/images/press/makor.webp", name: "מקור ראשון", fit: "cover" },
  maariv: { src: "/images/press/maariv.webp", name: "מעריב", fit: "cover" },
  reshet13: { src: "/images/press/reshet13.webp", name: "רשת 13", fit: "cover" },
  jpost: { src: "/images/press/jpost.webp", name: "The Jerusalem Post", fit: "contain" },
  arutz7: { src: "/images/press/arutz7.webp", name: "ערוץ 7", fit: "cover" },
};

function PressTile({ p }: { p: PressItem }) {
  const logo = !p.image ? OUTLET_LOGOS[p.outlet] : undefined;
  return (
    <a
      href={p.href}
      {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group/card flex h-full w-full flex-col overflow-hidden rounded-[22px] bg-white text-navy shadow-[2px_6px_14px_rgba(0,0,0,0.2)] transition-transform duration-300 hover:-translate-y-1"
    >
      {(p.image || logo) && (
        <span className="relative block aspect-[1/0.78] shrink-0 border-b border-black/15 bg-white">
          {p.image ? (
            <img src={p.image} alt="" loading="lazy" className="absolute inset-0 size-full object-contain p-[8%]" />
          ) : (
            logo && <img src={logo.src} alt={logo.name} loading="lazy" className={`absolute inset-0 size-full ${logo.fit === "cover" ? "object-cover" : "object-contain p-[8%]"}`} />
          )}
        </span>
      )}
      <span className="flex flex-1 flex-col px-5 pb-4 pt-4">
        <span className="line-clamp-2 min-h-[2.4em] text-[18px] font-bold leading-[1.2] text-[#1d2838] lg:text-[calc(var(--u)*19)]">{p.title}</span>
        <span className="mt-auto line-clamp-1 pt-3 text-[14px] text-navy/70">{p.source}</span>
        <span className="mt-2 flex items-center gap-1.5 text-[14px] text-navy transition-colors group-hover/card:text-[#b99a00]">
          לפרטים <span aria-hidden>←</span>
        </span>
      </span>
    </a>
  );
}

export function PressPage() {
  const q = usePressArchive();
  const all = q.data ?? [];
  const [shown, setShown] = useState(PER_PAGE);
  const list = all.slice(0, shown);
  return (
    <>
      <PageHero title="כתבו עלינו בתקשורת" crumbs={[HOME, { label: "כתבו עלינו" }]} />
      <PageSections
        sections={[
          {
            key: "press",
            label: "כתבו עלינו",
            tone: "glow",
            children: (
              <>
                <Head eyebrow="מן העיתונות" title="כתבו עלינו בתקשורת" />
                <ul className="mx-auto mt-10 grid max-w-[1720px] grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-[calc(var(--u)*60)] lg:grid-cols-4 lg:gap-[calc(var(--u)*30)]">
                  {list.map((p) => (
                    <li key={p.id} className="flex">
                      <PressTile p={p} />
                    </li>
                  ))}
                </ul>
                {!all.length && !q.isLoading && <p className="mt-10 text-xl">התוכן יתווסף בקרוב.</p>}
                {shown < all.length && (
                  <div className="mt-12 flex justify-start">
                    <button
                      type="button"
                      onClick={() => setShown((n) => n + PER_PAGE)}
                      className="cursor-pointer text-[22px] font-bold text-navy underline-offset-8 transition-colors hover:text-[#b99a00] hover:underline lg:text-[calc(var(--u)*24)]"
                    >
                      טען עוד
                    </button>
                  </div>
                )}
              </>
            ),
          },
        ]}
      />
    </>
  );
}
