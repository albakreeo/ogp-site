// The design's building blocks shared by the homepage and the inner pages: section bands, cards, tables,
// the questions-and-form section and the closing band.
import { CASES, INDUSTRY_ICON, findIndustry, type Case, type Industry, type Service, type T } from "./data";
import { SERVICE_EXTRA } from "./content/extras";
import { TOOLS } from "./content/tools";
import type { QA, Section, Shown, ShownSection } from "./content-types";
import type { Lang } from "../localize";
import type { IconName } from "./sprite";
import { Art, type ArtName } from "./art";
import { PostBody, blobImg } from "../blog/render";
import { CTA, Chip, Icon, L, LeadForm, Point, TEL, TEL_SHOWN, WhatsAppButton, to } from "./ui";

export type BandKind = "dot" | "tint" | "navy";

/** A full-width section: background, two floating shapes, centred title with the green bar. */
export function Band({ id, kind, title, sub, h1, children }: { id: string; kind?: BandKind; title?: string; sub?: string; h1?: boolean; children?: React.ReactNode }) {
  const Title = h1 ? "h1" : "h2";
  return (
    <section aria-labelledby={title ? `h-${id}` : undefined} className={kind ? `s ${kind}` : "s"} id={id}>
      <span className="shape" />
      <span className="shape" />
      <div className="wrap">
        {title && (
          <div className={h1 ? "ttl" : "ttl rv"}>
            <Title id={`h-${id}`}>{title}</Title>
            <i />
            {sub && <p>{sub}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export const AuditButton = ({ lang, label, outline }: { lang: Lang; label?: string; outline?: boolean }) => (
  <a className={outline ? "btn o" : "btn"} href="#contact">
    {label ?? CTA[lang]}
  </a>
);

export const Actions = ({ lang }: { lang: Lang }) => (
  <div className="rowc">
    <AuditButton lang={lang} />
    <WhatsAppButton lang={lang} />
  </div>
);

/** Centred links under a section. */
export const More = ({ lang, links }: { lang: Lang; links: { href: string; label: string }[] }) => (
  <div className="rowc c rv">
    {links.map((l) => (
      <a className="btn o" href={to(lang, l.href)} key={l.href}>
        {l.label}
      </a>
    ))}
  </div>
);

const Arrow = ({ label }: { label: string }) => (
  <span aria-hidden="true" className="more">
    {label} <Icon name="arrow" />
  </span>
);

/* ---------- cards ---------- */

export type Info = { icon: IconName; t: T; d?: T };

export function InfoCards({ lang, items, cols = "g3 m2" }: { lang: Lang; items: Info[]; cols?: string }) {
  return (
    <div className={`grid ${cols}`}>
      {items.map((x) => (
        <div className="card rv" key={x.t.en}>
          <div className="ch">
            <Chip name={x.icon} />
            <h3>{x.t[lang]}</h3>
          </div>
          {x.d && <p>{x.d[lang]}</p>}
        </div>
      ))}
    </div>
  );
}

/** Numbered cards. */
export function Steps({ lang, items, cols = "g4 m2" }: { lang: Lang; items: { t: T; d?: T }[]; cols?: string }) {
  return (
    <ol className={`grid ${cols}`}>
      {items.map((s, n) => (
        <li className="card rv" key={s.t.en}>
          <span className="chip num">{n + 1}</span>
          <h3>{s.t[lang]}</h3>
          {s.d && <p>{s.d[lang]}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Cards that hold one checked or flagged line each. */
export function PointCards({ lang, items, icon, cols }: { lang: Lang; items: T[]; icon?: IconName; cols: string }) {
  return (
    <ul className={`grid ${cols}`}>
      {items.map((x) => (
        <li className="card rv" key={x.en}>
          <Point icon={icon}>{x[lang]}</Point>
        </li>
      ))}
    </ul>
  );
}

export function ServiceCard({ lang, s, extra, highlight }: { lang: Lang; s: Service; extra?: T; highlight?: boolean }) {
  return (
    <article className={`card rv${highlight ? " hl" : ""}`}>
      <div className="ch">
        <Chip name={s.icon} />
        <h3>
          <a className="stretch" href={to(lang, `/services/${s.slug}`)}>
            {s.name[lang]}
          </a>
        </h3>
      </div>
      <p>{s.short[lang]}</p>
      {extra && <p>{extra[lang]}</p>}
      {SERVICE_EXTRA[s.slug].points.map((p) => (
        <Point key={p.en}>{p[lang]}</Point>
      ))}
      {extra && s.proof && <span className="tag">{s.proof[lang]}</span>}
      <Arrow label={L(lang, "Details", "التفاصيل")} />
    </article>
  );
}

export const Big = ({ children }: { children: string }) => (
  <span className="metric">
    <bdi dir="ltr">{children}</bdi>
  </span>
);

/** "Tania Water Company" from "مياه تانيا - شركة تانيا للمياه". */
export const shortName = (c: Case, lang: Lang) => c.client[lang].split(/ [-–] /)[0];

export function CaseCard({ lang, c }: { lang: Lang; c: Case }) {
  return (
    <article className="card case rv">
      <span className="tag">{findIndustry(c.industry)!.name[lang]}</span>
      <Big>{c.big}</Big>
      <h3>
        <a className="stretch" href={to(lang, `/work/${c.slug}`)}>
          {/* the dash never starts a line */}
          {c.client[lang].replace(/ (?=[-–] )/, "\u00a0")}
        </a>
      </h3>
      <p>{c.metric[lang]}</p>
      <p className="src">{c.tag[lang]}</p>
      <Arrow label={L(lang, "Success story", "قصة النجاح")} />
    </article>
  );
}

export const CaseGrid = ({ lang, cols = "g4 m2" }: { lang: Lang; cols?: string }) => (
  <div className={`grid ${cols}`}>
    {CASES.map((c) => (
      <CaseCard c={c} key={c.slug} lang={lang} />
    ))}
  </div>
);

export function IndustryCard({ lang, i, extra }: { lang: Lang; i: Industry; extra?: T }) {
  return (
    <article className="card rv">
      <div className="ch">
        <Chip name={INDUSTRY_ICON[i.slug]} />
        <h3>
          <a className="stretch" href={to(lang, `/industries/${i.slug}`)}>
            {i.name[lang]}
          </a>
        </h3>
      </div>
      <p>{i.short[lang]}</p>
      {extra && <p>{extra[lang]}</p>}
      <Arrow label={L(lang, "Industry solutions", "حلول القطاع")} />
    </article>
  );
}

const ARTS: ArtName[] = ["chart", "phone", "store", "target"];
const fmtDate = (lang: Lang, iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** What a post card and the line under an article's title show, in one language (see postCard in blog-pages.tsx). */
export type PostCard = {
  /** Page key of the post ("/blog/roas-vs-roi"). */
  key: string;
  title: string;
  description: string;
  /** Category name, "" when the post has none. */
  category: string;
  /** YYYY-MM-DD, Riyadh date of the publish time. */
  date: string;
  minutes: number;
  /** Cover image URL on Vercel Blob, or null: the card then shows one of the design's illustrations. */
  cover: string | null;
  coverAlt: string;
  /** Without `href` the name is plain text (inside a card the whole card is already a link). */
  author?: { name: string; href?: string };
  /** YYYY-MM-DD of the last change when it is later than the publish date. */
  updated?: string;
};

export const PostMeta = ({ lang, post }: { lang: Lang; post: Pick<PostCard, "date" | "minutes" | "author" | "updated"> }) => (
  <p className="meta">
    <time dateTime={post.date}>{fmtDate(lang, post.date)}</time> · {L(lang, `${post.minutes} min read`, `${post.minutes} دقائق قراءة`)}
    {post.author && (
      <>
        {" "}
        · {L(lang, "By", "بقلم")} {post.author.href ? <a href={post.author.href}>{post.author.name}</a> : post.author.name}
      </>
    )}
    {post.updated && (
      <>
        {" "}
        · {L(lang, "Updated", "آخر تحديث")} <time dateTime={post.updated}>{fmtDate(lang, post.updated)}</time>
      </>
    )}
  </p>
);

/** Article cards. `brief` (homepage) shows only the picture and the title. */
export function PostGrid({ lang, items, brief }: { lang: Lang; items: PostCard[]; brief?: boolean }) {
  return (
    <div className="grid g3 m1">
      {items.map((a, n) => (
        <article className="card rv" key={a.key}>
          {a.cover ? (
            <img alt={a.coverAlt} className="pcover" height={260} width={400} {...blobImg(a.cover, "(max-width: 900px) 50vw, 400px", [640, 828, 1200], 640)} />
          ) : (
            <Art name={ARTS[n % ARTS.length]} />
          )}
          {!brief && a.category && <span className="tag">{a.category}</span>}
          <h3>
            <a className="stretch" href={to(lang, a.key)}>
              {a.title}
            </a>
          </h3>
          {!brief && <p>{a.description}</p>}
          {!brief && <PostMeta lang={lang} post={{ ...a, author: a.author && { name: a.author.name }, updated: undefined }} />}
          <Arrow label={L(lang, "Read", "اقرأ")} />
        </article>
      ))}
    </div>
  );
}

/** The platforms and tools OGP works on; `skip` leaves out the tool whose page this is. */
export function ToolsGrid({ lang, skip }: { lang: Lang; skip?: string }) {
  return (
    <div className="tools">
      {TOOLS.filter((t) => t.slug !== skip).map((t) => (
        <a className="tool rv" href={to(lang, `/tools/${t.slug}`)} key={t.slug}>
          <span className="tc">
            <Icon name={t.icon} />
          </span>
          <b>{t.name[lang]}</b>
          <small>{t.kind[lang]}</small>
        </a>
      ))}
      {!skip && (
        <a className="tool alt rv" href={to(lang, "/contact")}>
          <span className="tc">
            <Icon name="plus" />
          </span>
          <b>{L(lang, "Another tool?", "أداة أخرى؟")}</b>
          <small>{L(lang, "Tell us about it", "أخبرنا بها")}</small>
        </a>
      )}
    </div>
  );
}

export const Pills = ({ lang, items }: { lang: Lang; items: (string | T)[] }) => (
  <ul className="pills rv">
    {items.map((x) => {
      const label = typeof x === "string" ? x : x[lang];
      return <li key={label}>{label}</li>;
    })}
  </ul>
);

export function Table({ lang, head, rows }: { lang: Lang; head: T[]; rows: (T | React.ReactNode)[][] }) {
  const cell = (x: T | React.ReactNode) => (x && typeof x === "object" && "ar" in x ? x[lang] : (x as React.ReactNode));
  return (
    <div className="tblw rv">
      <table className="tbl">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h.en} scope="col">
                {h[lang]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, n) => (
            <tr key={n}>
              {r.map((x, i) => (i ? <td key={i}>{cell(x)}</td> : <th key={i} scope="row">{cell(x)}</th>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- long-form text ---------- */

export const headingId = (t: T) => `t-${t.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48)}`;

export function Text({ lang, x }: { lang: Lang; x: Pick<Section, "p" | "list"> }) {
  return (
    <>
      {x.p.map((t) => (
        <p key={t.en}>{t[lang]}</p>
      ))}
      {x.list?.map((t) => <Point key={t.en}>{t[lang]}</Point>)}
    </>
  );
}

/**
 * The text of a text card: the code's paragraphs and points, or the text edited in /admin/pages (in a .rt box that
 * takes no space of its own: its paragraphs sit in the card's grid like the code's, and it styles lists and pictures).
 */
export function Body({ lang, x }: { lang: Lang; x: Shown<Pick<Section, "p" | "list">> }) {
  return x.doc ? (
    <div className="rt">
      <PostBody doc={x.doc} lang={lang} toc={false} />
    </div>
  ) : (
    <Text lang={lang} x={x} />
  );
}

/** Text sections as cards, two in a row. */
export function ProseCards({ lang, sections }: { lang: Lang; sections: ShownSection[] }) {
  return (
    <div className={sections.length > 1 ? "grid g2 fill" : "narrow"}>
      {sections.map((x) => (
        <section aria-labelledby={x.id ?? headingId(x.h)} className="card prose rv" key={x.id ?? x.h.en}>
          <h2 id={x.id ?? headingId(x.h)}>{x.h[lang]}</h2>
          <Body lang={lang} x={x} />
        </section>
      ))}
    </div>
  );
}

/* ---------- questions, form, closing band ---------- */

export function Faq({ lang, items }: { lang: Lang; items: QA[] }) {
  return (
    <div className="faqs">
      {items.map((f) => (
        <details className="faq" key={f.q.en}>
          <summary>
            {f.q[lang]}
            <Icon name="plus" />
          </summary>
          <p>{f.a[lang]}</p>
        </details>
      ))}
    </div>
  );
}

/** A band of questions on their own; nothing when there are none. */
export function FaqBand({ lang, items, title, kind }: { lang: Lang; items: QA[]; title?: string; kind?: BandKind }) {
  if (!items.length) return null;
  return (
    <Band id="faq" kind={kind} title={title ?? L(lang, "Frequently asked questions", "أسئلة شائعة")}>
      <div className="narrow">
        <Faq items={items} lang={lang} />
      </div>
    </Band>
  );
}

/** Questions beside the lead form. */
export function FaqForm({ lang, items, title, links }: { lang: Lang; items: QA[]; title?: string; links?: { href: string; label: string }[] }) {
  return (
    <Band id="faq" kind="tint" title={title ?? L(lang, "Frequently asked questions", "أسئلة شائعة")}>
      <div className="ffg">
        <div>
          {items.length > 0 && <Faq items={items} lang={lang} />}
          {links && <More lang={lang} links={links} />}
        </div>
        <div id="contact">
          <LeadForm lang={lang} />
        </div>
      </div>
    </Band>
  );
}

export const AUDIT_COVERS: T[] = [
  { en: "A review of your ad accounts and spend", ar: "مراجعة حساباتك الإعلانية وإنفاقك" },
  { en: "A check of your tracking and measurement", ar: "فحص التتبع والقياس لديك" },
  { en: "An estimate of your biggest growth opportunities", ar: "تقدير لأبرز فرص النمو أمامك" },
];

export const AuditPoints = ({ lang }: { lang: Lang }) => (
  <>
    {AUDIT_COVERS.map((c) => (
      <Point key={c.en}>{c[lang]}</Point>
    ))}
    <div className="rowc">
      <WhatsAppButton lang={lang} />
      <a className="btn o" href={`tel:${TEL}`}>
        <bdi dir="ltr">{TEL_SHOWN}</bdi>
      </a>
    </div>
  </>
);

/** The lead form on pages that have no questions section. */
export function AuditBand({ lang }: { lang: Lang }) {
  return (
    <Band id="audit" kind="tint">
      <div className="ffg even">
        <div className="pitch">
          <h2>{L(lang, "Get your free growth audit", "احصل على تحليل نمو مجاني")}</h2>
          <p>{L(lang, "Message us and get a free audit of your tracking and ads.", "راسلونا واحصلوا على تحليل مجاني لتتبعكم وإعلاناتكم.")}</p>
          <h3>{L(lang, "What the free audit covers", "ماذا يشمل التحليل المجاني")}</h3>
          <AuditPoints lang={lang} />
        </div>
        <div id="contact">
          <LeadForm lang={lang} />
        </div>
      </div>
    </Band>
  );
}

/** The navy band that closes every page. */
export function CtaBand({ lang, title, sub }: { lang: Lang; title: string; sub: string }) {
  return (
    <Band id="cta" kind="navy" sub={sub} title={title}>
      <div className="rowc c rv">
        <AuditButton lang={lang} />
        <WhatsAppButton ghost lang={lang} />
      </div>
    </Band>
  );
}

/** The call to action under an article: the closing band's look and buttons (free audit, WhatsApp) in a box. */
export function CtaBox({ lang }: { lang: Lang }) {
  return (
    <aside aria-labelledby="cta-box-h" className="navy ctabox rv">
      <div className="ttl">
        <p className="q" id="cta-box-h">
          {L(lang, "Want to apply this to your business?", "هل تريد تطبيق هذا على نشاطك؟")}
        </p>
        <i />
        <p>{L(lang, "Get a free growth audit", "احصل على تحليل نمو مجاني")}</p>
      </div>
      <div className="rowc c">
        <AuditButton lang={lang} />
        <WhatsAppButton ghost lang={lang} />
      </div>
    </aside>
  );
}

/** A client result on a navy band: the number beside a link to the story. */
export function ResultPair({ lang, c, children }: { lang: Lang; c: Case; children?: React.ReactNode }) {
  return (
    <div className="grid g2 pair">
      <div className="card case rv">
        <Big>{c.big}</Big>
        <p>{c.metric[lang]}</p>
        <p className="src">{c.tag[lang]}</p>
      </div>
      <div className="card rv">{children}</div>
    </div>
  );
}
