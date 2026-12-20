import { fallbackShareImage } from "@/lib/pages/share";
import type { Effective, FaqItem, PageDefaults, SiteData, TranslationInput } from "@/lib/pages/types";
import type { ShareContext } from "./share-fields";

/** What the language form is filled with: the values in effect, and the version they were read at. */
export type FormValues = {
  version: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  focusKeyword: string;
  noindex: boolean;
  /** "" = the page itself. */
  canonical: string;
  inSitemap: boolean;
  breadcrumb: string;
  faq: FaqItem[];
  /** Social sharing as stored: "" = the fallback. */
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth: string;
  ogImageHeight: string;
  /** Public URL of the page. */
  url: string;
};

export type SaveState = {
  status: "idle" | "saved" | "error" | "conflict";
  message?: string;
  errors?: Partial<Record<keyof TranslationInput, string>>;
  redirect?: { from: string; to: string } | null;
  /** Values after the last successful save; kept through later errors so the form does not fall back. */
  saved?: FormValues;
  warnings?: string[];
};

export const formValues = (e: Effective): FormValues => ({
  version: e.version,
  path: e.path,
  metaTitle: e.title,
  metaDescription: e.description,
  h1: e.h1,
  focusKeyword: e.focusKeyword ?? "",
  noindex: e.noindex,
  canonical: e.canonicalSelf ? "" : e.canonical,
  inSitemap: e.inSitemap,
  breadcrumb: e.breadcrumb,
  faq: e.faq,
  ogTitle: e.ogTitle ?? "",
  ogDescription: e.ogDescription ?? "",
  ogImage: e.ogImage ?? "",
  ogImageAlt: e.ogImageAlt ?? "",
  ogImageWidth: e.ogImageWidth ? String(e.ogImageWidth) : "",
  ogImageHeight: e.ogImageHeight ? String(e.ogImageHeight) : "",
  url: e.url,
});

/** What the share preview of one language needs (see ShareFields). `origin` is the site's address. */
export const shareContext = (d: PageDefaults, data: SiteData, origin: string): ShareContext => ({
  domain: new URL(origin).host.replace(/^www\./, ""),
  fallback: fallbackShareImage(d.key, d.lang, data),
  defaultTitle: d.title,
  defaultDescription: d.description,
});
