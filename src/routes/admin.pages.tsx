import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EN } from "@/i18n/en";
import { TEXT_INDEX, TEXT_PAGES, type TextPageMeta } from "@/i18n/text-index";
import { PageTitle, PrimaryButton, inputClass } from "@/components/admin/ui";
import { norm } from "@/lib/i18n";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { fetchOverrides, overridesQuery, type Overrides } from "@/lib/text-overrides";

export const Route = createFileRoute("/admin/pages")({
  component: PagesScreen,
  validateSearch: (s: Record<string, unknown>): { page?: string | undefined } => ({ page: typeof s["page"] === "string" ? (s["page"] as string) : undefined }),
});

const BLURB: Record<string, string> = {
  home: "הפתיח, על דניאלי, המספרים, הפעילויות וכותרות הסקציות",
  menus: "התפריטים, הפוטר ושמות הפעילויות בכל האתר",
  about: "עמוד האודות הראשי",
  foundation: "אודות הקרן: חזון, יעדים, חברי העמותה",
  honor: "הוקרה לקרן דניאלי",
  certificates: "תעודות העמותה",
  danielle: "הסיפור של דניאלי והכרטיסים לעמודי המשנה",
  friends: "כותרות עמוד החברים",
  moments: "כותרות גלריית הרגעים",
  creations: "כותרות עמוד היצירות",
  songs: "כותרות עמוד השירים",
  book: "עמוד הספר וכרטיסי הספרים",
  published: "כותרות עמוד ראו אור",
  events: "כותרות עמוד האירועים",
  press: "כותרות עמוד כתבו עלינו",
  news: "עמוד החדשות, הסינון ועמוד הפוסט",
  contact: "טופס צור קשר וטקסטים סביבו",
  activities: "כותרות עמודי הפעילויות (התוכן של כל פעילות נערך ב'פעילויות')",
};

function PagesScreen() {
  const { page } = Route.useSearch();
  // are the database tables of this feature there? (a missing table answers with an error)
  const setup = useQuery({
    queryKey: ["site-texts-setup"],
    retry: false,
    staleTime: 0,
    queryFn: async () => {
      const { error } = await supabase.from("site_texts" as never).select("lang").limit(1);
      return !error;
    },
  });
  const chosen = TEXT_PAGES.find((p) => p.id === page);
  if (chosen) return <Editor page={chosen} />;
  return (
    <div>
      <PageTitle>עריכת עמודים</PageTitle>
      {setup.data === false && (
        <div className="mb-6">
          <SetupNotice what="texts" />
        </div>
      )}
      <div className="mb-6 rounded-2xl bg-secondary px-5 py-4 text-sm">
        בוחרים עמוד ועורכים את הטקסטים שלו, בעברית ובאנגלית. שינוי מופיע באתר מיד, וטקסט שמחזירים ל"מקורי" חוזר למה שכתוב בעמוד. פוסטים, פעילויות, גלריות וסרטונים נערכים במסכים שלהם.
      </div>
      <div className="mb-4 text-sm text-muted-foreground">כאן כל עמודי האתר ({TEXT_PAGES.length}). הקישורים לעמודי התוכן הנוספים (למשל עמוד הספר) נמצאים בתחתית.</div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TEXT_PAGES.map((p) => (
          <Link key={p.id} to="/admin/pages" search={{ page: p.id }} className="rounded-2xl bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="text-lg font-bold">{p.title}</div>
            <div className="mt-1 text-sm text-muted-foreground">{BLURB[p.id] ?? ""}</div>
            <div className="mt-3 text-xs text-muted-foreground">{TEXT_INDEX.filter((t) => t.p.includes(p.id)).length} טקסטים</div>
          </Link>
        ))}
      </div>
      <div className="mt-8 rounded-2xl bg-card p-5 shadow-sm">
        <div className="font-bold">עמודי תוכן נוספים</div>
        <p className="mt-1 text-sm text-muted-foreground">עמודים שהתוכן שלהם שמור כפריטים (טקסט עשיר, תמונות): עורכים אותם ברשימת "עמודי תוכן".</p>
        <Link to="/admin/content/$type" params={{ type: "pages" }} className="mt-3 inline-block rounded-xl border px-4 py-2 text-sm font-medium hover:bg-accent">
          פתיחת רשימת עמודי התוכן
        </Link>
      </div>
    </div>
  );
}

type Row = { key: string; html: boolean };

function Editor({ page }: { page: TextPageMeta }) {
  const qc = useQueryClient();
  const saved = useQuery({ ...overridesQuery, staleTime: 0, queryFn: fetchOverrides });
  const rows: Row[] = useMemo(() => TEXT_INDEX.filter((t) => t.p.includes(page.id)).map((t) => ({ key: t.k, html: /<[a-z]/i.test(t.k) })), [page.id]);
  const [he, setHe] = useState<Record<string, string>>({});
  const [en, setEn] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);

  const savedHe = (k: string, ov: Overrides) => ov.he[k] ?? k;
  const savedEn = (k: string, ov: Overrides) => ov.en[k] ?? EN[norm(k)] ?? "";
  useEffect(() => {
    if (!saved.data) return;
    const h: Record<string, string> = {};
    const e: Record<string, string> = {};
    for (const r of rows) {
      h[r.key] = savedHe(r.key, saved.data);
      e[r.key] = savedEn(r.key, saved.data);
    }
    setHe(h);
    setEn(e);
  }, [saved.data, rows]);

  const ov = saved.data;
  const changedHe = (k: string) => !!ov && (he[k] ?? "") !== savedHe(k, ov);
  const changedEn = (k: string) => !!ov && (en[k] ?? "") !== savedEn(k, ov);
  const dirty = rows.filter((r) => changedHe(r.key) || changedEn(r.key));
  const shown = rows.filter((r) => !q.trim() || r.key.includes(q.trim()) || (he[r.key] ?? "").includes(q.trim()) || (en[r.key] ?? "").toLowerCase().includes(q.trim().toLowerCase()));

  async function save() {
    if (!ov) return;
    setSaving(true);
    try {
      const up: { lang: string; key: string; value: string }[] = [];
      const del: { lang: string; key: string }[] = [];
      for (const r of dirty) {
        if (changedHe(r.key)) {
          const v = (he[r.key] ?? "").trim();
          if (!v || v === r.key) del.push({ lang: "he", key: r.key });
          else up.push({ lang: "he", key: r.key, value: v });
        }
        if (changedEn(r.key)) {
          const v = (en[r.key] ?? "").trim();
          if (!v || v === (EN[norm(r.key)] ?? "")) del.push({ lang: "en", key: r.key });
          else up.push({ lang: "en", key: r.key, value: v });
        }
      }
      if (up.length) {
        const { error } = await supabase.from("site_texts" as never).upsert(up as never, { onConflict: "lang,key" });
        if (error) throw error;
      }
      for (const d of del) {
        const { error } = await supabase.from("site_texts" as never).delete().eq("lang", d.lang).eq("key", d.key);
        if (error) throw error;
      }
      await qc.invalidateQueries({ queryKey: overridesQuery.queryKey });
      toast.success(`נשמר (${dirty.length} טקסטים). השינויים מופיעים באתר מיד.`);
    } catch (e) {
      toast.error(`השמירה נכשלה: ${(e as Error).message}. ייתכן שסקריפט ה-SQL של העמודים (supabase/migrations/20261201110000_site_texts.sql) עדיין לא הורץ.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-2">
        <Link to="/admin/pages" search={{ page: undefined }} className="text-sm underline">
          ← כל העמודים
        </Link>
      </div>
      <PageTitle
        actions={
          <div className="flex items-center gap-3">
            <a href={page.path} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm underline">
              <ExternalLink className="size-4" /> פתיחת העמוד באתר
            </a>
            <PrimaryButton type="button" disabled={saving || !dirty.length} onClick={() => void save()}>
              {saving && <Loader2 className="size-4 animate-spin" />} {dirty.length ? `שמירה (${dirty.length})` : "שמירה"}
            </PrimaryButton>
          </div>
        }
      >
        {page.title}
      </PageTitle>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input className={`${inputClass} max-w-sm`} placeholder="חיפוש טקסט…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="text-xs text-muted-foreground">שדה ריק = חוזר לטקסט המקורי. פסקאות עם הדגשות מכילות סימוני &lt;strong&gt; – אפשר לשנות את המילים ולהשאיר את הסימונים.</span>
      </div>
      {saved.isLoading && <p className="text-muted-foreground">טוען…</p>}
      <div className="space-y-3">
        {shown.map((r) => {
          const area = r.key.length > 90 || r.html;
          return (
            <div key={r.key} className="rounded-2xl border bg-card p-4">
              <div className="grid gap-3 lg:grid-cols-2">
                <Field3 label="עברית" changed={changedHe(r.key)} onReset={() => setHe((v) => ({ ...v, [r.key]: r.key }))} resetLabel="מקורי">
                  {area ? (
                    <textarea className={`${inputClass} min-h-24 resize-y`} rows={Math.min(8, Math.ceil(r.key.length / 80))} value={he[r.key] ?? ""} onChange={(e) => setHe((v) => ({ ...v, [r.key]: e.target.value }))} />
                  ) : (
                    <input className={inputClass} value={he[r.key] ?? ""} onChange={(e) => setHe((v) => ({ ...v, [r.key]: e.target.value }))} />
                  )}
                </Field3>
                <Field3 label="English" changed={changedEn(r.key)} onReset={() => setEn((v) => ({ ...v, [r.key]: EN[norm(r.key)] ?? "" }))} resetLabel="original">
                  {area ? (
                    <textarea dir="ltr" className={`${inputClass} min-h-24 resize-y`} rows={Math.min(8, Math.ceil(r.key.length / 80))} value={en[r.key] ?? ""} onChange={(e) => setEn((v) => ({ ...v, [r.key]: e.target.value }))} />
                  ) : (
                    <input dir="ltr" className={inputClass} value={en[r.key] ?? ""} onChange={(e) => setEn((v) => ({ ...v, [r.key]: e.target.value }))} />
                  )}
                </Field3>
              </div>
            </div>
          );
        })}
        {!shown.length && <p className="text-muted-foreground">לא נמצאו טקסטים.</p>}
      </div>
    </div>
  );
}

function Field3({ label, changed, onReset, resetLabel, children }: { label: string; changed: boolean; onReset: () => void; resetLabel: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-bold">
        <span>
          {label}
          {changed && <span className="ms-2 rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">שונה</span>}
        </span>
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1 font-normal underline">
          <RotateCcw className="size-3" /> {resetLabel}
        </button>
      </div>
      {children}
    </div>
  );
}
