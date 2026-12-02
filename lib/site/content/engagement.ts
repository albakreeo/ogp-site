// Engagement scope page (/engagement): three levels, no published prices, as the Dec 2026 review asks.
// DRAFT for OGP to confirm: which deliverables sit in which level, and the minimum monthly ad spend per level.
import type { T } from "../data";

export type Level = { key: "launch" | "growth" | "partner"; name: T; for: T };

export const LEVELS: Level[] = [
  {
    key: "launch",
    name: { en: "Launch", ar: "الانطلاق" },
    for: {
      en: "For a business starting paid advertising, or restarting it on measured ground.",
      ar: "لنشاط يبدأ الإعلانات المدفوعة، أو يعيد إطلاقها على أساس مُقاس.",
    },
  },
  {
    key: "growth",
    name: { en: "Growth", ar: "النمو" },
    for: {
      en: "For a business already selling online that wants more return from the same spend.",
      ar: "لنشاط يبيع عبر الإنترنت ويريد عائداً أكبر من الإنفاق نفسه.",
    },
  },
  {
    key: "partner",
    name: { en: "Partnership", ar: "الشراكة" },
    for: {
      en: "For a business that wants one team running ads, tracking, pages and search together.",
      ar: "لنشاط يريد فريقاً واحداً يدير الإعلانات والتتبع والصفحات والبحث معاً.",
    },
  },
];

/** One row per deliverable. A cell is true (included), false (not included) or a short text. */
export type Row = { t: T; service?: string; cells: [boolean | T, boolean | T, boolean | T] };

const n = (en: string, ar: string): T => ({ en, ar });

export const ROWS: Row[] = [
  { t: n("Free audit and a written plan", "تحليل مجاني وخطة مكتوبة"), cells: [true, true, true] },
  { t: n("Conversion tracking: GA4, Tag Manager, pixels, calls and WhatsApp", "تتبع التحويلات: GA4 وTag Manager والبكسلات والاتصالات وواتساب"), service: "tracking-analytics", cells: [true, true, true] },
  { t: n("Paid ads management", "إدارة الإعلانات المدفوعة"), service: "paid-ads", cells: [n("Up to 2 platforms", "حتى منصتين"), n("Up to 3 platforms", "حتى 3 منصات"), n("Google, Meta, TikTok and Snapchat", "قوقل وميتا وتيك توك وسناب شات")] },
  { t: n("Retargeting", "إعادة الاستهداف"), service: "retargeting", cells: [false, true, true] },
  { t: n("Campaign landing page", "صفحة هبوط للحملات"), service: "landing-pages", cells: [false, true, true] },
  { t: n("Conversion rate optimization and A/B tests", "تحسين معدل التحويل واختبارات A/B"), service: "cro", cells: [false, false, true] },
  { t: n("SEO and Google Maps", "تحسين محركات البحث وخرائط قوقل"), service: "seo", cells: [false, false, true] },
  { t: n("Regular performance reports with recommendations", "تقارير أداء دورية مع توصيات"), cells: [true, true, true] },
  { t: n("Regular review meetings", "اجتماعات مراجعة دورية"), cells: [false, true, true] },
];

/**
 * Minimum monthly ad spend per level (SAR). Not yet confirmed by OGP: while a value is null the page says the
 * figure is set in the free audit. Fill in as { en: "From SAR …", ar: "من … ريال" } once OGP confirms.
 */
export const MIN_SPEND: [T | null, T | null, T | null] = [null, null, null];
