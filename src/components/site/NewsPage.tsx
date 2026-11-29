import { useMemo, useState } from "react";
import { useAllNews } from "@/lib/news-list";
import { FoldHeading } from "./FoldHeading";
import { Eyebrow } from "./HomeHero";
import { NewsCard } from "./HomeFeedSections";
import { PageHero } from "./PageHero";
import { PageSections } from "./PageSections";

const H2 = "mt-4 text-[clamp(36px,8vw,64px)] font-bold leading-none lg:mt-[calc(var(--u)*30)] lg:text-[calc(var(--u)*64)]";
const PER_PAGE = 12; // three rows of four

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`cursor-pointer rounded-full border px-5 py-2 text-[17px] font-bold leading-none transition-colors duration-200 lg:px-[calc(var(--u)*24)] lg:py-[calc(var(--u)*11)] lg:text-[calc(var(--u)*19)] ${
        active ? "border-transparent bg-[linear-gradient(to_bottom,#082944_26%,#0c448a_95%)] text-white" : "border-navy/25 bg-white text-navy hover:border-navy hover:bg-navy/5"
      }`}
    >
      {children}
    </button>
  );
}

export function NewsPage() {
  const q = useAllNews();
  const [main, setMain] = useState<string | null>(null);
  const [sub, setSub] = useState<string | null>(null);
  const [shown, setShown] = useState(PER_PAGE);
  const posts = q.data?.posts ?? [];
  const cats = q.data?.cats ?? [];

  const mains = useMemo(() => cats.filter((c) => !c.parent && posts.some((p) => p.cats.includes(c.id))).sort((a, b) => a.order - b.order), [cats, posts]);
  const subs = useMemo(
    () => (main ? cats.filter((c) => c.parent === main && posts.some((p) => p.cats.includes(c.id))).sort((a, b) => a.order - b.order) : []),
    [cats, posts, main],
  );
  const count = (id: string) => posts.filter((p) => p.cats.includes(id)).length;
  const list = posts.filter((p) => (sub ? p.cats.includes(sub) : main ? p.cats.includes(main) : true));

  const pickMain = (id: string | null) => {
    setMain(id);
    setSub(null);
    setShown(PER_PAGE);
  };
  const pickSub = (id: string | null) => {
    setSub(id);
    setShown(PER_PAGE);
  };

  return (
    <>
      <PageHero title="חדשות ועדכונים" crumbs={[{ label: "בית", href: "/" }, { label: "חדשות ועדכונים" }]} />
      <PageSections
        sections={[
          {
            key: "news",
            label: "חדשות ועדכונים",
            tone: "glow",
            children: (
              <>
                <div className="text-center">
                  <Eyebrow className="justify-center">מה חדש?</Eyebrow>
                  <h2 className={H2}>
                    <FoldHeading text="חדשות ועדכונים" />
                  </h2>
                </div>

                <div className="mx-auto mt-10 max-w-[1720px] space-y-4 lg:mt-[calc(var(--u)*50)] lg:space-y-[calc(var(--u)*18)]">
                  <div role="group" aria-label="סינון לפי פעילות" className="flex flex-wrap items-center justify-center gap-3 lg:gap-[calc(var(--u)*14)]">
                    <Chip active={!main} onClick={() => pickMain(null)}>
                      הכל ({posts.length})
                    </Chip>
                    {mains.map((c) => (
                      <Chip key={c.id} active={main === c.id} onClick={() => pickMain(c.id)}>
                        {c.name} ({count(c.id)})
                      </Chip>
                    ))}
                  </div>
                  {subs.length > 0 && (
                    <div role="group" aria-label="סינון לפי תת פעילות" className="flex flex-wrap items-center justify-center gap-3 lg:gap-[calc(var(--u)*14)]">
                      <Chip active={!sub} onClick={() => pickSub(null)}>
                        כל התתי פעילויות
                      </Chip>
                      {subs.map((c) => (
                        <Chip key={c.id} active={sub === c.id} onClick={() => pickSub(c.id)}>
                          {c.name} ({count(c.id)})
                        </Chip>
                      ))}
                    </div>
                  )}
                </div>

                <ul className="mx-auto mt-10 grid max-w-[1720px] grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-[calc(var(--u)*50)] lg:grid-cols-4 lg:gap-[calc(var(--u)*30)]">
                  {list.slice(0, shown).map((n) => (
                    <li key={n.id} className="flex">
                      <NewsCard n={n} />
                    </li>
                  ))}
                </ul>
                {!list.length && !q.isLoading && <p className="mt-10 text-center text-xl">אין עדיין חדשות בקטגוריה הזו.</p>}
                {shown < list.length && (
                  <div className="mt-12 flex justify-center">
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
