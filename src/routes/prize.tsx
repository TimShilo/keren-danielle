import { createFileRoute, redirect } from "@tanstack/react-router";

/** "פרס דניאלי" is the sub-activity page under health & medicine – /prize just leads there. */
export const Route = createFileRoute("/prize")({
  beforeLoad: () => {
    throw redirect({ to: "/activities/$slug", params: { slug: "פרס-דניאלי" }, replace: true });
  },
});
