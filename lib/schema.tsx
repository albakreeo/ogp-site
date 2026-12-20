// Schema.org structured data (JSON-LD) describing OGP as a business, added to every page.
import { SITE_URL } from "./seo";
import { homePath, type Lang } from "./localize";
import type { QA } from "./site/content-types";
import type { Effective, FaqItem } from "./pages/types";

const ORG_ID = `${SITE_URL}/#organization`;

const SERVICES: Record<Lang, string[]> = {
  en: [
    "Paid ads management",
    "Tracking and analytics",
    "SEO and Google Maps",
    "Conversion rate optimization",
    "Websites and online stores",
    "Mobile apps",
    "Landing pages",
    "Retargeting and reports",
  ],
  ar: [
    "إدارة الإعلانات المدفوعة",
    "التتبع والتحليلات",
    "تحسين محركات البحث وخرائط قوقل",
    "تحسين معدل التحويل",
    "المواقع والمتاجر الإلكترونية",
    "تطبيقات الجوال",
    "صفحات الهبوط",
    "إعادة الاستهداف والتقارير",
  ],
};

export function organizationSchema(lang: Lang) {
  const url = `${SITE_URL}${homePath(lang) === "/" ? "/" : homePath(lang)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": ORG_ID,
        name: "Online Growth Partner",
        alternateName: ["OGP", "OGP Digital", "أونلاين جروث بارتنر"],
        url: `${SITE_URL}/`,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/icons/logo.png`, width: 680, height: 200 },
        image: `${SITE_URL}/og-default.png`,
        description:
          lang === "ar"
            ? "وكالة أداء رقمي في الرياض متخصصة في هندسة النمو والتسويق الموجه بالبيانات."
            : "A digital performance agency in Riyadh specializing in growth engineering and data-driven marketing.",
        taxID: "7034236914",
        identifier: { "@type": "PropertyValue", propertyID: "Unified National Number", value: "7034236914" },
        telephone: "+966579294514",
        email: "info@ogpdigital.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Riyadh",
          addressRegion: "Riyadh Province",
          addressCountry: "SA",
        },
        areaServed: ["SA", "AE", "KW", "QA", "BH", "OM"].map((c) => ({ "@type": "Country", name: c })),
        founder: { "@type": "Person", name: lang === "ar" ? "عمر وهيب البكري" : "Omar Waheeb Al-Bakree" },
        knowsLanguage: ["ar", "en"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: lang === "ar" ? "خدماتنا" : "Services",
          itemListElement: SERVICES[lang].map((name) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name, provider: { "@id": ORG_ID } },
          })),
        },
        sameAs: [] as string[],
      },
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        url,
        name: "OGP — Online Growth Partner",
        inLanguage: lang === "ar" ? "ar-SA" : "en",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

/** Code questions in one language, as the editable pages store them. */
export const faqIn = (lang: Lang, items: QA[]): FaqItem[] => items.map((f) => ({ q: f.q[lang], a: f.a[lang] }));

/** Questions typed in /admin/pages (one language), in the shape the page components take. */
export const toQA = (items: FaqItem[]): QA[] => items.map(({ q, a }) => ({ q: { ar: q, en: q }, a: { ar: a, en: a } }));

export const faqSchema = (lang: Lang, items: QA[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
});

type Step = { t: Record<Lang, string>; d: Record<Lang, string> };

/**
 * The main schema for a type chosen in /admin/pages, built from the values the page shows. null = keep what the
 * code outputs: nothing was chosen, or HowTo on a page without steps. "none" = no main schema.
 */
export function mainSchema(e: Effective, steps?: Step[]): object[] | null {
  const { lang, schemaType: type, h1: name, description } = e;
  if (!type || (type === "HowTo" && !steps)) return null;
  if (type === "none") return [];
  const url = e.canonical.startsWith("/") ? `${SITE_URL}${e.canonical}` : e.canonical;
  const org = { "@id": ORG_ID };
  const article = type === "Article" || type === "BlogPosting";
  const schema = {
    "@context": "https://schema.org",
    "@type": type,
    ...(article ? { headline: name } : { name }),
    description,
    url,
    inLanguage: lang,
    ...(type === "Service" ? { provider: org } : {}),
    ...(article ? { mainEntityOfPage: url, author: org, publisher: org } : {}),
    ...(type === "HowTo" ? { step: steps!.map((s, n) => ({ "@type": "HowToStep", position: n + 1, name: s.t[lang], text: s.d[lang] })) } : {}),
    ...(/Page$/.test(type) ? { publisher: org } : {}),
  };
  return [schema];
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
