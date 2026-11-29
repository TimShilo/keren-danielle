import { createFileRoute } from "@tanstack/react-router";
import { NewsPage } from "@/components/site/NewsPage";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/news/")({
  head: () => ({ meta: [{ title: "חדשות ועדכונים – קרן דניאלי" }] }),
  component: () => (
    <SiteShell>
      <NewsPage />
    </SiteShell>
  ),
});
