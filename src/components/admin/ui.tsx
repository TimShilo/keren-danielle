import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

export function PageTitle({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-2xl font-bold tracking-tight">{children}</h1>
      {actions}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
      {hint && <span className="block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 ${props.className ?? ""}`}
    />
  );
}

export function GhostButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-60 ${props.className ?? ""}`}
    />
  );
}

/** What a new password needs, ticked live while typing. */
export function PasswordRules({ password, confirm }: { password: string; confirm?: string }) {
  const rules: { ok: boolean; text: string }[] = [
    { ok: password.length >= 8, text: "לפחות 8 תווים" },
    ...(confirm !== undefined ? [{ ok: password.length > 0 && password === confirm, text: "האימות זהה לסיסמה החדשה" }] : []),
  ];
  return (
    <div className="rounded-xl bg-muted/50 p-3 text-xs">
      <div className="mb-1 font-bold">מה נדרש בסיסמה חדשה:</div>
      <ul className="space-y-0.5">
        {rules.map((r) => (
          <li key={r.text} className={r.ok ? "text-green-700" : "text-muted-foreground"}>
            {r.ok ? "✓" : "○"} {r.text}
          </li>
        ))}
        <li className="text-muted-foreground">○ מומלץ לשלב אותיות ומספרים, ולא להשתמש בסיסמה שכבר בשימוש במקום אחר</li>
      </ul>
    </div>
  );
}
