import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Film, ImagePlus, Newspaper, Pencil, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABEL, typeBySlug, type Category, type ContentItem } from "@/lib/content";
import { GhostButton, PageTitle, inputClass } from "@/components/admin/ui";
import { ItemEditor } from "@/components/admin/ItemEditor";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const Route = createFileRoute("/admin/activities")({ component: ActivitiesScreen });

type Focus = "gallery" | "videos" | undefined;

function ActivitiesScreen() {
  const activityMeta = typeBySlug("activities")!;
  const newsMeta = typeBySlug("news")!;
  const [editing, setEditing] = useState<{ item: ContentItem; focus: Focus } | null>(null);
  const [newsFor, setNewsFor] = useState<ContentItem | null>(null);
  const [q, setQ] = useState("");

  const cats = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data as Category[];
    },
  });
  const acts = useQuery({
    queryKey: ["items", "activity"],
    queryFn: async () => {
      const { data, error } = await supabase.from("content_items").select("*").eq("type", "activity").eq("language", "he");
      if (error) throw error;
      return data as ContentItem[];
    },
  });
  // how much each activity has: photos, videos, news (its own category, plus the news linked to it)
  const counts = useQuery({
    queryKey: ["activity-counts"],
    queryFn: async () => {
      const [g, v, n, l] = await Promise.all([
        supabase.from("content_media").select("content_id").eq("role", "gallery").limit(5000),
        supabase.from("content_videos").select("content_id").limit(5000),
        supabase.from("content_items").select("id,category_id").eq("type", "news").limit(5000),
        supabase.from("content_category_links").select("content_id,category_id").limit(5000),
      ]);
      const tally = (rows: { content_id: string }[] | null) => {
        const m = new Map<string, number>();
        for (const r of rows ?? []) m.set(r.content_id, (m.get(r.content_id) ?? 0) + 1);
        return m;
      };
      const newsIds = new Set((n.data ?? []).map((x) => x.id));
      const perCat = new Map<string, Set<string>>();
      const add = (cat: string | null, id: string) => {
        if (!cat) return;
        if (!perCat.has(cat)) perCat.set(cat, new Set());
        perCat.get(cat)!.add(id);
      };
      for (const x of n.data ?? []) add(x.category_id, x.id);
      for (const x of l.data ?? []) if (newsIds.has(x.content_id)) add(x.category_id, x.content_id);
      return { photos: tally(g.data), videos: tally(v.data), news: perCat };
    },
  });

  const categories = useMemo(() => cats.data ?? [], [cats.data]);
  const groups = useMemo(() => {
    const mains = categories.filter((c) => !c.parent_id).sort((a, b) => a.sort_order - b.sort_order);
    return mains.map((m) => ({
      main: m,
      items: (acts.data ?? [])
        .filter((a) => categories.find((c) => c.id === a.category_id)?.parent_id === m.id)
        .filter((a) => !q.trim() || a.title.includes(q.trim()))
        .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, "he")),
    }));
  }, [categories, acts.data, q]);

  const num = (n: number | undefined) => (counts.isLoading ? "…" : (n ?? 0));

  return (
    <div>
      <PageTitle>פעילויות: גלריה, וידאו וחדשות</PageTitle>
      <div className="mb-4 rounded-2xl bg-secondary px-5 py-4 text-sm">
        לכל תת פעילות אפשר להוסיף כאן תמונות, סרטונים וחדשות. תמונות וסרטונים מופיעים בעמוד הפעילות מיד אחרי השמירה. חדשות נוצרות כטיוטה בקטגוריה של הפעילות, ומופיעות בעמוד שלה אחרי שמסמנים "פורסם".
      </div>
      <input className={`${inputClass} mb-5 max-w-sm`} placeholder="חיפוש פעילות…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="space-y-8">
        {groups.map(({ main, items }) =>
          items.length ? (
            <section key={main.id}>
              <h2 className="mb-3 text-lg font-bold">{main.name_he}</h2>
              <div className="overflow-hidden rounded-2xl border bg-card">
                <table className="w-full text-sm">
                  <thead className="bg-muted/60 text-xs text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 text-start font-semibold">פעילות</th>
                      <th className="px-3 py-3 text-center font-semibold">תמונות</th>
                      <th className="px-3 py-3 text-center font-semibold">סרטונים</th>
                      <th className="px-3 py-3 text-center font-semibold">חדשות</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((a) => (
                      <tr key={a.id} className="border-t">
                        <td className="px-4 py-3 font-medium">
                          {a.title}
                          {a.status !== "published" && <span className="ms-2 rounded-full bg-muted px-2 py-0.5 text-xs">{STATUS_LABEL[a.status]}</span>}
                        </td>
                        <td className="px-3 py-3 text-center tabular-nums">{num(counts.data?.photos.get(a.id))}</td>
                        <td className="px-3 py-3 text-center tabular-nums">{num(counts.data?.videos.get(a.id))}</td>
                        <td className="px-3 py-3 text-center tabular-nums">{num(a.category_id ? counts.data?.news.get(a.category_id)?.size : 0)}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap justify-end gap-2">
                            <GhostButton type="button" className="!px-3 !py-1.5" onClick={() => setEditing({ item: a, focus: "gallery" })}>
                              <ImagePlus className="size-3.5" /> תמונות
                            </GhostButton>
                            <GhostButton type="button" className="!px-3 !py-1.5" onClick={() => setEditing({ item: a, focus: "videos" })}>
                              <Film className="size-3.5" /> סרטונים
                            </GhostButton>
                            <GhostButton type="button" className="!px-3 !py-1.5" onClick={() => setNewsFor(a)}>
                              <Newspaper className="size-3.5" /> חדשות
                            </GhostButton>
                            <GhostButton type="button" className="!px-3 !py-1.5" onClick={() => setEditing({ item: a, focus: undefined })}>
                              <Pencil className="size-3.5" /> עריכה
                            </GhostButton>
                            <a
                              href={`/activities/${encodeURIComponent(a.slug ?? "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="פתיחה באתר"
                              className="inline-flex items-center rounded-xl border bg-card px-3 py-1.5 hover:bg-accent"
                            >
                              <ExternalLink className="size-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null,
        )}
      </div>

      {editing && <ItemEditor key={`${editing.item.id}-${editing.focus ?? ""}`} typeMeta={activityMeta} item={editing.item} categories={categories} focus={editing.focus} onClose={() => setEditing(null)} />}
      {newsFor && <ActivityNews activity={newsFor} categories={categories} newsMeta={newsMeta} onClose={() => setNewsFor(null)} />}
    </div>
  );
}

/** The news of one activity: the list, with "add news" (a new post in this activity's category) and edit. */
function ActivityNews({ activity, categories, newsMeta, onClose }: { activity: ContentItem; categories: Category[]; newsMeta: NonNullable<ReturnType<typeof typeBySlug>>; onClose: () => void }) {
  const [editing, setEditing] = useState<ContentItem | "new" | null>(null);
  const list = useQuery({
    queryKey: ["activity-news", activity.category_id],
    enabled: !!activity.category_id,
    queryFn: async () => {
      const [own, linked] = await Promise.all([
        supabase.from("content_items").select("*").eq("type", "news").eq("category_id", activity.category_id!).order("item_date", { ascending: false, nullsFirst: false }).limit(300),
        supabase.from("content_category_links").select("content_items!inner(*)").eq("category_id", activity.category_id!).eq("content_items.type", "news").limit(300),
      ]);
      const m = new Map<string, ContentItem>();
      for (const x of (own.data ?? []) as ContentItem[]) m.set(x.id, x);
      for (const l of (linked.data ?? []) as unknown as { content_items: ContentItem }[]) if (l.content_items) m.set(l.content_items.id, l.content_items);
      return [...m.values()].sort((a, b) => (b.item_date ?? "").localeCompare(a.item_date ?? ""));
    },
  });
  return (
    <>
      <Sheet open onOpenChange={(o) => !o && onClose()}>
        <SheetContent side="left" className="admin-theme w-full overflow-y-auto bg-background sm:max-w-xl" dir="rtl">
          <SheetHeader>
            <SheetTitle className="text-xl font-bold">חדשות: {activity.title}</SheetTitle>
          </SheetHeader>
          <div className="space-y-3 p-4">
            <GhostButton type="button" onClick={() => setEditing("new")}>
              <Plus className="size-4" /> הוספת חדשה לפעילות
            </GhostButton>
            {list.isLoading && <p className="text-sm text-muted-foreground">טוען…</p>}
            {!list.isLoading && !(list.data ?? []).length && <p className="text-sm text-muted-foreground">אין עדיין חדשות לפעילות הזו.</p>}
            <ul className="divide-y rounded-2xl border bg-card">
              {(list.data ?? []).map((n) => (
                <li key={n.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{n.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {n.item_date ? new Date(n.item_date).toLocaleDateString("he-IL") : "ללא תאריך"} · {STATUS_LABEL[n.status]}
                    </div>
                  </div>
                  <GhostButton type="button" className="!px-3 !py-1.5" onClick={() => setEditing(n)}>
                    עריכה
                  </GhostButton>
                </li>
              ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
      {editing && (
        <ItemEditor
          key={editing === "new" ? "new" : editing.id}
          typeMeta={newsMeta}
          item={editing === "new" ? null : editing}
          categories={categories}
          defaultCategoryId={activity.category_id ?? undefined}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
