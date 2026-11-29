import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { mediaUrl } from "@/lib/media";
import { ICONS, strip, type NewsCardData } from "@/lib/home-feed";

export interface NewsListPost extends NewsCardData {
  /** every category this post belongs to: its own, the secondary ones, and their parents */
  cats: string[];
}
export interface NewsCat {
  id: string;
  name: string;
  parent: string | null;
  order: number;
}
type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const firstImg = (html: string) => /<img[^>]+src="([^"]+)"/i.exec(html)?.[1] ?? "";

/** All published news with the activities / sub-activities they belong to (for the filters of /news). */
export function useAllNews() {
  return useQuery({
    queryKey: ["news", "all"],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<{ posts: NewsListPost[]; cats: NewsCat[] }> => {
      const [items, links, catRows] = await Promise.all([
        supabase
          .from("content_items")
          .select("id,title,excerpt,slug,category_id,item_date,featured:media!featured_media_id(storage_path)")
          .eq("type", "news")
          .eq("status", "published")
          .order("item_date", { ascending: false, nullsFirst: false })
          .limit(1000),
        supabase.from("content_category_links").select("content_id,category_id").limit(5000),
        supabase.from("categories").select("id,name_he,parent_id,sort_order"),
      ]);
      const cats: NewsCat[] = ((catRows.data ?? []) as Row[]).map((c) => ({
        id: str(c["id"]),
        name: str(c["name_he"]),
        parent: str(c["parent_id"]) || null,
        order: Number(c["sort_order"] ?? 0),
      }));
      const byId = new Map(cats.map((c) => [c.id, c]));
      const rows = (items.data ?? []) as Row[];

      // posts without an excerpt or a featured picture: read the text for them (a text excerpt / the first picture in it)
      const need = rows.filter((r) => !str(r["excerpt"]) || !(r["featured"] as Row | null)).map((r) => str(r["id"]));
      const bodies = new Map<string, string>();
      for (let i = 0; i < need.length; i += 50) {
        const { data } = await supabase.from("content_items").select("id,body_html").in("id", need.slice(i, i + 50));
        for (const b of (data ?? []) as Row[]) bodies.set(str(b["id"]), str(b["body_html"]));
      }

      const extra = new Map<string, string[]>();
      for (const l of (links.data ?? []) as Row[]) {
        const k = str(l["content_id"]);
        extra.set(k, [...(extra.get(k) ?? []), str(l["category_id"])]);
      }
      const mainName = (id: string) => {
        const c = byId.get(id);
        const main = c?.parent ? byId.get(c.parent) : c;
        return main?.name ?? "";
      };

      const posts = rows.map((r): NewsListPost => {
        const id = str(r["id"]);
        const own = str(r["category_id"]);
        const set = new Set<string>();
        for (const c of [own, ...(extra.get(id) ?? [])]) {
          if (!c) continue;
          set.add(c);
          const p = byId.get(c)?.parent;
          if (p) set.add(p);
        }
        const body = bodies.get(id) ?? "";
        const category = own ? mainName(own) : "";
        const featured = r["featured"] as Row | null;
        return {
          id,
          title: str(r["title"]),
          excerpt: (str(r["excerpt"]) || strip(body)).slice(0, 260),
          category,
          icon: ICONS[category] ?? "tradition",
          image: featured ? mediaUrl(str(featured["storage_path"])) : firstImg(body),
          href: `/news/${str(r["slug"]) || id}`,
          cats: [...set],
        };
      });
      return { posts, cats };
    },
  });
}
