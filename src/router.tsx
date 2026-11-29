import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { stripLang } from "./lib/i18n";

export const getRouter = () => {
  const queryClient = new QueryClient();

  // The English site is /en/...: the prefix is removed before routing (so each page exists once) and added back to
  // every link the router builds while the visitor is on the English site.
  let english = false;
  const router = createRouter({
    routeTree,
    rewrite: {
      input: ({ url }) => {
        english = url.pathname === "/en" || url.pathname.startsWith("/en/");
        if (english) url.pathname = stripLang(url.pathname);
        return url;
      },
      output: ({ url }) => {
        if (english && !url.pathname.startsWith("/en") && !url.pathname.startsWith("/admin")) url.pathname = `/en${url.pathname === "/" ? "" : url.pathname}`;
        return url;
      },
    },
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
