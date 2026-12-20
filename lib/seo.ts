import type { Metadata } from "next";
import type { Settings } from "./settings";
import { homePath, privacyPath, type Lang } from "./localize";
import { defaultShareImage, type ShareImage } from "./pages/share";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.ogpdigital.com";

/** Defaults per language; an admin value in /admin/seo replaces them. */
export const SEO_DEFAULTS: Record<Lang, { title: string; description: string }> = {
  ar: {
    title: "OGP | وكالة تسويق بالأداء في الرياض: إعلانات وتتبع",
    description:
      "وكالة أداء رقمي في الرياض: إدارة الإعلانات المدفوعة، تتبع التحويلات، تحسين محركات البحث ومعدل التحويل، المواقع والتطبيقات. اطلب تحليلك المجاني.",
  },
  en: {
    title: "OGP | Performance Marketing Agency in Riyadh, Saudi Arabia",
    description:
      "Digital performance agency in Riyadh: paid ads, conversion tracking, SEO, conversion optimization, websites and apps. Get your free growth audit.",
  },
};

export type SeoValues = {
  primary: "ar" | "en";
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  keywords: { ar: string; en: string };
  ogImage: string;
};

export function seoValues(s: Settings): SeoValues {
  return {
    primary: s["seo.primary"] === "en" ? "en" : "ar",
    title: { ar: s["seo.title.ar"] ?? "", en: s["seo.title.en"] ?? "" },
    description: { ar: s["seo.description.ar"] ?? "", en: s["seo.description.en"] ?? "" },
    keywords: { ar: s["seo.keywords.ar"] ?? "", en: s["seo.keywords.en"] ?? "" },
    ogImage: s["seo.og_image"] ?? "",
  };
}

const OG_LOCALE: Record<Lang, string> = { ar: "ar_SA", en: "en_US" };

/** What a page shows when shared (Open Graph, and the same on Twitter/X). */
export type Share = {
  /** og:title and twitter:title; default: the page title. */
  title?: string;
  /** og:description and twitter:description; default: the meta description. */
  description?: string;
  /** Default: the default card (public/og-default.png, 1200×630) with its alt text. */
  image?: ShareImage;
  /** A live post: og:type article with the dates the article shows (YYYY-MM-DD). Otherwise og:type website. */
  article?: { published: string; modified: string };
};

/** Shared tags for any page: canonical, reciprocal hreflang, Open Graph and Twitter. */
export function pageMetadata(opts: {
  lang: Lang;
  title: string;
  description: string;
  paths: Record<Lang, string>;
  share?: Share;
  keywords?: string[];
  /** Default: this page's own path. */
  canonical?: string;
  noindex?: boolean;
  /** hreflang links: the pair in `paths` when left out, none when null. */
  languages?: Record<string, string> | null;
}): Metadata {
  const { lang, title, description, paths } = opts;
  const canonical = opts.canonical ?? paths[lang];
  const languages = opts.languages === undefined ? { ar: paths.ar, en: paths.en, "x-default": paths.ar } : opts.languages;
  const share = opts.share ?? {};
  const ogTitle = share.title || title;
  const ogDescription = share.description || description;
  const image = share.image ?? defaultShareImage(lang);
  const sized = image.width && image.height ? { width: image.width, height: image.height } : {};
  const kind = share.article
    ? { type: "article" as const, publishedTime: share.article.published, modifiedTime: share.article.modified }
    : { type: "website" as const };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: opts.keywords?.length ? opts.keywords : undefined,
    alternates: { canonical, languages: languages ?? undefined },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      ...kind,
      url: canonical,
      siteName: "OGP — Online Growth Partner",
      title: ogTitle,
      description: ogDescription,
      locale: OG_LOCALE[lang],
      alternateLocale: OG_LOCALE[lang === "ar" ? "en" : "ar"],
      images: [{ url: image.url, ...sized, alt: image.alt }],
    },
    twitter: { card: "summary_large_image", title: ogTitle, description: ogDescription, images: [{ url: image.url, alt: image.alt }] },
    formatDetection: { telephone: false },
  };
}

/** The homepage's tags: title, description and keywords from /admin/seo; `page.share` from /admin/pages. */
export function buildMetadata(s: Settings, lang: Lang, page?: Pick<Parameters<typeof pageMetadata>[0], "canonical" | "noindex" | "languages" | "share">): Metadata {
  const v = seoValues(s);
  const keywords = v.keywords[lang]
    .split(/[,،\n]/)
    .map((k) => k.trim())
    .filter(Boolean);
  return pageMetadata({
    lang,
    title: v.title[lang] || SEO_DEFAULTS[lang].title,
    description: v.description[lang] || SEO_DEFAULTS[lang].description,
    paths: { ar: homePath("ar"), en: homePath("en") },
    keywords,
    ...page,
  });
}

export const PRIVACY_META: Record<Lang, { title: string; description: string }> = {
  ar: {
    title: "سياسة الخصوصية | OGP أونلاين جروث بارتنر",
    description: "كيف تجمع شركة أونلاين جروث بارتنر (OGP) البيانات الشخصية المرسلة عبر نموذج موقعها وتستخدمها وتحميها، وما هي حقوقك كاملة وكيف تتواصل معنا بشأنها.",
  },
  en: {
    title: "Privacy Policy | OGP — Online Growth Partner",
    description: "How Online Growth Partner (OGP) collects, uses and protects the personal data sent through its website form, your rights, and how to contact us about them.",
  },
};
