// Structured data of an article checked against what a visitor sees on it: Google wants JSON-LD to describe the
// visible page. Used by test/jsonld.test.mjs (the built site) and test/e2e/blog.e2e.mjs (posts edited in the admin).
import { decode } from "./site.mjs";

const SITE = "https://www.ogpdigital.com";
const abs = (href) => new URL(href, SITE).href;
/** The words inside a piece of HTML, as a visitor reads them. */
const text = (s = "") => decode(s.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));

/** What the article shows: title, lead, category, dates, byline, cover, breadcrumbs and questions. */
export function visiblePost(html) {
  const hero = /<section[^>]*\sid="hero"[^>]*>(.*?)<\/section>/s.exec(html)?.[1] ?? "";
  const ttl = /<div class="ttl">(.*?)<\/div>/s.exec(hero)?.[1] ?? "";
  const meta = /<p class="meta">(.*?)<\/p>/s.exec(hero)?.[1] ?? "";
  const times = [...meta.matchAll(/<time dateTime="([^"]+)">/g)].map((m) => m[1]);
  const tag = /<a class="tag" href="([^"]*)">(.*?)<\/a>/s.exec(hero);
  const by = /<a href="([^"]*\/authors\/[^"]*)">(.*?)<\/a>/s.exec(meta);
  const cover = /<figure class="cover"><img\b[^>]*\ssrc="([^"]*)"/s.exec(html)?.[1];
  const crumbNav = /<nav aria-label="[^"]*" class="crumb">(.*?)<\/nav>/s.exec(html)?.[1] ?? "";
  return {
    h1: text(/<h1\b[^>]*>(.*?)<\/h1>/s.exec(html)?.[1]),
    lead: text(/<\/h1>\s*<i><\/i>\s*<p>(.*?)<\/p>/s.exec(ttl)?.[1]),
    category: tag ? text(tag[2]) : undefined,
    published: times[0],
    // the "Updated" date is the second <time> of the line, when the article shows one
    updated: times[1],
    author: by ? { name: text(by[2]), url: abs(decode(by[1])) } : undefined,
    cover: cover ? new URL(decode(cover), SITE).searchParams.get("url") : undefined,
    crumbs: [...crumbNav.matchAll(/<li>(.*?)<\/li>/gs)].map((m) => {
      const href = /<a href="([^"]*)"/.exec(m[1])?.[1];
      return { name: text(m[1]), ...(href ? { url: abs(decode(href)) } : {}) };
    }),
    faq: [...html.matchAll(/<details class="faq"[^>]*><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)].map((m) => ({ q: text(m[1]), a: text(m[2]) })),
    canonical: /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1],
  };
}

/** Every place where the article's JSON-LD says something the page does not show. [] = all agree. */
export function postProblems(html, where = "") {
  const out = [];
  const bad = (what, schema, page) => out.push(`${where}: ${what}: JSON-LD ${JSON.stringify(schema)}, page ${JSON.stringify(page)}`);
  const v = visiblePost(html);
  const ld = jsonLd(html);
  const posts = ld.filter((d) => d["@type"] === "BlogPosting");
  if (posts.length !== 1) return [`${where}: ${posts.length} BlogPosting objects`];
  const [b] = posts;
  if (!v.h1 || b.headline !== v.h1) bad("headline is not the H1", b.headline, v.h1);
  if (v.lead && b.description !== v.lead) bad("description is not the lead under the H1", b.description, v.lead);
  if (b.articleSection !== v.category) bad("articleSection is not the category tag", b.articleSection, v.category);
  if (!v.published || b.datePublished !== v.published) bad("datePublished is not the date under the title", b.datePublished, v.published);
  const modified = v.updated ?? v.published;
  if (b.dateModified !== modified) bad("dateModified is not the shown updated (or publish) date", b.dateModified, modified);
  if (v.author) {
    if (b.author?.["@type"] !== "Person" || b.author.name !== v.author.name || b.author.url !== v.author.url) bad("author is not the byline", b.author, v.author);
  } else if (b.author?.["@id"] !== `${SITE}/#organization`) bad("without a byline the author is not OGP (the Organization)", b.author, null);
  if ((b.image ?? undefined) !== v.cover) bad("image is not the cover shown", b.image, v.cover);
  if (b.url !== v.canonical || b.mainEntityOfPage !== v.canonical) bad("url is not the canonical address", [b.url, b.mainEntityOfPage], v.canonical);

  const crumbs = ld.filter((d) => d["@type"] === "BreadcrumbList");
  if (crumbs.length !== 1) bad("BreadcrumbList count", crumbs.length, 1);
  else {
    const items = crumbs[0].itemListElement.map((i, n) => ({ n: i.position - 1 === n, name: i.name, url: i.item }));
    // the last crumb is the page itself: plain text on the page, the page's own address in the schema
    const shown = v.crumbs.map((c, n) => ({ n: true, name: c.name, url: c.url ?? (n === v.crumbs.length - 1 ? v.canonical : undefined) }));
    if (JSON.stringify(items) !== JSON.stringify(shown)) bad("BreadcrumbList is not the breadcrumb trail", items, shown);
    if (v.crumbs.at(-1)?.name !== v.h1) bad("the last breadcrumb is not the H1", v.crumbs.at(-1)?.name, v.h1);
  }

  for (const f of ld.filter((d) => d["@type"] === "FAQPage")) {
    for (const q of f.mainEntity) {
      const pair = { q: q.name, a: q.acceptedAnswer?.text };
      if (!v.faq.some((x) => x.q === pair.q && x.a === pair.a)) bad("a FAQPage question is not shown with its answer", pair, v.faq);
    }
  }
  return out;
}
