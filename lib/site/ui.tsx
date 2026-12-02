// Shared page frame and building blocks: header with dropdowns, mobile menu, footer,
// bottom action bar, breadcrumbs and the free-audit form. Markup and class names match
// app/body.html so the homepage and the inner pages share app/site.css and public/site.js.
import Script from "next/script";
import { SPRITE } from "./sprite";
import { SERVICES, INDUSTRIES, type T } from "./data";
import type { Lang } from "../localize";

export const WA = "https://wa.me/966579294514";
export const TEL = "+966579294514";
export const TEL_SHOWN = "+966 57 929 4514";
/** Riyadh office on Google Maps. Replace with the Google Business Profile share link once OGP sends it. */
export const MAPS = "https://www.google.com/maps/search/?api=1&query=Online%20Growth%20Partner%20OGP%20Riyadh";

/** Path in the given language: "/services" → "/en/services" for English. */
export const to = (lang: Lang, path: string) => (lang === "ar" ? path : path === "/" ? "/en" : `/en${path}`);
export const tr = (lang: Lang, t: T) => t[lang];
const L = (lang: Lang, en: string, ar: string) => (lang === "ar" ? ar : en);

export const CTA: T = { en: "Get your free audit", ar: "اطلب تحليلك المجاني" };

function Caret() {
  return <span className="caret" aria-hidden="true" />;
}

function Header({ lang, path }: { lang: Lang; path: string }) {
  const other: Lang = lang === "ar" ? "en" : "ar";
  return (
    <header className="nav">
      <div className="wrap">
        <a aria-label="OGP, Online Growth Partner" href={to(lang, "/")}>
          <svg aria-hidden="true" className="lg" role="img">
            <use href="#ogp" />
          </svg>
        </a>
        <nav aria-label={L(lang, "Main", "الرئيسية")} className="links">
          <div className="dd">
            <a href={to(lang, "/services")}>
              {L(lang, "Services", "خدماتنا")}
              <Caret />
            </a>
            <div className="dd-menu">
              {SERVICES.map((s) => (
                <a key={s.slug} href={to(lang, `/services/${s.slug}`)}>
                  {s.name[lang]}
                </a>
              ))}
              <a className="dd-all" href={to(lang, "/services")}>
                {L(lang, "View all services", "عرض كل الخدمات")}
              </a>
            </div>
          </div>
          <a href={to(lang, "/work")}>{L(lang, "Our work", "أعمالنا")}</a>
          <div className="dd">
            <a href={to(lang, "/industries")}>
              {L(lang, "Industries", "القطاعات")}
              <Caret />
            </a>
            <div className="dd-menu">
              {INDUSTRIES.map((i) => (
                <a key={i.slug} href={to(lang, `/industries/${i.slug}`)}>
                  {i.name[lang]}
                </a>
              ))}
              <a className="dd-all" href={to(lang, "/industries")}>
                {L(lang, "All industries", "كل القطاعات")}
              </a>
            </div>
          </div>
          <a href={to(lang, "/process")}>{L(lang, "Our methodology", "منهجيتنا")}</a>
          <a href={to(lang, "/engagement")}>{L(lang, "Engagement", "مستويات العمل")}</a>
          <a href={to(lang, "/about")}>{L(lang, "About us", "من نحن")}</a>
        </nav>
        <span className="sp" />
        <a className="lang" href={to(other, path)} hrefLang={other} lang={other}>
          {other === "ar" ? "العربية" : "EN"}
        </a>
        <a className="wa" href={WA} rel="noopener" target="_blank">
          {L(lang, "WhatsApp", "واتساب")}
        </a>
        <a className="btn sm" href="#contact">
          {CTA[lang]}
        </a>
        <button aria-controls="mnav" aria-expanded="false" className="menu-btn" id="menu-btn" type="button">
          <span className="bars" aria-hidden="true" />
          {L(lang, "Menu", "القائمة")}
        </button>
      </div>
      <div className="mnav" hidden id="mnav">
        <nav aria-label={L(lang, "Mobile", "قائمة الجوال")} className="wrap">
          <details>
            <summary>{L(lang, "Services", "خدماتنا")}</summary>
            <div className="sub">
              {SERVICES.map((s) => (
                <a key={s.slug} href={to(lang, `/services/${s.slug}`)}>
                  {s.name[lang]}
                </a>
              ))}
              <a className="dd-all" href={to(lang, "/services")}>
                {L(lang, "View all services", "عرض كل الخدمات")}
              </a>
            </div>
          </details>
          <a href={to(lang, "/work")}>{L(lang, "Our work", "أعمالنا")}</a>
          <details>
            <summary>{L(lang, "Industries", "القطاعات")}</summary>
            <div className="sub">
              {INDUSTRIES.map((i) => (
                <a key={i.slug} href={to(lang, `/industries/${i.slug}`)}>
                  {i.name[lang]}
                </a>
              ))}
            </div>
          </details>
          <a href={to(lang, "/process")}>{L(lang, "Our methodology", "منهجيتنا")}</a>
          <a href={to(lang, "/engagement")}>{L(lang, "Engagement levels", "مستويات العمل")}</a>
          <a href={to(lang, "/about")}>{L(lang, "About us", "من نحن")}</a>
          <a href={to(lang, "/faq")}>{L(lang, "FAQ", "الأسئلة الشائعة")}</a>
          <div className="mnav-cta">
            <a className="btn" href="#contact">
              {CTA[lang]}
            </a>
            <a className="btn ghost" href={WA} rel="noopener" target="_blank">
              {L(lang, "WhatsApp", "واتساب")}
            </a>
          </div>
          <a className="mnav-lang" href={to(other, path)} hrefLang={other} lang={other}>
            {other === "ar" ? "العربية" : "English"}
          </a>
          <p className="mnav-meta">
            {L(lang, "Riyadh, Saudi Arabia", "الرياض، المملكة العربية السعودية")} ·{" "}
            <a href={`tel:${TEL}`}>
              <bdi dir="ltr">{TEL_SHOWN}</bdi>
            </a>
          </p>
        </nav>
      </div>
    </header>
  );
}

function Footer({ lang }: { lang: Lang }) {
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="wrap">
        <div className="fcols">
          <div className="brand">
            <svg aria-hidden="true" className="lg">
              <use href="#ogp" />
            </svg>
            <span>Online Growth Partner</span>
            <p>
              {L(
                lang,
                "A performance marketing agency in Riyadh: paid ads, conversion tracking and conversion rate optimization for businesses in Saudi Arabia and the Gulf. Google Partner and certified Adjust partner.",
                "وكالة تسويق بالأداء في الرياض: إعلانات مدفوعة وتتبع للتحويلات وتحسين لمعدل التحويل للشركات في السعودية والخليج. شريك قوقل وشريك Adjust معتمد.",
              )}
            </p>
          </div>
          <nav aria-label={L(lang, "Services", "خدماتنا")}>
            <b>{L(lang, "Services", "خدماتنا")}</b>
            {SERVICES.map((s) => (
              <a key={s.slug} href={to(lang, `/services/${s.slug}`)}>
                {s.name[lang]}
              </a>
            ))}
          </nav>
          <nav aria-label={L(lang, "Company", "الشركة")}>
            <b>{L(lang, "Company", "الشركة")}</b>
            <a href={to(lang, "/work")}>{L(lang, "Our work", "أعمالنا")}</a>
            <a href={to(lang, "/industries")}>{L(lang, "Industries", "القطاعات")}</a>
            <a href={to(lang, "/process")}>{L(lang, "Our methodology", "منهجيتنا")}</a>
            <a href={to(lang, "/engagement")}>{L(lang, "Engagement levels", "مستويات العمل")}</a>
            <a href={to(lang, "/about")}>{L(lang, "About us", "من نحن")}</a>
            <a href={to(lang, "/faq")}>{L(lang, "FAQ", "الأسئلة الشائعة")}</a>
            <a href={to(lang, "/free-audit")}>{L(lang, "Free audit", "التحليل المجاني")}</a>
            <a href={to(lang, "/privacy")}>{L(lang, "Privacy", "الخصوصية")}</a>
          </nav>
          <div className="fcontact">
            <b>{L(lang, "Contact", "تواصل معنا")}</b>
            <a href={`tel:${TEL}`}>
              <bdi dir="ltr">{TEL_SHOWN}</bdi>
            </a>
            <a href={WA} rel="noopener" target="_blank">
              {L(lang, "WhatsApp", "واتساب")}
            </a>
            <a className="em" data-d="ogpdigital.com" data-u="info" href="#contact">
              info [at] ogpdigital.com
            </a>
            <span>{L(lang, "Riyadh, Saudi Arabia", "الرياض، المملكة العربية السعودية")}</span>
          </div>
        </div>
        <p className="copy">
          © 2023–<span className="yr">{year}</span>{" "}
          {L(lang, "Online Growth Partner Co. (OGP). All rights reserved.", "شركة أونلاين جروث بارتنر أو جي بي، جميع الحقوق محفوظة.")}{" "}
          <span className="cr">
            {L(lang, "Unified National Number:", "الرقم الوطني الموحد:")}{" "}
            <span className="cr-number" translate="no">
              7034236914
            </span>
          </span>
        </p>
      </div>
    </footer>
  );
}

/** <div id="app"> with header, footer, the phone action bar and site.js around the page content. */
export function Frame({ lang, path, children }: { lang: Lang; path: string; children: React.ReactNode }) {
  return (
    <>
      <div className="sprite-box" dangerouslySetInnerHTML={{ __html: SPRITE }} />
      <div dir={lang === "ar" ? "rtl" : "ltr"} id="app" lang={lang}>
        <div className="ubar">
          <div className="wrap">
            <a href={`tel:${TEL}`}>
              <svg aria-hidden="true"><use href="#i-phone" /></svg>
              <bdi dir="ltr">{TEL_SHOWN}</bdi>
            </a>
            <a className="em" data-d="ogpdigital.com" data-u="info" href="#contact">
              <svg aria-hidden="true"><use href="#i-mail" /></svg>
              info [at] ogpdigital.com
            </a>
            <a href={MAPS} rel="noopener" target="_blank">
              <svg aria-hidden="true"><use href="#i-pin" /></svg>
              {L(lang, "Riyadh, Saudi Arabia", "الرياض، المملكة العربية السعودية")}
            </a>
          </div>
        </div>
        <Header lang={lang} path={path} />
        {children}
        <Footer lang={lang} />
        <div className="mbar" id="mbar">
          <a className="btn" href="#contact">
            {CTA[lang]}
          </a>
          <a className="btn wa-btn" href={WA} rel="noopener" target="_blank">
            {L(lang, "WhatsApp", "واتساب")}
          </a>
        </div>
      </div>
      <Script src="/site.js" strategy="afterInteractive" />
    </>
  );
}

export function Crumbs({ lang, items }: { lang: Lang; items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label={L(lang, "Breadcrumb", "مسار التصفح")} className="crumbs">
      <ol>
        <li>
          <a href={to(lang, "/")}>{L(lang, "Home", "الرئيسية")}</a>
        </li>
        {items.map((i) => (
          <li key={i.label}>{i.href ? <a href={to(lang, i.href)}>{i.label}</a> : <span aria-current="page">{i.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function LeadForm({ lang }: { lang: Lang }) {
  return (
    <form id="lead" noValidate>
      <input aria-hidden="true" autoComplete="off" className="vh" name="company" tabIndex={-1} type="text" />
      <label htmlFor="f-name">
        {L(lang, "Name", "الاسم")}
        <input autoComplete="name" id="f-name" name="name" required type="text" />
      </label>
      <label htmlFor="f-phone">
        {L(lang, "Phone or WhatsApp", "الجوال أو واتساب")}
        <input autoComplete="tel" id="f-phone" name="phone" required type="tel" />
      </label>
      <label htmlFor="f-site">
        {L(lang, "Website or store link", "رابط الموقع أو المتجر")}
        <input autoComplete="url" id="f-site" name="site" type="url" />
      </label>
      <label htmlFor="f-need">
        {L(lang, "What do you need?", "ماذا تحتاج؟")}
        <select id="f-need" name="need">
          <option value="ads">{L(lang, "Ads and marketing", "إعلانات وتسويق")}</option>
          <option value="web">{L(lang, "Website or app", "موقع أو تطبيق")}</option>
          <option value="both">{L(lang, "Both", "كلاهما")}</option>
        </select>
      </label>
      <label className="sw consent" htmlFor="f-consent">
        <input id="f-consent" name="consent" required type="checkbox" />
        {lang === "ar" ? (
          <span>
            أوافق على{" "}
            <a href={to(lang, "/privacy")} rel="noopener" target="_blank">
              سياسة الخصوصية
            </a>{" "}
            وعلى التواصل معي بخصوص طلبي.
          </span>
        ) : (
          <span>
            I agree to the{" "}
            <a href={to(lang, "/privacy")} rel="noopener" target="_blank">
              Privacy Policy
            </a>{" "}
            and to being contacted about my request.
          </span>
        )}
      </label>
      <button className="btn" type="submit">
        {CTA[lang]}
      </button>
      <p className="reassure">{L(lang, "We reply within one business day · No commitment", "نرد خلال يوم عمل واحد · بدون أي التزام")}</p>
      <p id="status" role="status" />
    </form>
  );
}

export const AUDIT_COVERS: T[] = [
  { en: "A review of your ad accounts and spend", ar: "مراجعة حساباتك الإعلانية وإنفاقك" },
  { en: "A check of your tracking and measurement", ar: "فحص التتبع والقياس لديك" },
  { en: "An estimate of your biggest growth opportunities", ar: "تقدير لأبرز فرص النمو أمامك" },
];

/** The closing contact band with the form, used at the end of every inner page. */
export function AuditBand({ lang, title, lead }: { lang: Lang; title?: string; lead?: string }) {
  return (
    <section aria-labelledby="h-contact" className="sec band" id="contact">
      <div className="wrap">
        <div className="contact">
          <div>
            <h2 id="h-contact">{title ?? L(lang, "Get your free growth audit", "احصل على تحليل نمو مجاني")}</h2>
            <p className="lead">
              {lead ?? L(lang, "Message us and get a free audit of your tracking and ads.", "راسلونا واحصلوا على تحليل مجاني لتتبعكم وإعلاناتكم.")}
            </p>
            <h3 className="incl-h">{L(lang, "What the free audit covers", "ماذا يشمل التحليل المجاني")}</h3>
            <ul className="incl">
              {AUDIT_COVERS.map((c) => (
                <li key={c.en}>{c[lang]}</li>
              ))}
            </ul>
            <div className="facts">
              <p>
                <b>{L(lang, "Phone", "الهاتف")}</b>{" "}
                <a href={`tel:${TEL}`}>
                  <bdi dir="ltr">{TEL_SHOWN}</bdi>
                </a>
              </p>
              <p>
                <b>{L(lang, "WhatsApp", "واتساب")}</b>{" "}
                <a href={WA} rel="noopener" target="_blank">
                  {L(lang, "Message us on WhatsApp", "راسلنا عبر واتساب")}
                </a>
              </p>
              <p>
                <b>{L(lang, "Office", "المكتب")}</b> {L(lang, "Riyadh, Saudi Arabia", "الرياض، المملكة العربية السعودية")}
              </p>
            </div>
          </div>
          <LeadForm lang={lang} />
        </div>
      </div>
    </section>
  );
}

export function Faq({ lang, items }: { lang: Lang; items: { q: T; a: T }[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q.en}>
          <summary>{f.q[lang]}</summary>
          <p>{f.a[lang]}</p>
        </details>
      ))}
    </div>
  );
}
