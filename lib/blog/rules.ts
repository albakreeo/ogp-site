// The blog's pure rules: page keys, slugs, publish states, Riyadh time and the checks behind /admin/blog.
// No runtime imports except body.ts, so `node --test` can run it as it is.
// Node needs the ".ts" in a runtime import (tsconfig allows it with allowImportingTsExtensions).
import { BLOB_IMAGE, isEmptyDoc, sanitizeDoc } from "./body.ts";
import type { AuthorInput, BlogData, BlogPost, CategoryInput, Lang, PostInput, PostState, PostText } from "./types";

const LANGS: Lang[] = ["ar", "en"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG = 80;
/** "/blog/category/<slug>" is the category route, so no post can take this slug. */
const RESERVED = "category";

export const LIMITS = { title: 200, lead: 600, summary: 1500, summaryPoints: 8, coverAlt: 300, body: 400_000, name: 80, jobTitle: 120, bio: 1500, categoryDescription: 300 };

export const postKey = (slug: string) => `/blog/${slug}`;
export const categoryKey = (slug: string) => `/blog/category/${slug}`;
export const authorKey = (slug: string) => `/authors/${slug}`;

/** What a page key is, when it is one of the blog's: the index, a category, a post or an author. Null for anything else. */
export function parseBlogKey(key: string): { kind: "index" } | { kind: "category" | "post" | "author"; slug: string } | null {
  if (key === "/blog") return { kind: "index" };
  const parts = key.split("/");
  const ok = (s: string | undefined): s is string => s !== undefined && slugError(s) === null;
  if (parts[0] !== "") return null;
  if (parts[1] === "blog" && parts[2] === RESERVED && parts.length === 4) return ok(parts[3]) ? { kind: "category", slug: parts[3] } : null;
  if (parts[1] === "blog" && parts.length === 3) return ok(parts[2]) ? { kind: "post", slug: parts[2] } : null;
  if (parts[1] === "authors" && parts.length === 3) return ok(parts[2]) ? { kind: "author", slug: parts[2] } : null;
  return null;
}

/** Null when the slug is fine as the last part of a public address, else what is wrong with it. */
export function slugError(slug: string): string | null {
  if (!slug) return "Enter the address part (lowercase English letters, digits and hyphens).";
  if (slug.length > MAX_SLUG) return `The address part is too long (at most ${MAX_SLUG} characters).`;
  if (slug === RESERVED) return `"${RESERVED}" is reserved. Pick another address.`;
  if (!SLUG.test(slug)) return "Use lowercase English letters, digits and single hyphens only, with no hyphen at the start or end.";
  return null;
}

type Timed = { status: string; publishAt: string | null };

/** Draft, scheduled (published with its time still ahead) or published. A published post with no time counts as a draft. */
export function postState(p: Timed, now: number = Date.now()): PostState {
  if (p.status !== "published" || !p.publishAt) return "draft";
  const at = Date.parse(p.publishAt);
  if (Number.isNaN(at)) return "draft";
  return at > now ? "scheduled" : "published";
}

export const isLive = (p: Timed, now: number = Date.now()): boolean => postState(p, now) === "published";

/** The posts the public site shows, in blog order. */
export function livePosts(blog: BlogData, now: number = Date.now()): BlogPost[] {
  return blog.posts.filter((p) => isLive(p, now));
}

const RIYADH_MS = 3 * 3600 * 1000;

/** The calendar date in Riyadh (UTC+3, no daylight saving) of an ISO time. */
export function riyadhDate(iso: string): string {
  return toRiyadhInput(iso).slice(0, 10);
}

/** An ISO time as the value of a datetime-local input, in Riyadh time ("" for an unreadable time). */
export function toRiyadhInput(iso: string): string {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? "" : new Date(t + RIYADH_MS).toISOString().slice(0, 19);
}

/** The reverse: a datetime-local value read as Riyadh time, as an ISO string (UTC). Null when it is not a real date and time. */
export function fromRiyadhInput(s: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s.trim());
  if (!m) return null;
  const [y, mo, d, h, mi, sec] = [m[1], m[2], m[3], m[4], m[5], m[6] ?? "0"].map(Number);
  const utc = new Date(Date.UTC(y, mo - 1, d, h, mi, sec));
  // A day or hour out of range rolls over in Date, so compare the parts back.
  if (utc.getUTCFullYear() !== y || utc.getUTCMonth() !== mo - 1 || utc.getUTCDate() !== d || utc.getUTCHours() !== h || utc.getUTCMinutes() !== mi || utc.getUTCSeconds() !== sec) return null;
  return new Date(utc.getTime() - RIYADH_MS).toISOString();
}

/** A real calendar date written YYYY-MM-DD. */
export function isDate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.toISOString().slice(0, 10) === s;
}

type Dated = { updatedOn: string | null; updatedAt: string; contentAt?: Record<Lang, string> };

/**
 * The date a post was last updated in one language (YYYY-MM-DD): the one set by hand in the editor, else the Riyadh
 * date of the last change to that language's text or to the cover (a save that changes nothing there keeps it), else
 * of the last save. The "Updated" line, BlogPosting dateModified and the sitemap lastmod all come from it.
 */
export const postUpdatedOn = (p: Dated, lang: Lang): string => p.updatedOn ?? riyadhDate(p.contentAt?.[lang] ?? p.updatedAt);

/**
 * The dates an article shows in one language (YYYY-MM-DD, Riyadh): published = its publish time (the creation time
 * without one), modified = the updated date, never earlier than published. BlogPosting, article:published_time /
 * modified_time and the sitemap lastmod use them.
 */
export function postDates(p: Dated & { publishAt: string | null; createdAt: string }, lang: Lang): { published: string; modified: string } {
  const published = riyadhDate(p.publishAt ?? p.createdAt);
  const edited = postUpdatedOn(p, lang);
  return { published, modified: edited > published ? edited : published };
}

/** Key takeaways as points: one a line, without the bullets people type by hand and without empty lines. */
export const summaryPoints = (s: string): string[] =>
  s
    .split(/\r?\n/)
    .map((x) => x.trim().replace(/^[-•*–·]\s+/, "").trim())
    .filter(Boolean);

export type PostContext = { categories: number[]; authors: number[]; posts: number[]; services: string[] };

const str = (x: unknown) => (typeof x === "string" ? x.trim() : "");

/**
 * Everything checked before a post is saved. A draft may be half written; a published post needs both languages,
 * a category and a publish time. Images must have alt text whatever the status. The updated date, when set, lies
 * between the publish date and today (Riyadh dates; `now` is the clock). `t` holds the cleaned texts and the
 * sanitised bodies, ready to store.
 */
export function validatePost(input: PostInput, ctx: PostContext, now: number = Date.now()): { errors: Record<string, string>; t: Record<Lang, PostText> } {
  const errors: Record<string, string> = {};
  const publish = input.status === "published";
  if (input.status !== "draft" && input.status !== "published") errors.status = "Choose Draft or Published.";

  const t = {} as Record<Lang, PostText>;
  for (const lang of LANGS) {
    const src = input.t?.[lang];
    const title = str(src?.title);
    const lead = str(src?.lead);
    const points = summaryPoints(typeof src?.summary === "string" ? src.summary : "");
    const summary = points.join("\n");
    const coverAlt = str(src?.coverAlt);
    const { doc, errors: bodyErrors } = sanitizeDoc(src?.body);
    t[lang] = { title, lead, summary, body: doc, coverAlt };
    // the form shows one language at a time, so every message says which one
    const say = (m: string) => `${lang === "ar" ? "Arabic" : "English"}: ${m}`;
    if (title.length > LIMITS.title) errors[`title_${lang}`] = say(`The title is too long (at most ${LIMITS.title} characters).`);
    if (lead.length > LIMITS.lead) errors[`lead_${lang}`] = say(`The lead is too long (at most ${LIMITS.lead} characters).`);
    if (points.length > LIMITS.summaryPoints) errors[`summary_${lang}`] = say(`Keep the key takeaways to at most ${LIMITS.summaryPoints} points (one a line).`);
    else if (summary.length > LIMITS.summary) errors[`summary_${lang}`] = say(`The key takeaways are too long (at most ${LIMITS.summary} characters).`);
    if (coverAlt.length > LIMITS.coverAlt) errors[`coverAlt_${lang}`] = say(`The cover description is too long (at most ${LIMITS.coverAlt} characters).`);
    if (bodyErrors.length) errors[`body_${lang}`] = say(bodyErrors[0]);
    else if (JSON.stringify(doc).length > LIMITS.body) errors[`body_${lang}`] = say("The article is too long.");
    if (publish) {
      if (!title) errors[`title_${lang}`] ??= say("Add a title before publishing.");
      if (!lead) errors[`lead_${lang}`] ??= say("Add a lead (the paragraph under the title) before publishing.");
      if (isEmptyDoc(doc)) errors[`body_${lang}`] ??= say("Add the article text before publishing.");
    }
    if (input.cover && !input.t?.[lang]?.coverAlt?.trim()) errors[`coverAlt_${lang}`] ??= say("Add alt text for the cover image.");
  }

  if (input.categoryId === null || input.categoryId === undefined) {
    if (publish) errors.category = "Choose a category before publishing.";
  } else if (!ctx.categories.includes(input.categoryId)) errors.category = "This category does not exist.";
  if (input.authorId !== null && input.authorId !== undefined && !ctx.authors.includes(input.authorId)) errors.author = "This author does not exist.";

  const publishOk = Boolean(input.publishAt) && !Number.isNaN(Date.parse(input.publishAt));
  if (input.publishAt) {
    if (!publishOk) errors.publishAt = "This publish time is not a valid date and time.";
  } else if (publish) errors.publishAt = "Set the publish time before publishing.";

  const updatedOn = str(input.updatedOn);
  if (updatedOn) {
    if (!isDate(updatedOn)) errors.updatedOn = "This updated date is not a valid date.";
    else if (updatedOn > riyadhDate(new Date(now).toISOString())) errors.updatedOn = "The updated date cannot be in the future.";
    else if (publishOk && updatedOn < riyadhDate(input.publishAt)) errors.updatedOn = "The updated date cannot be before the publish date.";
  }

  if (input.cover && !BLOB_IMAGE.test(input.cover)) errors.cover = "The cover must be an image uploaded to the site's image store.";
  if (input.relatedService && !ctx.services.includes(input.relatedService)) errors.relatedService = "This service does not exist.";

  const related = Array.isArray(input.relatedPosts) ? input.relatedPosts : [];
  if (related.length > 3) errors.relatedPosts = "Pick at most three related posts.";
  else if (new Set(related).size !== related.length) errors.relatedPosts = "Each related post can be picked once.";
  else if (related.includes(input.id)) errors.relatedPosts = "A post cannot be related to itself.";
  else if (related.some((id) => !ctx.posts.includes(id))) errors.relatedPosts = "One of the related posts does not exist.";

  return { errors, t };
}

/** Field errors of a category form. `slug` is checked even for an existing category (it is never changed there). */
export function validateCategory(input: CategoryInput, services: string[]): Record<string, string> {
  const errors: Record<string, string> = {};
  const slug = slugError(str(input.slug));
  if (slug) errors.slug = slug;
  for (const lang of LANGS) {
    const name = str(input.t?.[lang]?.name);
    if (!name) errors[`name_${lang}`] = "Enter the name in both languages.";
    else if (name.length > LIMITS.name) errors[`name_${lang}`] = `The name is too long (at most ${LIMITS.name} characters).`;
    if (str(input.t?.[lang]?.description).length > LIMITS.categoryDescription) errors[`description_${lang}`] = `The description is too long (at most ${LIMITS.categoryDescription} characters).`;
  }
  if (input.service && !services.includes(input.service)) errors.service = "This service does not exist.";
  if (!Number.isInteger(input.position) || input.position < 0 || input.position > 999) errors.position = "The position is a whole number from 0 to 999.";
  return errors;
}

/** Field errors of an author form. The photo must be an image from the site's store. */
export function validateAuthor(input: AuthorInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const slug = slugError(str(input.slug));
  if (slug) errors.slug = slug;
  for (const lang of LANGS) {
    const a = input.t?.[lang];
    const name = str(a?.name);
    if (!name) errors[`name_${lang}`] = "Enter the name in both languages.";
    else if (name.length > LIMITS.name) errors[`name_${lang}`] = `The name is too long (at most ${LIMITS.name} characters).`;
    if (str(a?.jobTitle).length > LIMITS.jobTitle) errors[`jobTitle_${lang}`] = `The job title is too long (at most ${LIMITS.jobTitle} characters).`;
    if (str(a?.bio).length > LIMITS.bio) errors[`bio_${lang}`] = `The bio is too long (at most ${LIMITS.bio} characters).`;
  }
  if (input.photo && !BLOB_IMAGE.test(input.photo)) errors.photo = "The photo must be an image uploaded to the site's image store.";
  return errors;
}
