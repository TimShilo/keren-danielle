import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Texts changed in the admin ("עריכת עמודים"): Hebrew original → new Hebrew, and Hebrew original → English. */
export interface Overrides {
  he: Record<string, string>;
  en: Record<string, string>;
}
const EMPTY: Overrides = { he: {}, en: {} };
let current: Overrides = EMPTY;

export const getOverrides = () => current;

export async function fetchOverrides(): Promise<Overrides> {
  try {
    const { data, error } = await supabase.from("site_texts" as never).select("lang,key,value");
    if (error) return current;
    const next: Overrides = { he: {}, en: {} };
    for (const r of (data ?? []) as unknown as { lang: "he" | "en"; key: string; value: string }[]) {
      if (r.lang === "he" || r.lang === "en") next[r.lang][r.key] = r.value;
    }
    current = next;
    return next;
  } catch {
    return current; // the table may not exist yet: the site simply shows the texts of the code
  }
}

export const overridesQuery = { queryKey: ["site-texts"], queryFn: fetchOverrides, staleTime: 60_000, retry: false } as const;

/** Re-renders the page when the saved texts arrive. */
export function useOverrides(): Overrides {
  return useQuery(overridesQuery).data ?? current;
}
