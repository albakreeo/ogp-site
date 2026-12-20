import type { Metadata } from "next";
import type { Settings } from "./settings";
import { homePath, privacyPath, type Lang } from "./localize";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.ogpdigital.com";
export const OG_DEFAULT = "/og-default.png";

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

/** Shared tags for any page: canonical, reciprocal hreflang, Open Graph and Twitter. */
export function pageMetadata(opts: {
  lang: Lang;
  title: string;
  description: string;
  paths: Record<Lang, string>;
  ogImage?: string;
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
  const image = opts.ogImage || OG_DEFAULT;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: opts.keywords?.length ? opts.keywords : undefined,
    alternates: { canonical, languages: languages ?? undefined },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "OGP — Online Growth Partner",
      title,
      description,
      locale: OG_LOCALE[lang],
      alternateLocale: OG_LOCALE[lang === "ar" ? "en" : "ar"],
      images: [{ url: image, width: opts.ogImage ? undefined : 1200, height: opts.ogImage ? undefined : 630 }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    formatDetection: { telephone: false },
  };
}

export function buildMetadata(s: Settings, lang: Lang, page?: Pick<Parameters<typeof pageMetadata>[0], "canonical" | "noindex" | "languages">): Metadata {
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
    ogImage: v.ogImage,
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
