import { effectivePages } from "@/lib/pages/registry";
import type { Lang, SiteData } from "@/lib/pages/types";
import type { PageLink } from "./body-editor";

/**
 * The pages of the site as the link panel of the text editors offers them, by language (an article in its own
 * language only): the link stores the page's key, which the public site turns into the page's live address (also
 * after its URL is changed), in the page's language.
 */
export function pageLinks(data: SiteData): Record<Lang, PageLink[]> {
  const pages = effectivePages(data, true);
  const list = (lang: Lang): PageLink[] => pages.filter((e) => e.lang === lang).map((e) => ({ key: e.key, label: `${e.breadcrumb} — ${e.key}` }));
  return { ar: list("ar"), en: list("en") };
}
