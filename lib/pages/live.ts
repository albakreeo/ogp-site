// Current URL of every page whose address was changed in /admin/pages, used by to() in lib/site/ui.tsx so
// every menu, card and breadcrumb links to the live address. getSiteData() refreshes it before a page renders.
import type { Lang, LiveRoutes } from "./types";

let live: LiveRoutes = { ar: {}, en: {} };

export function setLiveRoutes(routes: LiveRoutes): void {
  live = routes;
}

/** The live path (without /en) of a page key: its changed address, else the key itself. */
export const liveSlug = (lang: Lang, key: string): string => live[lang][key] ?? key;
