// Every editable page: its key, defaults from the code, and the values in effect. Used by the sitemap,
// the admin screens and the revalidation after a save. Blog categories, posts and authors are pages too; they
// live in the database, so their keys come from the blog data (see lib/site/blog-pages.tsx for their defaults).
import { revalidatePath } from "next/cache";
import { homeDefaults } from "../home";
import { privacyDefaults } from "../privacy-content";
import { INNER_PATHS, innerDefaults } from "../site/pages";
import { blogDefaults } from "../site/blog-pages";
import { authorKey, categoryKey, isLive, parseBlogKey, postKey } from "../blog/rules";
import type { BlogData } from "../blog/types";
import { PAGE_KEY_LIST } from "./keys";
import { effective, publicPath } from "./rules";
import type { Effective, Lang, PageDefaults, PageType, SiteData } from "./types";

/** Keys of the pages kept in the code, in sitemap order. The blog's own pages go between "/blog" and "/privacy". */
const CODE_HEAD = ["/", ...INNER_PATHS, "/blog"];
export const CODE_KEYS: string[] = [...CODE_HEAD, "/privacy"];

// The proxy knows the pages from the short list in keys.ts; stop the build when it no longer matches the code.
const missing = CODE_KEYS.filter((k) => !PAGE_KEY_LIST.includes(k));
const extra = PAGE_KEY_LIST.filter((k) => !CODE_KEYS.includes(k));
if (missing.length || extra.length) {
  throw new Error(`lib/pages/keys.ts is out of date. Add: ${missing.join(", ") || "-"}. Remove: ${extra.join(", ") || "-"}.`);
}

/** Keys of the blog's pages: categories, posts (live ones; `all` adds drafts and scheduled posts) and authors. */
export function blogKeys(blog: BlogData, all = false, now = Date.now()): string[] {
  return [
    ...blog.categories.map((c) => categoryKey(c.slug)),
    ...blog.posts.filter((p) => all || isLive(p, now)).map((p) => postKey(p.slug)),
    ...blog.authors.map((a) => authorKey(a.slug)),
  ];
}

/**
 * Every page key in sitemap order. The public side (sitemap, hreflang) uses the live pages only; the admin passes
 * `all` so a post's SEO fields and URL can be set before it goes live.
 */
export function pageKeys(data: SiteData, all = false): string[] {
  return [...CODE_HEAD, ...blogKeys(data.blog, all), "/privacy"];
}

const isBlogKey = (key: string) => parseBlogKey(key) !== null;

const codeCache = new Map<string, PageDefaults | null>();

/** What a page shows when nothing is stored for it. Blog keys need the blog data. */
export function pageDefaults(lang: Lang, key: string, blog?: BlogData): PageDefaults | null {
  if (isBlogKey(key)) return blog ? blogDefaults(lang, key, blog) : null;
  const id = `${key}|${lang}`;
  // pages in the code only change with a deploy, so their defaults are computed once
  if (!codeCache.has(id)) {
    codeCache.set(id, key === "/" ? homeDefaults(lang) : key === "/privacy" ? privacyDefaults(lang) : INNER_PATHS.includes(key) ? innerDefaults(lang, key) : null);
  }
  return codeCache.get(id)!;
}

export type PagePair = { key: string; type: PageType; ar: Effective; en: Effective };

/** The values in effect for every page and language (`all`: drafts and scheduled posts too). */
export function allEffective(data: SiteData, all = false): PagePair[] {
  return pageKeys(data, all).flatMap((key) => {
    const ar = pageDefaults("ar", key, data.blog);
    const en = pageDefaults("en", key, data.blog);
    return ar && en ? [{ key, type: ar.type, ar: effective(ar, data), en: effective(en, data) }] : [];
  });
}

/** Every public path a page lives at now, drafts included: a redirect from such a path would hide the page. */
export const livePublicPaths = (data: SiteData) => new Set(allEffective(data, true).flatMap((p) => [p.ar.url, p.en.url]));

/**
 * After a save: every page links to every other one (menus, cards, breadcrumbs, hreflang), so all pages, the
 * sitemap and llms.txt (its Blog section) are marked stale and rebuilt on their next visit. The blog and author
 * routes render any slug, so everything cached under them goes stale at once, the "not found" answers for
 * unpublished posts included.
 */
export function revalidatePublic(): void {
  for (const k of CODE_KEYS) for (const lang of ["ar", "en"] as const) revalidatePath(publicPath(lang, k));
  for (const route of ["/(ar)/blog", "/(en)/en/blog", "/(ar)/authors", "/(en)/en/authors"]) revalidatePath(route, "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}
