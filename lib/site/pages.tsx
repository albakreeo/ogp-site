// Inner pages: /services, /services/[slug], /work, /work/[slug], /industries, /industries/[slug],
// /process, /about, /faq, /free-audit — each in Arabic (/…) and English (/en/…).
import type { Metadata } from "next";
import { CASES, FAQ, INDUSTRIES, INDUSTRY_ICON, SERVICES, SERVICE_STEPS, findCase, findIndustry, findService, type Case, type Service, type T } from "./data";
import { AUDIT_COVERS, AuditBand, CTA, Crumbs, Faq, Frame, WA, to } from "./ui";
import { JsonLd } from "../schema";
import { pageMetadata, SITE_URL } from "../seo";
import type { Lang } from "../localize";
import { META } from "./meta";
import type { Section } from "./content-types";
import { ABOUT_SECTIONS, INDUSTRIES_HUB, PROCESS_SECTIONS, SERVICES_HUB } from "./content/hubs-pages";
import { LEVELS, MIN_SPEND, ROWS } from "./content/engagement";
import { SERVICE_DEPTH } from "./content/services";
import { CASE_DEPTH, INDUSTRY_DEPTH } from "./content/cases-industries";
import { ARTICLES, BLOG_CATEGORIES, findArticle, findCategory, inCategory, readMinutes } from "./content/blog";
import type { Article } from "./content-types";

const L = (lang: Lang, en: string, ar: string) => (lang === "ar" ? ar : en);
const abs = (lang: Lang, path: string) => `${SITE_URL}${to(lang, path) === "/" ? "/" : to(lang, path)}`;
const ORG = { "@id": `${SITE_URL}/#organization` };

type Page = { title: string; description: string; crumbs: { href?: string; label: string }[]; schema?: object[]; body: React.ReactNode };

const NAMES = {
  services: { en: "Services", ar: "خدماتنا" },
  work: { en: "Our work", ar: "أعمالنا" },
  industries: { en: "Industries", ar: "القطاعات" },
} satisfies Record<string, T>;

/* ---------- building blocks ---------- */

function PageHead({ lang, crumbs, eyebrow, h1, lead, children }: { lang: Lang; crumbs: Page["crumbs"]; eyebrow?: string; h1: string; lead: string; children?: React.ReactNode }) {
  return (
    <section className="phero" id="hero">
      <div className="amb" />
      <div className="dots" />
      <div className="spot" />
      <div className="wrap">
        <Crumbs lang={lang} items={crumbs} />
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{h1}</h1>
        <p className="sub">{lead}</p>
        {children}
      </div>
    </section>
  );
}

function Actions({ lang }: { lang: Lang }) {
  return (
    <div className="cta">
      <a className="btn" href="#contact">
        {CTA[lang]}
      </a>
      <a className="btn ghost" href={WA} rel="noopener" target="_blank">
        {L(lang, "Message us on WhatsApp", "راسلنا عبر واتساب")}
      </a>
    </div>
  );
}

function ServiceCard({ lang, s, extra }: { lang: Lang; s: Service; extra?: T }) {
  return (
    <article className={`svc${s.core ? " core" : ""}`}>
      <svg aria-hidden="true">
        <use href={`#${s.icon}`} />
      </svg>
      <h3>
        <a className="stretch" href={to(lang, `/services/${s.slug}`)}>
          {s.name[lang]}
        </a>
      </h3>
      <p>{s.short[lang]}</p>
      {extra && <p className="card-more">{extra[lang]}</p>}
      {s.proof && <span className="pf">{s.proof[lang]}</span>}
      <span className="more-link" aria-hidden="true">
        {L(lang, "Learn more", "اعرف المزيد")}
      </span>
    </article>
  );
}

function CaseCard({ lang, c }: { lang: Lang; c: Case }) {
  return (
    <article className="case">
      <span className="who">{c.client[lang]}</span>
      <span className="big">
        <bdi dir="ltr">{c.big}</bdi>
      </span>
      <p>{c.metric[lang]}</p>
      <span className="tag">{c.tag[lang]}</span>
      <a className="svc-of" href={to(lang, `/industries/${c.industry}`)}>
        {findIndustry(c.industry)!.name[lang]}
      </a>
      <a className="more-link stretch" href={to(lang, `/work/${c.slug}`)}>
        {L(lang, "Read the case study", "اقرأ دراسة الحالة")}
      </a>
    </article>
  );
}

function IndustryCard({ lang, slug, extra }: { lang: Lang; slug: string; extra?: T }) {
  const i = findIndustry(slug)!;
  return (
    <article className="ind">
      <svg aria-hidden="true">
        <use href={`#${INDUSTRY_ICON[i.slug]}`} />
      </svg>
      <h3>
        <a className="stretch" href={to(lang, `/industries/${i.slug}`)}>
          {i.name[lang]}
        </a>
      </h3>
      <p>{i.short[lang]}</p>
      {extra && <p className="card-more">{extra[lang]}</p>}
      <span className="more-link" aria-hidden="true">
        {L(lang, "See how we help", "كيف نساعد")}
      </span>
    </article>
  );
}

const hid = (t: T) => `h-${t.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48)}`;

/** Long-form text blocks: an H2 per section, paragraphs and an optional checklist. */
function Prose({ lang, sections, blk }: { lang: Lang; sections: Section[]; blk?: boolean }) {
  return (
    <>
      {sections.map((x) => (
        <section aria-labelledby={hid(x.h)} className={blk ? "blk prose" : "prose"} key={x.h.en}>
          <h2 id={hid(x.h)}>{x.h[lang]}</h2>
          {x.p.map((t) => (
            <p key={t.en}>{t[lang]}</p>
          ))}
          {x.list && (
            <ul className="incl">
              {x.list.map((t) => (
                <li key={t.en}>{t[lang]}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}

/** Sticky card beside service pages and blog articles: audit, WhatsApp, engagement levels. */
function SideCard({ lang }: { lang: Lang }) {
  return (
    <aside className="side">
      <div className="side-card">
        <b>{L(lang, "Free growth audit", "تحليل نمو مجاني")}</b>
        <ul className="incl">
          {AUDIT_COVERS.map((a) => (
            <li key={a.en}>{a[lang]}</li>
          ))}
        </ul>
        <a className="btn" href="#contact">
          {CTA[lang]}
        </a>
        <a className="btn ghost" href={WA} rel="noopener" target="_blank">
          {L(lang, "WhatsApp", "واتساب")}
        </a>
        <p className="reassure">{L(lang, "We reply within one business day · No commitment", "نرد خلال يوم عمل واحد · بدون أي التزام")}</p>
        <a className="side-eng" href={to(lang, "/engagement")}>
          {L(lang, "What each engagement level includes", "ماذا يشمل كل مستوى من مستويات العمل")}
        </a>
        <p className="side-badges">Google Partner · Adjust</p>
      </div>
    </aside>
  );
}

function Sec({ id, title, alt, children, intro }: { id: string; title: string; alt?: boolean; intro?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`h-${id}`} className={`sec${alt ? " alt" : ""}`}>
      <div className="wrap">
        <div className="head">
          <h2 id={`h-${id}`}>{title}</h2>
          {intro && <p>{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

const breadcrumbSchema = (lang: Lang, crumbs: Page["crumbs"], path: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ href: "/", label: L(lang, "Home", "الرئيسية") }, ...crumbs].map((c, i, all) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.label,
    item: abs(lang, c.href ?? (i === all.length - 1 ? path : "/")),
  })),
});

const faqSchema = (lang: Lang, items: { q: T; a: T }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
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
    crumbs,
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={NAMES.services[lang]}
          h1={L(lang, "Everything you need to grow, in one place", "كل ما تحتاجونه للنمو في مكان واحد")}
          lead={L(
            lang,
            "Each service has its own page explaining the problem it solves, how we work and the related results. Paid ads and tracking are our core.",
            "لكل خدمة صفحة تشرح المشكلة التي تحلها وطريقة عملنا والنتائج المرتبطة بها. الإعلانات المدفوعة والتتبع هما جوهر عملنا.",
          )}
        >
          <Actions lang={lang} />
        </PageHead>
        <section className="sec">
          <div className="wrap narrow">
            <Prose lang={lang} sections={SERVICES_HUB.intro} />
          </div>
        </section>
        <section className="sec alt">
          <div className="wrap">
            <div className="svcs all">
              {SERVICES.map((s) => (
                <ServiceCard key={s.slug} lang={lang} s={s} extra={SERVICES_HUB.items[s.slug]} />
              ))}
            </div>
          </div>
        </section>
        <Sec id="ind" title={L(lang, "Industries we serve", "القطاعات التي نخدمها")}>
          <div className="inds">
            {INDUSTRIES.map((i) => (
              <IndustryCard key={i.slug} lang={lang} slug={i.slug} />
            ))}
          </div>
        </Sec>
      </>
    ),
  };
}

function servicePage(lang: Lang, s: Service): Page {
  const crumbs = [{ href: "/services", label: NAMES.services[lang] }, { label: s.name[lang] }];
  const c = s.caseSlug ? findCase(s.caseSlug) : undefined;
  const depth = SERVICE_DEPTH[s.slug];
  const faq = depth?.faq ?? FAQ.slice(0, 5);
  const path = `/services/${s.slug}`;
  return {
    title: s.meta.title[lang],
    description: s.meta.description[lang],
    crumbs,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: s.h1[lang],
        serviceType: s.name[lang],
        description: s.meta.description[lang],
        url: abs(lang, path),
        provider: ORG,
        areaServed: { "@type": "Country", name: "Saudi Arabia" },
        inLanguage: lang,
      },
      faqSchema(lang, faq),
    ],
    body: (
      <>
        <PageHead lang={lang} crumbs={crumbs} eyebrow={s.name[lang]} h1={s.h1[lang]} lead={s.lead[lang]}>
          <Actions lang={lang} />
          {s.proof && <p className="phero-proof">{s.proof[lang]}</p>}
        </PageHead>
        <div className="wrap svc-layout">
          <div className="svc-main">
            <section aria-labelledby="h-prob" className="blk">
              <h2 id="h-prob">{L(lang, "The problems this solves", "المشكلات التي نحلها")}</h2>
              <div className="probs">
                {s.problems.map((p) => (
                  <div key={p.t.en}>
                    <h3>{p.t[lang]}</h3>
                    <p>{p.d[lang]}</p>
                  </div>
                ))}
              </div>
            </section>
            <section aria-labelledby="h-for" className="blk">
              <h2 id="h-for">{L(lang, "Who this service is for", "لمن هذه الخدمة")}</h2>
              <ul className="chips">
                {s.industries.map((i) => (
                  <li key={i}>
                    <a href={to(lang, `/industries/${i}`)}>{findIndustry(i)!.name[lang]}</a>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="h-do" className="blk">
              <h2 id="h-do">{L(lang, "What exactly we do", "ماذا نقدم بالتحديد")}</h2>
              {depth ? (
                <ul className="dlv">
                  {depth.deliver.map((d) => (
                    <li key={d.t.en}>
                      <h3>{d.t[lang]}</h3>
                      <p>{d.d[lang]}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="incl">
                  {s.deliver.map((d) => (
                    <li key={d.en}>{d[lang]}</li>
                  ))}
                </ul>
              )}
            </section>
            {depth && <Prose blk lang={lang} sections={depth.sections} />}
            <section aria-labelledby="h-how" className="blk">
              <h2 id="h-how">{L(lang, "How we work", "كيف نعمل")}</h2>
              <ol className="steps">
                {SERVICE_STEPS.map((st, n) => (
                  <li key={st.t.en}>
                    <span className="n">0{n + 1}</span>
                    <h3>{st.t[lang]}</h3>
                    <p>{st.d[lang]}</p>
                  </li>
                ))}
              </ol>
              <p className="more-line">
                <a href={to(lang, "/process")}>{L(lang, "Our methodology in detail", "منهجيتنا بالتفصيل")}</a>
              </p>
            </section>
            {c && (
              <section aria-labelledby="h-case" className="blk">
                <h2 id="h-case">{L(lang, "Related result", "نتيجة مرتبطة")}</h2>
                <div className="cards3 one">
                  <CaseCard lang={lang} c={c} />
                </div>
              </section>
            )}
            <section aria-labelledby="h-faq" className="blk">
              <h2 id="h-faq">{L(lang, "Questions about this service", "أسئلة عن هذه الخدمة")}</h2>
              <Faq lang={lang} items={faq} />
            </section>
            <section aria-labelledby="h-rel" className="blk">
              <h2 id="h-rel">{L(lang, "Works well with", "خدمات مكمّلة")}</h2>
              <div className="svcs three">
                {s.related.map((r) => (
                  <ServiceCard key={r} lang={lang} s={findService(r)!} />
                ))}
              </div>
            </section>
          </div>
          <SideCard lang={lang} />
        </div>
      </>
    ),
  };
}

function workIndex(lang: Lang): Page {
  const crumbs = [{ label: NAMES.work[lang] }];
  return {
    title: L(lang, "Our Work: Verified Client Results | OGP Riyadh", "أعمالنا: نتائج موثقة لعملائنا | OGP الرياض"),
    description: L(
      lang,
      "Case studies with verified numbers: 5.6× ROAS for Tania Water, 5.2× for Ghiras Al-Akhlaq, 10×+ for Drive 7 and 8× order growth for Daleel Store.",
      "دراسات حالة بأرقام موثقة: عائد ×5.6 لمياه تانيا، ×5.2 لغراس الأخلاق، ×10+ لدرايف ٧، ونمو ×8 في طلبات دليل ستور.",
    ),
    crumbs,
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={NAMES.work[lang]}
          h1={L(lang, "Results we are proud of", "نتائج نفخر بها")}
          lead={L(lang, "Every number below is measured against real sales, orders or enrollments. Each one has its own case study.", "كل رقم هنا مقاس بالمبيعات أو الطلبات أو التسجيلات الفعلية، ولكل منها دراسة حالة خاصة.")}
        />
        <section aria-labelledby="h-method" className="sec">
          <div className="wrap narrow method">
            <h2 id="h-method">{L(lang, "How we measure a result", "كيف نقيس النتيجة")}</h2>
            <p>
              {L(
                lang,
                "A result counts only when it is tied to money or to an action that brings money: a sale, an order, an enrollment or a booking. Platform figures such as clicks, impressions or reach are not results on their own, because each ad platform counts in its own favour.",
                "لا نعدّ النتيجة نتيجةً إلا إذا ارتبطت بالمال أو بإجراء يجلبه: عملية بيع، أو طلب، أو تسجيل، أو حجز. أما أرقام المنصات مثل النقرات ومرات الظهور والوصول فليست نتائج بحد ذاتها، لأن كل منصة إعلانية تحسب لصالحها.",
              )}
            </p>
            <p>
              {L(
                lang,
                "So every figure on this page is set against the ad spend that produced it and comes from an independent source: an attribution tool such as Adjust for apps, or the client’s own sales, order and enrollment records. The label under each figure states which source was used, and each case study explains the method in full.",
                "لذلك يُقارَن كل رقم في هذه الصفحة بالإنفاق الإعلاني الذي حققه، ويأتي من مصدر مستقل: أداة إسناد مثل Adjust للتطبيقات، أو سجلات المبيعات والطلبات والتسجيلات لدى العميل نفسه. وتوضح الشارة تحت كل رقم المصدر المستخدم، وتشرح كل دراسة حالة طريقة القياس بالتفصيل.",
              )}
            </p>
            <p>
              {L(
                lang,
                "The label under each figure names what stands behind it: measurement through Adjust, a dedicated enrollment page, results counted across several ad channels together, or growth held month after month rather than a one-off spike.",
                "أما الشارة تحت كل رقم فتسمّي ما يقف خلفه: قياس عبر أداة Adjust، أو صفحة تسجيل مخصصة بُنيت للحملة، أو نتائج محسوبة عبر عدة قنوات إعلانية مجتمعة، أو نمو استمر شهراً بعد شهر وليس قفزة عابرة. وبذلك تعرف قبل قراءة الدراسة كيف تحقق الرقم ومن أين جاء.",
              )}
            </p>
          </div>
        </section>
        <section className="sec alt">
          <div className="wrap">
            <div className="cards3">
              {CASES.map((c) => (
                <CaseCard key={c.slug} lang={lang} c={c} />
              ))}
            </div>
          </div>
        </section>
      </>
    ),
  };
}

function casePage(lang: Lang, c: Case): Page {
  const crumbs = [{ href: "/work", label: NAMES.work[lang] }, { label: c.client[lang] }];
  const ind = findIndustry(c.industry)!;
  return {
    title: c.meta.title[lang],
    description: c.meta.description[lang],
    crumbs,
    body: (
      <>
        <PageHead lang={lang} crumbs={crumbs} eyebrow={L(lang, "Case study", "دراسة حالة")} h1={c.client[lang]} lead={c.goal[lang]}>
          <div className="case-hero">
            <span className="big">
              <bdi dir="ltr">{c.big}</bdi>
            </span>
            <span>{c.metric[lang]}</span>
          </div>
        </PageHead>
        <div className="wrap case-body">
          <dl className="glance">
            <div>
              <dt>{L(lang, "Client", "العميل")}</dt>
              <dd>{c.client[lang]}</dd>
            </div>
            <div>
              <dt>{L(lang, "Industry", "القطاع")}</dt>
              <dd>
                <a href={to(lang, `/industries/${ind.slug}`)}>{ind.name[lang]}</a>
              </dd>
            </div>
            <div>
              <dt>{L(lang, "Services", "الخدمات")}</dt>
              <dd>
                {c.services.map((s, n) => (
                  <span key={s}>
                    {n > 0 && (lang === "ar" ? "، " : ", ")}
                    <a href={to(lang, `/services/${s}`)}>{findService(s)!.name[lang]}</a>
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt>{L(lang, "Result", "النتيجة")}</dt>
              <dd>
                <bdi dir="ltr">{c.big}</bdi> · {c.tag[lang]}
              </dd>
            </div>
          </dl>
          <section aria-labelledby="h-goal" className="blk">
            <h2 id="h-goal">{L(lang, "The goal", "الهدف")}</h2>
            <p>{c.goal[lang]}</p>
          </section>
          <Prose blk lang={lang} sections={CASE_DEPTH[c.slug].sections.slice(0, 2)} />
          <section aria-labelledby="h-did" className="blk">
            <h2 id="h-did">{L(lang, "What we did", "ماذا فعلنا")}</h2>
            <ul className="incl">
              {c.did.map((d) => (
                <li key={d.en}>{d[lang]}</li>
              ))}
            </ul>
          </section>
          <Prose blk lang={lang} sections={CASE_DEPTH[c.slug].sections.slice(2, 3)} />
          <section aria-labelledby="h-res" className="blk">
            <h2 id="h-res">{L(lang, "The result and how it was measured", "النتيجة وطريقة قياسها")}</h2>
            <p className="res-line">
              <b>
                <bdi dir="ltr">{c.big}</bdi>
              </b>{" "}
              {c.metric[lang]}
            </p>
            <p>{c.measured[lang]}</p>
          </section>
          <Prose blk lang={lang} sections={CASE_DEPTH[c.slug].sections.slice(3)} />
          <section aria-labelledby="h-used" className="blk">
            <h2 id="h-used">{L(lang, "Services used", "الخدمات المستخدمة")}</h2>
            <div className="svcs three">
              {c.services.map((s) => (
                <ServiceCard key={s} lang={lang} s={findService(s)!} />
              ))}
            </div>
          </section>
          <p className="more-line">
            <a href={to(lang, "/work")}>{L(lang, "All case studies", "كل دراسات الحالة")}</a>
          </p>
        </div>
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
    crumbs,
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={NAMES.industries[lang]}
          h1={L(lang, "Industries we serve", "القطاعات التي نخدمها")}
          lead={L(lang, "Each industry measures success differently: orders, paying users, enrollments or bookings. We start from yours.", "كل قطاع يقيس النجاح بطريقة مختلفة: طلبات، أو مستخدمون يدفعون، أو تسجيلات، أو حجوزات. ونحن نبدأ من مقياسك أنت.")}
        />
        <section className="sec">
          <div className="wrap narrow">
            <Prose lang={lang} sections={INDUSTRIES_HUB.intro} />
          </div>
        </section>
        <section className="sec alt">
          <div className="wrap">
            <div className="inds">
              {INDUSTRIES.map((i) => (
                <IndustryCard key={i.slug} lang={lang} slug={i.slug} extra={INDUSTRIES_HUB.items[i.slug]} />
              ))}
            </div>
          </div>
        </section>
      </>
    ),
  };
}

function industryPage(lang: Lang, slug: string): Page {
  const i = findIndustry(slug)!;
  const crumbs = [{ href: "/industries", label: NAMES.industries[lang] }, { label: i.name[lang] }];
  const cases = CASES.filter((c) => c.industry === i.slug);
  return {
    title: i.meta.title[lang],
    description: i.meta.description[lang],
    crumbs,
    body: (
      <>
        <PageHead lang={lang} crumbs={crumbs} eyebrow={i.name[lang]} h1={i.h1[lang]} lead={i.lead[lang]}>
          <Actions lang={lang} />
        </PageHead>
        <Sec id="needs" title={L(lang, "What matters in this industry", "ما الذي يهم في هذا القطاع")}>
          <div className="probs">
            {i.needs.map((n) => (
              <div key={n.t.en}>
                <h3>{n.t[lang]}</h3>
                <p>{n.d[lang]}</p>
              </div>
            ))}
          </div>
        </Sec>
        <section className="sec">
          <div className="wrap narrow">
            <Prose lang={lang} sections={INDUSTRY_DEPTH[i.slug].sections} />
          </div>
        </section>
        <Sec id="svc" alt title={L(lang, "The services that make the difference", "الخدمات التي تصنع الفرق")}>
          <div className="svcs">
            {i.services.map((s) => (
              <ServiceCard key={s} lang={lang} s={findService(s)!} />
            ))}
          </div>
        </Sec>
        {cases.length > 0 && (
          <Sec id="cases" title={L(lang, "Results in this industry", "نتائج في هذا القطاع")}>
            <div className="cards3">
              {cases.map((c) => (
                <CaseCard key={c.slug} lang={lang} c={c} />
              ))}
            </div>
          </Sec>
        )}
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
    crumbs,
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={L(lang, "Our methodology", "منهجيتنا")}
          h1={L(lang, "How we work, from the first call to the reports", "كيف نعمل، من الاتصال الأول حتى التقارير")}
          lead={L(lang, "A continuous workflow that cuts wasted spend and raises the return on your investment, with measurement before spending.", "دورة عمل مستمرة تقلل الهدر المالي وترفع كفاءة الاستثمار، والقياس فيها يسبق الإنفاق.")}
        >
          <Actions lang={lang} />
        </PageHead>
        <Sec id="start" title={L(lang, "How we start", "كيف نبدأ")}>
          <ol className="steps">
            {PROCESS_START.map((s, n) => (
              <li key={s.t.en}>
                <span className="n">0{n + 1}</span>
                <h3>{s.t[lang]}</h3>
                <p>{s.d[lang]}</p>
              </li>
            ))}
          </ol>
        </Sec>
        <Sec id="cycle" alt title={L(lang, "The performance growth cycle", "دورة نمو الأداء")} intro={L(lang, "Once we start, the work runs in a cycle that repeats every period.", "بعد البدء، يسير العمل في دورة تتكرر كل فترة.")}>
          <ol className="steps">
            {PROCESS_CYCLE.map((s, n) => (
              <li key={s.t.en}>
                <span className="n">0{n + 1}</span>
                <h3>{s.t[lang]}</h3>
                <p>{s.d[lang]}</p>
              </li>
            ))}
          </ol>
        </Sec>
        <section className="sec">
          <div className="wrap narrow">
            <Prose lang={lang} sections={PROCESS_SECTIONS} />
          </div>
        </section>
        <Sec id="reports" alt title={L(lang, "What every report shows", "ماذا يتضمن كل تقرير")}>
          <ul className="incl two-col">
            {REPORT_HAS.map((r) => (
              <li key={r.en}>{r[lang]}</li>
            ))}
          </ul>
          <p className="more-line">
            <a href={to(lang, "/engagement")}>{L(lang, "Engagement levels and what each includes", "مستويات العمل وما يشمله كل مستوى")}</a>
          </p>
          <p className="more-line">
            <a href={to(lang, "/faq")}>{L(lang, "Questions about pricing, timing and contracts", "أسئلة عن التسعير والمدة والعقود")}</a>
          </p>
        </Sec>
      </>
    ),
  };
}

const WHY: { t: T; d: T }[] = [
  { t: { en: "Data-led", ar: "القيادة بالبيانات" }, d: { en: "Decisions built on precise data, to lower acquisition cost and raise ROAS.", ar: "قراراتنا مبنية على تحليل البيانات لتقليل تكلفة الاستحواذ ورفع العائد الاستثماري." } },
  { t: { en: "Deep expertise", ar: "أثر حقيقي بخبرة عميقة" }, d: { en: "More than 8 years in tracking engineering and performance analytics.", ar: "خبرة تزيد عن 8 أعوام في هندسة التتبع وتحليلات الأداء." } },
  { t: { en: "Saudi market knowledge", ar: "فهم دقيق للسوق المحلي" }, d: { en: "Local consumer behavior, so your budget reaches the right audience.", ar: "معرفة متجذرة بالسوق السعودي لتوجيه ميزانيتك للجمهور الصحيح." } },
  { t: { en: "Full transparency", ar: "الشفافية التامة" }, d: { en: "Clear, continuous visibility into operations, spend and results.", ar: "رؤية واضحة ومستمرة للعمليات والميزانيات والنتائج." } },
];

function aboutPage(lang: Lang): Page {
  const crumbs = [{ label: L(lang, "About us", "من نحن") }];
  return {
    title: L(lang, "About OGP: Digital Performance Agency in Riyadh", "من نحن: OGP وكالة أداء رقمي في الرياض"),
    description: L(
      lang,
      "Online Growth Partner (OGP) is a Riyadh performance marketing agency: Google Partner, certified Adjust partner, 50+ brands and SAR 7M+ in managed ad budgets.",
      "أونلاين جروث بارتنر (OGP) وكالة تسويق بالأداء في الرياض: شريك قوقل، شريك Adjust معتمد، أكثر من 50 علامة تجارية و7 ملايين ريال من الميزانيات المُدارة.",
    ),
    crumbs,
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={L(lang, "About us", "من نحن")}
          h1={L(lang, "Online Growth Partner: we translate numbers into real growth", "أونلاين جروث بارتنر: نترجم الأرقام إلى نمو حقيقي")}
          lead={L(
            lang,
            "OGP is a digital performance agency in Riyadh specializing in growth engineering and data-driven marketing for businesses in Saudi Arabia and the Gulf.",
            "OGP وكالة أداء رقمي في الرياض، متخصصة في هندسة النمو والتسويق الموجه بالبيانات للشركات في السعودية والخليج.",
          )}
        >
          <div className="trust about-stats">
            <div className="stat">
              <b>
                <bdi dir="ltr">8+</bdi>
              </b>
              {L(lang, "years of growth with data", "أعوام من الخبرة في تحقيق النمو بالبيانات")}
            </div>
            <div className="stat">
              <b>
                <bdi dir="ltr">7M+</bdi>
              </b>
              {L(lang, "SAR in ad budgets managed", "ريال من الميزانيات الإعلانية التي أدرناها")}
            </div>
            <div className="stat">
              <b>
                <bdi dir="ltr">50+</bdi>
              </b>
              {L(lang, "brands that trust us", "علامة تجارية وثقت فينا")}
            </div>
          </div>
        </PageHead>
        <section aria-labelledby="h-founder" className="sec">
          <div className="wrap">
            <div className="founder">
              <img
                alt={L(lang, "Omar Waheeb Al-Bakree, Co-Founder & CEO", "عمر وهيب البكري، شريك مؤسس ورئيس تنفيذي")}
                height={420}
                width={280}
                loading="lazy"
                decoding="async"
                src="/_next/image?url=%2Fimg%2F70d46fca50.jpg&w=320&q=75"
                srcSet="/_next/image?url=%2Fimg%2F70d46fca50.jpg&w=320&q=75 1x, /_next/image?url=%2Fimg%2F70d46fca50.jpg&w=640&q=75 2x"
              />
              <div>
                <span className="eyebrow" id="h-founder">
                  {L(lang, "Co-Founder & CEO", "شريك مؤسس ورئيس تنفيذي")}
                </span>
                <blockquote>
                  {L(
                    lang,
                    "At OGP, we believe our clients’ success is our success. That is why we work alongside them to build success stories that show in the numbers, and we take pride in contributing to the lasting growth of their businesses.",
                    "نؤمن في OGP أن نجاح عملائنا هو نجاحنا. لذلك نعمل معهم على بناء قصص نجاح تتجلى في الأرقام، ونسهم بكل اعتزاز في نمو أعمالهم واستمراره.",
                  )}
                </blockquote>
                <div className="nm">{L(lang, "Omar Waheeb Al-Bakree", "عمر وهيب البكري")}</div>
                <div className="tt">{L(lang, "Co-Founder & CEO", "شريك مؤسس ورئيس تنفيذي")}</div>
              </div>
            </div>
          </div>
        </section>
        <section className="sec alt">
          <div className="wrap narrow">
            <Prose lang={lang} sections={ABOUT_SECTIONS} />
          </div>
        </section>
        <Sec id="why" title={L(lang, "What we stand for", "ما الذي يميزنا")}>
          <div className="why">
            {WHY.map((w) => (
              <div key={w.t.en}>
                <h3>{w.t[lang]}</h3>
                <p>{w.d[lang]}</p>
              </div>
            ))}
          </div>
        </Sec>
        <Sec id="partners" alt title={L(lang, "Partnerships and company details", "الشراكات وبيانات الشركة")}>
          <dl className="glance">
            <div>
              <dt>{L(lang, "Partnerships", "الشراكات")}</dt>
              <dd>{L(lang, "Google Partner (Google Ads) · Adjust Certified Solutions Partner", "شريك قوقل المعتمد (إعلانات قوقل) · شريك حلول Adjust المعتمد")}</dd>
            </div>
            <div>
              <dt>{L(lang, "Legal name", "الاسم القانوني")}</dt>
              <dd>{L(lang, "Online Growth Partner Co. (OGP)", "شركة أونلاين جروث بارتنر أو جي بي")}</dd>
            </div>
            <div>
              <dt>{L(lang, "Unified National Number", "الرقم الوطني الموحد")}</dt>
              <dd>
                <span className="cr-number" translate="no">
                  7034236914
                </span>
              </dd>
            </div>
            <div>
              <dt>{L(lang, "Office", "المكتب")}</dt>
              <dd>{L(lang, "Riyadh, Saudi Arabia", "الرياض، المملكة العربية السعودية")}</dd>
            </div>
          </dl>
          <p className="more-line">
            <a href={to(lang, "/work")}>{L(lang, "See our clients’ results", "شاهد نتائج عملائنا")}</a>
          </p>
        </Sec>
      </>
    ),
  };
}

const Tick = ({ v, lang }: { v: boolean | T; lang: Lang }) =>
  typeof v === "object" ? (
    <span className="eng-txt">{v[lang]}</span>
  ) : v ? (
    <span className="eng-yes" aria-label={L(lang, "Included", "مشمول")} role="img" />
  ) : (
    <span className="eng-no" aria-label={L(lang, "Not included", "غير مشمول")} role="img" />
  );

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
    crumbs,
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={L(lang, "Engagement levels", "مستويات العمل")}
          h1={L(lang, "Three engagement levels, one way of measuring", "ثلاثة مستويات للعمل، وطريقة قياس واحدة")}
          lead={L(
            lang,
            "Pick the scope that fits your stage. We don't publish prices because they depend on the platforms, markets and work involved: after the free audit you get a written plan and price.",
            "اختر النطاق الذي يناسب مرحلتك. لا ننشر الأسعار لأنها تعتمد على المنصات والأسواق وحجم العمل: بعد التحليل المجاني تصلك خطة وتسعير مكتوبان.",
          )}
        >
          <Actions lang={lang} />
        </PageHead>
        <section aria-labelledby="h-levels" className="sec">
          <div className="wrap">
            <h2 className="vh" id="h-levels">
              {L(lang, "What each level includes", "ماذا يشمل كل مستوى")}
            </h2>
            <div className="eng-scroll">
              <table className="eng">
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
                  <tr className="eng-spend">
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
                        <a className="btn sm" data-cta={`engagement-${l.key}`} href="#contact">
                          {L(lang, `Request ${l.name.en}`, `اطلب مستوى ${l.name.ar}`)}
                        </a>
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="eng-cards">
              {LEVELS.map((l, n) => (
                <article className="eng-card" key={l.key}>
                  <h3>{l.name[lang]}</h3>
                  <p>{l.for[lang]}</p>
                  <ul className="incl">
                    {ROWS.filter((r) => r.cells[n] !== false).map((r) => {
                      const c = r.cells[n];
                      return <li key={r.t.en}>{typeof c === "object" ? `${r.t[lang]}: ${c[lang]}` : r.t[lang]}</li>;
                    })}
                  </ul>
                  <p className="eng-min">
                    <b>{L(lang, "Minimum monthly ad spend", "الحد الأدنى للإنفاق الإعلاني الشهري")}:</b> {spend(n)}
                  </p>
                  <a className="btn" data-cta={`engagement-${l.key}`} href="#contact">
                    {L(lang, `Request ${l.name.en}`, `اطلب مستوى ${l.name.ar}`)}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>
        <Sec id="choose" alt title={L(lang, "How the level is chosen", "كيف يُختار المستوى")}>
          <div className="method eng-note">
            <p>
              {L(
                lang,
                "Every level starts with the same two things: a free audit of your accounts, site and tracking, and conversion tracking set up before any money is spent. The difference is how many channels we run and how much of the path from ad to sale we take on.",
                "يبدأ كل مستوى بالأمرين نفسيهما: تحليل مجاني لحساباتك وموقعك والتتبع، وإعداد تتبع التحويلات قبل إنفاق أي مبلغ. والفرق هو عدد القنوات التي نديرها، وحجم ما نتولاه من الطريق بين الإعلان وعملية البيع.",
              )}
            </p>
            <p>
              {L(
                lang,
                "In the audit we tell you which level fits your budget and goals, and whether your current ad spend is enough to reach them. You can move to another level later as results come in.",
                "في التحليل نخبرك أي مستوى يناسب ميزانيتك وأهدافك، وهل إنفاقك الإعلاني الحالي كافٍ لتحقيقها. ويمكنك الانتقال إلى مستوى آخر لاحقاً مع ظهور النتائج.",
              )}
            </p>
          </div>
          <p className="more-line">
            <a href={to(lang, "/faq")}>{L(lang, "Questions about pricing, timing and contracts", "أسئلة عن التسعير والمدة والعقود")}</a>
          </p>
        </Sec>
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
    crumbs,
    schema: [faqSchema(lang, FAQ)],
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={L(lang, "FAQ", "الأسئلة الشائعة")}
          h1={L(lang, "Frequently asked questions", "الأسئلة الشائعة")}
          lead={L(lang, "Price, timing, reports and contracts: the questions clients ask before they start.", "التسعير والمدة والتقارير والعقود: الأسئلة التي يطرحها العملاء قبل البدء.")}
        />
        <section className="sec">
          <div className="wrap narrow">
            <Faq lang={lang} items={FAQ} />
            <p className="more-line">
              <a href={to(lang, "/engagement")}>{L(lang, "What each engagement level includes, and the minimum ad spend", "ماذا يشمل كل مستوى من مستويات العمل، والحد الأدنى للإنفاق الإعلاني")}</a>
            </p>
          </div>
        </section>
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
    crumbs,
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={L(lang, "Free audit", "التحليل المجاني")}
          h1={L(lang, "A free audit of your ads and tracking", "تحليل مجاني لإعلاناتك والتتبع لديك")}
          lead={L(lang, "Find out where your ad budget is leaking and where your biggest growth opportunities are, before you spend another riyal.", "اعرف أين تتسرب ميزانيتك الإعلانية وأين تكمن أكبر فرص النمو، قبل أن تنفق ريالاً آخر.")}
        >
          <div className="cta">
            <a className="btn" href="#contact">
              {CTA[lang]}
            </a>
          </div>
        </PageHead>
        <Sec id="steps" title={L(lang, "How it works", "كيف يتم")}>
          <ol className="steps">
            {steps.map((s, n) => (
              <li key={s.t.en}>
                <span className="n">0{n + 1}</span>
                <h3>{s.t[lang]}</h3>
                <p>{s.d[lang]}</p>
              </li>
            ))}
          </ol>
        </Sec>
        <Sec id="faq" alt title={L(lang, "Before you ask", "قبل أن تسأل")}>
          <Faq lang={lang} items={[FAQ[0], FAQ[4], FAQ[5]]} />
        </Sec>
      </>
    ),
  };
}

/* ---------- blog ---------- */

const BLOG: T = { en: "Blog", ar: "المدونة" };
const fmtDate = (lang: Lang, iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function PostCard({ lang, a }: { lang: Lang; a: Article }) {
  return (
    <article className="post">
      <span className="post-cat">{findCategory(a.category)!.name[lang]}</span>
      <h3>
        <a className="stretch" href={to(lang, `/blog/${a.slug}`)}>
          {a.title[lang]}
        </a>
      </h3>
      <p>{a.description[lang]}</p>
      <span className="post-meta">
        <time dateTime={a.date}>{fmtDate(lang, a.date)}</time> · {L(lang, `${readMinutes(a, "en")} min read`, `${readMinutes(a, "ar")} دقائق قراءة`)}
      </span>
    </article>
  );
}

function CatStrip({ lang, active }: { lang: Lang; active?: string }) {
  return (
    <nav aria-label={L(lang, "Blog categories", "تصنيفات المدونة")} className="cat-strip">
      <a aria-current={active ? undefined : "page"} href={to(lang, "/blog")}>
        {L(lang, "All articles", "كل المقالات")}
      </a>
      {BLOG_CATEGORIES.map((c) => (
        <a aria-current={active === c.slug ? "page" : undefined} href={to(lang, `/blog/category/${c.slug}`)} key={c.slug}>
          {c.name[lang]} <span className="n">{inCategory(c.slug).length}</span>
        </a>
      ))}
    </nav>
  );
}

function blogIndex(lang: Lang, cat?: string): Page {
  const c = cat ? findCategory(cat)! : undefined;
  const crumbs = c ? [{ href: "/blog", label: BLOG[lang] }, { label: c.name[lang] }] : [{ label: BLOG[lang] }];
  const list = c ? inCategory(c.slug) : ARTICLES;
  return {
    title: c
      ? `${c.name[lang]} | ${L(lang, "OGP Blog", "مدونة OGP")}`
      : L(lang, "Performance Marketing Blog for Saudi Businesses | OGP", "مدونة التسويق بالأداء للشركات السعودية | OGP"),
    description: c
      ? c.description[lang]
      : L(
          lang,
          "Practical articles on paid ads, conversion tracking, conversion rate and SEO for businesses in Saudi Arabia, written by the OGP team in Riyadh.",
          "مقالات عملية عن الإعلانات المدفوعة وتتبع التحويلات ومعدل التحويل وتحسين محركات البحث للشركات في السعودية، يكتبها فريق OGP في الرياض.",
        ),
    crumbs,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": c ? "CollectionPage" : "Blog",
        name: c ? c.name[lang] : L(lang, "OGP Blog", "مدونة OGP"),
        url: abs(lang, c ? `/blog/category/${c.slug}` : "/blog"),
        inLanguage: lang,
        publisher: ORG,
      },
    ],
    body: (
      <>
        <PageHead
          lang={lang}
          crumbs={crumbs}
          eyebrow={BLOG[lang]}
          h1={c ? c.name[lang] : L(lang, "Performance marketing, explained with numbers", "التسويق بالأداء، مشروحاً بالأرقام")}
          lead={
            c
              ? c.description[lang]
              : L(
                  lang,
                  "How to plan ad budgets, track every sale and turn more visitors into customers. Written for businesses in Saudi Arabia and the Gulf.",
                  "كيف تخطط ميزانيتك الإعلانية وتتتبع كل عملية بيع وتحوّل عدداً أكبر من الزوار إلى عملاء. مكتوبة للشركات في السعودية والخليج.",
                )
          }
        />
        <section className="sec">
          <div className="wrap">
            <CatStrip active={c?.slug} lang={lang} />
            <div className="posts">
              {list.map((a) => (
                <PostCard a={a} key={a.slug} lang={lang} />
              ))}
            </div>
            {c && (
              <p className="more-line">
                <a href={to(lang, `/services/${c.service}`)}>{findService(c.service)!.h1[lang]}</a>
              </p>
            )}
          </div>
        </section>
      </>
    ),
  };
}

function articlePage(lang: Lang, a: Article): Page {
  const c = findCategory(a.category)!;
  const crumbs = [
    { href: "/blog", label: BLOG[lang] },
    { href: `/blog/category/${c.slug}`, label: c.name[lang] },
    { label: a.title[lang] },
  ];
  const path = `/blog/${a.slug}`;
  const more = inCategory(c.slug).filter((x) => x.slug !== a.slug).concat(ARTICLES.filter((x) => x.category !== c.slug)).slice(0, 3);
  return {
    title: `${a.metaTitle[lang]} | OGP`,
    description: a.description[lang],
    crumbs,
    schema: [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: a.title[lang],
        description: a.description[lang],
        datePublished: a.date,
        dateModified: a.date,
        inLanguage: lang,
        url: abs(lang, path),
        mainEntityOfPage: abs(lang, path),
        author: ORG,
        publisher: ORG,
        articleSection: c.name[lang],
      },
    ],
    body: (
      <>
        <PageHead lang={lang} crumbs={crumbs} eyebrow={c.name[lang]} h1={a.title[lang]} lead={a.lead[lang]}>
          <p className="post-meta">
            <time dateTime={a.date}>{fmtDate(lang, a.date)}</time> · {L(lang, `${readMinutes(a, "en")} min read`, `${readMinutes(a, "ar")} دقائق قراءة`)}
          </p>
        </PageHead>
        <div className="wrap svc-layout">
          <div className="svc-main article">
            <Prose blk lang={lang} sections={a.sections} />
            <section className="blk closing">
              <p>{a.closing.text[lang]}</p>
              <p className="more-line">
                <a href={to(lang, `/services/${a.closing.service}`)}>{a.closing.anchor[lang]}</a>
              </p>
            </section>
            {more.length > 0 && (
              <section aria-labelledby="h-more" className="blk">
                <h2 id="h-more">{L(lang, "Keep reading", "اقرأ أيضاً")}</h2>
                <div className="posts">
                  {more.map((x) => (
                    <PostCard a={x} key={x.slug} lang={lang} />
                  ))}
                </div>
              </section>
            )}
          </div>
          <SideCard lang={lang} />
        </div>
      </>
    ),
  };
}

/* ---------- routing ---------- */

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
  "/blog",
  ...BLOG_CATEGORIES.map((c) => `/blog/category/${c.slug}`),
  ...ARTICLES.map((a) => `/blog/${a.slug}`),
];

function resolve(lang: Lang, path: string): Page | null {
  const [a, b, extra, more] = path.split("/").filter(Boolean);
  if (a === "blog") {
    if (!b) return blogIndex(lang);
    if (b === "category") return extra && !more && findCategory(extra) ? blogIndex(lang, extra) : null;
    return !extra && findArticle(b) ? articlePage(lang, findArticle(b)!) : null;
  }
  if (extra) return null;
  if (a === "services") return b ? (findService(b) ? servicePage(lang, findService(b)!) : null) : servicesIndex(lang);
  if (a === "work") return b ? (findCase(b) ? casePage(lang, findCase(b)!) : null) : workIndex(lang);
  if (a === "industries") return b ? (findIndustry(b) ? industryPage(lang, b) : null) : industriesIndex(lang);
  if (b) return null;
  if (a === "process") return processPage(lang);
  if (a === "engagement") return engagementPage(lang);
  if (a === "about") return aboutPage(lang);
  if (a === "faq") return faqPage(lang);
  if (a === "free-audit") return freeAuditPage(lang);
  return null;
}

export const pathFromSlug = (slug: string[] | undefined) => `/${(slug ?? []).join("/")}`;

export function innerMetadata(lang: Lang, path: string): Metadata {
  const p = resolve(lang, path);
  if (!p) return {};
  const m = META[path];
  return pageMetadata({
    lang,
    title: m?.title?.[lang] ?? p.title,
    description: m?.description[lang] ?? p.description,
    paths: { ar: to("ar", path), en: to("en", path) },
  });
}

export function InnerPage({ lang, path }: { lang: Lang; path: string }) {
  const p = resolve(lang, path);
  if (!p) return null;
  const isAudit = path === "/free-audit";
  return (
    <Frame lang={lang} path={path}>
      {[breadcrumbSchema(lang, p.crumbs, path), ...(p.schema ?? [])].map((s, n) => (
        <JsonLd key={n} data={s} />
      ))}
      <main id="top">
        {p.body}
        <AuditBand
          lang={lang}
          title={isAudit ? L(lang, "Request your free audit", "اطلب تحليلك المجاني") : undefined}
          lead={isAudit ? L(lang, "Four short fields. We reply within one business day.", "أربعة حقول قصيرة. نرد خلال يوم عمل واحد.") : undefined}
        />
      </main>
    </Frame>
  );
}

export const exists = (path: string) => INNER_PATHS.includes(path);
