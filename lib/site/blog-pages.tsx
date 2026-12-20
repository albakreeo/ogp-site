// The blog's public pages: /blog, /blog/category/<slug>, /blog/<slug> and /authors/<slug>, each in Arabic and English.
// Their content is in the database (BlogData, see lib/blog); without one it is the articles in the code. They render
// through InnerView like every other inner page, so SEO overrides, breadcrumbs and JSON-LD work the same way.
// Only LIVE posts (published, publish time passed) are shown or listed; a draft or scheduled post is a 404.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readMinutes } from "../blog/body";
import { PostBody, Takeaways, Toc, blobImg } from "../blog/render";
import { authorKey, categoryKey, livePosts, parseBlogKey, postDates, postKey, postUpdatedOn, riyadhDate } from "../blog/rules";
import type { BlogAuthor, BlogCat, BlogData, BlogPost } from "../blog/types";
import { getSiteData } from "../pages/data";
import type { PageDefaults, SiteData } from "../pages/types";
import { UPDATED } from "../pages/updated";
import type { Lang } from "../localize";
import { AuditBand, Band, CtaBox, FaqBand, More, PostGrid, PostMeta, type PostCard } from "./blocks";
import { findService, type T } from "./data";
import { META } from "./meta";
import { Closing, InnerView, ORG, abs, innerMetadataFor, type Page } from "./pages";
import { L, WhatsAppButton, photo, to } from "./ui";

export const BLOG: T = { en: "Blog", ar: "المدونة" };

/** The blog index, as it has always been. */
const INDEX = {
  title: { en: "Performance Marketing Blog for Saudi Businesses | OGP", ar: "مدونة التسويق بالأداء للشركات السعودية | OGP" },
  description: {
    en: "Practical articles on paid ads, conversion tracking, conversion rate and SEO for businesses in Saudi Arabia, written by the OGP team in Riyadh.",
    ar: "مقالات عملية عن الإعلانات المدفوعة وتتبع التحويلات ومعدل التحويل وتحسين محركات البحث للشركات في السعودية، يكتبها فريق OGP في الرياض.",
  },
  h1: { en: "Performance marketing, explained with numbers", ar: "التسويق بالأداء، مشروحاً بالأرقام" },
  sub: {
    en: "How to plan ad budgets, track every sale and turn more visitors into customers. Written for businesses in Saudi Arabia and the Gulf.",
    ar: "كيف تخطط ميزانيتك الإعلانية وتتتبع كل عملية بيع وتحوّل عدداً أكبر من الزوار إلى عملاء. مكتوبة للشركات في السعودية والخليج.",
  },
} satisfies Record<string, T>;

/** The sitemap date of a blog page: the later of the code's date and the date of the entity's last update (YYYY-MM-DD). */
const lastmodOf = (date: string) => (date > UPDATED.inner ? date : UPDATED.inner);

/* ---------- defaults for /admin/pages, the sitemap and the metadata ---------- */

/**
 * What a blog page shows when nothing is stored for it (see PageDefaults), for ANY post, drafts included: the SEO
 * panel edits drafts too. null when the key names nothing in `blog`.
 */
export function blogDefaults(lang: Lang, key: string, blog: BlogData): PageDefaults | null {
  const k = parseBlogKey(key);
  if (!k) return null;
  const page = { key, lang, faq: [], faqSchema: false, howTo: false };
  if (k.kind === "index") {
    const m = META["/blog"];
    return {
      ...page,
      type: "blog",
      title: m?.title?.[lang] ?? INDEX.title[lang],
      description: m?.description[lang] ?? INDEX.description[lang],
      h1: INDEX.h1[lang],
      breadcrumb: BLOG[lang],
      schemaType: "Blog",
      updated: UPDATED.inner,
    };
  }
  if (k.kind === "category") {
    const c = blog.categories.find((x) => x.slug === k.slug);
    if (!c) return null;
    const { name, description } = c.t[lang];
    return {
      ...page,
      type: "category",
      title: `${name} | ${L(lang, "OGP Blog", "مدونة OGP")}`,
      description,
      h1: name,
      breadcrumb: name,
      schemaType: "CollectionPage",
      updated: lastmodOf(riyadhDate(c.updatedAt)),
    };
  }
  if (k.kind === "post") {
    const p = blog.posts.find((x) => x.slug === k.slug);
    if (!p) return null;
    const { title, lead } = p.t[lang];
    // a draft may have no title yet: its address stands in
    const name = title || p.slug;
    return { ...page, type: "article", title: `${name} | OGP`, description: lead, h1: name, breadcrumb: name, schemaType: "BlogPosting", updated: lastmodOf(postUpdatedOn(p)) };
  }
  const a = blog.authors.find((x) => x.slug === k.slug);
  if (!a) return null;
  const { name, jobTitle, bio } = a.t[lang];
  return {
    ...page,
    type: "author",
    title: `${name} | OGP`,
    description: (bio || jobTitle).slice(0, 160),
    h1: name,
    breadcrumb: name,
    schemaType: "ProfilePage",
    updated: lastmodOf(riyadhDate(a.updatedAt)),
  };
}

/* ---------- cards ---------- */

/** A post as the cards and the line under its title show it (one language). `data` gives the post's meta description. */
export function postCard(lang: Lang, data: SiteData, p: BlogPost): PostCard {
  const key = postKey(p.slug);
  const t = p.t[lang];
  const cat = data.blog.categories.find((c) => c.id === p.categoryId);
  const author = data.blog.authors.find((a) => a.id === p.authorId);
  const date = riyadhDate(p.publishAt ?? p.createdAt);
  // the date set in the editor, else the last save
  const edited = postUpdatedOn(p);
  return {
    key,
    title: t.title,
    // the description in effect: what was typed in /admin/pages, else the lead
    description: data.translations[`${key}|${lang}`]?.metaDescription ?? t.lead,
    category: cat?.t[lang].name ?? "",
    date,
    minutes: readMinutes(t.lead, t.body),
    cover: p.cover,
    coverAlt: t.coverAlt,
    author: author && { name: author.t[lang].name, href: to(lang, authorKey(author.slug)) },
    updated: edited > date ? edited : undefined,
  };
}

/** The newest live posts for the homepage. */
export const homePosts = (lang: Lang, data: SiteData, n = 3): PostCard[] => livePosts(data.blog).slice(0, n).map((p) => postCard(lang, data, p));

/* ---------- the pages ---------- */

function CatStrip({ lang, cats, live, active }: { lang: Lang; cats: BlogCat[]; live: BlogPost[]; active?: string }) {
  return (
    <nav aria-label={L(lang, "Blog categories", "تصنيفات المدونة")} className="pills">
      <a aria-current={active ? undefined : "page"} href={to(lang, "/blog")}>
        {L(lang, "All articles", "كل المقالات")}
      </a>
      {cats.map((c) => (
        <a aria-current={active === c.slug ? "page" : undefined} href={to(lang, categoryKey(c.slug))} key={c.slug}>
          {c.t[lang].name} ({live.filter((p) => p.categoryId === c.id).length})
        </a>
      ))}
    </nav>
  );
}

/** /blog (all live posts) and /blog/category/<slug> (the category's). */
function listPage(lang: Lang, data: SiteData, live: BlogPost[], d: PageDefaults, cat?: BlogCat): Page {
  const crumbs = cat ? [{ href: "/blog", label: BLOG[lang] }, { label: cat.t[lang].name }] : [{ label: BLOG[lang] }];
  const list = (cat ? live.filter((p) => p.categoryId === cat.id) : live).map((p) => postCard(lang, data, p));
  const service = cat?.service ? findService(cat.service) : undefined;
  return {
    type: d.type,
    title: d.title,
    description: d.description,
    h1: d.h1,
    crumbs,
    schema: (v) => [
      {
        "@context": "https://schema.org",
        "@type": cat ? "CollectionPage" : "Blog",
        name: cat ? v.h1 : L(lang, "OGP Blog", "مدونة OGP"),
        url: abs(lang, cat ? categoryKey(cat.slug) : "/blog"),
        inLanguage: lang,
        publisher: ORG,
      },
    ],
    body: (v) => (
      <>
        <Band h1 id="hero" kind="dot" sub={cat ? cat.t[lang].description : INDEX.sub[lang]} title={v.h1}>
          <CatStrip active={cat?.slug} cats={data.blog.categories} lang={lang} live={live} />
        </Band>
        <Band id="latest" title={cat ? L(lang, "Articles", "المقالات") : L(lang, "Latest articles", "أحدث المقالات")}>
          <PostGrid items={list} lang={lang} />
          {service && <More lang={lang} links={[{ href: `/services/${service.slug}`, label: service.h1[lang] }]} />}
        </Band>
        <Band id="suggest" kind="dot" title={L(lang, "Suggest a topic", "اقترح موضوعا")}>
          <div className="card mid narrow rv">
            <p>{L(lang, "Tell us what you want to read and we will write about it.", "أخبرنا بما تريد قراءته وسنكتب عنه.")}</p>
            <div className="rowc c">
              <WhatsAppButton label={L(lang, "Suggest via WhatsApp", "اقترح عبر واتساب")} lang={lang} />
            </div>
          </div>
        </Band>
        <AuditBand lang={lang} />
        <FaqBand items={v.faq} kind="tint" lang={lang} />
        <Closing lang={lang} />
      </>
    ),
  };
}

/** The posts shown under an article: the ones picked by hand, else the same category first, then the newest others. */
function moreOf(post: BlogPost, live: BlogPost[]): BlogPost[] {
  const others = live.filter((x) => x.id !== post.id);
  const picked = post.relatedPosts.flatMap((id) => others.filter((x) => x.id === id));
  if (picked.length) return picked.slice(0, 3);
  const same = post.categoryId === null ? [] : others.filter((x) => x.categoryId === post.categoryId);
  return same.concat(others.filter((x) => x.categoryId !== post.categoryId)).slice(0, 3);
}

function postPage(lang: Lang, data: SiteData, live: BlogPost[], post: BlogPost, d: PageDefaults): Page {
  const { blog } = data;
  const cat = blog.categories.find((c) => c.id === post.categoryId);
  const author = blog.authors.find((a) => a.id === post.authorId);
  const t = post.t[lang];
  const key = postKey(post.slug);
  const crumbs = [{ href: "/blog", label: BLOG[lang] }, ...(cat ? [{ href: categoryKey(cat.slug), label: cat.t[lang].name }] : []), { label: d.h1 }];
  const card = postCard(lang, data, post);
  const more = moreOf(post, live).map((p) => postCard(lang, data, p));
  const service = post.relatedService ? findService(post.relatedService) : undefined;
  // the same dates as the line under the title and article:published_time / modified_time
  const { published, modified } = postDates(post);
  return {
    type: d.type,
    title: d.title,
    description: d.description,
    h1: d.h1,
    crumbs,
    schema: (v) => [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: v.h1,
        description: v.description,
        datePublished: published,
        // the "Updated" date when it is later than the publish date
        dateModified: modified,
        inLanguage: lang,
        url: abs(lang, key),
        mainEntityOfPage: abs(lang, key),
        author: author
          ? { "@type": "Person", name: author.t[lang].name, url: abs(lang, authorKey(author.slug)), ...(author.t[lang].jobTitle ? { jobTitle: author.t[lang].jobTitle } : {}) }
          : ORG,
        publisher: ORG,
        ...(cat ? { articleSection: cat.t[lang].name } : {}),
        ...(post.cover ? { image: post.cover } : {}),
      },
    ],
    body: (v) => (
      <>
        <Band h1 id="hero" kind="dot" sub={t.lead} title={v.h1}>
          <div className="mid">
            {cat && (
              <a className="tag" href={to(lang, categoryKey(cat.slug))}>
                {cat.t[lang].name}
              </a>
            )}
            <PostMeta lang={lang} post={card} />
          </div>
        </Band>
        <Band id="article">
          <article className="card prose article">
            {post.cover && (
              <figure className="cover">
                <img alt={t.coverAlt} height={630} width={1200} {...blobImg(post.cover, "(max-width: 900px) 100vw, 860px")} loading="eager" />
              </figure>
            )}
            <Takeaways lang={lang} summary={t.summary} />
            {post.toc && <Toc doc={t.body} lang={lang} />}
            <PostBody doc={t.body} lang={lang} toc={post.toc} />
          </article>
          <CtaBox lang={lang} />
          {service && <More lang={lang} links={[{ href: `/services/${service.slug}`, label: service.h1[lang] }]} />}
        </Band>
        {more.length > 0 && (
          <Band id="latest" kind="dot" title={L(lang, "Keep reading", "اقرأ أيضاً")}>
            <PostGrid items={more} lang={lang} />
          </Band>
        )}
        <AuditBand lang={lang} />
        <FaqBand items={v.faq} kind="tint" lang={lang} />
        <Closing lang={lang} />
      </>
    ),
  };
}

function authorPage(lang: Lang, data: SiteData, live: BlogPost[], author: BlogAuthor, d: PageDefaults): Page {
  const { name, jobTitle, bio } = author.t[lang];
  const key = authorKey(author.slug);
  const posts = live.filter((p) => p.authorId === author.id).map((p) => postCard(lang, data, p));
  return {
    type: d.type,
    title: d.title,
    description: d.description,
    h1: d.h1,
    crumbs: [{ href: "/blog", label: BLOG[lang] }, { label: d.h1 }],
    schema: (v) => [
      {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: v.h1,
        url: abs(lang, key),
        inLanguage: lang,
        publisher: ORG,
        mainEntity: {
          "@type": "Person",
          name,
          ...(jobTitle ? { jobTitle } : {}),
          ...(bio ? { description: bio } : {}),
          ...(author.photo ? { image: author.photo } : {}),
          url: abs(lang, key),
        },
      },
    ],
    body: (v) => (
      <>
        <Band h1 id="hero" kind="dot" sub={jobTitle || undefined} title={v.h1}>
          {author.photo && (
            <div className="mid">
              <img alt={name} className="avatar" height={160} width={160} {...photo(author.photo, 160)} />
            </div>
          )}
        </Band>
        {bio && (
          <Band id="bio">
            <div className="card prose narrow rv">
              <p>{bio}</p>
            </div>
          </Band>
        )}
        {posts.length > 0 && (
          <Band id="latest" kind="dot" title={L(lang, `Articles by ${name}`, "مقالات الكاتب")}>
            <PostGrid items={posts} lang={lang} />
          </Band>
        )}
        <AuditBand lang={lang} />
        <FaqBand items={v.faq} kind="tint" lang={lang} />
        <Closing lang={lang} />
      </>
    ),
  };
}

/* ---------- routes ---------- */

type Hit = { kind: "index" } | { kind: "category"; cat: BlogCat } | { kind: "post"; post: BlogPost } | { kind: "author"; author: BlogAuthor };

/** What a key shows on the public site right now: categories and authors always, posts only when live. */
function find(key: string, data: SiteData, live: BlogPost[]): Hit | null {
  const k = parseBlogKey(key);
  if (!k) return null;
  if (k.kind === "index") return { kind: "index" };
  if (k.kind === "category") {
    const cat = data.blog.categories.find((c) => c.slug === k.slug);
    return cat ? { kind: "category", cat } : null;
  }
  if (k.kind === "post") {
    const post = live.find((p) => p.slug === k.slug);
    return post ? { kind: "post", post } : null;
  }
  const author = data.blog.authors.find((a) => a.slug === k.slug);
  return author ? { kind: "author", author } : null;
}

/** Title, description, canonical and hreflang of a blog page (a post's cover or an author's photo is its Open Graph image). Empty for an unknown page. */
/**
 * The page a blog route request stands for: normally its own path (the proxy rewrites a changed URL to the key).
 * Right after a URL change in /admin/pages the proxy may not know the new address yet (it re-reads its table once
 * a minute), so a path that is a blog page's current address in this language is served as that page at once.
 */
function routeKey(lang: Lang, path: string, data: SiteData, live: BlogPost[]): string {
  if (find(path, data, live)) return path;
  const moved = Object.values(data.translations).find((r) => r.lang === lang && r.path === path && r.key !== path && parseBlogKey(r.key));
  return moved ? moved.key : path;
}

export async function blogMetadata(lang: Lang, path: string): Promise<Metadata> {
  // an address that cannot be a blog page costs no database read (bots try many)
  if (!parseBlogKey(path)) return {};
  const data = await getSiteData();
  const live = livePosts(data.blog);
  const keyPath = routeKey(lang, path, data, live);
  const hit = find(keyPath, data, live);
  if (!hit) return {};
  const pair = { ar: blogDefaults("ar", keyPath, data.blog)!, en: blogDefaults("en", keyPath, data.blog)! };
  const d = pair[lang];
  // without a share image of its own, a post shares its cover and an author page the author's photo
  if (hit.kind === "post") {
    const { cover, t } = hit.post;
    return innerMetadataFor(lang, pair, data, { image: cover ? { url: cover, alt: t[lang].coverAlt || d.h1 } : null, article: postDates(hit.post) });
  }
  if (hit.kind === "author") return innerMetadataFor(lang, pair, data, { image: hit.author.photo ? { url: hit.author.photo, alt: hit.author.t[lang].name } : null });
  return innerMetadataFor(lang, pair, data);
}

/** The page of a blog key ("/blog", "/blog/category/seo", "/blog/<slug>", "/authors/<slug>"); 404 when it is not shown. */
export async function BlogRoute({ lang, keyPath: path }: { lang: Lang; keyPath: string }) {
  if (!parseBlogKey(path)) notFound();
  // first: it also refreshes the live addresses that to() links to
  const data = await getSiteData();
  const live = livePosts(data.blog);
  const keyPath = routeKey(lang, path, data, live);
  const hit = find(keyPath, data, live);
  const d = hit && blogDefaults(lang, keyPath, data.blog);
  if (!hit || !d) notFound();
  const page =
    hit.kind === "index"
      ? listPage(lang, data, live, d)
      : hit.kind === "category"
        ? listPage(lang, data, live, d, hit.cat)
        : hit.kind === "post"
          ? postPage(lang, data, live, hit.post, d)
          : authorPage(lang, data, live, hit.author, d);
  return <InnerView data={data} defaults={d} lang={lang} page={page} path={keyPath} />;
}
