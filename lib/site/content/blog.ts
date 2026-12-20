// Blog articles, newest first, with lookups by slug and category.
// With a database these are copied into it once (lib/blog/import.ts) and edited in /admin/blog from then on:
// a change made here afterwards shows only on a site without a database, never on the live one.
import type { Article } from "../content-types";
import { ARTICLES_1 } from "./articles-1";
import { ARTICLES_2 } from "./articles-2";
import { BLOG_CATEGORIES } from "./blog-categories";

export { BLOG_CATEGORIES };
export const ARTICLES: Article[] = [...ARTICLES_1, ...ARTICLES_2].sort((a, b) => b.date.localeCompare(a.date));
export const findArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
export const findCategory = (slug: string) => BLOG_CATEGORIES.find((c) => c.slug === slug);
export const inCategory = (slug: string) => ARTICLES.filter((a) => a.category === slug);
/** Reading time from the word count, at roughly 200 words a minute. */
export const readMinutes = (a: Article, lang: "ar" | "en") => {
  const text = [a.lead, ...a.sections.flatMap((s) => [s.h, ...s.p, ...(s.list ?? [])]), a.closing.text].map((t) => t[lang]).join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
};
