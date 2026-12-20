import { allEffective } from "@/lib/pages/registry";
import type { Lang, SiteData } from "@/lib/pages/types";
import type { PageLink } from "./body-editor";

/**
 * The pages of the site as the link panel of the text editors offers them, by language: the link stores the page's
 * key, which the public site turns into the page's live address (also after its URL is changed), in the page's language.
 */
export function pageLinks(data: SiteData): Record<Lang, PageLink[]> {
  const pairs = allEffective(data, true);
  const list = (lang: Lang): PageLink[] => pairs.map((pair) => ({ key: pair.key, label: `${pair[lang].breadcrumb} — ${pair.key}` }));
  return { ar: list("ar"), en: list("en") };
}
