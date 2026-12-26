"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin-auth";
import { effectivePages, pageDefaults, pageKeys, revalidatePublic } from "@/lib/pages/registry";
import { contentErrors } from "@/lib/pages/content";
import { SCHEMA_TYPES, effective, pageWarnings, toStored, validateInput } from "@/lib/pages/rules";
import { loadSiteData, restoreVersion, saveTranslation, setSchemaType, type SaveResult } from "@/lib/pages/store";
import type { FaqItem, Lang, SchemaChoice, TranslationInput } from "@/lib/pages/types";
import { editHref } from "./labels";
import { formValues, type SaveState } from "./edit/values";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const langOf = (fd: FormData): Lang => (str(fd, "lang") === "en" ? "en" : "ar");

function parseJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

function refreshAdmin() {
  revalidatePath("/admin/pages");
  revalidatePath("/admin/pages/edit");
}

/** Save one language of a page. The other language is never touched. */
export async function saveTranslationAction(prev: SaveState, fd: FormData): Promise<SaveState> {
  assertAdmin((await headers()).get("authorization"));
  const keep = { saved: prev.saved, warnings: prev.warnings };
  const key = str(fd, "key");
  const lang = langOf(fd);
  let before;
  try {
    before = await loadSiteData();
  } catch (err) {
    console.error("reading the pages failed", err);
    return { ...keep, status: "error", message: "Not saved: the database did not answer. Try again." };
  }
  // blog posts, categories and authors come from the database; drafts can be edited too
  const d = pageDefaults(lang, key, before.blog);
  if (!d) return { ...keep, status: "error", message: "This page does not exist." };

  const input: TranslationInput = {
    path: str(fd, "path").trim() || d.key,
    metaTitle: str(fd, "metaTitle"),
    metaDescription: str(fd, "metaDescription"),
    h1: str(fd, "h1"),
    focusKeyword: str(fd, "focusKeyword"),
    noindex: str(fd, "noindex") === "noindex",
    canonical: str(fd, "canonical"),
    inSitemap: fd.get("inSitemap") === "1",
    breadcrumb: str(fd, "breadcrumb"),
    // validateInput checks the shape of what was posted
    faq: parseJson(str(fd, "faq")) as FaqItem[],
    ogTitle: str(fd, "ogTitle"),
    ogDescription: str(fd, "ogDescription"),
    ogImage: str(fd, "ogImage"),
    ogImageAlt: str(fd, "ogImageAlt"),
    ogImageWidth: str(fd, "ogImageWidth"),
    ogImageHeight: str(fd, "ogImageHeight"),
    // page content: field id -> value, checked against the page's fields; a form without it keeps what is stored
    content: fd.has("content") ? (parseJson(str(fd, "content")) ?? "unreadable") : (before.translations[`${key}|${lang}`]?.content ?? undefined),
  };
  const errors = validateInput(input, d);
  if (Object.keys(errors).length > 0) {
    return { ...keep, status: "error", message: "Not saved. Fix these fields:", errors, contentErrors: contentErrors(input.content, d.fields ?? []) };
  }

  let res: SaveResult;
  try {
    res = await saveTranslation({ key, lang, values: toStored(input, d), version: str(fd, "version"), force: str(fd, "force") === "1", allKeys: pageKeys(before, lang, true) });
  } catch (err) {
    console.error("saving a page failed", err);
    return { ...keep, status: "error", message: "Not saved: the database did not answer. Try again." };
  }
  if (!res.ok) {
    if (res.conflict) return { ...keep, status: "conflict" };
    return res.field
      ? { ...keep, status: "error", message: "Not saved. Fix these fields:", errors: { [res.field]: res.error } }
      : { ...keep, status: "error", message: res.error };
  }

  revalidatePublic();
  refreshAdmin();
  const data = await loadSiteData();
  const e = effective(d, data);
  return {
    status: "saved",
    redirect: res.redirect,
    saved: { ...formValues(e, d.fields), version: res.version },
    warnings: pageWarnings(e, effectivePages(data, true)),
  };
}

export type SchemaState = { saved?: boolean; error?: string };

/** The main schema type: of an article in its language, of any other page in both. */
export async function setSchemaTypeAction(_prev: SchemaState, fd: FormData): Promise<SchemaState> {
  assertAdmin((await headers()).get("authorization"));
  const key = str(fd, "key");
  const choice = str(fd, "schemaType") as SchemaChoice;
  const lang = langOf(fd);
  const d = key === "/" ? null : pageDefaults(lang, key, (await loadSiteData()).blog);
  if (!d || !SCHEMA_TYPES.includes(choice) || (choice === "HowTo" && !d.howTo)) return { error: "This schema type cannot be used here." };
  try {
    await setSchemaType(key, lang, d.type, choice);
  } catch (err) {
    console.error("saving a schema type failed", err);
    return { error: "Not saved: the database did not answer. Try again." };
  }
  revalidatePublic();
  refreshAdmin();
  return { saved: true };
}

/** Put a saved state back, then reload the editor with the outcome in the query string. */
export async function restoreVersionAction(fd: FormData): Promise<void> {
  assertAdmin((await headers()).get("authorization"));
  const id = Number(str(fd, "id"));
  let key = str(fd, "key");
  let lang = langOf(fd);
  const outcome: Record<string, string> = {};
  try {
    const data = await loadSiteData();
    const res = Number.isSafeInteger(id) && id > 0 ? await restoreVersion(id, (l) => pageKeys(data, l, true)) : null;
    if (!res) outcome.error = "This version no longer exists.";
    else {
      key = res.key ?? key;
      lang = res.lang ?? lang;
      if (res.ok) {
        outcome.restored = res.version;
        if (res.redirect) Object.assign(outcome, res.redirect);
        revalidatePublic();
        refreshAdmin();
      } else outcome.error = res.conflict ? "Someone saved this page at the same time. Try again." : res.error;
    }
  } catch (err) {
    console.error("restoring a version failed", err);
    outcome.error = "Not restored: the database did not answer. Try again.";
  }
  redirect(`${editHref(key, lang)}&${new URLSearchParams(outcome)}`);
}
