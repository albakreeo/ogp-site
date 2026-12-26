// Every editable page: its key, defaults from the code, and the values in effect. Used by the sitemap,
// the admin screens and the revalidation after a save. Blog categories, posts and authors are pages too; they
// live in the database, so their keys come from the blog data (see lib/site/blog-pages.tsx for their defaults).
import { revalidatePath } from "next/cache";
import { homeDefaults } from "../home";
import { privacyDefaults } from "../privacy-content";
import { INNER_PATHS, innerDefaults } from "../site/pages";
import { blogDefaults } from "../site/blog-pages";
import { authorKey, categoryKey, isLive, parseBlogKey, postKey } from "../blog/rules";
import type { BlogData, BlogPost } from "../blog/types";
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

/** The articles of both languages, in blog order: live ones, or with `all` drafts and scheduled ones too. */
const articles = (blog: BlogData, all: boolean, now = Date.now()): BlogPost[] => blog.posts.filter((p) => all || isLive(p, now));

/** Keys of the pages that exist in both languages, before and after the articles in sitemap order. */
const beforeArticles = (blog: BlogData) => [...CODE_HEAD, ...blog.categories.map((c) => categoryKey(c.slug))];
const afterArticles = (blog: BlogData) => [...blog.authors.map((a) => authorKey(a.slug)), "/privacy"];

/**
 * Every page key of one language in sitemap order. The public side uses the live pages only; the admin passes
 * `all` so an article's SEO fields and URL can be set before it goes live.
 */
export function pageKeys(data: SiteData, lang: Lang, all = false): string[] {
  const { blog } = data;
  return [...beforeArticles(blog), ...articles(blog, all).filter((p) => p.lang === lang).map((p) => postKey(p.slug)), ...afterArticles(blog)];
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

/** A page in both languages. An article is written for one language: it is an entry of its own, null in the other. */
export type PagePair = { key: string; type: PageType; ar: Effective | null; en: Effective | null };

/** The values in effect for every page and language (`all`: drafts and scheduled articles too). */
export function allEffective(data: SiteData, all = false): PagePair[] {
  const one = (lang: Lang, key: string) => {
    const d = pageDefaults(lang, key, data.blog);
    return d && effective(d, data);
  };
  const both = (key: string): PagePair[] => {
    const [ar, en] = [one("ar", key), one("en", key)];
    return ar && en ? [{ key, type: ar.type, ar, en }] : [];
  };
  return [
    ...beforeArticles(data.blog).flatMap(both),
    ...articles(data.blog, all).map((p): PagePair => {
      const key = postKey(p.slug);
      return { key, type: "article", ar: null, en: null, [p.lang]: one(p.lang, key) };
    }),
    ...afterArticles(data.blog).flatMap(both),
  ];
}

/** The same as one list: every page in every language it exists in. */
export const effectivePages = (data: SiteData, all = false): Effective[] => allEffective(data, all).flatMap((p) => [p.ar, p.en]).filter((e): e is Effective => e !== null);

/** Every public path a page lives at now, drafts included: a redirect from such a path would hide the page. */
export const livePublicPaths = (data: SiteData) => new Set(effectivePages(data, true).map((e) => e.url));

const BLOG_ROUTES: Record<Lang, string[]> = { ar: ["/(ar)/blog", "/(ar)/authors"], en: ["/(en)/en/blog", "/(en)/en/authors"] };

/**
 * After a save: every page links to every other one (menus, cards, breadcrumbs, hreflang), so all pages, the
 * sitemap and llms.txt (its Blog section) are marked stale and rebuilt on their next visit. The blog and author
 * routes render any slug, so everything cached under them goes stale at once, the "not found" answers for
 * unpublished posts included. An article shows on the pages of its own language only: its save passes that one.
 */
export function revalidatePublic(langs: Lang[] = ["ar", "en"]): void {
  for (const lang of langs) {
    for (const k of CODE_KEYS) revalidatePath(publicPath(lang, k));
    for (const route of BLOG_ROUTES[lang]) revalidatePath(route, "layout");
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}
