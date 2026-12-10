// Schema.org structured data (JSON-LD) describing OGP as a business, added to every page.
import { SITE_URL } from "./seo";
import { homePath, type Lang } from "./localize";
import type { QA } from "./site/content-types";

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

export const faqSchema = (lang: Lang, items: QA[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
});

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
