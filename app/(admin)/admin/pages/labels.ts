import type { Lang, PageType } from "@/lib/pages/types";

export const TYPE_LABEL: Record<PageType, string> = {
  home: "Homepage",
  hub: "Hub",
  service: "Service",
  industry: "Industry",
  "case-study": "Case study",
  tool: "Tool",
  about: "About",
  process: "Process",
  engagement: "Engagement",
  faq: "FAQ",
  contact: "Contact",
  blog: "Blog",
  category: "Blog category",
  article: "Article",
  author: "Author",
  legal: "Legal",
};

export const LANG_LABEL: Record<Lang, string> = { ar: "Arabic", en: "English" };

export const editHref = (key: string, lang: Lang) => `/admin/pages/edit?${new URLSearchParams({ key, lang })}`;
