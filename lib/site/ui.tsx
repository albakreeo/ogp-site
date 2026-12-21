// Shared page frame: header with dropdowns, mobile menu, footer, WhatsApp button, breadcrumbs and the
// free-audit form. Styles are in app/site.css, behaviour in public/site.js.
import Script from "next/script";
import { SPRITE, type IconName } from "./sprite";
import { SERVICES, INDUSTRIES, type T } from "./data";
import type { Lang } from "../localize";
import { liveSlug } from "../pages/live";
import { publicPath } from "../pages/rules";

export const WA = "https://wa.me/966579294514";
export const TEL = "+966579294514";
export const TEL_SHOWN = "+966 57 929 4514";
/** Riyadh office on Google Maps. Replace with the Google Business Profile share link once OGP sends it. */
export const MAPS = "https://www.google.com/maps/search/?api=1&query=Online%20Growth%20Partner%20OGP%20Riyadh";

/** Live address of a page key in the given language: "/services" → "/en/services" for English, or the URL set in /admin/pages. */
export const to = (lang: Lang, key: string) => publicPath(lang, liveSlug(lang, key));
export const L = (lang: Lang, en: string, ar: string) => (lang === "ar" ? ar : en);

export const CTA: T = { en: "Free audit", ar: "تحليل مجاني" };
const WHATSAPP: T = { en: "WhatsApp", ar: "واتساب" };

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" className={className ? `ic ${className}` : "ic"}>
      <use href={`#i-${name}`} />
    </svg>
  );
}

/** Round badge with an icon (or a step number) at the top of a card. */
export const Chip = ({ name }: { name: IconName }) => (
  <span className="chip">
    <Icon name={name} />
  </span>
);

/** One line of a checklist. */
export const Point = ({ icon = "check", children }: { icon?: IconName; children: React.ReactNode }) => (
  <div className="bl">
    <Icon name={icon} />
    <span>{children}</span>
  </div>
);

/** <img> attributes for a file in public/img served by the Next.js optimizer, `w` CSS pixels wide. */
export const photo = (src: string, w: number) => {
  const url = (x: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${x}&q=75`;
  return { src: url(w), srcSet: `${url(w)} 1x, ${url(w * 2)} 2x`, loading: "lazy", decoding: "async" } as const;
};

export function WhatsAppButton({ lang, ghost, label }: { lang: Lang; ghost?: boolean; label?: string }) {
  return (
    <a className={ghost ? "btn g" : "btn o"} href={WA} rel="noopener" target="_blank">
      {!ghost && <Icon name="wa" />}
      {label ?? WHATSAPP[lang]}
    </a>
  );
}

/* ---------- header and footer ---------- */

const MENU = {
  home: { en: "Home", ar: "الرئيسية" },
  services: { en: "Services", ar: "الخدمات" },
  industries: { en: "Industries", ar: "القطاعات" },
  work: { en: "Our work", ar: "أعمالنا" },
  process: { en: "Methodology", ar: "المنهجية" },
  about: { en: "About us", ar: "من نحن" },
  faq: { en: "FAQ", ar: "الأسئلة" },
  blog: { en: "Blog", ar: "المدونة" },
  contact: { en: "Contact", ar: "تواصل" },
} satisfies Record<string, T>;

function MenuLink({ lang, name }: { lang: Lang; name: keyof typeof MENU }) {
  return <a href={to(lang, name === "home" ? "/" : `/${name}`)}>{MENU[name][lang]}</a>;
}

function Dropdown({ lang, name, items }: { lang: Lang; name: "services" | "industries"; items: { slug: string; name: T }[] }) {
  return (
    <div className="dd">
      <a href={to(lang, `/${name}`)}>
        {MENU[name][lang]} <span aria-hidden="true" />
      </a>
      <div className="menu">
        {items.map((i) => (
          <a href={to(lang, `/${name}/${i.slug}`)} key={i.slug}>
            {i.name[lang]}
          </a>
        ))}
        {name === "services" && (
          <a className="all" href={to(lang, "/services")}>
            {L(lang, "All services", "كل الخدمات")}
          </a>
        )}
      </div>
    </div>
  );
}

function Header({ lang, path, audit, switchKey }: { lang: Lang; path: string; audit: string; switchKey?: string }) {
  const other: Lang = lang === "ar" ? "en" : "ar";
  const switchHref = to(other, switchKey ?? path);
  return (
    <header className="top">
      <div className="wrap hrow">
        <a className="logo" href={to(lang, "/")}>
          <img alt="OGP, Online Growth Partner" height={100} src="/icons/logo-navy.svg" width={942} />
        </a>
        <nav aria-label={L(lang, "Main", "القائمة الرئيسية")} className="dk">
          <MenuLink lang={lang} name="home" />
          <Dropdown items={SERVICES} lang={lang} name="services" />
          <Dropdown items={INDUSTRIES} lang={lang} name="industries" />
          <MenuLink lang={lang} name="work" />
          <MenuLink lang={lang} name="process" />
          <MenuLink lang={lang} name="about" />
          <MenuLink lang={lang} name="faq" />
        </nav>
        <div className="hact">
          <a aria-label={other === "ar" ? "العربية" : "English"} className="btn o lang" href={switchHref} hrefLang={other} lang={other}>
            {other.toUpperCase()}
          </a>
          <a className="btn o" href={WA} rel="noopener" target="_blank">
            {WHATSAPP[lang]}
          </a>
          <a className="btn" href={audit}>
            {CTA[lang]}
          </a>
          <button aria-controls="mnav" aria-expanded="false" aria-label={L(lang, "Menu", "القائمة")} className="burger" id="menu-btn" type="button">
            <Icon name="menu" />
          </button>
        </div>
      </div>
      <nav aria-label={L(lang, "Mobile menu", "قائمة الجوال")} className="mnav" hidden id="mnav">
        <MenuLink lang={lang} name="home" />
        <MenuLink lang={lang} name="services" />
        <div className="sub">
          {SERVICES.slice(0, 4).map((s) => (
            <a href={to(lang, `/services/${s.slug}`)} key={s.slug}>
              {s.name[lang]}
            </a>
          ))}
        </div>
        {(["industries", "work", "process", "about", "faq", "blog", "contact"] as const).map((n) => (
          <MenuLink key={n} lang={lang} name={n} />
        ))}
        <a href={switchHref} hrefLang={other} lang={other}>
          {other === "ar" ? "العربية" : "English"}
        </a>
      </nav>
    </header>
  );
}

function Email({ audit }: { audit: string }) {
  return (
    <a className="em" data-d="ogpdigital.com" data-u="info" href={audit}>
      info [at] ogpdigital.com
    </a>
  );
}

function Footer({ lang, audit }: { lang: Lang; audit: string }) {
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="ftg">
          <div>
            <img alt="OGP, Online Growth Partner" height={100} loading="lazy" src="/icons/logo-white.svg" width={942} />
            <p>{L(lang, "A performance marketing agency in Riyadh. We measure every riyal down to the order.", "وكالة تسويق بالأداء في الرياض. نقيس كل ريال حتى الطلب.")}</p>
          </div>
          <nav aria-labelledby="ft-services">
            <h2 id="ft-services">{MENU.services[lang]}</h2>
            {SERVICES.slice(0, 5).map((s) => (
              <a href={to(lang, `/services/${s.slug}`)} key={s.slug}>
                {s.name[lang]}
              </a>
            ))}
            <a href={to(lang, "/services")}>{L(lang, "All services", "كل الخدمات")}</a>
          </nav>
          <nav aria-labelledby="ft-company">
            <h2 id="ft-company">{L(lang, "Company", "الشركة")}</h2>
            {(["work", "industries", "process", "about", "blog"] as const).map((n) => (
              <MenuLink key={n} lang={lang} name={n} />
            ))}
            <a href={to(lang, "/engagement")}>{L(lang, "Engagement levels", "مستويات العمل")}</a>
          </nav>
          <div>
            <h2>{MENU.contact[lang]}</h2>
            <a href={WA} rel="noopener" target="_blank">
              {WHATSAPP[lang]}
            </a>
            <a href={`tel:${TEL}`}>
              <bdi dir="ltr">{TEL_SHOWN}</bdi>
            </a>
            <Email audit={audit} />
            <a href={MAPS} rel="noopener" target="_blank">
              {L(lang, "Riyadh, Saudi Arabia", "الرياض، المملكة العربية السعودية")}
            </a>
          </div>
        </div>
        <div className="copy">
          <p>
            © 2023–<span className="yr">{new Date().getFullYear()}</span>{" "}
            {L(lang, "Online Growth Partner Co. (OGP). All rights reserved.", "شركة أونلاين جروث بارتنر أو جي بي، جميع الحقوق محفوظة.")}{" "}
            {L(lang, "Unified National Number:", "الرقم الوطني الموحد:")} <span translate="no">7034236914</span>
          </p>
          <p>
            <a href={to(lang, "/privacy")}>{L(lang, "Privacy", "الخصوصية")}</a>
            <a href={to(lang, "/faq")}>{L(lang, "FAQ", "الأسئلة الشائعة")}</a>
            <a href={to(lang, "/free-audit")}>{L(lang, "Free audit", "التحليل المجاني")}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Header, footer, WhatsApp button and site.js around the page. `audit` is where the audit buttons lead: the form on the
 * page, or /free-audit where there is none. `switchKey` is where the language switch leads, when not to `path` itself.
 */
export function Frame({ lang, path, audit = "#contact", switchKey, children }: { lang: Lang; path: string; audit?: string; switchKey?: string; children: React.ReactNode }) {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: SPRITE }} />
      <div dir={lang === "ar" ? "rtl" : "ltr"} id="app" lang={lang}>
        <Header audit={audit} lang={lang} path={path} switchKey={switchKey} />
        <main id="top">{children}</main>
        <Footer audit={audit} lang={lang} />
        <a aria-label={L(lang, "Talk to us on WhatsApp", "تحدث معنا عبر واتساب")} className="wa" href={WA} id="wa" rel="noopener" target="_blank">
          <Icon name="wa" />
          <span>{L(lang, "Talk to us", "تحدث معنا")}</span>
        </a>
      </div>
      <Script src="/site.js" strategy="afterInteractive" />
    </>
  );
}

export function Crumbs({ lang, items, home }: { lang: Lang; items: { href?: string; label: string }[]; home?: string }) {
  return (
    <nav aria-label={L(lang, "Breadcrumb", "مسار التصفح")} className="crumb">
      <ol className="wrap">
        <li>
          <a href={to(lang, "/")}>{home ?? MENU.home[lang]}</a>
        </li>
        {items.map((i) => (
          <li key={i.href ?? i.label}>{i.href ? <a href={to(lang, i.href)}>{i.label}</a> : <span aria-current="page">{i.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

/** The lead form. One per page: public/site.js and /api/lead rely on its ids and field names. */
export function LeadForm({ lang, title }: { lang: Lang; title?: string }) {
  return (
    <form aria-labelledby="h-form" className="f card" id="lead" noValidate>
      <h3 id="h-form">{title ?? L(lang, "Get a free audit", "احصل على تحليل مجاني")}</h3>
      <input aria-hidden="true" autoComplete="off" className="vh" name="company" tabIndex={-1} type="text" />
      <label htmlFor="f-name">
        {L(lang, "Name", "الاسم")}
        <input autoComplete="name" id="f-name" name="name" placeholder={L(lang, "Full name", "الاسم الكامل")} required type="text" />
      </label>
      <label htmlFor="f-phone">
        {L(lang, "Phone or WhatsApp", "الجوال أو واتساب")}
        <input autoComplete="tel" dir="ltr" id="f-phone" name="phone" placeholder="05XXXXXXXX" required type="tel" />
      </label>
      <label htmlFor="f-email">
        {L(lang, "Email (optional)", "البريد الإلكتروني (اختياري)")}
        <input autoComplete="email" dir="ltr" id="f-email" maxLength={200} name="email" placeholder="name@example.com" type="email" />
      </label>
      <label htmlFor="f-site">
        {L(lang, "Website or store link", "رابط الموقع أو المتجر")}
        <input autoComplete="url" dir="ltr" id="f-site" name="site" placeholder="https://" type="url" />
      </label>
      <label htmlFor="f-need">
        {L(lang, "What do you need?", "ماذا تحتاج؟")}
        <select id="f-need" name="need">
          <option value="ads">{L(lang, "Ads and marketing", "إعلانات وتسويق")}</option>
          <option value="web">{L(lang, "Website or app", "موقع أو تطبيق")}</option>
          <option value="both">{L(lang, "Both", "كلاهما")}</option>
        </select>
      </label>
      <label className="consent" htmlFor="f-consent">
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
      <small>{L(lang, "We reply within one business day · No commitment", "نرد خلال يوم عمل واحد · بدون أي التزام")}</small>
      <p id="status" role="status" />
    </form>
  );
}
