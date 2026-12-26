// Types of the blog kept in the database (/admin/blog): the Arabic and the English articles, categories and authors.
// Type-only module: the pure modules (body.ts, rules.ts) import it and must stay runnable by `node --test`.
import type { Lang } from "../pages/types";

export type { Lang };

/** Tiptap (ProseMirror) JSON as the editor saves it. Only the node and mark types in body.ts are kept. */
export type TiptapMark = { type: string; attrs?: Record<string, unknown> };
export type TiptapNode = { type: string; attrs?: Record<string, unknown>; content?: TiptapNode[]; text?: string; marks?: TiptapMark[] };
export type TiptapDoc = { type: "doc"; content: TiptapNode[] };

/** Stored status. A published post whose publish time is still ahead is "scheduled" (see postState in rules.ts). */
export type PostStatus = "draft" | "published";
export type PostState = "draft" | "scheduled" | "published";

export type AuthorText = { name: string; jobTitle: string; bio: string };
export type BlogAuthor = {
  id: number;
  /** URL part: the author page is /authors/<slug> (its page key). Never changes after creation. */
  slug: string;
  /** Photo on Vercel Blob, or null. Its alt text is the author's name. */
  photo: string | null;
  t: Record<Lang, AuthorText>;
  /** ISO time. */
  updatedAt: string;
};

export type CategoryText = { name: string; description: string };
export type BlogCat = {
  id: number;
  /** The category page is /blog/category/<slug> (its page key). Never changes after creation. */
  slug: string;
  /** The service page this category feeds (a ServiceSlug from lib/site/data.ts), or null. */
  service: string | null;
  /** Order in the category strip, lowest first. */
  position: number;
  t: Record<Lang, CategoryText>;
  updatedAt: string;
};

export type PostText = {
  /** The H1 and the card title. */
  title: string;
  /** The paragraph under the H1. */
  lead: string;
  /** Key takeaways shown in a box at the top of the article, one point per line ("" = no box). */
  summary: string;
  body: TiptapDoc;
  /** Alt text of the cover image ("" without a cover). */
  coverAlt: string;
};
/**
 * One article in one language. The Arabic and the English article at the same address are two of these, with their own
 * settings; either may exist without the other.
 */
export type BlogPost = PostText & {
  /** Names the address (slug); the article is the pair of `id` and `lang`. */
  id: number;
  lang: Lang;
  /** The post page is /blog/<slug> (its page key). Never changes after creation: a new URL goes through /admin/pages (301). */
  slug: string;
  categoryId: number | null;
  /** null = written by the OGP organisation (BlogPosting author is the Organization). */
  authorId: number | null;
  status: PostStatus;
  /** ISO time it goes (or went) live; null for a draft that was never given a time. */
  publishAt: string | null;
  createdAt: string;
  /** Last save in the editor. */
  updatedAt: string;
  /** The "Updated" date set by hand (YYYY-MM-DD), or null for the date of the last text change. See postUpdatedOn in rules.ts. */
  updatedOn: string | null;
  /** ISO time the text (title, lead, takeaways, body, cover alt) or the cover last changed. */
  contentAt: string;
  /** Cover image on Vercel Blob, or null. */
  cover: string | null;
  /** Show a table of contents built from the H2/H3 headings. */
  toc: boolean;
  /** A ServiceSlug linked under the article, or null. */
  relatedService: string | null;
  /** Ids of up to three articles in the same language picked by hand; [] = the automatic rule (same category first). */
  relatedPosts: number[];
  /** The time of the last save as exact text, for the "someone saved after you opened it" check ("" in the code source). */
  version: string;
};

/**
 * The whole blog. The articles of both languages newest first (publish time descending, then id, then language),
 * categories by position then id, authors by id. `fromDb` is false when no database is connected: then it is the articles in lib/site/content.
 */
export type BlogData = { fromDb: boolean; posts: BlogPost[]; categories: BlogCat[]; authors: BlogAuthor[] };

/** What the post editor posts: one article in one language. Times are ISO; "" = none. */
export type PostInput = {
  id: number;
  lang: Lang;
  version: string;
  status: PostStatus;
  publishAt: string;
  categoryId: number | null;
  authorId: number | null;
  toc: boolean;
  relatedService: string | null;
  relatedPosts: number[];
  cover: string | null;
  /** YYYY-MM-DD, "" = the date of the last text change. */
  updatedOn: string;
  title: string;
  lead: string;
  summary: string;
  body: unknown;
  coverAlt: string;
};

export type CategoryInput = { id?: number; slug: string; service: string | null; position: number; t: Record<Lang, CategoryText> };
export type AuthorInput = { id?: number; slug: string; photo: string | null; t: Record<Lang, AuthorText> };

/** Outcome of an admin write. `field` names the form field to mark ("slug", "title", "name_ar", ...). */
export type BlogResult<T = object> = ({ ok: true } & T) | { ok: false; conflict?: boolean; error: string; field?: string };
