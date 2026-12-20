// The homepage, section by section, in the order of the December 2026 design. The ten headings and texts
// that /admin/seo can change come in as `text` (see lib/content.ts).
import type { ContentKey } from "../content";
import type { Lang } from "../localize";
import { INDUSTRIES, SERVICES, findCase, type CaseSlug, type ServiceSlug, type T } from "./data";
import type { QA } from "./content-types";
import { TOOLS } from "./content/tools";
import type { IconName } from "./sprite";
import { Art } from "./art";
import { Actions, AuditButton, Band, CaseGrid, CtaBand, FaqForm, IndustryCard, InfoCards, More, PostGrid, ServiceCard, Steps, ToolsGrid, shortName, type Info, type PostCard } from "./blocks";
import { Chip, Icon, L, Point, to } from "./ui";

const HERO_POINTS: T[] = [
  { en: "Paid ads with measurement down to the order", ar: "إعلانات مدفوعة بقياس حتى الطلب" },
  { en: "GA4 and GTM tracking as a standalone service", ar: "تتبع GA4 وGTM كخدمة مستقلة" },
  { en: "Verified results at stores and apps", ar: "نتائج موثقة لدى متاجر وتطبيقات" },
];
/** Cases on the hero chart with the length of their bar, 10× being full. */
const HERO_BARS: [CaseSlug, number][] = [["tania-water", 56], ["daleel-store", 80], ["drive-7", 100]];
const PLATFORMS = TOOLS.filter((t) => t.slug !== "looker-studio");

export const STATS: { n: string; t: T }[] = [
  { n: "8+", t: { en: "Years of experience", ar: "سنوات خبرة" } },
  { n: "7M+", t: { en: "SAR ad spend managed", ar: "ريال إنفاق مدار" } },
  { n: "50+", t: { en: "Brands", ar: "علامة تجارية" } },
  { n: "20+", t: { en: "Industries", ar: "قطاعًا" } },
];

const GOALS: { icon: IconName; t: T; service: ServiceSlug }[] = [
  { icon: "store", t: { en: "Increase store orders", ar: "زيادة طلبات المتجر" }, service: "paid-ads" },
  { icon: "phone", t: { en: "Leads for services", ar: "ليدز للخدمات" }, service: "seo" },
  { icon: "chart", t: { en: "Accurate ad measurement", ar: "قياس دقيق للإعلانات" }, service: "tracking-analytics" },
  { icon: "users", t: { en: "Mobile app growth", ar: "نمو تطبيق جوال" }, service: "mobile-apps" },
];

const PROCESS: { t: T; d: T }[] = [
  { t: { en: "Analysis", ar: "التحليل" }, d: { en: "Reviewing accounts and competitors", ar: "مراجعة الحسابات والمنافسين" } },
  { t: { en: "Measurement", ar: "القياس" }, d: { en: "Setting up tracking before launch", ar: "ضبط التتبع قبل الإطلاق" } },
  { t: { en: "Execution", ar: "التنفيذ" }, d: { en: "Test campaigns with a measured budget", ar: "حملات اختبار بميزانية محسوبة" } },
  { t: { en: "Optimization", ar: "التحسين" }, d: { en: "Reports and scaling decisions", ar: "تقارير وقرارات توسع" } },
];

const SIM_POINTS: T[] = [
  { en: "Estimate based on a conservative return", ar: "تقدير مبني على عائد متحفظ" },
  { en: "Changes with your monthly budget", ar: "يتغير مع ميزانيتك الشهرية" },
  { en: "Actual results are set after the audit", ar: "النتائج الفعلية تتحدد بعد التحليل" },
];

const WHY: Info[] = [
  { icon: "shield", t: { en: "Measurement before spend", ar: "قياس قبل الإنفاق" }, d: { en: "We build tracking first so every riyal is accountable", ar: "نبني التتبع أولا ليكون كل ريال قابلا للحساب" } },
  { icon: "users", t: { en: "A partner, not a vendor", ar: "شريك لا مورد" }, d: { en: "A team that works with you on goals, not reports", ar: "فريق يعمل معك على الأهداف لا على التقارير" } },
  { icon: "target", t: { en: "Proven performance", ar: "أداء موثق" }, d: { en: "Proven results at Saudi stores and apps", ar: "نتائج مثبتة لدى متاجر وتطبيقات سعودية" } },
  { icon: "layers", t: { en: "Accounts in your name", ar: "حسابات باسمك" }, d: { en: "We never hold your accounts or data", ar: "لا نحتجز حساباتك أو بياناتك" } },
  { icon: "clock", t: { en: "Response within a working day", ar: "رد خلال يوم عمل" }, d: { en: "Dedicated account manager", ar: "مدير حساب مخصص" } },
  { icon: "chart", t: { en: "Reports that are understood", ar: "تقارير تفهم" }, d: { en: "Return and order cost with no filler", ar: "عائد وتكلفة طلب بلا حشو" } },
];

export function Stats({ lang }: { lang: Lang }) {
  return (
    <Band id="stats" kind="navy">
      <div className="grid g4 m2">
        {STATS.map((s) => (
          <div className="stat rv" key={s.n}>
            <b>
              <bdi dir="ltr">{s.n}</bdi>
            </b>
            <span>{s.t[lang]}</span>
          </div>
        ))}
      </div>
    </Band>
  );
}

function Hero({ lang, h1, sub }: { lang: Lang; h1: string; sub: string }) {
  return (
    <section aria-labelledby="h-hero" className="s dot hero" id="hero">
      <span className="shape" />
      <span className="shape" />
      <div className="wrap hgrid">
        <div>
          <p className="eyebrow" lang="en" dir="ltr">
            OGP · Online Growth Partner
          </p>
          <h1 id="h-hero">{h1}</h1>
          <p className="sub">{sub}</p>
          {HERO_POINTS.map((p) => (
            <Point key={p.en}>{p[lang]}</Point>
          ))}
          <Actions lang={lang} />
        </div>
        <div className="card rv">
          <Art name="chart" />
          <div className="ch">
            <Chip name="chart" />
            <h2>{L(lang, "Verified impact on our clients", "أثر موثق على عملائنا")}</h2>
          </div>
          {HERO_BARS.map(([slug, w]) => {
            const c = findCase(slug)!;
            return (
              <a className="barrow" href={to(lang, `/work/${slug}`)} key={slug}>
                <b>{shortName(c, lang)}</b>
                <b className="x">
                  <bdi dir="ltr">{c.big}</bdi>
                </b>
                <span className="bar">
                  <i style={{ width: `${w}%` }} />
                </span>
              </a>
            );
          })}
        </div>
      </div>
      {/* the strip repeats so it can loop; screen readers get the list once */}
      <div className="marq">
        <div className="tr">
          {[0, 1, 2, 3].map((n) => (
            <ul aria-hidden={n > 0 || undefined} key={n}>
              {PLATFORMS.map((p) => (
                <li key={p.slug}>{p.name.en}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Budget slider: the estimate is the budget times a conservative return of 3 (public/site.js). */
function Simulator({ lang, title }: { lang: Lang; title: string }) {
  return (
    <Band id="growth" kind="tint">
      <div className="split">
        <div className="rv">
          <h2>{title}</h2>
          <i className="bar2" />
          <p>
            {L(
              lang,
              "Move the budget to see estimated orders at a conservative return, and understand how spend turns into revenue before we start.",
              "حرك الميزانية لترى طلبات تقديرية بعائد متحفظ، لتفهم كيف يتحول الإنفاق إلى إيراد قبل أن نبدأ.",
            )}
          </p>
          {SIM_POINTS.map((p) => (
            <Point key={p.en}>{p[lang]}</Point>
          ))}
          <AuditButton label={L(lang, "Book a free audit", "احجز تحليلا مجانيا")} lang={lang} />
        </div>
        <div className="card sim rv">
          <label htmlFor="sr">
            {L(lang, "Monthly budget:", "الميزانية الشهرية:")} <b id="sb">20,000</b> {L(lang, "SAR", "ريال")}
          </label>
          <input defaultValue={20000} id="sr" max={100000} min={5000} step={1000} type="range" />
          <p>
            {L(lang, "Estimated revenue at a return of", "الإيراد التقديري عند عائد")} <b dir="ltr">×3</b>
          </p>
          <output htmlFor="sr">
            <b id="so">60,000</b> <small>{L(lang, "SAR", "ريال")}</small>
          </output>
          <small>{L(lang, "Illustrative estimate; actual results are determined after the audit.", "تقدير توضيحي؛ النتائج الفعلية تتحدد بعد التحليل.")}</small>
          <a className="btn" href="#contact" id="calc-cta">
            {L(lang, "Show me how to reach this number", "أرني كيف أصل إلى هذا الرقم")}
          </a>
        </div>
      </div>
    </Band>
  );
}

/** `posts` are the newest live blog posts, three at most (see postCards in blog-pages.tsx). */
export function HomeSections({ lang, text, faq, posts }: { lang: Lang; text: Record<ContentKey, string>; faq: QA[]; posts: PostCard[] }) {
  return (
    <>
      <Hero h1={text.hero_h1} lang={lang} sub={text.hero_sub} />
      <Stats lang={lang} />
      <Band id="goals" kind="tint" sub={L(lang, "Choose what suits you and we will suggest your starting point", "اختر ما يناسبك لنقترح لك نقطة البداية")} title={L(lang, "What is your goal now?", "ما هدفك الآن؟")}>
        <div className="grid g4 m2">
          {GOALS.map((g) => (
            <article className="card rv" key={g.service}>
              <Chip name={g.icon} />
              <h3>
                <a className="stretch" href={to(lang, `/services/${g.service}`)}>
                  {g.t[lang]}
                </a>
              </h3>
              <span aria-hidden="true" className="more">
                {L(lang, "Start here", "ابدأ من هنا")} <Icon name="arrow" />
              </span>
            </article>
          ))}
        </div>
      </Band>
      <Band id="results" sub={L(lang, "Numbers from our clients' accounts, not generic promises", "أرقام من حسابات عملائنا، لا وعودا عامة")} title={text.results_h2}>
        <CaseGrid lang={lang} />
        <More lang={lang} links={[{ href: "/work", label: L(lang, "All success stories", "كل قصص النجاح") }]} />
      </Band>
      <Band id="services" kind="tint" sub={L(lang, "Eight services covering acquisition, conversion and measurement", "ثماني خدمات تغطي الجذب والتحويل والقياس")} title={text.services_h2}>
        <div className="grid g4 m2">
          {SERVICES.map((s) => (
            <ServiceCard key={s.slug} lang={lang} s={s} />
          ))}
        </div>
      </Band>
      <Band id="process" sub={L(lang, "Fixed stages that ensure measurement before scaling", "مراحل ثابتة تضمن القياس قبل التوسع")} title={text.process_h2}>
        <Steps items={PROCESS} lang={lang} />
      </Band>
      <Band id="industries" kind="dot" title={L(lang, "Industries we serve", "القطاعات التي نخدمها")}>
        <div className="grid g4 m2">
          {INDUSTRIES.map((i) => (
            <IndustryCard i={i} key={i.slug} lang={lang} />
          ))}
        </div>
      </Band>
      <Simulator lang={lang} title={text.growth_h2} />
      <Band id="tools" kind="dot" sub={L(lang, "We work on the platforms and tools that measure spend and turn it into sales.", "نعمل على المنصات والأدوات التي تقيس الإنفاق وتحوله إلى مبيعات.")} title={L(lang, "Tools we work on", "أدوات نعمل عليها")}>
        <ToolsGrid lang={lang} />
      </Band>
      <Band id="why" title={text.why_h2}>
        <InfoCards items={WHY} lang={lang} />
      </Band>
      <FaqForm
        items={faq}
        lang={lang}
        links={[
          { href: "/faq", label: L(lang, "All questions", "كل الأسئلة") },
          { href: "/engagement", label: L(lang, "Engagement levels", "مستويات العمل") },
        ]}
      />
      {posts.length > 0 && (
        <Band id="latest" title={L(lang, "From the blog", "من المدونة")}>
          <PostGrid brief items={posts} lang={lang} />
        </Band>
      )}
      <CtaBand lang={lang} sub={text.contact_lead} title={text.contact_h2} />
    </>
  );
}
