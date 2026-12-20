// Every editable page: its key, defaults from the code, and the values in effect. Used by the sitemap,
// the admin screens and the revalidation after a save.
import { revalidatePath } from "next/cache";
import { homeDefaults } from "../home";
import { privacyDefaults } from "../privacy-content";
import { INNER_PATHS, innerDefaults } from "../site/pages";
import { PAGE_KEY_LIST } from "./keys";
import { effective, publicPath } from "./rules";
import type { Effective, Lang, PageDefaults, PageType, SiteData } from "./types";

/** Page keys in sitemap order: the homepage, the inner pages, the privacy policy. */
export const PAGE_KEYS: string[] = ["/", ...INNER_PATHS, "/privacy"];

// The proxy knows the pages from the short list in keys.ts; stop the build when it no longer matches the code.
const missing = PAGE_KEYS.filter((k) => !PAGE_KEY_LIST.includes(k));
const extra = PAGE_KEY_LIST.filter((k) => !PAGE_KEYS.includes(k));
if (missing.length || extra.length) {
  throw new Error(`lib/pages/keys.ts is out of date. Add: ${missing.join(", ") || "-"}. Remove: ${extra.join(", ") || "-"}.`);
}

export function pageDefaults(lang: Lang, key: string): PageDefaults | null {
  if (key === "/") return homeDefaults(lang);
  if (key === "/privacy") return privacyDefaults(lang);
  return INNER_PATHS.includes(key) ? innerDefaults(lang, key) : null;
}

export type PagePair = { key: string; type: PageType; ar: Effective; en: Effective };

let defaultsCache: { key: string; ar: PageDefaults; en: PageDefaults }[] | undefined;

/** Code defaults of every page in both languages (they only change with a deploy, so computed once). */
export function allDefaults() {
  defaultsCache ??= PAGE_KEYS.map((key) => ({ key, ar: pageDefaults("ar", key)!, en: pageDefaults("en", key)! }));
  return defaultsCache;
}

/** The values in effect for every page and language. */
export function allEffective(data: SiteData): PagePair[] {
  return allDefaults().map((d) => ({ key: d.key, type: d.ar.type, ar: effective(d.ar, data), en: effective(d.en, data) }));
}

/** Every public path a page lives at now. */
export const livePublicPaths = (data: SiteData) => new Set(allEffective(data).flatMap((p) => [p.ar.url, p.en.url]));

/** The route paths the pages are rendered and cached under (their keys, whatever their public URL is). */
export const RENDER_PATHS: string[] = PAGE_KEYS.flatMap((k) => [publicPath("ar", k), publicPath("en", k)]);

/**
 * After a save: every page links to every other one (menus, cards, breadcrumbs, hreflang), so all pages and
 * the sitemap are marked stale and rebuilt on their next visit.
 */
export function revalidatePublic(): void {
  for (const p of RENDER_PATHS) revalidatePath(p);
  revalidatePath("/sitemap.xml");
}
