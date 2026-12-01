import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Field, PageTitle, PasswordRules, PrimaryButton, inputClass } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/settings")({ component: Settings });

function Settings() {
  const { session } = useAuth();
  const [current, setCurrent] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  // opened from the "forgot password" e-mail: no current password is needed (the e-mail link proved who you are)
  const [recovery, setRecovery] = useState(() => {
    try {
      return typeof window !== "undefined" && window.sessionStorage.getItem("kd_recovery") === "1";
    } catch {
      return false;
    }
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pw.length < 8) {
      toast.error("הסיסמה צריכה להכיל לפחות 8 תווים");
      return;
    }
    if (pw !== pw2) {
      toast.error("הסיסמאות אינן זהות");
      return;
    }
    if (!recovery && !current) {
      toast.error("יש להזין את הסיסמה הנוכחית");
      return;
    }
    setBusy(true);
    if (!recovery) {
      // verify the current password before allowing a change
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: session?.user.email ?? "",
        password: current,
      });
      if (verifyError) {
        setBusy(false);
        toast.error("הסיסמה הנוכחית שגויה");
        return;
      }
    }
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("הסיסמה הוחלפה");
    try {
      window.sessionStorage.removeItem("kd_recovery");
    } catch {
      /* ignore */
    }
    setRecovery(false);
    setCurrent("");
    setPw("");
    setPw2("");
  }

  return (
    <div className="max-w-xl">
      <PageTitle>הגדרות</PageTitle>
      <div className="mb-6 rounded-2xl bg-card p-6 shadow-sm">
        <div className="text-sm text-muted-foreground">מחובר כ-</div>
        <div className="font-bold" dir="ltr">
          {session?.user.email}
        </div>
      </div>
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-card p-6 shadow-sm">
        <h2 className="text-lg font-bold">{recovery ? "בחירת סיסמה חדשה" : "החלפת סיסמה"}</h2>
        <p className="text-sm text-muted-foreground">
          {recovery
            ? "הגעת מהקישור במייל, ולכן לא צריך את הסיסמה הישנה. בוחרים סיסמה חדשה ומאשרים אותה."
            : "כדי להחליף סיסמה צריך: את הסיסמה הנוכחית, סיסמה חדשה (לפחות 8 תווים) ואימות שלה. אם שכחת את הסיסמה הנוכחית, אפשר לצאת ולבחור \"שכחתי סיסמה\" בעמוד הכניסה."}
        </p>
        {!recovery && (
        <Field label="סיסמה נוכחית">
          <input
            type="password"
            dir="ltr"
            autoComplete="current-password"
            className={inputClass}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </Field>
        )}
        <Field label="סיסמה חדשה">
          <input
            type="password"
            autoComplete="new-password"
            dir="ltr"
            className={inputClass}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
        </Field>
        <Field label="אימות סיסמה">
          <input
            type="password"
            autoComplete="new-password"
            dir="ltr"
            className={inputClass}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
          />
        </Field>
        <PasswordRules password={pw} confirm={pw2} />
        <PrimaryButton disabled={busy}>עדכון סיסמה</PrimaryButton>
      </form>
    </div>
  );
}
