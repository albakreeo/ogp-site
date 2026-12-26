// The blog's public pages: /blog, /blog/category/<slug>, /blog/<slug> and /authors/<slug>, each in Arabic and English.
// Their content is in the database (BlogData, see lib/blog); without one it is the articles in the code. They render
// through InnerView like every other inner page, so SEO overrides, breadcrumbs and JSON-LD work the same way.
// An article is written for one language: it is shown and listed in that language only, and only while it is LIVE
// (published, publish time passed). A draft, a scheduled article or one that exists in the other language only is a 404.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readMinutes } from "../blog/body";
import { PostBody, Takeaways, Toc, blobImg } from "../blog/render";
import { authorKey, categoryKey, findPost, livePosts, parseBlogKey, postDates, postKey, riyadhDate } from "../blog/rules";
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

/** The sitemap date of a category or author page: the later of the code's date and the date of its last update (YYYY-MM-DD). */
const lastmodOf = (date: string) => (date > UPDATED.inner ? date : UPDATED.inner);

/* ---------- defaults for /admin/pages, the sitemap and the metadata ---------- */

/**
 * What a blog page shows when nothing is stored for it (see PageDefaults), for ANY post, drafts included: the SEO
 * panel edits drafts too. null when the key names nothing in `blog`, or an article the language does not have.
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
    const p = findPost(blog, lang, k.slug);
    if (!p) return null;
    // a draft may have no title yet: its address stands in
    const name = p.title || p.slug;
    // its own updated date (the date the article shows), with no floor from the code's date
    return { ...page, type: "article", title: `${name} | OGP`, description: p.lead, h1: name, breadcrumb: name, schemaType: "BlogPosting", updated: postDates(p).modified };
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

/** An article as the cards and the line under its title show it. `data` gives its meta description. */
export function postCard(data: SiteData, p: BlogPost): PostCard {
  const key = postKey(p.slug);
  const { lang } = p;
  const cat = data.blog.categories.find((c) => c.id === p.categoryId);
  const author = data.blog.authors.find((a) => a.id === p.authorId);
  // the date set in the editor, else the last text change
  const { published: date, modified: edited } = postDates(p);
  return {
    key,
    title: p.title,
    // the description in effect: what was typed in /admin/pages, else the lead
    description: data.translations[`${key}|${lang}`]?.metaDescription ?? p.lead,
    category: cat?.t[lang].name ?? "",
    date,
    minutes: readMinutes(p.lead, p.body),
    cover: p.cover,
    coverAlt: p.coverAlt,
    author: author && { name: author.t[lang].name, href: to(lang, authorKey(author.slug)) },
    updated: edited > date ? edited : undefined,
  };
}

/** The newest live posts for the homepage. */
export const homePosts = (lang: Lang, data: SiteData, n = 3): PostCard[] => livePosts(data.blog, lang).slice(0, n).map((p) => postCard(data, p));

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

/** /blog (the live articles of the language) and /blog/category/<slug> (the category's). `live` is that language's list. */
function listPage(lang: Lang, data: SiteData, live: BlogPost[], d: PageDefaults, cat?: BlogCat): Page {
  const crumbs = cat ? [{ href: "/blog", label: BLOG[lang] }, { label: cat.t[lang].name }] : [{ label: BLOG[lang] }];
  const list = (cat ? live.filter((p) => p.categoryId === cat.id) : live).map((p) => postCard(data, p));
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

/** The posts shown under an article (`live`: its language only): the ones picked by hand, else the same category first, then the newest others. */
function moreOf(post: BlogPost, live: BlogPost[]): BlogPost[] {
  const others = live.filter((x) => x.id !== post.id);
  const picked = post.relatedPosts.flatMap((id) => others.filter((x) => x.id === id));
  if (picked.length) return picked.slice(0, 3);
  const same = post.categoryId === null ? [] : others.filter((x) => x.categoryId === post.categoryId);
  return same.concat(others.filter((x) => x.categoryId !== post.categoryId)).slice(0, 3);
}

function postPage(data: SiteData, live: BlogPost[], post: BlogPost, d: PageDefaults): Page {
  const { blog } = data;
  const { lang } = post;
  const cat = blog.categories.find((c) => c.id === post.categoryId);
  const author = blog.authors.find((a) => a.id === post.authorId);
  const key = postKey(post.slug);
  const crumbs = [{ href: "/blog", label: BLOG[lang] }, ...(cat ? [{ href: categoryKey(cat.slug), label: cat.t[lang].name }] : []), { label: d.h1 }];
  const card = postCard(data, post);
  const more = moreOf(post, live).map((p) => postCard(data, p));
  const service = post.relatedService ? findService(post.relatedService) : undefined;
  // the same dates as the line under the title and article:published_time / modified_time
  const { published, modified } = postDates(post);
  return {
    type: d.type,
    title: d.title,
    description: d.description,
    h1: d.h1,
    crumbs,
    // the other language's post is a separate article (no hreflang): the language switch goes to that blog
    switchKey: "/blog",
    schema: (v) => [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: v.h1,
        // the lead shown under the title (the meta description is written for search results and is not on the page)
        description: post.lead || v.description,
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
        <Band h1 id="hero" kind="dot" sub={post.lead} title={v.h1}>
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
                <img alt={post.coverAlt} height={630} width={1200} {...blobImg(post.cover, "(max-width: 900px) 100vw, 860px")} loading="eager" />
              </figure>
            )}
            <Takeaways lang={lang} summary={post.summary} />
            {post.toc && <Toc doc={post.body} lang={lang} />}
            <PostBody doc={post.body} lang={lang} toc={post.toc} />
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
  const posts = live.filter((p) => p.authorId === author.id).map((p) => postCard(data, p));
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

/** What a key shows on the public site right now: categories and authors always, posts only when in `live` (the language's live articles). */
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

/** Title, description, canonical, hreflang and sharing tags of a blog page. Empty for an unknown page. */
export async function blogMetadata(lang: Lang, path: string): Promise<Metadata> {
  // an address that cannot be a blog page costs no database read (bots try many)
  if (!parseBlogKey(path)) return {};
  const data = await getSiteData();
  const live = livePosts(data.blog, lang);
  const keyPath = routeKey(lang, path, data, live);
  const hit = find(keyPath, data, live);
  if (!hit) return {};
  const d = blogDefaults(lang, keyPath, data.blog)!;
  // a post is og:type article with its dates and has no pair in the other language; without a share image of its own
  // it shares its cover (fallbackShareImage)
  if (hit.kind === "post") return innerMetadataFor(d, null, data, postDates(hit.post));
  return innerMetadataFor(d, blogDefaults(lang === "ar" ? "en" : "ar", keyPath, data.blog), data);
}

/** The page of a blog key ("/blog", "/blog/category/seo", "/blog/<slug>", "/authors/<slug>"); 404 when it is not shown. */
export async function BlogRoute({ lang, keyPath: path }: { lang: Lang; keyPath: string }) {
  if (!parseBlogKey(path)) notFound();
  // first: it also refreshes the live addresses that to() links to
  const data = await getSiteData();
  const live = livePosts(data.blog, lang);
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
          ? postPage(data, live, hit.post, d)
          : authorPage(lang, data, live, hit.author, d);
  return <InnerView data={data} defaults={d} lang={lang} page={page} path={keyPath} />;
}
