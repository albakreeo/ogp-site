// The blog as it is in the code today (lib/site/content/blog.ts): what the site shows without a database and what
// the one-time import copies into it. Data only: no React here, so server code and scripts can load it freely.
import { ARTICLES, BLOG_CATEGORIES } from "../site/content/blog";
import type { Section } from "../site/content-types";
import { META } from "../site/meta";
import { sectionsToDoc } from "./body";
import { categoryKey } from "./rules";
import type { BlogData, BlogPost, Lang } from "./types";

const LANGS: Lang[] = ["ar", "en"];
/** When the categories were last edited in the code (the Dec 2026 review). */
export const CATEGORIES_UPDATED = "2026-12-10T00:00:00.000Z";

const oneLang = (sections: Section[], lang: Lang) =>
  sections.map((s) => ({ h: s.h[lang], p: s.p.map((x) => x[lang]), ...(s.list ? { list: s.list.map((x) => x[lang]) } : {}) }));

let blog: BlogData | undefined;

/** The six articles and four categories of the code as blog data (ids follow the order in the code), no authors. */
export function codeBlog(): BlogData {
  if (blog) return blog;
  const categories = BLOG_CATEGORIES.map((c, i) => ({
    id: i + 1,
    slug: c.slug,
    service: c.service as string | null,
    position: i,
    t: { ar: { name: c.name.ar, description: c.description.ar }, en: { name: c.name.en, description: c.description.en } },
    updatedAt: CATEGORIES_UPDATED,
  }));
  const posts: BlogPost[] = ARTICLES.map((a, i) => {
    // Written for Riyadh: the article's date is midnight there, so riyadhDate() gives the date back.
    const at = new Date(`${a.date}T00:00:00+03:00`).toISOString();
    const text = (lang: Lang) => ({
      title: a.title[lang],
      lead: a.lead[lang],
      summary: "",
      body: sectionsToDoc(oneLang(a.sections, lang), { text: a.closing.text[lang], anchor: a.closing.anchor[lang], href: `/services/${a.closing.service}` }),
      coverAlt: "",
    });
    return {
      id: i + 1,
      slug: a.slug,
      categoryId: categories.find((c) => c.slug === a.category)?.id ?? null,
      authorId: null,
      status: "published",
      publishAt: at,
      createdAt: at,
      updatedAt: at,
      updatedOn: null,
      contentAt: { ar: at, en: at },
      cover: null,
      toc: false,
      relatedService: null,
      relatedPosts: [],
      t: { ar: text("ar"), en: text("en") },
      version: "",
    };
  });
  blog = { fromDb: false, posts, categories, authors: [] };
  return blog;
}

export type CodeSeo = { key: string; lang: Lang; metaTitle: string | null; metaDescription: string | null };

let seo: CodeSeo[] | undefined;

/**
 * The search title and description the pages show today where the generic defaults (built from the post or category
 * text) would give something else: the articles' own meta texts and the categories' long descriptions.
 */
export function codeSeo(): CodeSeo[] {
  if (seo) return seo;
  const out: CodeSeo[] = [];
  for (const a of ARTICLES) {
    for (const lang of LANGS) out.push({ key: `/blog/${a.slug}`, lang, metaTitle: `${a.metaTitle[lang]} | OGP`, metaDescription: a.description[lang] });
  }
  for (const c of BLOG_CATEGORIES) {
    for (const lang of LANGS) {
      const key = categoryKey(c.slug);
      const d = META[key]?.description[lang];
      const metaDescription = d && d !== c.description[lang] ? d : null;
      if (metaDescription) out.push({ key, lang, metaTitle: null, metaDescription });
    }
  }
  seo = out;
  return out;
}
