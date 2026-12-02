// Blog categories. Each name is a commercial search term and each category feeds one service page,
// as the Dec 2026 review recommends.
import type { BlogCategory } from "../content-types";

export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    slug: "paid-advertising",
    name: { en: "Paid advertising in Saudi Arabia", ar: "الإعلانات المدفوعة في السعودية" },
    description: {
      en: "Budgets, bidding and campaign structure on Google, Meta, TikTok and Snapchat, judged by the revenue they bring back.",
      ar: "الميزانيات والمزايدة وهيكلة الحملات على قوقل وميتا وتيك توك وسناب شات، مقيسة بالإيراد الذي تعود به.",
    },
    service: "paid-ads",
  },
  {
    slug: "conversion-tracking",
    name: { en: "Conversion tracking and analytics", ar: "تتبع التحويلات والتحليلات" },
    description: {
      en: "GA4, Google Tag Manager, pixels, call and WhatsApp tracking: how to know which ad brought which sale.",
      ar: "GA4 وGoogle Tag Manager والبكسلات وتتبع الاتصالات وواتساب: كيف تعرف أي إعلان جاء بأي عملية بيع.",
    },
    service: "tracking-analytics",
  },
  {
    slug: "conversion-rate",
    name: { en: "Conversion rate optimisation", ar: "تحسين معدل التحويل" },
    description: {
      en: "Why visitors leave without buying, and the page, offer and checkout changes that turn more of them into customers.",
      ar: "لماذا يغادر الزوار دون شراء، وما التغييرات في الصفحة والعرض وخطوات الدفع التي تحوّل عدداً أكبر منهم إلى عملاء.",
    },
    service: "cro",
  },
  {
    slug: "seo",
    name: { en: "SEO for Saudi websites", ar: "تحسين محركات البحث للمواقع السعودية" },
    description: {
      en: "Arabic and English search, technical foundations and content that brings customers from Google in Saudi Arabia.",
      ar: "البحث بالعربية والإنجليزية والأساس التقني والمحتوى الذي يجلب العملاء من قوقل في السعودية.",
    },
    service: "seo",
  },
];
