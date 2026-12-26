// Types shared by the public pages, the sitemap, the proxy and the /admin/pages editor.
// Type-only module: rules.ts imports it and must stay runnable by `node --test` without a bundler.
import type { BlogData } from "../blog/types";
import type { ContentField, PageContent } from "./content";

export type Lang = "ar" | "en";

export type PageType =
  | "home"
  | "hub"
  | "service"
  | "industry"
  | "case-study"
  | "tool"
  | "about"
  | "process"
  | "engagement"
  | "faq"
  | "contact"
  | "blog"
  | "category"
  | "article"
  | "author"
  | "legal";

/** One question in one language. */
export type FaqItem = { q: string; a: string };

/**
 * What a page shows when nothing is stored for it: taken from the code (lib/site/pages.tsx, lib/home.tsx,
 * lib/privacy-content.tsx). The key is the page's path as it is today ("/services/seo"); it never changes,
 * even when the page gets a new URL.
 */
export type PageDefaults = {
  key: string;
  lang: Lang;
  type: PageType;
  title: string;
  description: string;
  h1: string;
  /** The page's own breadcrumb label. */
  breadcrumb: string;
  /** Questions shown on the page by default; [] when the page has no FAQ block. */
  faq: FaqItem[];
  /** True where the code outputs FAQPage schema for the default questions (as before the admin existed). */
  faqSchema: boolean;
  /** @type of the main schema the code outputs (Service, BlogPosting, Blog, ...), null when there is none. */
  schemaType: string | null;
  /** The page has visible steps, so HowTo schema can be chosen for it. */
  howTo: boolean;
  /** YYYY-MM-DD the code content last changed: the sitemap lastmod while nothing is edited. A post's updated date in this language. */
  updated: string;
  /** The section texts, card lists and text cards the admin can change, with their defaults (inner pages only). */
  fields?: ContentField[];
};

/** A page_translations row with its questions. null = the code default. */
export type StoredTranslation = {
  key: string;
  lang: Lang;
  /** URL path without the /en prefix ("/services/seo"); null = the key. */
  path: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  h1: string | null;
  focusKeyword: string | null;
  noindex: boolean;
  /** Absolute https URL or a path; null = the page itself. */
  canonical: string | null;
  inSitemap: boolean;
  breadcrumb: string | null;
  /** null = the default questions; [] = no questions. */
  faq: FaqItem[] | null;
  /** Social sharing title (og:title, twitter:title); null = the meta title. */
  ogTitle: string | null;
  /** Social sharing text; null = the meta description. */
  ogDescription: string | null;
  /** Share image (absolute https URL); null = the fallback (post cover, default share image). */
  ogImage: string | null;
  /** Alt text of the share image; set whenever ogImage is. */
  ogImageAlt: string | null;
  /** Pixel size of the share image as read in the browser at upload; null = unknown (left out of the tags). */
  ogImageWidth: number | null;
  ogImageHeight: number | null;
  /** Edited page content (see lib/pages/content.ts), only the fields that differ from the code; null = all defaults. */
  content: PageContent | null;
  /** ISO time of the last save, null when never saved. */
  updatedAt: string | null;
  /** Exact updated_at as text, for the "someone saved after you opened it" check; "" when never saved. */
  version: string;
};

/** Everything the public pages read from the database in one go. Empty when no database is connected. */
export type SiteData = {
  /** Keyed `${key}|${lang}`. For "/" the title, description and H1 come from the /admin/seo settings. */
  translations: Record<string, StoredTranslation>;
  /** Chosen schema type per page key ("none" = no main schema); missing = the code's default. */
  /** By page key, for both languages; an article's own choice is under "key|lang" and comes first (see schemaChoice). */
  schemaTypes: Record<string, string>;
  settings: Record<string, string>;
  /** Latest /admin/seo edit, which moves the homepage lastmod. */
  settingsUpdatedAt: string | null;
  /** Posts, categories and authors: from the database, or the articles in the code when none is connected. */
  blog: BlogData;
};

/** The values a page actually uses in one language: stored value, else the code default. */
export type Effective = {
  key: string;
  lang: Lang;
  type: PageType;
  /** URL path without the /en prefix. */
  path: string;
  /** Public path ("/en/services/seo"). */
  url: string;
  /** True when the URL was changed in the admin. */
  customPath: boolean;
  title: string;
  description: string;
  h1: string;
  breadcrumb: string;
  faq: FaqItem[];
  /** The questions were edited in the admin (FAQPage schema then follows them on any page). */
  faqCustom: boolean;
  /** Output FAQPage schema for `faq`. */
  faqSchema: boolean;
  noindex: boolean;
  /** Canonical as a public path or absolute URL. */
  canonical: string;
  /** The canonical is this page itself. */
  canonicalSelf: boolean;
  inSitemap: boolean;
  /** Its page type is left out of sitemap.xml in /admin/files (sitemap.exclude_types). */
  typeExcluded: boolean;
  /** In sitemap.xml: indexable, canonical to itself, "include in sitemap" on and its type not left out. */
  listed: boolean;
  /** Chosen main schema type, null = the code's default. */
  schemaType: string | null;
  focusKeyword: string | null;
  /** The stored social sharing fields (see StoredTranslation); null = the fallback applies. */
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  ogImageAlt: string | null;
  ogImageWidth: number | null;
  ogImageHeight: number | null;
  /** The edited page content; {} = every field shows the code default. */
  content: PageContent;
  updatedAt: string | null;
  /** YYYY-MM-DD (or an ISO time) for the sitemap: the later of the code date and the last save; for a post, its updated date. */
  lastmod: string;
  version: string;
};

/** Live URL paths per language for pages whose URL was changed: key -> path (no /en prefix). */
export type LiveRoutes = Record<Lang, Record<string, string>>;

/** What the proxy needs: changed page URLs and the redirect list (public paths). */
export type RouteTable = { live: LiveRoutes; redirects: Record<string, string> };

export type RouteDecision = { kind: "pass" } | { kind: "rewrite"; to: string } | { kind: "redirect"; to: string };

/** Main schema types the editor offers (list in rules.ts). "auto" = what the code outputs; "none" = no main schema. */
export type SchemaChoice = "auto" | "Service" | "Article" | "BlogPosting" | "HowTo" | "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "none";

/** One language of the editor form as submitted. Empty text = the code default. */
export type TranslationInput = {
  path: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  focusKeyword: string;
  noindex: boolean;
  canonical: string;
  inSitemap: boolean;
  breadcrumb: string;
  faq: FaqItem[];
  /** Social sharing: empty = the fallback. Width and height come from the browser after an upload ("" = unknown). */
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth: string;
  ogImageHeight: string;
  /** Page content as posted (JSON of field id -> value); checked against the page's fields. Missing = all defaults. */
  content?: unknown;
};

/** What gets written for one language: null = the code default. */
export type StoredValues = Omit<StoredTranslation, "key" | "lang" | "updatedAt" | "version">;
