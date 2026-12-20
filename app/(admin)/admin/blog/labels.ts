import { toRiyadhInput } from "@/lib/blog/rules";
import type { BlogCat, BlogData, BlogPost, Lang, PostState } from "@/lib/blog/types";
import { pageDefaults } from "@/lib/pages/registry";
import { effective, publicPath } from "@/lib/pages/rules";
import type { SiteData } from "@/lib/pages/types";

export const STATE_LABEL: Record<PostState, string> = { draft: "Draft", scheduled: "Scheduled", published: "Published" };

/** The English name first (the admin is English), then the Arabic one, then the slug. */
export const postTitle = (p: BlogPost) => p.t.en.title.trim() || p.t.ar.title.trim() || p.slug;
export const catName = (c: BlogCat) => c.t.en.name.trim() || c.t.ar.name.trim() || c.slug;

/** "2026-12-20 14:30" in Riyadh time ("" for no time). */
export const fmtTime = (iso: string | null) => (iso ? toRiyadhInput(iso).slice(0, 16).replace("T", " ") : "");

export function stateText(p: BlogPost, state: PostState): string {
  if (state === "scheduled") return `Scheduled for ${fmtTime(p.publishAt)} (Riyadh time)`;
  if (state === "published") return `Published ${fmtTime(p.publishAt)} (Riyadh time)`;
  return "Draft";
}

/** Public URL of a blog page in one language, with any new address the editor gave it. */
export function urlOf(lang: Lang, key: string, blog: BlogData, data: SiteData): string {
  const d = pageDefaults(lang, key, blog);
  return d ? effective(d, data).url : publicPath(lang, key);
}

export const editPostHref = (id: number, lang?: Lang) => `/admin/blog/edit?id=${id}${lang ? `&lang=${lang}` : ""}`;
