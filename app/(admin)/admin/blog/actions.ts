"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin-auth";
import { fromRiyadhInput } from "@/lib/blog/rules";
import { createAuthor, createCategory, createPost, saveAuthor, saveCategory, savePost } from "@/lib/blog/store";
import type { AuthorInput, BlogResult, CategoryInput, Lang, PostInput } from "@/lib/blog/types";
import { revalidatePublic } from "@/lib/pages/registry";
import { SERVICES } from "@/lib/site/data";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
/** The language of the article a form is for; null when it names none. */
const langOf = (fd: FormData): Lang | null => (["ar", "en"] as const).find((l) => l === str(fd, "lang")) ?? null;
const idOf = (s: string): number | null => (/^\d{1,9}$/.test(s.trim()) && Number(s) > 0 ? Number(s) : null);
const orNull = (s: string) => s.trim() || null;
const NO_ANSWER = "Not saved: the database did not answer. Try again.";
const services = () => SERVICES.map((s) => s.slug as string);

/** Run a store call; a database failure becomes a message instead of a crash page. */
async function run<T extends object>(job: () => Promise<BlogResult<T>>): Promise<BlogResult<T>> {
  try {
    return await job();
  } catch (err) {
    console.error("saving the blog failed", err);
    return { ok: false, error: NO_ANSWER };
  }
}

function refreshAdmin() {
  // the admin pages render on every request anyway; this clears the browser's router cache of them
  revalidatePath("/(admin)/admin/blog", "layout");
}

// ---- new post ----

export type NewPostState = { error?: string; field?: string };

/** Creates an empty draft in one language and opens it. A draft is on no public page, so the site is not purged. */
export async function createPostAction(_prev: NewPostState, fd: FormData): Promise<NewPostState> {
  assertAdmin((await headers()).get("authorization"));
  const lang = langOf(fd);
  if (!lang) return { error: "Choose the language of the article.", field: "lang" };
  const res = await run(() => createPost({ slug: str(fd, "slug").trim(), lang, categoryId: idOf(str(fd, "category")) }));
  if (!res.ok) return { error: res.error, field: res.field };
  refreshAdmin();
  redirect(`/admin/blog/edit?id=${res.id}&lang=${lang}`);
}

// ---- save post ----

export type PostState = {
  status: "idle" | "saved" | "error" | "conflict";
  message?: string;
  /** Name of the form field to mark. */
  field?: string;
  /** The version after the last save: the next save is checked against it. */
  version?: string;
};

/** What the browser sent for a body, as JSON; `undefined` when it is not readable JSON. */
function parseBody(s: string): unknown {
  if (!s.trim()) return { type: "doc", content: [] };
  try {
    return JSON.parse(s);
  } catch {
    return undefined;
  }
}

/** Saves one article. The article with the same address in the other language is another one: it is never touched. */
export async function savePostAction(prev: PostState, fd: FormData): Promise<PostState> {
  assertAdmin((await headers()).get("authorization"));
  const keep = { version: prev.version };
  const id = idOf(str(fd, "id"));
  const lang = langOf(fd);
  if (!id || !lang) return { ...keep, status: "error", message: "This post does not exist." };

  const body = parseBody(str(fd, "body"));
  if (body === undefined) {
    return { ...keep, status: "error", field: "body", message: "The text could not be read. Reload the page and try again." };
  }

  const rawTime = str(fd, "publishAt").trim();
  const publishAt = rawTime ? fromRiyadhInput(rawTime) : "";
  if (publishAt === null) return { ...keep, status: "error", field: "publishAt", message: "This publish time is not a valid date and time." };

  // up to three, each once, in the order picked
  const related = [...new Set(fd.getAll("relatedPosts").map((v) => idOf(String(v))).filter((n): n is number => n !== null))].slice(0, 3);

  const input: PostInput = {
    id,
    lang,
    version: str(fd, "version"),
    status: str(fd, "status") === "published" ? "published" : "draft",
    publishAt,
    categoryId: idOf(str(fd, "category")),
    authorId: idOf(str(fd, "author")),
    toc: fd.get("toc") === "1",
    relatedService: orNull(str(fd, "relatedService")),
    relatedPosts: related,
    cover: orNull(str(fd, "cover")),
    // a date input sends YYYY-MM-DD, or "" when cleared (= the date of the last text change)
    updatedOn: str(fd, "updatedOn").trim(),
    title: str(fd, "title"),
    lead: str(fd, "lead"),
    summary: str(fd, "summary"),
    body,
    coverAlt: str(fd, "coverAlt"),
  };

  const res = await run(() => savePost(input, services(), str(fd, "force") === "1"));
  if (!res.ok) {
    if (res.conflict) return { ...keep, status: "conflict", message: res.error };
    return { ...keep, status: "error", message: res.error, field: res.field };
  }
  revalidatePublic([lang]);
  refreshAdmin();
  return { status: "saved", version: res.version };
}

// ---- authors and categories ----

/** `added` counts successful creations, so the add form knows when to clear itself. */
export type EntityState = { status: "idle" | "saved" | "error"; message?: string; field?: string; added: number };

function entityResult(prev: EntityState, res: BlogResult, created: boolean): EntityState {
  if (!res.ok) return { added: prev.added, status: "error", message: res.error, field: res.field };
  revalidatePublic();
  refreshAdmin();
  return { added: prev.added + (created ? 1 : 0), status: "saved" };
}

function authorInput(fd: FormData): AuthorInput {
  const id = idOf(str(fd, "id"));
  return {
    ...(id ? { id } : {}),
    slug: str(fd, "slug").trim(),
    photo: orNull(str(fd, "photo")),
    t: {
      ar: { name: str(fd, "name_ar"), jobTitle: str(fd, "jobTitle_ar"), bio: str(fd, "bio_ar") },
      en: { name: str(fd, "name_en"), jobTitle: str(fd, "jobTitle_en"), bio: str(fd, "bio_en") },
    },
  };
}

export async function createAuthorAction(prev: EntityState, fd: FormData): Promise<EntityState> {
  assertAdmin((await headers()).get("authorization"));
  return entityResult(prev, await run(() => createAuthor(authorInput(fd))), true);
}

export async function saveAuthorAction(prev: EntityState, fd: FormData): Promise<EntityState> {
  assertAdmin((await headers()).get("authorization"));
  if (!idOf(str(fd, "id"))) return { ...prev, status: "error", message: "This author does not exist." };
  return entityResult(prev, await run(() => saveAuthor(authorInput(fd))), false);
}

function categoryInput(fd: FormData): CategoryInput | string {
  const id = idOf(str(fd, "id"));
  const position = Number(str(fd, "position").trim() === "" ? NaN : str(fd, "position"));
  if (!Number.isInteger(position) || position < 0 || position > 10_000) return "Position must be a whole number, 0 or more.";
  return {
    ...(id ? { id } : {}),
    slug: str(fd, "slug").trim(),
    service: orNull(str(fd, "service")),
    position,
    t: {
      ar: { name: str(fd, "name_ar"), description: str(fd, "description_ar") },
      en: { name: str(fd, "name_en"), description: str(fd, "description_en") },
    },
  };
}

export async function createCategoryAction(prev: EntityState, fd: FormData): Promise<EntityState> {
  assertAdmin((await headers()).get("authorization"));
  const input = categoryInput(fd);
  if (typeof input === "string") return { added: prev.added, status: "error", field: "position", message: input };
  return entityResult(prev, await run(() => createCategory(input, services())), true);
}

export async function saveCategoryAction(prev: EntityState, fd: FormData): Promise<EntityState> {
  assertAdmin((await headers()).get("authorization"));
  if (!idOf(str(fd, "id"))) return { ...prev, status: "error", message: "This category does not exist." };
  const input = categoryInput(fd);
  if (typeof input === "string") return { added: prev.added, status: "error", field: "position", message: input };
  return entityResult(prev, await run(() => saveCategory(input, services())), false);
}
