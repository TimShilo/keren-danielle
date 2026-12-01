import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Eye, Globe, Mail, MousePointerClick, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { setTrackingOff, trackingOff } from "@/lib/track";

export const Route = createFileRoute("/admin/stats")({ component: StatsPage });

type Stats = {
  views: number;
  visits: number;
  english_views: number;
  inquiries: number;
  daily: { day: string; views: number; visits: number }[];
  pages: { path: string; views: number; label: string | null }[];
  sources: { source: string; visits: number }[];
  devices: { device: string; views: number }[];
  inquiry_topics: { page: string; inquiries: number }[];
  hours: { hour: number; views: number }[];
  actions: { kind: string; clicks: number }[];
  action_pages: { path: string; kind: string; clicks: number }[];
  outside_links: { host: string; clicks: number }[];
};

const ACTION: Record<string, string> = { phone: "לחיצה על טלפון", whatsapp: "לחיצה על וואטסאפ", email: "לחיצה על אימייל", link: "מעבר לאתר חיצוני" };
const DEVICE: Record<string, string> = { desktop: "מחשב", mobile: "טלפון", tablet: "טאבלט" };
const PAGE_NAMES: Record<string, string> = {
  "/": "דף הבית",
  "/about": "אודות",
  "/about/foundation": "אודות: הקרן",
  "/about/honor": "אודות: הוקרה",
  "/about/certificates": "אודות: תעודות",
  "/activities": "פעילויות",
  "/news": "חדשות ועדכונים",
  "/press": "כתבו עלינו",
  "/events": "אירועים",
  "/published": "ראו אור",
  "/contact": "צור קשר",
  "/danielle": "על דניאלי",
  "/danielle/friends": "חברים כותבים על דניאלי",
  "/danielle/moments": "רגעים מחייה",
  "/danielle/creations": "יצירות",
  "/danielle/songs": "שירים",
  "/danielle/book": "הספר",
  "/prize": "פרס דניאלי",
};
const nf = (n: number) => n.toLocaleString("he-IL");

async function fetchStats(days: number): Promise<Stats> {
  const { data, error } = await supabase.rpc("admin_site_stats" as never, { _days: days } as never);
  if (error) throw new Error(error.message);
  return data as unknown as Stats;
}

// The colours of the site: navy, blue, yellow.
const NAVY = "#072845";
const BLUE = "#0c448a";
const YELLOW = "#ffd800";
const PALE = "#e4eefb";
const PIE = [NAVY, BLUE, "#4b86cc", YELLOW, "#9bbbe3", "#c5d8f1", "#7a9cc7", "#e8c900"];
const SHADOW = "shadow-[0_10px_28px_rgba(7,40,69,0.12)]";

function Card({ title, sub, children, className = "", dark = false }: { title?: string; sub?: string; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <section className={`rounded-2xl p-3.5 ${SHADOW} ${dark ? "bg-[#072845] text-white" : "bg-white text-[#072845]"} ${className}`}>
      {title && (
        <div className="mb-2">
          <h2 style={dark ? { color: "#fff" } : undefined}>{title}</h2>
          {sub && <div className={`text-[11px] ${dark ? "text-white/70" : "text-[#5d7894]"}`}>{sub}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

function Kpi({ icon, title, value, note }: { icon: ReactNode; title: string; value: string; note?: string | undefined }) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl bg-white px-4 py-3 ${SHADOW}`}>
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[#072845]" style={{ background: PALE }}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[12px] font-semibold text-[#0c448a]">{title}</div>
        <div className="text-[26px] font-bold leading-tight tabular-nums text-[#072845]">{value}</div>
        {note && <div className="truncate text-[11px] text-[#5d7894]">{note}</div>}
      </div>
    </div>
  );
}

function Rank({ rows }: { rows: { label: string; value: number; sub?: string | undefined }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-xs text-[#5d7894]">אין עדיין נתונים.</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {rows.map((r) => (
        <li key={r.label + (r.sub ?? "")} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-[13px] leading-tight">
          <div className="min-w-0">
            <div className="truncate" dir="auto" title={r.sub ? `${r.label} (${r.sub})` : r.label}>
              {r.label}
            </div>
            <div className="mt-0.5 h-1.5 rounded-full" style={{ background: PALE }}>
              <div className="h-1.5 rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: BLUE }} />
            </div>
          </div>
          <span className="min-w-9 rounded-full px-2.5 py-0.5 text-center text-[12px] font-bold tabular-nums" style={{ background: PALE, color: NAVY }}>
            {nf(r.value)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Donut({ rows }: { rows: { name: string; value: number }[] }) {
  const total = rows.reduce((a, b) => a + b.value, 0);
  if (!total) return <p className="text-xs text-[#5d7894]">אין עדיין נתונים.</p>;
  return (
    <div className="flex items-center gap-3">
      <div className="h-32 w-32 shrink-0" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="name" innerRadius={34} outerRadius={60} paddingAngle={2} stroke="none">
              {rows.map((_, i) => (
                <Cell key={i} fill={PIE[i % PIE.length] ?? NAVY} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number, n: string) => [`${nf(v)} (${Math.round((v / total) * 100)}%)`, n]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex min-w-0 flex-1 flex-col gap-1 text-[12px]">
        {rows.map((r, i) => (
          <li key={r.name} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: PIE[i % PIE.length] }} />
            <span className="truncate" dir="auto">
              {r.name}
            </span>
            <b className="ms-auto tabular-nums">{Math.round((r.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Segment<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="flex gap-1 rounded-full bg-white/15 p-1" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`rounded-full px-3 py-1 text-[13px] font-medium ${value === o.value ? "bg-white text-[#072845]" : "text-white/85 hover:bg-white/10"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// The admin screen has its own heading sizes (the public site's big rules do not apply here).
const COMPACT_CSS = `
  .stats-dash h1 { font-size: 30px !important; line-height: 1.1 !important; margin: 0 !important; font-weight: 700 !important; color: #fff !important; }
  .stats-dash h2 { font-size: 15px !important; line-height: 1.25 !important; margin: 0 !important; font-weight: 700 !important; }
  .stats-dash p, .stats-dash li, .stats-dash label { font-size: 13px !important; line-height: 1.35 !important; }
  .stats-dash .recharts-text { font-size: 11px; }
`;

const shortDay = (d: string) => new Date(d).toLocaleDateString("he-IL", { day: "numeric", month: "numeric" });

function StatsPage() {
  const [days, setDays] = useState(30);
  const [off, setOff] = useState(trackingOff());
  const q = useQuery({ queryKey: ["site-stats", days], queryFn: () => fetchStats(days), retry: 1 });
  const s = q.data;
  const clicks = (s?.actions ?? []).reduce((a, b) => a + b.clicks, 0);
  const label = (p: { path: string; label?: string | null }) => p.label || PAGE_NAMES[p.path] || (p.path.startsWith("/activities/") ? decodeURIComponent(p.path.slice(12)).replace(/-/g, " ") : p.path);

  const dailyData = (s?.daily ?? []).map((d) => ({ day: shortDay(d.day), views: d.views, visits: d.visits }));
  const hoursData = (s?.hours ?? []).map((h) => ({ hour: String(h.hour).padStart(2, "0"), views: h.views }));
  const actionRows = [{ name: "פניות בטופס צור קשר", value: s?.inquiries ?? 0 }, ...(s?.actions ?? []).map((a) => ({ name: ACTION[a.kind] ?? a.kind, value: a.clicks }))];
  const axis = { stroke: "#7f97ae", tickLine: false, axisLine: false } as const;

  return (
    <div className="stats-dash -mx-4 -my-7 flex min-h-screen flex-col gap-3 pb-6 md:-mx-10" style={{ background: "#e9f0f8" }}>
      <style>{COMPACT_CSS}</style>
      <header className="flex flex-wrap items-end justify-between gap-3 rounded-b-[28px] px-5 pb-12 pt-6 md:px-10" style={{ background: NAVY }}>
        <div>
          <h1>סטטיסטיקות גלישה</h1>
          <div className="mt-1 text-[14px] text-white/70">{days} הימים האחרונים</div>
        </div>
        <Segment<number> label="טווח זמן" value={days} onChange={setDays} options={[7, 30, 90].map((d) => ({ value: d, label: `${d} ימים` }))} />
      </header>

      <div className="-mt-9 flex flex-col gap-3 px-4 md:px-10">
        {q.isLoading && <p className="rounded-xl bg-white p-3 text-[#5d7894]">טוען...</p>}
        {q.isError && (
          <p className="rounded-xl bg-white p-3 text-[#c0392b]">
            לא הצלחנו לטעון את הנתונים. ייתכן שסקריפט ה-SQL של הסטטיסטיקות (supabase/migrations/20261201100000_site_stats.sql) עדיין לא הורץ.
          </p>
        )}

        {s && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Kpi icon={<Users size={22} />} title="ביקורים" value={nf(s.visits)} note={`ב-${days} הימים האחרונים`} />
              <Kpi icon={<Eye size={22} />} title="צפיות בעמודים" value={nf(s.views)} note={s.visits ? `${(s.views / s.visits).toFixed(1)} עמודים לביקור` : undefined} />
              <Kpi icon={<MousePointerClick size={22} />} title="לחיצות (טלפון, וואטסאפ, קישורים)" value={nf(clicks)} />
              <Kpi icon={<Mail size={22} />} title="פניות בטופס" value={nf(s.inquiries)} note={s.visits ? `${((s.inquiries / s.visits) * 100).toFixed(1)}% מהביקורים` : undefined} />
              <Kpi icon={<Globe size={22} />} title="צפיות באנגלית" value={nf(s.english_views)} note={s.views ? `${Math.round((s.english_views / s.views) * 100)}% מהצפיות` : undefined} />
            </div>

            <div className="grid gap-3 lg:grid-cols-12">
              <Card title="מאיפה הגיעו" sub="ביקורים לפי מקור" className="lg:col-span-4">
                <Donut rows={s.sources.map((x) => ({ name: x.source, value: x.visits }))} />
              </Card>
              <Card title="צפיות לפי יום" sub="כמה עמודים נפתחו בכל יום" className="lg:col-span-5">
                <div className="h-40" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#dde8f4" />
                      <XAxis dataKey="day" {...axis} interval="preserveStartEnd" minTickGap={18} />
                      <YAxis {...axis} allowDecimals={false} />
                      <Tooltip formatter={(v: number) => [nf(v), "צפיות"]} cursor={{ fill: "#eef4fb" }} />
                      <Bar dataKey="views" fill={BLUE} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              <Card title="מכשירים" sub="צפיות לפי סוג מכשיר" className="lg:col-span-3">
                <Donut rows={s.devices.map((x) => ({ name: DEVICE[x.device] ?? x.device, value: x.views }))} />
              </Card>

              <Card title="פעולות" sub="מה עושים המבקרים" dark className="lg:col-span-4">
                {actionRows.some((r) => r.value) ? (
                  <div className="h-40" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={actionRows} layout="vertical" margin={{ top: 0, right: 16, left: 4, bottom: 0 }}>
                        <XAxis type="number" hide />
                        <YAxis type="category" dataKey="name" width={150} stroke="#fff" tickLine={false} axisLine={false} />
                        <Tooltip cursor={{ fill: "rgba(255,255,255,0.08)" }} formatter={(v: number) => [nf(v), ""]} />
                        <Bar dataKey="value" fill={YELLOW} radius={[0, 5, 5, 0]} barSize={14} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-white/70">אין עדיין נתונים.</p>
                )}
              </Card>
              <Card title="ביקורים מול צפיות" sub="המגמה לאורך התקופה" className="lg:col-span-5">
                <div className="h-40" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={BLUE} stopOpacity={0.35} />
                          <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#dde8f4" />
                      <XAxis dataKey="day" {...axis} interval="preserveStartEnd" minTickGap={18} />
                      <YAxis {...axis} allowDecimals={false} />
                      <Tooltip formatter={(v: number, n: string) => [nf(v), n === "views" ? "צפיות" : "ביקורים"]} />
                      <Area type="monotone" dataKey="views" stroke={BLUE} strokeWidth={2} fill="url(#gv)" />
                      <Area type="monotone" dataKey="visits" stroke="#e8c900" strokeWidth={2} fill="none" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-1 flex gap-4 text-[11px] text-[#5d7894]">
                  <span>
                    <b style={{ color: BLUE }}>━</b> צפיות
                  </span>
                  <span>
                    <b style={{ color: "#e8c900" }}>━</b> ביקורים
                  </span>
                </div>
              </Card>
              <Card title="שעות גלישה" sub="שעון ישראל" className="lg:col-span-3">
                <div className="h-40" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hoursData} margin={{ top: 4, right: 0, left: -26, bottom: 0 }}>
                      <XAxis dataKey="hour" {...axis} interval={3} />
                      <YAxis {...axis} allowDecimals={false} />
                      <Tooltip formatter={(v: number) => [nf(v), "צפיות"]} cursor={{ fill: "#eef4fb" }} />
                      <Bar dataKey="views" fill="#4b86cc" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title="העמודים הנצפים ביותר" className="lg:col-span-5">
                <Rank rows={s.pages.slice(0, 10).map((p) => ({ label: label(p), sub: p.path, value: p.views }))} />
              </Card>
              <Card title="באילו עמודים לוחצים" className="lg:col-span-4">
                <Rank rows={s.action_pages.map((a) => ({ label: `${ACTION[a.kind] ?? a.kind}: ${label(a)}`, value: a.clicks }))} />
              </Card>
              <div className="flex flex-col gap-3 lg:col-span-3">
                {s.outside_links.length > 0 && (
                  <Card title="לאילו אתרים עוברים">
                    <Rank rows={s.outside_links.map((l) => ({ label: l.host, value: l.clicks }))} />
                  </Card>
                )}
                <Card title="נושאי הפניות בטופס">
                  <Rank rows={s.inquiry_topics.map((x) => ({ label: x.page, value: x.inquiries }))} />
                </Card>
              </div>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[#4d6781]">
          <span>ללא עוגיות וללא פרטים אישיים. ביקור = כניסה ראשונה בלשונית, צפייה = כל עמוד שנפתח.</span>
          <label className="flex items-center gap-1.5 text-[#072845]">
            <input
              type="checkbox"
              checked={off}
              onChange={(e) => {
                setTrackingOff(e.target.checked);
                setOff(e.target.checked);
              }}
            />
            לא לספור את הכניסות שלי מהדפדפן הזה
          </label>
        </div>
      </div>
    </div>
  );
}
