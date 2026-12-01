import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import statsSql from "../../../supabase/migrations/20261201100000_site_stats.sql?raw";
import textsSql from "../../../supabase/migrations/20261201110000_site_texts.sql?raw";

const SQL_EDITOR = "https://supabase.com/dashboard/project/zlkcomahgjufoazxdmae/sql/new";

/** Shown while the database part of a feature (statistics / editable texts) has not been created yet. */
export function SetupNotice({ what }: { what: "stats" | "texts" | "both" }) {
  const [copied, setCopied] = useState(false);
  const sql = what === "stats" ? statsSql : what === "texts" ? textsSql : `${statsSql}\n\n${textsSql}`;
  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950" dir="rtl">
      <div className="mb-1 text-base font-bold">צריך להשלים הגדרה חד־פעמית במסד הנתונים</div>
      <ol className="mb-4 list-decimal space-y-1 ps-5">
        <li>לוחצים על "העתקת ה-SQL".</li>
        <li>לוחצים על "פתיחת SQL Editor" (נפתח ב-Supabase), מדביקים ולוחצים Run.</li>
        <li>חוזרים לכאן ומרעננים את הדף.</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl bg-amber-900 px-4 py-2 font-bold text-white"
          onClick={() => {
            void navigator.clipboard.writeText(sql).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2500);
            });
          }}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "הועתק" : "העתקת ה-SQL"}
        </button>
        <a href={SQL_EDITOR} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-amber-900 px-4 py-2 font-bold">
          <ExternalLink className="size-4" /> פתיחת SQL Editor
        </a>
      </div>
    </div>
  );
}
