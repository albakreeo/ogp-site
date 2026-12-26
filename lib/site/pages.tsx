// Inner pages: /services, /services/[slug], /work, /work/[slug], /industries, /industries/[slug],
// /process, /engagement, /about, /faq, /free-audit, /tools/[slug] and /contact, each in Arabic (/…) and English (/en/…).
// The blog pages are in blog-pages.tsx; they render through InnerView below like every other inner page.
import type { Metadata } from "next";
import { CASES, FAQ, INDUSTRIES, INDUSTRY_ICON, SERVICES, SERVICE_STEPS, findCase, findIndustry, findService, type Case, type IndustrySlug, type Service, type ServiceSlug, type T } from "./data";
import { CTA, Chip, Crumbs, Frame, Icon, L, LeadForm, MAPS, Point, TEL, TEL_SHOWN, WA, WhatsAppButton, photo, to } from "./ui";
import {
  Actions,
  AuditBand,
  AuditButton,
  AuditPoints,
  Band,
  Big,
  Body,
  CaseCard,
  CaseGrid,
  CtaBand,
  Faq,
  FaqBand,
  FaqForm,
  IndustryCard,
  InfoCards,
  More,
  Pills,
  PointCards,
  ProseCards,
  ResultPair,
  ServiceCard,
  Steps,
  Table,
  ToolsGrid,
  headingId,
  type Info,
} from "./blocks";
import { Stats } from "./home-sections";
import { Art, type ArtName } from "./art";
import type { IconName } from "./sprite";
import { JsonLd, faqIn, faqSchema, mainSchema, toQA } from "../schema";
import { pageMetadata, SITE_URL } from "../seo";
import { siteTextFrom } from "../text";
import { getSiteData } from "../pages/data";
import { effective, hreflang } from "../pages/rules";
import { shareFor } from "../pages/share";
import type { PageDefaults, PageType, SiteData } from "../pages/types";
import { UPDATED } from "../pages/updated";
import type { Lang } from "../localize";
import { META } from "./meta";
import { ABOUT_SECTIONS, INDUSTRIES_HUB, PROCESS_SECTIONS, SERVICES_HUB } from "./content/hubs-pages";
import { LEVELS, MIN_SPEND, ROWS } from "./content/engagement";
import { SERVICE_DEPTH } from "./content/services";
import { INDUSTRY_FAQ, SEASONS, SERVICE_EXTRA } from "./content/extras";
import { TOOLS, findTool, type Tool } from "./content/tools";
import { CASE_DEPTH, INDUSTRY_DEPTH } from "./content/cases-industries";
import type { QA, Shown } from "./content-types";
import { isLongText, sectionDoc, shownList, shownProse, shownText, type ContentField, type PageContent } from "../pages/content";

export const abs = (lang: Lang, path: string) => `${SITE_URL}${to(lang, path) === "/" ? "/" : to(lang, path)}`;
export const ORG = { "@id": `${SITE_URL}/#organization` };

/**
 * What the page shows that /admin/pages can change. Besides the H1, the description and the questions, every
 * section text a template wraps in an accessor is a "page content" field (lib/pages/content.ts): `id` is
 * "<section>.<part>" (the band's id, then title, sub, lead, items, ...), `def` the code's text in this language.
 * An unedited field returns `def` itself, so the page renders exactly as the code always did.
 */
export type View = {
  h1: string;
  /** the meta description in effect */
  description: string;
  faq: QA[];
  /** A heading or a line of text. */
  text: (id: string, def: string) => string;
  /**
   * The cards of a grid. Edited cards carry the edited words in both language slots and keep everything else
   * (the icon) from the code card at the same place, cycling when there are more cards than in the code.
   */
  list: <I extends { t: T; d?: T }>(id: string, def: I[]) => I[];
  /** Cards of one line each (PointCards). */
  points: (id: string, def: T[]) => T[];
  /** A text card: its heading (when it has one) and its paragraphs and points, or the edited rich text. */
  prose: <S extends { h?: T; p: T[]; list?: T[] }>(id: string, def: S) => Shown<S>;
  /** Several text cards of one band: each is a prose field "<section>.<its English heading as a slug>". */
  proses: <S extends { h: T; p: T[]; list?: T[] }>(section: string, defs: S[]) => Shown<S>[];
};
export type Page = {
  type: PageType;
  title: string;
  description: string;
  /** The H1 when none is stored. */
  h1: string;
  /** The last one is this page. */
  crumbs: { href?: string; label: string }[];
  /** The questions the page shows when none are stored. */
  faq?: QA[];
  /** The code outputs FAQPage schema for them. */
  faqSchema?: boolean;
  /** The main visible step list, which HowTo schema can be built from. */
  steps?: { t: T; d: T }[];
  /** The page content field that shows `steps` (when they can be edited), so HowTo follows the steps as shown. */
  stepsField?: string;
  /** The main JSON-LD objects, without BreadcrumbList and FAQPage. */
  schema?: (v: View) => object[];
  body: (v: View) => React.ReactNode;
  /** The page key the language switch leads to, when not this page's own (a post: "/blog"). */
  switchKey?: string;
};

const NAMES = {
  services: { en: "Services", ar: "خدماتنا" },
  work: { en: "Our work", ar: "أعمالنا" },
  industries: { en: "Industries", ar: "القطاعات" },
} satisfies Record<string, T>;

const both = (s: string): T => ({ en: s, ar: s });

/**
 * The View of a page in one language over its stored content (`{}` = the code everywhere). With `collect`, every
 * field the page asks for is added to it with its default, which is how the editor learns a page's fields.
 */
export function contentView(lang: Lang, base: Pick<View, "h1" | "description" | "faq">, content: PageContent, collect?: ContentField[]): View {
  const seen = new Map<string, string>();
  // the same field may be read twice (a card's heading, then its text); two different fields under one id stop the build
  const note = (f: ContentField) => {
    if (!collect) return;
    const was = seen.get(f.id);
    if (was !== undefined && was !== JSON.stringify(f)) throw new Error(`The page content field "${f.id}" is used for two different texts on one page.`);
    // read again further down (the tool hero shows the first deliverables): the field goes where it is read last
    if (was !== undefined) collect.splice(collect.findIndex((x) => x.id === f.id), 1);
    seen.set(f.id, JSON.stringify(f));
    collect.push(f);
  };
  const prose = <S extends { h?: T; p: T[]; list?: T[] }>(id: string, def: S): Shown<S> => {
    const heading = Boolean(def.h);
    note({ id, kind: "prose", heading, def: { h: def.h?.[lang] ?? "", body: sectionDoc(def.p.map((x) => x[lang]), def.list?.map((x) => x[lang])) } });
    const v = shownProse(content[id], heading);
    if (!v) return def;
    return { ...def, ...(def.h ? { h: both(v.h), id: headingId(def.h) } : {}), doc: v.body };
  };
  return {
    ...base,
    text: (id, def) => {
      note({ id, kind: "text", def, long: isLongText(id) });
      return shownText(content[id]) ?? def;
    },
    list: (id, def) => {
      if (!def.length) return def;
      const withText = def.some((x) => x.d);
      note({ id, kind: "list", withText, def: def.map((x) => ({ t: x.t[lang], d: x.d?.[lang] ?? "" })) });
      const v = shownList(content[id], withText);
      return v ? (v.map((e, n) => ({ ...def[n % def.length], t: both(e.t), d: e.d ? both(e.d) : undefined })) as typeof def) : def;
    },
    points: (id, def) => {
      if (!def.length) return def;
      note({ id, kind: "list", withText: false, def: def.map((x) => ({ t: x[lang], d: "" })) });
      const v = shownList(content[id], false);
      return v ? v.map((e) => both(e.t)) : def;
    },
    prose,
    proses: (section, defs) => defs.map((d) => prose(`${section}.${headingId(d.h).slice(2)}`, d)),
  };
}

/* ---------- building blocks ---------- */

/** Two-column page opening: text and buttons beside a card. */
function HeroSplit({ tag, h1, lead, aside, children }: { tag: string; h1: string; lead: string; aside: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section aria-labelledby="h-hero" className="s dot" id="hero">
      <span className="shape" />
      <span className="shape" />
      <div className="wrap hgrid">
        <div className="pitch">
          <span className="tag">{tag}</span>
          <h1 id="h-hero">{h1}</h1>
          <p>{lead}</p>
          {children}
        </div>
        <div className="card rv">{aside}</div>
      </div>
    </section>
  );
}

const Problems = ({ lang, items }: { lang: Lang; items: { t: T; d: T }[] }) => (
  <>
    {items.map((p) => (
      <Point icon="alert" key={p.t.en}>
        <b>{p.t[lang]}</b>
        <br />
        {p.d[lang]}
      </Point>
    ))}
  </>
);

const Fact = ({ icon, label, children }: { icon: IconName; label: string; children: React.ReactNode }) => (
  <div className="card rv">
    <div className="ch">
      <Chip name={icon} />
      <h3>{label}</h3>
    </div>
    <p>{children}</p>
  </div>
);

const ServiceGrid = ({ lang, slugs }: { lang: Lang; slugs: ServiceSlug[] }) => (
  <div className={`grid ${slugs.length % 4 ? "g3" : "g4"} m2`}>
    {slugs.map((s) => (
      <ServiceCard key={s} lang={lang} s={findService(s)!} />
    ))}
  </div>
);

const IndustryGrid = ({ lang, cols = "g4 m2", extra }: { lang: Lang; cols?: string; extra?: boolean }) => (
  <div className={`grid ${cols}`}>
    {INDUSTRIES.map((i) => (
      <IndustryCard extra={extra ? INDUSTRIES_HUB.items[i.slug] : undefined} i={i} key={i.slug} lang={lang} />
    ))}
  </div>
);

export const Closing = ({ lang, title }: { lang: Lang; title?: string }) => (
  <CtaBand
    lang={lang}
    sub={L(lang, "We start with a free audit of your accounts and tracking, then suggest a clear plan with numbers.", "نبدأ بتحليل مجاني لحساباتك وقياسك، ثم نقترح خطة واضحة بالأرقام.")}
    title={title ?? L(lang, "Ready to turn your ad spend into measurable sales?", "جاهز لتحويل إنفاقك الإعلاني إلى مبيعات تقاس؟")}
  />
);

const SERVICE_ART: Record<ServiceSlug, ArtName> = {
  "paid-ads": "target",
  "tracking-analytics": "chart",
  seo: "chart",
  cro: "chart",
  "web-ecommerce": "store",
  "mobile-apps": "phone",
  "landing-pages": "store",
  retargeting: "target",
};
const INDUSTRY_ART: Record<IndustrySlug, ArtName> = { ecommerce: "store", "mobile-apps": "phone", education: "phone", services: "target" };
const DELIVER_ICONS: IconName[] = ["layers", "target", "funnel", "search", "shield", "repeat", "chart", "check"];
const PRICING_ICONS: IconName[] = ["layers", "chart", "users", "clock"];
const PLATFORMS: (string | T)[] = ["Google Ads", "Meta", "Snapchat", "TikTok", "GA4", "GTM", "Adjust", { en: "Salla", ar: "سلة" }, { en: "Zid", ar: "زد" }, "WooCommerce"];

/** What every client receives, on the services and methodology pages. */
const RECEIVE: Info[] = [
  { icon: "chart", t: { en: "Measurement dashboard", ar: "لوحة قياس" }, d: { en: "You see it yourself", ar: "تراها بنفسك" } },
  { icon: "page", t: { en: "Regular reports", ar: "تقارير دورية" }, d: { en: "With numbers and decisions", ar: "بالأرقام والقرارات" } },
  { icon: "users", t: { en: "Account manager", ar: "مدير حساب" }, d: { en: "A single point of contact", ar: "نقطة اتصال واحدة" } },
  { icon: "shield", t: { en: "Permissions in your name", ar: "صلاحيات باسمك" }, d: { en: "Your accounts belong to you", ar: "حساباتك ملكك" } },
  { icon: "clock", t: { en: "Fast response", ar: "رد سريع" }, d: { en: "Within one working day", ar: "خلال يوم عمل" } },
  { icon: "check", t: { en: "Written scope of work", ar: "نطاق عمل مكتوب" }, d: { en: "No surprises", ar: "بلا مفاجآت" } },
];

const COMPARE_HEAD: T[] = [{ en: "Aspect", ar: "الجانب" }, { en: "With OGP", ar: "مع OGP" }, { en: "Usual approach", ar: "المعتاد" }];
const COMPARE: T[][] = [
  [{ en: "Measurement", ar: "القياس" }, { en: "Before spend and with permissions in your name", ar: "قبل الإنفاق وبصلاحيات باسمك" }, { en: "After launch or incomplete", ar: "بعد الإطلاق أو غير مكتمل" }],
  [{ en: "Reports", ar: "التقارير" }, { en: "Return and order cost", ar: "عائد وتكلفة طلب" }, { en: "Clicks and impressions", ar: "نقرات وانطباعات" }],
  [{ en: "Accounts", ar: "الحسابات" }, { en: "Always under your name", ar: "باسمك دائما" }, { en: "Sometimes under the agency's name", ar: "أحيانا باسم الوكالة" }],
  [{ en: "Communication", ar: "التواصل" }, { en: "Account manager and a response within a working day", ar: "مدير حساب ورد خلال يوم عمل" }, { en: "Varies", ar: "متفاوت" }],
  [{ en: "Decisions", ar: "القرار" }, { en: "Based on testing and numbers", ar: "يستند إلى اختبار وأرقام" }, { en: "Based on impressions", ar: "يستند إلى الانطباع" }],
];

const WORK_METHOD: T[] = [
  { en: "A result counts only when it is tied to money or to an action that brings money: a sale, an order, an enrollment or a booking. Platform figures such as clicks, impressions or reach are not results on their own, because each ad platform counts in its own favour.", ar: "لا نعدّ النتيجة نتيجةً إلا إذا ارتبطت بالمال أو بإجراء يجلبه: عملية بيع، أو طلب، أو تسجيل، أو حجز. أما أرقام المنصات مثل النقرات ومرات الظهور والوصول فليست نتائج بحد ذاتها، لأن كل منصة إعلانية تحسب لصالحها." },
  { en: "So every figure on this page is set against the ad spend that produced it and comes from an independent source: an attribution tool such as Adjust for apps, or the client’s own sales, order and enrollment records. The label under each figure states which source was used, and each case study explains the method in full.", ar: "لذلك يُقارَن كل رقم في هذه الصفحة بالإنفاق الإعلاني الذي حققه، ويأتي من مصدر مستقل: أداة إسناد مثل Adjust للتطبيقات، أو سجلات المبيعات والطلبات والتسجيلات لدى العميل نفسه. وتوضح الشارة تحت كل رقم المصدر المستخدم، وتشرح كل دراسة حالة طريقة القياس بالتفصيل." },
  { en: "The label under each figure names what stands behind it: measurement through Adjust, a dedicated enrollment page, results counted across several ad channels together, or growth held month after month rather than a one-off spike.", ar: "أما الشارة تحت كل رقم فتسمّي ما يقف خلفه: قياس عبر أداة Adjust، أو صفحة تسجيل مخصصة بُنيت للحملة، أو نتائج محسوبة عبر عدة قنوات إعلانية مجتمعة، أو نمو استمر شهراً بعد شهر وليس قفزة عابرة. وبذلك تعرف قبل قراءة الدراسة كيف تحقق الرقم ومن أين جاء." },
];

/** Client logos on /work: name, file in public/img, natural width and height. */
const CLIENT_LOGOS: [string, string, number, number][] = [
  ["Siyyara", "4287a176df", 232, 96],
  ["Wala Plus", "1c89f5aa24", 237, 96],
  ["Tania", "1ce6bca0d4", 86, 96],
  ["Salla", "55f99022db", 222, 96],
  ["Jisr", "8b2c1367ee", 208, 96],
  ["Mahjoz", "f6a1477fe2", 260, 57],
  ["Mojaz", "825b57f1d1", 127, 96],
  ["Moddakir", "2ad321e7d0", 155, 96],
  ["Elm", "7eded49311", 96, 96],
  ["Drived", "f2cd3125da", 244, 28],
  ["Daleel Store", "0b807e7326", 253, 71],
  ["Labayh", "f995a46398", 181, 64],
  ["Gheras Alakhlaq Schools", "5af171ce7c", 147, 96],
  ["Hakeem Oyoun", "cbe3af1031", 130, 96],
  ["MPrive Realty", "26a015b11d", 260, 69],
];

const BUILD_RESULT: { t: T; d: T }[] = [
  { t: { en: "Analysis", ar: "التحليل" }, d: { en: "Accurate diagnosis", ar: "تشخيص دقيق" } },
  { t: { en: "Measurement", ar: "القياس" }, d: { en: "Linking the ad to the order", ar: "ربط الإعلان بالطلب" } },
  { t: { en: "Testing", ar: "الاختبار" }, d: { en: "Comparison campaigns", ar: "حملات مقارنة" } },
  { t: { en: "Scaling", ar: "التوسع" }, d: { en: "Moving the budget to the strongest", ar: "نقل الميزانية للأقوى" } },
];
const STORY_PARTS: Info[] = [
  { icon: "alert", t: { en: "Challenge", ar: "التحدي" }, d: { en: "What the client faced", ar: "ما واجهه العميل" } },
  { icon: "route", t: { en: "Strategy", ar: "الاستراتيجية" }, d: { en: "What we executed", ar: "ما نفذناه" } },
  { icon: "chart", t: { en: "Results", ar: "النتائج" }, d: { en: "Verified numbers", ar: "أرقام موثقة" } },
];

const WHY_INDUSTRY: Info[] = [
  { icon: "target", t: { en: "Understanding the audience", ar: "فهم الجمهور" }, d: { en: "Buying behavior differs from one industry to another", ar: "سلوك الشراء يختلف بين قطاع وآخر" } },
  { icon: "clock", t: { en: "Seasons", ar: "المواسم" }, d: { en: "We plan by each industry's season", ar: "نخطط حسب موسم كل قطاع" } },
  { icon: "layers", t: { en: "Ready-made templates", ar: "قوالب جاهزة" }, d: { en: "Proven campaigns and pages", ar: "حملات وصفحات مجربة" } },
  { icon: "chart", t: { en: "Suitable indicators", ar: "مؤشرات مناسبة" }, d: { en: "Each industry has its own numbers", ar: "لكل قطاع أرقامه" } },
];
const INDUSTRY_START: { t: T; d: T }[] = [
  { t: { en: "Meeting", ar: "اجتماع" }, d: { en: "Understanding the business and goal", ar: "فهم النشاط والهدف" } },
  { t: { en: "Analysis", ar: "تحليل" }, d: { en: "Competitors and data", ar: "المنافسون والبيانات" } },
  { t: { en: "Plan", ar: "خطة" }, d: { en: "Priorities and budget", ar: "أولويات وميزانية" } },
  { t: { en: "Execution", ar: "تنفيذ" }, d: { en: "Launch and measurement", ar: "إطلاق وقياس" } },
];
const JOURNEY: { t: T; d: T }[] = [
  { t: { en: "Discovery", ar: "الاكتشاف" }, d: { en: "Ads that introduce you in search and social platforms", ar: "إعلانات تعرف بك في البحث والمنصات الاجتماعية" } },
  { t: { en: "Interest", ar: "الاهتمام" }, d: { en: "Content and pages that answer questions", ar: "محتوى وصفحات تجيب عن الأسئلة" } },
  { t: { en: "Decision", ar: "القرار" }, d: { en: "Offers, guarantees and fast contact", ar: "عروض وضمانات وتواصل سريع" } },
  { t: { en: "Loyalty", ar: "الولاء" }, d: { en: "Recovery and repurchase", ar: "استرجاع وإعادة شراء" } },
];

const CLIENT_ROLE: Info[] = [
  { icon: "users", t: { en: "Analysis", ar: "التحليل" }, d: { en: "You provide permissions and goals", ar: "تزودنا بالصلاحيات والأهداف" } },
  { icon: "funnel", t: { en: "Measurement", ar: "القياس" }, d: { en: "You approve the event plan", ar: "تعتمد خطة الأحداث" } },
  { icon: "target", t: { en: "Execution", ar: "التنفيذ" }, d: { en: "You approve the creative and budget", ar: "توافق على الإبداع والميزانية" } },
  { icon: "chart", t: { en: "Optimization", ar: "التحسين" }, d: { en: "You review the report and decide on scaling", ar: "تراجع التقرير وتقرر التوسع" } },
];
const VALUES: Info[] = [
  { icon: "shield", t: { en: "Transparency", ar: "الشفافية" }, d: { en: "We show what works and what doesn't", ar: "نعرض ما يعمل وما لا يعمل" } },
  { icon: "chart", t: { en: "Measurement", ar: "القياس" }, d: { en: "No decision without a number", ar: "لا قرار بلا رقم" } },
  { icon: "users", t: { en: "Partnership", ar: "الشراكة" }, d: { en: "We work as your in-house team", ar: "نعمل كأننا فريقك الداخلي" } },
];
const WITH_TEAM: { t: T; d: T }[] = [
  { t: { en: "Meeting", ar: "اجتماع" }, d: { en: "Understanding the goal", ar: "فهم الهدف" } },
  { t: { en: "Permissions", ar: "صلاحيات" }, d: { en: "Secure access", ar: "وصول آمن" } },
  { t: { en: "Plan", ar: "خطة" }, d: { en: "Priorities and schedule", ar: "أولويات وجدول" } },
  { t: { en: "Follow-up", ar: "متابعة" }, d: { en: "Reports and decisions", ar: "تقارير وقرارات" } },
];

const FAQ_TOPICS: { service: ServiceSlug; t: T }[] = [
  { service: "tracking-analytics", t: { en: "Tracking questions", ar: "أسئلة التتبع" } },
  { service: "paid-ads", t: { en: "Ads questions", ar: "أسئلة الإعلانات" } },
  { service: "seo", t: { en: "SEO questions", ar: "أسئلة السيو" } },
  { service: "web-ecommerce", t: { en: "Store questions", ar: "أسئلة المتاجر" } },
  { service: "mobile-apps", t: { en: "App questions", ar: "أسئلة التطبيقات" } },
];

const AUDIT_PARTS: Info[] = [
  { icon: "target", t: { en: "Campaigns", ar: "الحملات" }, d: { en: "Structure, spend and results", ar: "البنية والإنفاق والنتائج" } },
  { icon: "funnel", t: { en: "Tracking", ar: "التتبع" }, d: { en: "Events and conversions", ar: "الأحداث والتحويلات" } },
  { icon: "search", t: { en: "Competitors", ar: "المنافسون" }, d: { en: "Impression share and creative", ar: "حصة الظهور والإبداع" } },
  { icon: "page", t: { en: "Pages", ar: "الصفحات" }, d: { en: "Speed and conversion", ar: "سرعة وتحويل" } },
  { icon: "chart", t: { en: "Opportunities", ar: "الفرص" }, d: { en: "Quick-win priorities", ar: "أولويات سريعة الأثر" } },
  { icon: "route", t: { en: "Plan", ar: "الخطة" }, d: { en: "First steps with numbers", ar: "خطوات أولى بالأرقام" } },
];
const AUDIT_FOR: T[] = [
  { en: "Stores", ar: "متاجر" },
  { en: "Services", ar: "خدمات" },
  { en: "Apps", ar: "تطبيقات" },
  { en: "Brands that spend on ads", ar: "علامات تنفق على الإعلان" },
];
const AUDIT_NEEDS: Info[] = [
  { icon: "shield", t: { en: "Read permission", ar: "صلاحية قراءة" }, d: { en: "On the ad accounts", ar: "على الحسابات الإعلانية" } },
  { icon: "globe", t: { en: "Website link", ar: "رابط الموقع" }, d: { en: "Or the store link", ar: "أو المتجر" } },
  { icon: "target", t: { en: "The goal", ar: "الهدف" }, d: { en: "And the approximate budget", ar: "والميزانية التقريبية" } },
];

export const breadcrumbSchema = (lang: Lang, crumbs: Page["crumbs"], path: string, home: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ href: "/", label: home }, ...crumbs].map((c, i, all) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.label,
    item: abs(lang, c.href ?? (i === all.length - 1 ? path : "/")),
  })),
});

/* ---------- pages ---------- */

function servicesIndex(lang: Lang): Page {
  const crumbs = [{ label: NAMES.services[lang] }];
  return {
    title: L(lang, "Digital Marketing Services in Riyadh: Ads, Tracking, SEO | OGP", "خدمات التسويق الرقمي في الرياض: إعلانات وتتبع وSEO | OGP"),
    description: L(
      lang,
      "Eight services, one goal: measurable growth. Paid ads, tracking and analytics, SEO, CRO, websites, apps, landing pages and retargeting.",
      "ثماني خدمات بهدف واحد: نمو قابل للقياس. الإعلانات المدفوعة، التتبع والتحليلات، تحسين محركات البحث ومعدل التحويل، المواقع والتطبيقات وصفحات الهبوط وإعادة الاستهداف.",
    ),
    type: "hub",
    h1: L(lang, "Everything you need to grow, in one place", "كل ما تحتاجونه للنمو في مكان واحد"),
    crumbs,
    faq: FAQ.slice(0, 5),
    steps: SERVICE_STEPS,
    body: (v) => (
      <>
        <Band
          h1
          id="hero"
          kind="dot"
          sub={v.text(
            "hero.sub",
            L(
              lang,
              "Each service has its own page explaining the problem it solves, how we work and the related results. Paid ads and tracking are our core.",
              "لكل خدمة صفحة تشرح المشكلة التي تحلها وطريقة عملنا والنتائج المرتبطة بها. الإعلانات المدفوعة والتتبع هما جوهر عملنا.",
            ),
          )}
          title={v.h1}
        >
          <h2 className="vh">{NAMES.services[lang]}</h2>
          <div className="grid g4 m1">
            {SERVICES.map((s) => (
              <ServiceCard extra={SERVICES_HUB.items[s.slug]} highlight={s.core} key={s.slug} lang={lang} s={s} />
            ))}
          </div>
        </Band>
        <Band id="choose" kind="tint" title={v.text("choose.title", L(lang, "Which service fits your goal?", "أي خدمة تناسب هدفك؟"))}>
          <Table
            head={[{ en: "Your goal", ar: "هدفك" }, { en: "We start with", ar: "نبدأ بـ" }, { en: "Then", ar: "ثم" }]}
            lang={lang}
            rows={[
              [{ en: "Increase store orders", ar: "زيادة طلبات المتجر" }, { en: "Paid ads", ar: "الإعلانات المدفوعة" }, { en: "CRO and retargeting", ar: "CRO وإعادة الاستهداف" }],
              [{ en: "Leads for services", ar: "ليدز للخدمات" }, { en: "SEO and search ads", ar: "SEO وإعلانات البحث" }, { en: "Landing pages", ar: "صفحات الهبوط" }],
              [{ en: "Reliable measurement", ar: "قياس موثوق" }, { en: "Tracking and analytics", ar: "التتبع والتحليلات" }, { en: "Report dashboards", ar: "لوحات التقارير" }],
              [{ en: "App growth", ar: "نمو تطبيق" }, { en: "App measurement and attribution", ar: "قياس وإسناد التطبيقات" }, { en: "Install campaigns", ar: "حملات التثبيت" }],
              [{ en: "New store", ar: "متجر جديد" }, { en: "E-commerce stores", ar: "المتاجر الإلكترونية" }, { en: "Ads and tracking", ar: "الإعلانات والتتبع" }],
            ]}
          />
        </Band>
        <Band id="process" title={v.text("process.title", L(lang, "How we work", "كيف نعمل"))}>
          <Steps items={SERVICE_STEPS} lang={lang} />
        </Band>
        <Band id="get" kind="dot" title={v.text("get.title", L(lang, "What you get in every service", "ما تحصل عليه في كل خدمة"))}>
          <InfoCards items={v.list("get.items", RECEIVE)} lang={lang} />
        </Band>
        <Band id="platforms" title={v.text("platforms.title", L(lang, "Platforms we work on", "المنصات التي نعمل عليها"))}>
          <Pills items={PLATFORMS} lang={lang} />
        </Band>
        <Band id="about-services" kind="tint">
          <ProseCards lang={lang} sections={v.proses("about-services", SERVICES_HUB.intro)} />
        </Band>
        <Band id="industries" title={v.text("industries.title", L(lang, "Industries we serve", "القطاعات التي نخدمها"))}>
          <IndustryGrid lang={lang} />
        </Band>
        <FaqForm items={v.faq} lang={lang} title={v.text("faq.title", L(lang, "Questions about services", "أسئلة عن الخدمات"))} />
        <Closing lang={lang} />
      </>
    ),
  };
}

function servicePage(lang: Lang, s: Service): Page {
  const crumbs = [{ href: "/services", label: NAMES.services[lang] }, { label: s.name[lang] }];
  const c = s.caseSlug ? findCase(s.caseSlug) : undefined;
  const depth = SERVICE_DEPTH[s.slug]!;
  const extra = SERVICE_EXTRA[s.slug];
  // some services have their own published section on mistakes; the others use the one from the design
  const mistakes = depth.sections.find((x) => x.h.en.startsWith("Common mistakes"));
  const text = depth.sections.filter((x) => x !== mistakes);
  const path = `/services/${s.slug}`;
  return {
    title: s.meta.title[lang],
    description: s.meta.description[lang],
    type: "service",
    h1: s.h1[lang],
    crumbs,
    faq: depth.faq,
    faqSchema: true,
    steps: SERVICE_STEPS,
    schema: (v) => [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: v.h1,
        serviceType: s.name[lang],
        description: s.meta.description[lang],
        url: abs(lang, path),
        provider: ORG,
        areaServed: { "@type": "Country", name: "Saudi Arabia" },
        inLanguage: lang,
      },
    ],
    body: (v) => (
      <>
        <HeroSplit
          aside={
            <>
              <Art name={SERVICE_ART[s.slug]} />
              <h2>{v.text("hero.aside", L(lang, "Are you facing this?", "هل تواجه هذا؟"))}</h2>
              <Problems items={v.list("hero.problems", s.problems)} lang={lang} />
            </>
          }
          h1={v.h1}
          lead={v.text("hero.lead", s.lead[lang])}
          tag={s.name[lang]}
        >
          <Actions lang={lang} />
          {s.proof && <span className="tag">{s.proof[lang]}</span>}
        </HeroSplit>
        <Band id="who" sub={v.text("who.sub", L(lang, "We offer it to businesses with similar needs", "نقدمها لأنشطة تتشابه في احتياجها"))} title={v.text("who.title", L(lang, "Who this service is for", "لمن هذه الخدمة"))}>
          <ul className={`grid g${s.industries.length} m2`}>
            {s.industries.map((i) => (
              <li className="card rv" key={i}>
                <Point>
                  <a className="stretch" href={to(lang, `/industries/${i}`)}>
                    {findIndustry(i)!.name[lang]}
                  </a>
                </Point>
              </li>
            ))}
          </ul>
        </Band>
        <Band id="deliver" kind="tint" sub={v.text("deliver.sub", L(lang, "Clear deliverables you receive and review", "مخرجات واضحة تستلمها وتراجعها"))} title={v.text("deliver.title", L(lang, "What exactly we do", "ماذا نقدم بالتحديد"))}>
          <InfoCards cols="g4 m1" items={v.list("deliver.items", depth.deliver.map((d, n) => ({ icon: DELIVER_ICONS[n % DELIVER_ICONS.length], ...d })))} lang={lang} />
        </Band>
        <Band id="process" sub={v.text("process.sub", L(lang, "Four stages with defined deliverables in each", "أربع مراحل بمخرجات محددة في كل مرحلة"))} title={v.text("process.title", L(lang, "How we work", "كيف نعمل"))}>
          <Steps items={SERVICE_STEPS} lang={lang} />
          <More lang={lang} links={[{ href: "/process", label: L(lang, "Our methodology in detail", "منهجيتنا بالتفصيل") }]} />
        </Band>
        <Band id="kpis" kind="dot" sub={v.text("kpis.sub", L(lang, "The decision numbers we show in every report", "أرقام القرار التي نعرضها في كل تقرير"))} title={v.text("kpis.title", L(lang, "Indicators we measure for you", "مؤشرات نقيسها لك"))}>
          <InfoCards items={v.list("kpis.items", extra.kpis)} lang={lang} />
        </Band>
        <Band id="platforms" kind="tint">
          <ProseCards lang={lang} sections={v.proses("platforms", text)} />
        </Band>
        <Band id="tools" title={v.text("tools.title", L(lang, "Tools and platforms we work with", "الأدوات والمنصات التي نعمل بها"))}>
          <Pills items={extra.tools} lang={lang} />
        </Band>
        {mistakes ? (
          <Band id="mistakes" sub={v.text("mistakes.sub", mistakes.p[0][lang])} title={v.text("mistakes.title", mistakes.h[lang])}>
            <PointCards cols="g2" icon="alert" items={v.points("mistakes.items", mistakes.list!)} lang={lang} />
          </Band>
        ) : (
          <Band id="mistakes" sub={v.text("mistakes.sub", L(lang, "We study them in the first audit and fix them", "ندرسها في التدقيق الأول ونصلحها"))} title={v.text("mistakes.title", L(lang, "Common mistakes we avoid", "أخطاء شائعة نتجنبها"))}>
            <PointCards cols="g2" icon="alert" items={v.points("mistakes.items", extra.mistakes)} lang={lang} />
          </Band>
        )}
        <Band id="compare" kind="dot" title={v.text("compare.title", L(lang, "With us or with the usual approach?", "معنا أم مع الطريقة المعتادة؟"))}>
          <Table head={COMPARE_HEAD} lang={lang} rows={COMPARE} />
        </Band>
        <Band id="pricing" sub={v.text("pricing.sub", L(lang, "We provide a written scope of work after the free audit", "نقدم نطاق عمل مكتوبا بعد التحليل المجاني"))} title={v.text("pricing.title", L(lang, "What affects pricing?", "ما الذي يؤثر على التسعير؟"))}>
          <InfoCards cols="g4 m2" items={v.list("pricing.items", extra.pricing.map((t, n) => ({ icon: PRICING_ICONS[n], t })))} lang={lang} />
          <More lang={lang} links={[{ href: "/engagement", label: L(lang, "What each engagement level includes", "ماذا يشمل كل مستوى من مستويات العمل") }]} />
        </Band>
        {c && (
          <Band id="result" kind="navy" title={v.text("result.title", L(lang, "Related result", "نتيجة مرتبطة"))}>
            <ResultPair c={c} lang={lang}>
              <span className="tag">{findIndustry(c.industry)!.name[lang]}</span>
              <h3>{c.client[lang]}</h3>
              <p>{c.goal[lang]}</p>
              <a className="btn o" href={to(lang, `/work/${c.slug}`)}>
                {L(lang, "Read the case study", "اقرأ دراسة الحالة")}
              </a>
            </ResultPair>
          </Band>
        )}
        <FaqForm items={v.faq} lang={lang} title={v.text("faq.title", L(lang, "Questions about this service", "أسئلة عن هذه الخدمة"))} />
        <Band id="related" title={v.text("related.title", L(lang, "Works well with", "خدمات مكمّلة"))}>
          <ServiceGrid lang={lang} slugs={s.related} />
        </Band>
        <Closing lang={lang} />
      </>
    ),
  };
}

function workIndex(lang: Lang, clients: string): Page {
  const crumbs = [{ label: NAMES.work[lang] }];
  return {
    title: L(lang, "Our Work: Verified Client Results | OGP Riyadh", "أعمالنا: نتائج موثقة لعملائنا | OGP الرياض"),
    description: L(
      lang,
      "Case studies with verified numbers: 5.6× ROAS for Tania Water, 5.2× for Ghiras Al-Akhlaq, 10×+ for Drive 7 and 8× order growth for Daleel Store.",
      "دراسات حالة بأرقام موثقة: عائد ×5.6 لمياه تانيا، ×5.2 لغراس الأخلاق، ×10+ لدرايف ٧، ونمو ×8 في طلبات دليل ستور.",
    ),
    type: "hub",
    h1: L(lang, "Results we are proud of", "نتائج نفخر بها"),
    crumbs,
    faq: [FAQ[5], FAQ[1], FAQ[2], FAQ[4]],
    body: (v) => (
      <>
        <Band
          h1
          id="hero"
          kind="dot"
          sub={v.text("hero.sub", L(lang, "Every number below is measured against real sales, orders or enrollments. Each one has its own case study.", "كل رقم هنا مقاس بالمبيعات أو الطلبات أو التسجيلات الفعلية، ولكل منها دراسة حالة خاصة."))}
          title={v.h1}
        >
          <h2 className="vh">{L(lang, "Case studies", "دراسات الحالة")}</h2>
          <CaseGrid cols="g2 m2" lang={lang} />
        </Band>
        <Band id="method" kind="tint" title={v.text("method.title", L(lang, "How we measure a result", "كيف نقيس النتيجة"))}>
          <div className="card prose narrow rv">
            <Body lang={lang} x={v.prose("method.text", { p: WORK_METHOD })} />
          </div>
        </Band>
        <Band id="clients" title={clients}>
          <ul className="logos rv">
            {CLIENT_LOGOS.map(([name, file, w, h]) => (
              <li key={file}>
                <img alt={name} height={h} width={w} {...photo(`/img/${file}.png`, 160)} />
              </li>
            ))}
          </ul>
        </Band>
        <Band id="build" kind="dot" title={v.text("build.title", L(lang, "How we build the result", "كيف نبني النتيجة"))}>
          <Steps items={v.list("build.items", BUILD_RESULT)} lang={lang} />
        </Band>
        <Band id="story" title={v.text("story.title", L(lang, "What we show in every story", "ماذا نعرض في كل قصة"))}>
          <InfoCards cols="g3 m1" items={v.list("story.items", STORY_PARTS)} lang={lang} />
        </Band>
        <Band id="industries" kind="tint" title={v.text("industries.title", NAMES.industries[lang])}>
          <IndustryGrid lang={lang} />
        </Band>
        <FaqForm items={v.faq} lang={lang} title={v.text("faq.title", L(lang, "Questions about our work", "أسئلة عن أعمالنا"))} />
        <Closing lang={lang} />
      </>
    ),
  };
}

function casePage(lang: Lang, c: Case): Page {
  const crumbs = [{ href: "/work", label: NAMES.work[lang] }, { label: c.client[lang] }];
  const ind = findIndustry(c.industry)!;
  const { sections } = CASE_DEPTH[c.slug];
  return {
    title: c.meta.title[lang],
    description: c.meta.description[lang],
    type: "case-study",
    h1: c.client[lang],
    crumbs,
    body: (v) => (
      <>
        <HeroSplit
          aside={
            <>
              <Art name={INDUSTRY_ART[ind.slug]} />
              <Big>{c.big}</Big>
              <p className="mid">{c.metric[lang]}</p>
            </>
          }
          h1={v.h1}
          lead={v.text("hero.lead", c.goal[lang])}
          tag={L(lang, "Case study", "دراسة حالة")}
        >
          <Actions lang={lang} />
        </HeroSplit>
        <Band id="client" title={v.text("client.title", L(lang, "About the client", "عن العميل"))}>
          <div className="grid g4 m2">
            <Fact icon="store" label={L(lang, "Client", "العميل")}>
              {c.client[lang]}
            </Fact>
            <Fact icon={INDUSTRY_ICON[ind.slug]} label={L(lang, "Industry", "القطاع")}>
              <a href={to(lang, `/industries/${ind.slug}`)}>{ind.name[lang]}</a>
            </Fact>
            <Fact icon="layers" label={NAMES.services[lang]}>
              {c.services.map((s, n) => (
                <span key={s}>
                  {n > 0 && " · "}
                  <a href={to(lang, `/services/${s}`)}>{findService(s)!.name[lang]}</a>
                </span>
              ))}
            </Fact>
            <Fact icon="chart" label={L(lang, "Result", "النتيجة")}>
              <bdi dir="ltr">{c.big}</bdi> · {c.tag[lang]}
            </Fact>
          </div>
        </Band>
        <Band id="goal" kind="tint" sub={v.text("goal.sub", c.goal[lang])} title={v.text("goal.title", L(lang, "The goal", "الهدف"))}>
          <ProseCards lang={lang} sections={v.proses("goal", sections.slice(0, 2))} />
        </Band>
        <Band id="did" kind="dot" title={v.text("did.title", L(lang, "What we did", "ماذا فعلنا"))}>
          <Steps cols="g3 m1" items={v.list("did.items", c.did.map((t) => ({ t })))} lang={lang} />
          <div className="gap" />
          <ProseCards lang={lang} sections={v.proses("did", sections.slice(2, 3))} />
        </Band>
        <Band id="services" title={v.text("services.title", L(lang, "Services used", "الخدمات المستخدمة"))}>
          <ServiceGrid lang={lang} slugs={c.services} />
        </Band>
        <Band id="result" kind="navy" title={v.text("result.title", L(lang, "The result and how it was measured", "النتيجة وطريقة قياسها"))}>
          <ResultPair c={c} lang={lang}>
            <div className="ch">
              <Chip name="check" />
              <h3>{v.text("result.measured-title", L(lang, "How it was measured", "طريقة القياس"))}</h3>
            </div>
            <p>{v.text("result.measured", c.measured[lang])}</p>
          </ResultPair>
          <div className="gap" />
          <ProseCards lang={lang} sections={v.proses("result", sections.slice(3, 4))} />
        </Band>
        <Band id="more" kind="dot">
          <ProseCards lang={lang} sections={v.proses("more", sections.slice(4))} />
          <More lang={lang} links={[{ href: "/work", label: L(lang, "All case studies", "كل دراسات الحالة") }]} />
        </Band>
        <AuditBand lang={lang} />
        <FaqBand items={v.faq} kind="tint" lang={lang} />
        <Closing lang={lang} title={L(lang, "Want a similar result for your business?", "تريد نتيجة مشابهة لنشاطك؟")} />
      </>
    ),
  };
}

function industriesIndex(lang: Lang): Page {
  const crumbs = [{ label: NAMES.industries[lang] }];
  return {
    title: L(lang, "Industries We Serve: Stores, Apps, Education, Services | OGP", "القطاعات التي نخدمها: متاجر وتطبيقات وتعليم وخدمات | OGP"),
    description: L(
      lang,
      "Performance marketing for online stores, mobile apps, schools and education, and service businesses and clinics in Saudi Arabia.",
      "تسويق بالأداء للمتاجر الإلكترونية وتطبيقات الجوال والمدارس والتعليم وشركات الخدمات والعيادات في السعودية.",
    ),
    type: "hub",
    h1: L(lang, "Industries we serve", "القطاعات التي نخدمها"),
    crumbs,
    faq: FAQ.slice(0, 4),
    body: (v) => (
      <>
        <Band
          h1
          id="hero"
          kind="dot"
          sub={v.text("hero.sub", L(lang, "Each industry measures success differently: orders, paying users, enrollments or bookings. We start from yours.", "كل قطاع يقيس النجاح بطريقة مختلفة: طلبات، أو مستخدمون يدفعون، أو تسجيلات، أو حجوزات. ونحن نبدأ من مقياسك أنت."))}
          title={v.h1}
        >
          <h2 className="vh">{NAMES.industries[lang]}</h2>
          <IndustryGrid cols="g2 m2" extra lang={lang} />
        </Band>
        <Band id="why" kind="tint" title={v.text("why.title", L(lang, "Why industry specialization?", "لماذا التخصص القطاعي؟"))}>
          <InfoCards cols="g4 m2" items={v.list("why.items", WHY_INDUSTRY)} lang={lang} />
        </Band>
        <Band id="services" title={v.text("services.title", L(lang, "Most requested services by industry", "الخدمات الأكثر طلبا حسب القطاع"))}>
          <Table
            head={[{ en: "Industry", ar: "القطاع" }, { en: "Services", ar: "الخدمات" }]}
            lang={lang}
            rows={INDUSTRIES.map((i) => [i.name, i.services.map((s) => findService(s)!.name[lang]).join(" · ")])}
          />
        </Band>
        <Band id="about-industries" kind="dot">
          <ProseCards lang={lang} sections={v.proses("about-industries", INDUSTRIES_HUB.intro)} />
        </Band>
        <Band id="results" title={v.text("results.title", L(lang, "Results by industry", "نتائج من القطاعات"))}>
          <CaseGrid lang={lang} />
        </Band>
        <Band id="process" kind="dot" title={v.text("process.title", L(lang, "How we start with your industry", "كيف نبدأ مع قطاعك"))}>
          <Steps items={v.list("process.items", INDUSTRY_START)} lang={lang} />
        </Band>
        <FaqForm items={v.faq} lang={lang} title={v.text("faq.title", L(lang, "Questions about industries", "أسئلة عن القطاعات"))} />
        <Closing lang={lang} />
      </>
    ),
  };
}

function industryPage(lang: Lang, slug: string): Page {
  const i = findIndustry(slug)!;
  const crumbs = [{ href: "/industries", label: NAMES.industries[lang] }, { label: i.name[lang] }];
  const cases = CASES.filter((c) => c.industry === i.slug);
  const [problems, measure, example, mistakes, first] = INDUSTRY_DEPTH[i.slug].sections;
  return {
    title: i.meta.title[lang],
    description: i.meta.description[lang],
    type: "industry",
    h1: i.h1[lang],
    crumbs,
    faq: INDUSTRY_FAQ[i.slug],
    body: (v) => (
      <>
        <HeroSplit
          aside={
            <>
              <Art name={INDUSTRY_ART[i.slug]} />
              <h2>{v.text("hero.aside", L(lang, "What matters in this industry", "ما الذي يهم في هذا القطاع"))}</h2>
              <Problems items={v.list("hero.problems", i.needs)} lang={lang} />
            </>
          }
          h1={v.h1}
          lead={v.text("hero.lead", i.lead[lang])}
          tag={i.name[lang]}
        >
          <Actions lang={lang} />
        </HeroSplit>
        <Band id="journey" kind="tint" sub={v.text("journey.sub", L(lang, "We design campaigns around decision stages", "نصمم الحملات على مراحل القرار"))} title={v.text("journey.title", L(lang, "Customer journey in this industry", "رحلة العميل في هذا القطاع"))}>
          <Steps items={v.list("journey.items", JOURNEY)} lang={lang} />
        </Band>
        <Band id="services" title={v.text("services.title", L(lang, "The services that make the difference", "الخدمات التي تصنع الفرق"))}>
          <ServiceGrid lang={lang} slugs={i.services} />
        </Band>
        <Band id="measure" kind="dot">
          <ProseCards lang={lang} sections={v.proses("measure", [problems, measure])} />
        </Band>
        <Band id="seasons" kind="tint" sub={v.text("seasons.sub", L(lang, "We plan early so we don't start after competitors", "نخطط مبكرا حتى لا نبدأ والمنافسون سبقونا"))} title={v.text("seasons.title", L(lang, "Seasons calendar", "تقويم المواسم"))}>
          <div className="grid g3 m2">
            {v.list("seasons.items", SEASONS).map((x) => (
              <div className="card rv" key={x.t.en}>
                <h3>{x.t[lang]}</h3>
                <p>{x.d[lang]}</p>
              </div>
            ))}
          </div>
        </Band>
        <Band id="mistakes" sub={v.text("mistakes.sub", mistakes.p[0][lang])} title={v.text("mistakes.title", mistakes.h[lang])}>
          <PointCards cols={mistakes.list!.length === 3 ? "g3 m1" : "g2"} icon="alert" items={v.points("mistakes.items", mistakes.list!)} lang={lang} />
        </Band>
        <Band id="results" kind="navy" title={v.text("results.title", L(lang, "Results in this industry", "نتائج في هذا القطاع"))}>
          <div className="grid g2 pair">
            {cases.map((c) => (
              <CaseCard c={c} key={c.slug} lang={lang} />
            ))}
            <div className="card rv">
              <h3>{v.prose("results.example", example).h[lang]}</h3>
              <Body lang={lang} x={v.prose("results.example", example)} />
            </div>
          </div>
        </Band>
        <Band id="first-call" title={v.prose("first-call.text", first).h[lang]}>
          <div className="card prose narrow rv">
            <Body lang={lang} x={v.prose("first-call.text", first)} />
          </div>
        </Band>
        <FaqForm items={v.faq} lang={lang} />
        <Closing lang={lang} />
      </>
    ),
  };
}

const PROCESS_START: { t: T; d: T }[] = [
  { t: { en: "Introductory meeting", ar: "اجتماع مبدئي" }, d: { en: "We learn about your business, your goals and how you measure success today.", ar: "نتعرف على نشاطكم وأهدافكم وكيف تقيسون النجاح حالياً." } },
  { t: { en: "Current-state analysis", ar: "تحليل الوضع الحالي" }, d: { en: "We analyze your website, ad accounts and tracking, and give you a report of the key opportunities.", ar: "نحلل موقعكم وحساباتكم الإعلانية والتتبع، ونقدم لكم تقريراً بأبرز الفرص." } },
  { t: { en: "Agreeing on the plan", ar: "الاتفاق على الخطة" }, d: { en: "We present a clear plan, deliverables and pricing, and begin work once you approve.", ar: "نعرض عليكم خطة ومخرجات وتسعيراً واضحين، ونباشر العمل بعد موافقتكم." } },
  { t: { en: "Launch and follow-up", ar: "الإطلاق والمتابعة" }, d: { en: "We set up tracking, launch the campaigns and send regular performance reports.", ar: "نُعد التتبع ونطلق الحملات ونرفع لكم تقارير دورية بالنتائج." } },
];
const PROCESS_CYCLE: { t: T; d: T }[] = [
  { t: { en: "Analysis and planning", ar: "التحليل والتخطيط" }, d: { en: "Business goals turned into clear performance indicators: cost per lead, return on ad spend, revenue.", ar: "تحويل أهداف الأعمال إلى مؤشرات أداء واضحة: تكلفة الطلب، العائد على الإنفاق، الإيرادات." } },
  { t: { en: "Technical setup", ar: "التأسيس التقني" }, d: { en: "Precise tracking first, so every call, message and order is recorded before money is spent.", ar: "تتبع دقيق أولاً، بحيث يُسجَّل كل اتصال ورسالة وطلب قبل إنفاق أي مبلغ." } },
  { t: { en: "Campaign launch", ar: "إطلاق الحملات" }, d: { en: "Tailored messages on the right channels, with precise targeting for each audience.", ar: "رسائل مخصصة عبر القنوات المناسبة، باستهداف دقيق لكل شريحة." } },
  { t: { en: "Measurement and analysis", ar: "القياس والتحليل" }, d: { en: "Performance reports that show what worked, what didn't, and why.", ar: "تقارير أداء توضح ما نجح وما لم ينجح ولماذا." } },
  { t: { en: "Optimization and scaling", ar: "التحسين والتوسع" }, d: { en: "Budget moves to the best performers, and what works is scaled up.", ar: "توجيه الميزانيات للمنصات الأفضل أداءً، وتوسيع ما ينجح." } },
];
const REPORT_HAS: T[] = [
  { en: "Spend per channel and campaign", ar: "الإنفاق لكل قناة وحملة" },
  { en: "Leads, sales or enrollments, and their cost", ar: "الطلبات أو المبيعات أو التسجيلات وتكلفتها" },
  { en: "Return on ad spend per channel", ar: "العائد على الإنفاق لكل قناة" },
  { en: "What we changed during the period", ar: "ما الذي غيّرناه خلال الفترة" },
  { en: "Recommendations and next steps", ar: "التوصيات والخطوات التالية" },
];

function processPage(lang: Lang): Page {
  const crumbs = [{ label: L(lang, "Our methodology", "منهجيتنا") }];
  return {
    title: L(lang, "Our Methodology: How We Work, Step by Step | OGP", "منهجيتنا: كيف نعمل خطوة بخطوة | OGP"),
    description: L(
      lang,
      "From the first meeting to regular reports: how OGP plans, sets up tracking, launches campaigns, measures and scales your growth.",
      "من الاجتماع الأول حتى التقارير الدورية: كيف تخطط OGP وتُعد التتبع وتطلق الحملات وتقيس نموك وتوسّعه.",
    ),
    type: "process",
    h1: L(lang, "How we work, from the first call to the reports", "كيف نعمل، من الاتصال الأول حتى التقارير"),
    crumbs,
    faq: FAQ.slice(0, 5),
    steps: PROCESS_START,
    stepsField: "start.items",
    body: (v) => (
      <>
        <Band
          h1
          id="hero"
          kind="dot"
          sub={v.text("hero.sub", L(lang, "A continuous workflow that cuts wasted spend and raises the return on your investment, with measurement before spending.", "دورة عمل مستمرة تقلل الهدر المالي وترفع كفاءة الاستثمار، والقياس فيها يسبق الإنفاق."))}
          title={v.h1}
        >
          <div className="rowc c">
            <AuditButton lang={lang} />
            <WhatsAppButton lang={lang} />
          </div>
        </Band>
        <Band id="start" title={v.text("start.title", L(lang, "How we start", "كيف نبدأ"))}>
          <Steps items={v.list("start.items", PROCESS_START)} lang={lang} />
        </Band>
        <Band id="cycle" kind="tint" sub={v.text("cycle.sub", L(lang, "Once we start, the work runs in a cycle that repeats every period.", "بعد البدء، يسير العمل في دورة تتكرر كل فترة."))} title={v.text("cycle.title", L(lang, "The performance growth cycle", "دورة نمو الأداء"))}>
          <Steps cols="g5 m2" items={v.list("cycle.items", PROCESS_CYCLE)} lang={lang} />
        </Band>
        <Band id="you" title={v.text("you.title", L(lang, "What you do at each stage", "ما تفعله في كل مرحلة"))}>
          <InfoCards cols="g4 m2" items={v.list("you.items", CLIENT_ROLE)} lang={lang} />
        </Band>
        <Band id="get" kind="dot" title={v.text("get.title", L(lang, "What do you receive?", "ما الذي تستلمه؟"))}>
          <InfoCards items={v.list("get.items", RECEIVE)} lang={lang} />
        </Band>
        <Band id="details">
          <ProseCards lang={lang} sections={v.proses("details", PROCESS_SECTIONS)} />
        </Band>
        <Band id="reports" kind="tint" title={v.text("reports.title", L(lang, "What every report shows", "ماذا يتضمن كل تقرير"))}>
          <PointCards cols="g5 m2" items={v.points("reports.items", REPORT_HAS)} lang={lang} />
          <More
            lang={lang}
            links={[
              { href: "/engagement", label: L(lang, "Engagement levels and what each includes", "مستويات العمل وما يشمله كل مستوى") },
              { href: "/faq", label: L(lang, "Questions about pricing, timing and contracts", "أسئلة عن التسعير والمدة والعقود") },
            ]}
          />
        </Band>
        <Band id="tools" title={v.text("tools.title", L(lang, "Tools", "الأدوات"))}>
          <Pills items={["GA4", "GTM", "Looker Studio", "Google Ads", "Meta", "Adjust", "Clarity"]} lang={lang} />
        </Band>
        <FaqForm items={v.faq} lang={lang} title={v.text("faq.title", L(lang, "Questions about the methodology", "أسئلة عن المنهجية"))} />
        <Closing lang={lang} />
      </>
    ),
  };
}

const WHY: Info[] = [
  { icon: "chart", t: { en: "Data-led", ar: "القيادة بالبيانات" }, d: { en: "Decisions built on precise data, to lower acquisition cost and raise ROAS.", ar: "قراراتنا مبنية على تحليل البيانات لتقليل تكلفة الاستحواذ ورفع العائد الاستثماري." } },
  { icon: "star", t: { en: "Deep expertise", ar: "أثر حقيقي بخبرة عميقة" }, d: { en: "More than 8 years in tracking engineering and performance analytics.", ar: "خبرة تزيد عن 8 أعوام في هندسة التتبع وتحليلات الأداء." } },
  { icon: "pin", t: { en: "Saudi market knowledge", ar: "فهم دقيق للسوق المحلي" }, d: { en: "Local consumer behavior, so your budget reaches the right audience.", ar: "معرفة متجذرة بالسوق السعودي لتوجيه ميزانيتك للجمهور الصحيح." } },
  { icon: "shield", t: { en: "Full transparency", ar: "الشفافية التامة" }, d: { en: "Clear, continuous visibility into operations, spend and results.", ar: "رؤية واضحة ومستمرة للعمليات والميزانيات والنتائج." } },
];

const STORY = {
  h: { en: "Our story", ar: "قصتنا" },
  p: [{ en: "More than eight years of experience with brands in over twenty industries, with a focus on what can be measured.", ar: "خبرة تزيد على ثمانية أعوام مع علامات في أكثر من عشرين قطاعا، ونركز على ما يمكن قياسه." }],
};
const WHERE: T[] = [
  { en: "Office: Riyadh, Saudi Arabia", ar: "المكتب: الرياض، المملكة العربية السعودية" },
  { en: "Market: Saudi Arabia and the Gulf", ar: "السوق: السعودية والخليج" },
];
const WHERE_ICONS: IconName[] = ["pin", "globe"];

function aboutPage(lang: Lang): Page {
  const crumbs = [{ label: L(lang, "About us", "من نحن") }];
  return {
    title: L(lang, "About OGP: Digital Performance Agency in Riyadh", "من نحن: OGP وكالة أداء رقمي في الرياض"),
    description: L(
      lang,
      "Online Growth Partner (OGP) is a Riyadh performance marketing agency: Google Partner, certified Adjust partner, 50+ brands and SAR 7M+ in managed ad budgets.",
      "أونلاين جروث بارتنر (OGP) وكالة تسويق بالأداء في الرياض: شريك قوقل، شريك Adjust معتمد، أكثر من 50 علامة تجارية و7 ملايين ريال من الميزانيات المُدارة.",
    ),
    type: "about",
    h1: L(lang, "Online Growth Partner: we translate numbers into real growth", "أونلاين جروث بارتنر: نترجم الأرقام إلى نمو حقيقي"),
    crumbs,
    body: (v) => (
      <>
        <Band
          h1
          id="hero"
          kind="dot"
          sub={v.text(
            "hero.sub",
            L(
              lang,
              "OGP is a digital performance agency in Riyadh specializing in growth engineering and data-driven marketing for businesses in Saudi Arabia and the Gulf.",
              "OGP وكالة أداء رقمي في الرياض، متخصصة في هندسة النمو والتسويق الموجه بالبيانات للشركات في السعودية والخليج.",
            ),
          )}
          title={v.h1}
        >
          <div className="grid g2 m1">
            <div className="card rv">
              <Art name="chart" />
              <h2>{v.prose("hero.story", STORY).h[lang]}</h2>
              <Body lang={lang} x={v.prose("hero.story", STORY)} />
            </div>
            <div className="card rv">
              <Art name="target" />
              <h2>{v.text("hero.where-title", L(lang, "Where we work", "أين نعمل"))}</h2>
              {v.points("hero.where", WHERE).map((t, n) => (
                <Point icon={WHERE_ICONS[n % WHERE_ICONS.length]} key={t.en}>
                  {t[lang]}
                </Point>
              ))}
            </div>
          </div>
        </Band>
        <Stats lang={lang} />
        <Band id="founder">
          <div className="card founder rv">
            <img alt={L(lang, "Omar Waheeb Al-Bakree, Co-Founder & CEO", "عمر وهيب البكري، شريك مؤسس ورئيس تنفيذي")} height={420} width={280} {...photo("/img/70d46fca50.jpg", 320)} />
            <div>
              <span className="tag">{v.text("founder.role", L(lang, "Co-Founder & CEO", "شريك مؤسس ورئيس تنفيذي"))}</span>
              <blockquote>
                {v.text(
                  "founder.quote",
                  L(
                    lang,
                    "At OGP, we believe our clients’ success is our success. That is why we work alongside them to build success stories that show in the numbers, and we take pride in contributing to the lasting growth of their businesses.",
                    "نؤمن في OGP أن نجاح عملائنا هو نجاحنا. لذلك نعمل معهم على بناء قصص نجاح تتجلى في الأرقام، ونسهم بكل اعتزاز في نمو أعمالهم واستمراره.",
                  ),
                )}
              </blockquote>
              <h2>{v.text("founder.name", L(lang, "Omar Waheeb Al-Bakree", "عمر وهيب البكري"))}</h2>
            </div>
          </div>
        </Band>
        <Band id="values" kind="tint" title={v.text("values.title", L(lang, "Our values", "قيمنا"))}>
          <InfoCards cols="g3 m1" items={v.list("values.items", VALUES)} lang={lang} />
        </Band>
        <Band id="why" kind="dot" title={v.text("why.title", L(lang, "What we stand for", "ما الذي يميزنا"))}>
          <InfoCards cols="g4 m1" items={v.list("why.items", WHY)} lang={lang} />
        </Band>
        <Band id="team" kind="tint" title={v.text("team.title", L(lang, "How we work with your team", "كيف نعمل مع فريقك"))}>
          <Steps items={v.list("team.items", WITH_TEAM)} lang={lang} />
        </Band>
        <Band id="details">
          <ProseCards lang={lang} sections={v.proses("details", ABOUT_SECTIONS)} />
        </Band>
        <Band id="partners" kind="dot" title={v.text("partners.title", L(lang, "Partnerships and company details", "الشراكات وبيانات الشركة"))}>
          <div className="grid g4 m2">
            <Fact icon="star" label={L(lang, "Partnerships", "الشراكات")}>
              {L(lang, "Google Partner (Google Ads) · Adjust Certified Solutions Partner", "شريك قوقل المعتمد (إعلانات قوقل) · شريك حلول Adjust المعتمد")}
            </Fact>
            <Fact icon="page" label={L(lang, "Legal name", "الاسم القانوني")}>
              {L(lang, "Online Growth Partner Co. (OGP)", "شركة أونلاين جروث بارتنر أو جي بي")}
            </Fact>
            <Fact icon="shield" label={L(lang, "Unified National Number", "الرقم الوطني الموحد")}>
              <span translate="no">7034236914</span>
            </Fact>
            <Fact icon="pin" label={L(lang, "Office", "المكتب")}>
              {L(lang, "Riyadh, Saudi Arabia", "الرياض، المملكة العربية السعودية")}
            </Fact>
          </div>
          <More lang={lang} links={[{ href: "/work", label: L(lang, "See our clients’ results", "شاهد نتائج عملائنا") }]} />
        </Band>
        <AuditBand lang={lang} />
        <FaqBand items={v.faq} kind="tint" lang={lang} />
        <Closing lang={lang} />
      </>
    ),
  };
}

const Tick = ({ v, lang }: { v: boolean | T; lang: Lang }) =>
  typeof v === "object" ? (
    <>{v[lang]}</>
  ) : v ? (
    <>
      <Icon className="yes" name="check" />
      <span className="vh">{L(lang, "Included", "مشمول")}</span>
    </>
  ) : (
    <>
      <span aria-hidden="true">–</span>
      <span className="vh">{L(lang, "Not included", "غير مشمول")}</span>
    </>
  );

const CHOOSE = {
  p: [
    {
      en: "Every level starts with the same two things: a free audit of your accounts, site and tracking, and conversion tracking set up before any money is spent. The difference is how many channels we run and how much of the path from ad to sale we take on.",
      ar: "يبدأ كل مستوى بالأمرين نفسيهما: تحليل مجاني لحساباتك وموقعك والتتبع، وإعداد تتبع التحويلات قبل إنفاق أي مبلغ. والفرق هو عدد القنوات التي نديرها، وحجم ما نتولاه من الطريق بين الإعلان وعملية البيع.",
    },
    {
      en: "In the audit we tell you which level fits your budget and goals, and whether your current ad spend is enough to reach them. You can move to another level later as results come in.",
      ar: "في التحليل نخبرك أي مستوى يناسب ميزانيتك وأهدافك، وهل إنفاقك الإعلاني الحالي كافٍ لتحقيقها. ويمكنك الانتقال إلى مستوى آخر لاحقاً مع ظهور النتائج.",
    },
  ],
};

function engagementPage(lang: Lang): Page {
  const crumbs = [{ label: L(lang, "Engagement levels", "مستويات العمل") }];
  const spend = (i: number) => MIN_SPEND[i]?.[lang] ?? L(lang, "Set in the free audit", "يُحدد في التحليل المجاني");
  return {
    title: L(lang, "Engagement Levels: Launch, Growth, Partnership | OGP", "مستويات العمل: الانطلاق والنمو والشراكة | OGP"),
    description: L(
      lang,
      "Three ways to work with OGP in Saudi Arabia: Launch, Growth and Partnership. See what each level includes and the ad spend it suits, then get your free audit.",
      "ثلاث طرق للعمل مع OGP في السعودية: الانطلاق والنمو والشراكة. اعرف ما يشمله كل مستوى والإنفاق الإعلاني الذي يناسبه، ثم اطلب تحليلك المجاني.",
    ),
    type: "engagement",
    h1: L(lang, "Three engagement levels, one way of measuring", "ثلاثة مستويات للعمل، وطريقة قياس واحدة"),
    crumbs,
    body: (v) => (
      <>
        <Band
          h1
          id="hero"
          kind="dot"
          sub={v.text(
            "hero.sub",
            L(
              lang,
              "Pick the scope that fits your stage. We don't publish prices because they depend on the platforms, markets and work involved: after the free audit you get a written plan and price.",
              "اختر النطاق الذي يناسب مرحلتك. لا ننشر الأسعار لأنها تعتمد على المنصات والأسواق وحجم العمل: بعد التحليل المجاني تصلك خطة وتسعير مكتوبان.",
            ),
          )}
          title={v.h1}
        >
          <div className="rowc c">
            <AuditButton lang={lang} />
            <WhatsAppButton lang={lang} />
          </div>
        </Band>
        <Band id="levels" title={v.text("levels.title", L(lang, "What each level includes", "ماذا يشمل كل مستوى"))}>
          <div className="tblw eng-table">
            <table className="tbl eng">
              <thead>
                <tr>
                  <th scope="col">{L(lang, "Deliverable", "المخرجات")}</th>
                  {LEVELS.map((l) => (
                    <th key={l.key} scope="col">
                      <b>{l.name[lang]}</b>
                      <span>{l.for[lang]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.t.en}>
                    <th scope="row">{r.service ? <a href={to(lang, `/services/${r.service}`)}>{r.t[lang]}</a> : r.t[lang]}</th>
                    {r.cells.map((c, n) => (
                      <td key={n}>
                        <Tick lang={lang} v={c} />
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">{L(lang, "Minimum monthly ad spend", "الحد الأدنى للإنفاق الإعلاني الشهري")}</th>
                  {LEVELS.map((l, n) => (
                    <td key={l.key}>{spend(n)}</td>
                  ))}
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td />
                  {LEVELS.map((l) => (
                    <td key={l.key}>
                      <a className="btn" data-cta={`engagement-${l.key}`} href="#contact">
                        {L(lang, `Request ${l.name.en}`, `اطلب مستوى ${l.name.ar}`)}
                      </a>
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="grid eng-cards">
            {LEVELS.map((l, n) => (
              <article className="card" key={l.key}>
                <h3>{l.name[lang]}</h3>
                <p>{l.for[lang]}</p>
                {ROWS.filter((r) => r.cells[n] !== false).map((r) => {
                  const c = r.cells[n];
                  return <Point key={r.t.en}>{typeof c === "object" ? `${r.t[lang]}: ${c[lang]}` : r.t[lang]}</Point>;
                })}
                <p>
                  <b>{L(lang, "Minimum monthly ad spend", "الحد الأدنى للإنفاق الإعلاني الشهري")}:</b> {spend(n)}
                </p>
                <a className="btn" data-cta={`engagement-${l.key}`} href="#contact">
                  {L(lang, `Request ${l.name.en}`, `اطلب مستوى ${l.name.ar}`)}
                </a>
              </article>
            ))}
          </div>
        </Band>
        <Band id="choose" kind="dot" title={v.text("choose.title", L(lang, "How the level is chosen", "كيف يُختار المستوى"))}>
          <div className="card prose narrow rv">
            <Body lang={lang} x={v.prose("choose.text", CHOOSE)} />
          </div>
          <More lang={lang} links={[{ href: "/faq", label: L(lang, "Questions about pricing, timing and contracts", "أسئلة عن التسعير والمدة والعقود") }]} />
        </Band>
        <AuditBand lang={lang} />
        <FaqBand items={v.faq} kind="tint" lang={lang} />
        <Closing lang={lang} />
      </>
    ),
  };
}

function faqPage(lang: Lang): Page {
  const crumbs = [{ label: L(lang, "FAQ", "الأسئلة الشائعة") }];
  return {
    title: L(lang, "FAQ: Pricing, Timing, Reports and Contracts | OGP", "الأسئلة الشائعة: التسعير والمدة والتقارير والعقود | OGP"),
    description: L(
      lang,
      "Answers to common questions about OGP: how pricing works, how soon you see results, what reports include, contracts, minimum budget and measurement.",
      "إجابات عن الأسئلة الشائعة حول OGP: كيف يتم التسعير، متى تظهر النتائج، ماذا تتضمن التقارير، العقود، الحد الأدنى للميزانية، والقياس.",
    ),
    type: "faq",
    h1: L(lang, "Frequently asked questions", "الأسئلة الشائعة"),
    crumbs,
    faq: FAQ,
    faqSchema: true,
    body: (v) => (
      <>
        <Band
          h1
          id="hero"
          kind="dot"
          sub={v.text("hero.sub", L(lang, "Price, timing, reports and contracts: the questions clients ask before they start.", "التسعير والمدة والتقارير والعقود: الأسئلة التي يطرحها العملاء قبل البدء."))}
          title={v.h1}
        />
        <FaqForm
          items={v.faq}
          lang={lang}
          links={[{ href: "/engagement", label: L(lang, "What each engagement level includes, and the minimum ad spend", "ماذا يشمل كل مستوى من مستويات العمل، والحد الأدنى للإنفاق الإعلاني") }]}
          title={v.text("faq.title", L(lang, "Questions before you start", "أسئلة قبل البدء"))}
        />
        {FAQ_TOPICS.map((t, n) => (
          <Band id={`faq-${t.service}`} key={t.service} kind={n % 2 ? undefined : "dot"} title={t.t[lang]}>
            <div className="narrow">
              <Faq items={SERVICE_DEPTH[t.service]!.faq.slice(0, 3)} lang={lang} />
              <More lang={lang} links={[{ href: `/services/${t.service}`, label: findService(t.service)!.name[lang] }]} />
            </div>
          </Band>
        ))}
        <Closing lang={lang} />
      </>
    ),
  };
}

function freeAuditPage(lang: Lang): Page {
  const crumbs = [{ label: L(lang, "Free audit", "التحليل المجاني") }];
  const steps: { t: T; d: T }[] = [
    { t: { en: "Send your request", ar: "أرسل طلبك" }, d: { en: "Your name, number and website: it takes a minute.", ar: "اسمك ورقمك ورابط موقعك: يستغرق الأمر دقيقة." } },
    { t: { en: "We review your setup", ar: "نراجع وضعك الحالي" }, d: { en: "We look at your ads, your tracking and your site.", ar: "نطلع على إعلاناتك والتتبع لديك وموقعك." } },
    { t: { en: "You get the findings", ar: "تحصل على النتائج" }, d: { en: "We walk you through the biggest opportunities. No commitment.", ar: "نشرح لك أبرز الفرص. بدون أي التزام." } },
  ];
  return {
    title: L(lang, "Free Growth Audit: Ads & Tracking Review | OGP Riyadh", "تحليل نمو مجاني: مراجعة الإعلانات والتتبع | OGP الرياض"),
    description: L(
      lang,
      "Request a free audit of your ad accounts, tracking and growth opportunities. We reply within one business day, with no commitment.",
      "اطلب تحليلاً مجانياً لحساباتك الإعلانية والتتبع وفرص النمو. نرد خلال يوم عمل واحد، بدون أي التزام.",
    ),
    type: "contact",
    h1: L(lang, "A free audit of your ads and tracking", "تحليل مجاني لإعلاناتك والتتبع لديك"),
    crumbs,
    faq: [FAQ[0], FAQ[4], FAQ[5]],
    steps,
    stepsField: "steps.items",
    body: (v) => (
      <>
        <section aria-labelledby="h-hero" className="s dot" id="hero">
          <span className="shape" />
          <span className="shape" />
          <div className="wrap ffg even">
            <div className="pitch">
              <h1 id="h-hero">{v.h1}</h1>
              <p>{v.text("hero.lead", L(lang, "Find out where your ad budget is leaking and where your biggest growth opportunities are, before you spend another riyal.", "اعرف أين تتسرب ميزانيتك الإعلانية وأين تكمن أكبر فرص النمو، قبل أن تنفق ريالاً آخر."))}</p>
              <AuditPoints lang={lang} />
            </div>
            <div id="contact">
              <LeadForm lang={lang} title={L(lang, "Send your details", "أرسل بياناتك")} />
            </div>
          </div>
        </section>
        <Band id="covers" kind="tint" title={v.text("covers.title", L(lang, "What does the audit include?", "ماذا يشمل التحليل؟"))}>
          <InfoCards items={v.list("covers.items", AUDIT_PARTS)} lang={lang} />
        </Band>
        <Band id="steps" title={v.text("steps.title", L(lang, "How it works", "كيف يتم"))}>
          <Steps cols="g3 m1" items={v.list("steps.items", steps)} lang={lang} />
        </Band>
        <Band id="who" kind="dot" title={v.text("who.title", L(lang, "Who is it for?", "لمن يناسب؟"))}>
          <PointCards cols="g4 m2" items={v.points("who.items", AUDIT_FOR)} lang={lang} />
        </Band>
        <Band id="need" kind="tint" title={v.text("need.title", L(lang, "What do we need from you?", "ما الذي نحتاجه منك؟"))}>
          <InfoCards cols="g3 m1" items={v.list("need.items", AUDIT_NEEDS)} lang={lang} />
        </Band>
        <FaqBand items={v.faq} lang={lang} title={v.text("faq.title", L(lang, "Before you ask", "قبل أن تسأل"))} />
        <Closing lang={lang} />
      </>
    ),
  };
}

/* ---------- tools and contact ---------- */

const TOOL_STEPS: { t: T; d: T }[] = [
  { t: { en: "Define the goal", ar: "حدد الهدف" }, d: { en: "We define what to measure before any change.", ar: "نحدد ما يجب قياسه قبل أي تغيير." } },
  { t: { en: "Set up measurement", ar: "اضبط القياس" }, d: { en: "We set up events, accounts and access.", ar: "نضبط الأحداث والحسابات والصلاحيات." } },
  { t: { en: "Execute and test", ar: "نفذ واختبر" }, d: { en: "We launch with small changes and test before scaling.", ar: "نطلق بتغييرات صغيرة ونختبر قبل التوسع." } },
  { t: { en: "Report and improve", ar: "أبلغ وحسن" }, d: { en: "A report with decisions and a clear next step.", ar: "تقرير بالقرارات وخطوة تالية واضحة." } },
];

function toolPage(lang: Lang, t: Tool): Page {
  const name = t.name[lang];
  return {
    title: L(lang, `How We Use ${name}: ${t.kind.en} | OGP`, `كيف نستخدم ${name}: ${t.kind.ar} | OGP`),
    description: t.lead[lang],
    type: "tool",
    h1: L(lang, `How we use ${name}`, `كيف نستخدم ${name}`),
    crumbs: [{ label: name }],
    faq: t.faq,
    faqSchema: true,
    steps: TOOL_STEPS,
    body: (v) => (
      <>
        <HeroSplit
          aside={
            <>
              <span className="tc big">
                <Icon name={t.icon} />
              </span>
              <h2>{name}</h2>
              {v
                .points("deliver.items", t.deliver)
                .slice(0, 3)
                .map((d, n) => (
                  <Point key={n}>{d[lang]}</Point>
                ))}
            </>
          }
          h1={v.h1}
          lead={v.text("hero.lead", t.lead[lang])}
          tag={t.kind[lang]}
        >
          <Actions lang={lang} />
        </HeroSplit>
        <Band id="uses" kind="tint" title={v.text("uses.title", L(lang, "What we do with this tool", "ما الذي نفعله بهذه الأداة"))}>
          <Steps cols="g3 m1" items={v.list("uses.items", t.uses)} lang={lang} />
        </Band>
        <Band id="deliver" title={v.text("deliver.title", L(lang, "What you receive", "ما الذي تستلمه"))}>
          <PointCards cols="g4 m2" items={v.points("deliver.items", t.deliver)} lang={lang} />
        </Band>
        <Band id="process" kind="dot" title={v.text("process.title", L(lang, "How we work on it", "كيف نعمل عليها"))}>
          <Steps items={TOOL_STEPS} lang={lang} />
        </Band>
        <Band id="services" kind="tint" title={v.text("services.title", L(lang, "Related services", "خدمات مرتبطة"))}>
          <ServiceGrid lang={lang} slugs={t.services} />
        </Band>
        <Band id="tools" sub={v.text("tools.sub", L(lang, "Select any tool to see how we use it.", "اضغط على أي أداة لترى كيف نستخدمها."))} title={v.text("tools.title", L(lang, "Other tools", "الأدوات الأخرى"))}>
          <ToolsGrid lang={lang} skip={t.slug} />
        </Band>
        <FaqForm items={v.faq} lang={lang} title={v.text("faq.title", L(lang, "Questions about this tool", "أسئلة عن هذه الأداة"))} />
        <Closing lang={lang} />
      </>
    ),
  };
}

const REPLY: Info[] = [
  { icon: "clock", t: { en: "Working days", ar: "أيام العمل" }, d: { en: "Sunday to Thursday", ar: "الأحد إلى الخميس" } },
  { icon: "bolt", t: { en: "Response", ar: "الرد" }, d: { en: "Within one working day", ar: "خلال يوم عمل" } },
  { icon: "wa", t: { en: "Fastest", ar: "الأسرع" }, d: { en: "WhatsApp", ar: "واتساب" } },
];
const AFTER_REQUEST: { t: T; d: T }[] = [
  { t: { en: "Receipt", ar: "استلام" }, d: { en: "We review your request", ar: "نراجع طلبك" } },
  { t: { en: "Contact", ar: "تواصل" }, d: { en: "We call you", ar: "نتصل بك" } },
  { t: { en: "Analysis", ar: "تحليل" }, d: { en: "We prepare the review", ar: "نجهز المراجعة" } },
  { t: { en: "Meeting", ar: "اجتماع" }, d: { en: "We present the results", ar: "نعرض النتائج" } },
];
const OTHER_WAYS: Info[] = [
  { icon: "phone", t: { en: "Call", ar: "اتصال" }, d: { en: "For quick inquiries", ar: "للاستفسار السريع" } },
  { icon: "mail", t: { en: "Email", ar: "بريد" }, d: { en: "For official correspondence", ar: "للمراسلات الرسمية" } },
  { icon: "users", t: { en: "Meeting", ar: "اجتماع" }, d: { en: "We set it by agreement", ar: "نحدده بالاتفاق" } },
];

function contactPage(lang: Lang): Page {
  return {
    title: L(lang, "Contact OGP: Performance Marketing Agency in Riyadh", "تواصل مع OGP: وكالة تسويق بالأداء في الرياض"),
    description: L(
      lang,
      "Reach OGP in Riyadh by WhatsApp, phone, email or the form. We reply within one business day, and the first audit is free with no commitment.",
      "تواصل مع OGP في الرياض عبر واتساب أو الهاتف أو البريد أو النموذج. نرد خلال يوم عمل واحد، والتحليل الأول مجاني بدون أي التزام.",
    ),
    type: "contact",
    h1: L(lang, "Contact us", "تواصل معنا"),
    crumbs: [{ label: L(lang, "Contact", "تواصل") }],
    faq: FAQ.slice(0, 4),
    steps: AFTER_REQUEST,
    stepsField: "after.items",
    body: (v) => (
      <>
        <Band h1 id="hero" kind="dot" title={v.h1}>
          <div className="ffg even">
            <div className="grid g2 m2">
              <Fact icon="wa" label={L(lang, "WhatsApp", "واتساب")}>
                <a href={WA} rel="noopener" target="_blank">
                  <bdi dir="ltr">{TEL_SHOWN}</bdi>
                </a>
              </Fact>
              <Fact icon="phone" label={L(lang, "Phone", "الهاتف")}>
                <a href={`tel:${TEL}`}>
                  <bdi dir="ltr">{TEL_SHOWN}</bdi>
                </a>
              </Fact>
              <Fact icon="mail" label={L(lang, "Email", "البريد")}>
                <a className="em" data-d="ogpdigital.com" data-u="info" href="#contact">
                  info [at] ogpdigital.com
                </a>
              </Fact>
              <Fact icon="pin" label={L(lang, "Riyadh", "الرياض")}>
                <a href={MAPS} rel="noopener" target="_blank">
                  {L(lang, "Saudi Arabia", "المملكة العربية السعودية")}
                </a>
              </Fact>
            </div>
            <div id="contact">
              <LeadForm lang={lang} title={L(lang, "Send a message", "أرسل رسالة")} />
            </div>
          </div>
        </Band>
        <Band id="reply" kind="tint" title={v.text("reply.title", L(lang, "Response times", "مواعيد الرد"))}>
          <InfoCards cols="g3 m1" items={v.list("reply.items", REPLY)} lang={lang} />
        </Band>
        <Band id="after" title={v.text("after.title", L(lang, "What happens after you send your request?", "ماذا يحدث بعد إرسال طلبك؟"))}>
          <Steps items={v.list("after.items", AFTER_REQUEST)} lang={lang} />
        </Band>
        <Band id="ways" kind="dot" title={v.text("ways.title", L(lang, "Other ways to contact us", "طرق أخرى للتواصل"))}>
          <InfoCards cols="g3 m1" items={v.list("ways.items", OTHER_WAYS)} lang={lang} />
        </Band>
        <FaqBand items={v.faq} kind="tint" lang={lang} title={v.text("faq.title", L(lang, "Before you contact us", "قبل أن تتواصل"))} />
        <Closing lang={lang} />
      </>
    ),
  };
}

/* ---------- routing ---------- */

/** The pages written in code. The blog and author pages come from the database (blog-pages.tsx). */
export const INNER_PATHS: string[] = [
  "/services",
  ...SERVICES.map((s) => `/services/${s.slug}`),
  "/work",
  ...CASES.map((c) => `/work/${c.slug}`),
  "/industries",
  ...INDUSTRIES.map((i) => `/industries/${i.slug}`),
  "/process",
  "/engagement",
  "/about",
  "/faq",
  "/free-audit",
  "/contact",
  ...TOOLS.map((t) => `/tools/${t.slug}`),
];

/** `clients` is the admin-editable heading above the client logos on /work. */
function resolve(lang: Lang, path: string, clients = ""): Page | null {
  const [a, b, extra] = path.split("/").filter(Boolean);
  if (extra) return null;
  if (a === "services") return b ? (findService(b) ? servicePage(lang, findService(b)!) : null) : servicesIndex(lang);
  if (a === "work") return b ? (findCase(b) ? casePage(lang, findCase(b)!) : null) : workIndex(lang, clients);
  if (a === "industries") return b ? (findIndustry(b) ? industryPage(lang, b) : null) : industriesIndex(lang);
  if (a === "tools") return b && findTool(b) ? toolPage(lang, findTool(b)!) : null;
  if (b) return null;
  if (a === "contact") return contactPage(lang);
  if (a === "process") return processPage(lang);
  if (a === "engagement") return engagementPage(lang);
  if (a === "about") return aboutPage(lang);
  if (a === "faq") return faqPage(lang);
  if (a === "free-audit") return freeAuditPage(lang);
  return null;
}

export const pathFromSlug = (slug: string[] | undefined) => `/${(slug ?? []).join("/")}`;

/** The code template of an inner page (for the checks of its content fields). */
export const innerPage = (lang: Lang, key: string) => resolve(lang, key);

/** The steps HowTo schema is built from: the page's step list as it shows it (edited in /admin/pages, or the code's). */
export const shownSteps = (p: Page, v: View) => (p.steps && p.stepsField ? v.list(p.stepsField, p.steps) : p.steps);

const fieldCache = new Map<string, ContentField[]>();

/** The page content fields of a page in one language: its body run once with a collecting View (see contentView). */
function fieldsOf(lang: Lang, key: string, p: Page): ContentField[] {
  const id = `${key}|${lang}`;
  if (!fieldCache.has(id)) {
    const fields: ContentField[] = [];
    p.body(contentView(lang, { h1: p.h1, description: p.description, faq: p.faq ?? [] }, {}, fields));
    fieldCache.set(id, fields);
  }
  return fieldCache.get(id)!;
}

/** What the page shows when nothing is stored for it (see PageDefaults). */
function defaultsOf(lang: Lang, key: string, p: Page): PageDefaults {
  const m = META[key];
  const first = p.schema?.(contentView(lang, { h1: p.h1, description: p.description, faq: [] }, {}))[0] as { "@type": string } | undefined;
  return {
    key,
    lang,
    type: p.type,
    title: m?.title?.[lang] ?? p.title,
    description: m?.description[lang] ?? p.description,
    h1: p.h1,
    breadcrumb: p.crumbs[p.crumbs.length - 1].label,
    faq: faqIn(lang, p.faq ?? []),
    faqSchema: Boolean(p.faqSchema),
    schemaType: first?.["@type"] ?? null,
    howTo: Boolean(p.steps),
    updated: UPDATED.inner,
    fields: fieldsOf(lang, key, p),
  };
}

export function innerDefaults(lang: Lang, key: string): PageDefaults | null {
  const p = resolve(lang, key);
  return p && defaultsOf(lang, key, p);
}

/**
 * Title, description, canonical, hreflang and sharing tags of a page from its code defaults in both languages.
 * `article` makes a live post og:type article with the dates it shows.
 */
export function innerMetadataFor(d: PageDefaults, other: PageDefaults | null, data: SiteData, article?: { published: string; modified: string }): Metadata {
  const { lang } = d;
  const e = effective(d, data);
  const o = other && effective(other, data);
  const [ar, en] = lang === "ar" ? [e, o] : [o, e];
  return pageMetadata({
    lang,
    title: e.title,
    description: e.description,
    paths: { ar: (ar ?? e).url, en: (en ?? e).url },
    share: { ...shareFor(e, data), article },
    canonical: e.canonical,
    noindex: e.noindex,
    languages: ar && en ? hreflang(ar, en) : null,
  });
}

export async function innerMetadata(lang: Lang, path: string): Promise<Metadata> {
  const data = await getSiteData();
  if (!resolve(lang, path)) return {};
  return innerMetadataFor(innerDefaults(lang, path)!, innerDefaults(lang === "ar" ? "en" : "ar", path), data);
}

/** An inner page with the effective values of its key: JSON-LD, breadcrumbs, then the page's own sections. */
export function InnerView({ lang, path, page: p, defaults, data }: { lang: Lang; path: string; page: Page; defaults: PageDefaults; data: SiteData }) {
  const e = effective(defaults, data);
  const view = contentView(lang, { h1: e.h1, description: e.description, faq: e.faqCustom ? toQA(e.faq) : (p.faq ?? []) }, e.content);
  // breadcrumb names typed in /admin/pages; the last crumb is this page
  const label = (key: string, fallback: string) => data.translations[`${key}|${lang}`]?.breadcrumb ?? fallback;
  const home = label("/", L(lang, "Home", "الرئيسية"));
  const crumbs = p.crumbs.map((c) => ({ href: c.href, label: c.href ? label(c.href, c.label) : e.breadcrumb }));
  const schema = [
    breadcrumbSchema(lang, crumbs, path, home),
    ...(mainSchema(e, shownSteps(p, view)) ?? p.schema?.(view) ?? []),
    ...(e.faqSchema ? [faqSchema(lang, view.faq)] : []),
  ];
  return (
    <Frame lang={lang} path={path} switchKey={p.switchKey}>
      {schema.map((s, n) => (
        <JsonLd data={s} key={n} />
      ))}
      <Crumbs home={home} items={crumbs} lang={lang} />
      {p.body(view)}
    </Frame>
  );
}

export async function InnerPage({ lang, path }: { lang: Lang; path: string }) {
  // first: it also refreshes the live addresses that to() links to
  const data = await getSiteData();
  const p = resolve(lang, path, path === "/work" ? siteTextFrom(data.settings, lang).clients_h2 : undefined);
  if (!p) return null;
  return <InnerView data={data} defaults={defaultsOf(lang, path, p)} lang={lang} page={p} path={path} />;
}

export const exists = (path: string) => INNER_PATHS.includes(path);
