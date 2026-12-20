// The page rules behind /admin/pages, the proxy and the sitemap: URL paths, redirects, defaults and hreflang.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { PAGE_KEY_LIST } from "../lib/pages/keys.ts";
import {
  LEGACY_EXTENSIONS,
  cleanFaq,
  compileRoutes,
  decideRoute,
  effective,
  hreflang,
  isKeyUrl,
  liveRoutes,
  normalizePath,
  pageWarnings,
  pathError,
  planMove,
  planRedirect,
  publicPath,
  toStored,
  validateInput,
} from "../lib/pages/rules.ts";

const defaults = (over = {}) => ({
  key: "/services/seo",
  lang: "ar",
  type: "service",
  title: "SEO title",
  description: "SEO description",
  h1: "SEO heading",
  breadcrumb: "SEO",
  faq: [{ q: "Q1", a: "A1" }],
  faqSchema: true,
  schemaType: "Service",
  howTo: true,
  updated: "2026-12-10",
  ...over,
});
const row = (over = {}) => ({
  key: "/services/seo",
  lang: "ar",
  path: null,
  metaTitle: null,
  metaDescription: null,
  h1: null,
  focusKeyword: null,
  noindex: false,
  canonical: null,
  inSitemap: true,
  breadcrumb: null,
  faq: null,
  updatedAt: "2026-12-21T10:00:00.000Z",
  version: "v1",
  ...over,
});
const data = (rows = [], extra = {}) => ({
  translations: Object.fromEntries(rows.map((r) => [`${r.key}|${r.lang}`, r])),
  schemaTypes: {},
  settings: {},
  settingsUpdatedAt: null,
  ...extra,
});
const input = (over = {}) => ({
  path: "/services/seo",
  metaTitle: "SEO title",
  metaDescription: "SEO description",
  h1: "SEO heading",
  focusKeyword: "",
  noindex: false,
  canonical: "",
  inSitemap: true,
  breadcrumb: "SEO",
  faq: [{ q: "Q1", a: "A1" }],
  ...over,
});

test("public paths: Arabic at /…, English at /en/…", () => {
  assert.equal(publicPath("ar", "/"), "/");
  assert.equal(publicPath("en", "/"), "/en");
  assert.equal(publicPath("ar", "/services/seo"), "/services/seo");
  assert.equal(publicPath("en", "/services/seo"), "/en/services/seo");
});

test("URL paths are normalised and checked", () => {
  assert.equal(normalizePath("  Services/SEO-Riyadh/ "), "/services/seo-riyadh");
  assert.equal(normalizePath("//a//b"), "/a/b");
  assert.equal(pathError("/services/seo-riyadh"), null);
  assert.equal(pathError("/a/b/c/d/e"), null);
  for (const bad of ["/", "/en/services", "/en", "/admin/x", "/api/lead", "/_next/x", "/a b", "/a_b", "/-a", "/a-", "/a--b", "/a/b/c/d/e/f", "/عربي", "/a.html", `/${"a".repeat(121)}`]) {
    assert.ok(pathError(bad), `${bad} should be refused`);
  }
});

test("effective values: stored value, else the code default", () => {
  const d = defaults();
  const plain = effective(d, data());
  assert.equal(plain.title, "SEO title");
  assert.equal(plain.url, "/services/seo");
  assert.equal(plain.customPath, false);
  assert.equal(plain.listed, true);
  assert.equal(plain.faqSchema, true);
  assert.equal(plain.faqCustom, false);
  assert.equal(plain.canonical, "/services/seo");
  assert.equal(plain.lastmod, "2026-12-10");
  assert.equal(plain.updatedAt, null);

  const e = effective(d, data([row({ metaTitle: "New", path: "/services/search", faq: [], noindex: true })]));
  assert.equal(e.title, "New");
  assert.equal(e.description, "SEO description");
  assert.equal(e.url, "/services/search");
  assert.equal(e.customPath, true);
  assert.equal(e.faqSchema, false, "an emptied FAQ outputs no schema");
  assert.equal(e.faqCustom, true);
  assert.equal(e.listed, false, "noindex leaves the sitemap");
  assert.equal(e.lastmod, "2026-12-21T10:00:00.000Z");

  const en = effective(defaults({ lang: "en", faqSchema: false }), data([row({ lang: "en", faq: [{ q: "x", a: "y" }] })]));
  assert.equal(en.url, "/en/services/seo");
  assert.equal(en.faqSchema, true, "edited questions get FAQPage schema on any page");

  assert.equal(effective(d, data([row({ inSitemap: false })])).listed, false);
  assert.equal(effective(d, data([row({ canonical: "https://www.ogpdigital.com/services/seo" })])).canonicalSelf, true);
  const other = effective(d, data([row({ canonical: "/services" })]));
  assert.equal(other.canonicalSelf, false);
  assert.equal(other.listed, false, "a page canonical to another URL leaves the sitemap");
  assert.equal(effective(d, data([], { schemaTypes: { "/services/seo": "Article" } })).schemaType, "Article");
});

test("the homepage lastmod follows /admin/seo edits", () => {
  const d = defaults({ key: "/", type: "home", updated: "2026-12-10" });
  assert.equal(effective(d, data([], { settingsUpdatedAt: "2026-12-15T08:00:00.000Z" })).lastmod, "2026-12-15T08:00:00.000Z");
  assert.equal(effective(d, data([], { settingsUpdatedAt: "2026-12-01T08:00:00.000Z" })).lastmod, "2026-12-10");
});

test("hreflang links the two languages only when both are indexable", () => {
  const ar = effective(defaults(), data());
  const en = effective(defaults({ lang: "en" }), data());
  assert.deepEqual(hreflang(ar, en), { ar: "/services/seo", en: "/en/services/seo", "x-default": "/services/seo" });
  const enHidden = effective(defaults({ lang: "en" }), data([row({ lang: "en", noindex: true })]));
  assert.equal(hreflang(ar, enHidden), null);
  const moved = effective(defaults({ lang: "en" }), data([row({ lang: "en", path: "/services/search-engine-optimization" })]));
  assert.deepEqual(hreflang(ar, moved), { ar: "/services/seo", en: "/en/services/search-engine-optimization", "x-default": "/services/seo" });
});

test("the proxy rewrites a new URL to its page, and 301s the old ones", () => {
  const table = {
    live: { ar: { "/services/seo": "/services/search" }, en: { "/about": "/about-us" } },
    redirects: { "/old-blog": "/blog", "/services/seo-old": "/services/search" },
  };
  const c = compileRoutes(table);
  assert.deepEqual(decideRoute("/services/search", c), { kind: "rewrite", to: "/services/seo" });
  assert.deepEqual(decideRoute("/services/seo", c), { kind: "redirect", to: "/services/search" });
  assert.deepEqual(decideRoute("/en/about-us", c), { kind: "rewrite", to: "/en/about" });
  assert.deepEqual(decideRoute("/en/about", c), { kind: "redirect", to: "/en/about-us" });
  assert.deepEqual(decideRoute("/about", c), { kind: "pass" }, "the Arabic page did not move");
  assert.deepEqual(decideRoute("/old-blog", c), { kind: "redirect", to: "/blog" });
  assert.deepEqual(decideRoute("/old-blog/", c), { kind: "redirect", to: "/blog" });
  assert.deepEqual(decideRoute("/services", c), { kind: "pass" });
  assert.deepEqual(decideRoute("/", c), { kind: "pass" });
});

test("a live URL wins over a redirect and over another page's old address", () => {
  // /about moved to /about-us; then /work took the free /about address
  const c = compileRoutes({ live: { ar: { "/about": "/about-us", "/work": "/about" }, en: {} }, redirects: { "/about": "/about-us" } });
  assert.deepEqual(decideRoute("/about", c), { kind: "rewrite", to: "/work" });
  assert.deepEqual(decideRoute("/about-us", c), { kind: "rewrite", to: "/about" });
  assert.deepEqual(decideRoute("/work", c), { kind: "redirect", to: "/about" });
});

test("live routes come from stored paths", () => {
  assert.deepEqual(liveRoutes(data([row({ path: "/services/search" }), row({ key: "/about", lang: "en", path: null })])), {
    ar: { "/services/seo": "/services/search" },
    en: {},
  });
});

test("moving a page adds a 301 and flattens chains", () => {
  const plan = planMove([{ from: "/a", to: "/b" }, { from: "/x", to: "/c" }, { from: "/c", to: "/z" }], "/b", "/c");
  assert.deepEqual(plan.insert, { from: "/b", to: "/c" });
  assert.deepEqual(plan.retarget, [{ from: "/a", to: "/c" }]);
  assert.deepEqual(plan.deleteFrom, ["/c"], "the new address is live, its old redirect goes");
  const back = planMove([{ from: "/a", to: "/b" }], "/b", "/a");
  assert.deepEqual(back.deleteFrom, ["/a"]);
  assert.deepEqual(back.retarget, [], "no self-redirect");
  assert.deepEqual(back.insert, { from: "/b", to: "/a" });
  assert.equal(planMove([], "/a", "/a").insert, null);
});

test("manual redirects: no loops, no live sources, chains flattened", () => {
  const live = new Set(["/", "/en", "/blog", "/services/seo"]);
  const existing = [{ from: "/old", to: "/older" }, { from: "/older", to: "/blog" }];
  assert.deepEqual(planRedirect("/legacy/", "/old", existing, live), { from: "/legacy", to: "/blog", retarget: [] });
  assert.deepEqual(planRedirect("/x", "https://example.com/y", [], live), { from: "/x", to: "https://example.com/y", retarget: [] });
  assert.ok(planRedirect("/blog", "/services/seo", [], live).error, "a live page cannot be redirected");
  assert.ok(planRedirect("/a", "/a", [], live).error);
  assert.ok(planRedirect("/a", "/nowhere", [], live).error, "the target must be a page");
  assert.ok(planRedirect("/a", "ftp://x", [], live).error);
  assert.ok(planRedirect("blog", "/blog", [], live).error);
  assert.ok(planRedirect("/admin/x", "/blog", [], live).error);
  const loop = planRedirect("/b", "/a", [{ from: "/a", to: "/b" }], new Set([...live]));
  assert.ok(loop.error, "a -> b -> a is refused");
  const flat = planRedirect("/new", "/blog", [{ from: "/x", to: "/new" }], live);
  assert.deepEqual(flat.retarget, [{ from: "/x", to: "/blog" }]);
});

test("FAQ items are trimmed and checked", () => {
  assert.deepEqual(cleanFaq([{ q: " Q ", a: " A " }, { q: "", a: "" }]), { items: [{ q: "Q", a: "A" }] });
  assert.ok(cleanFaq([{ q: "Q", a: "" }]).error);
  assert.ok(cleanFaq("nope").error);
  assert.ok(cleanFaq(Array.from({ length: 31 }, () => ({ q: "q", a: "a" }))).error);
});

test("values equal to the code default are not stored", () => {
  const d = defaults();
  assert.deepEqual(toStored(input(), d), {
    path: null,
    metaTitle: null,
    metaDescription: null,
    h1: null,
    focusKeyword: null,
    noindex: false,
    canonical: null,
    inSitemap: true,
    breadcrumb: null,
    faq: null,
  });
  const s = toStored(input({ metaTitle: " New title ", path: "Services/Search/", h1: "", canonical: "https://www.ogpdigital.com/services/search", faq: [], focusKeyword: " seo riyadh " }), d);
  assert.equal(s.metaTitle, "New title");
  assert.equal(s.path, "/services/search");
  assert.equal(s.h1, null, "an empty H1 means the default");
  assert.equal(s.canonical, null, "a canonical to the page itself is the default");
  assert.deepEqual(s.faq, []);
  assert.equal(s.focusKeyword, "seo riyadh");
  assert.equal(toStored(input({ path: "/anything" }), defaults({ key: "/", type: "home" })).path, null, "the homepage keeps /");
});

test("form checks", () => {
  const d = defaults();
  assert.deepEqual(validateInput(input(), d), {});
  assert.ok(validateInput(input({ path: "/en/x" }), d).path);
  assert.ok(validateInput(input({ canonical: "javascript:alert(1)" }), d).canonical);
  assert.equal(validateInput(input({ canonical: "https://www.ogpdigital.com/services" }), d).canonical, undefined);
  assert.ok(validateInput(input({ metaTitle: "x".repeat(201) }), d).metaTitle);
  assert.ok(validateInput(input({ faq: [{ q: "q", a: "" }] }), d).faq);
});

test("warnings for a shared meta title or focus keyword", () => {
  const a = { ...effective(defaults(), data([row({ focusKeyword: "SEO Riyadh" })])) };
  const b = { ...effective(defaults({ key: "/blog", type: "blog", title: "SEO title" }), data([row({ key: "/blog", focusKeyword: "seo riyadh" })])) };
  const c = { ...effective(defaults({ key: "/about", lang: "en", title: "About" }), data()) };
  const w = pageWarnings(a, [a, b, c]);
  assert.equal(w.length, 2);
  assert.match(w.join("\n"), /meta title.*\/blog/);
  assert.match(w.join("\n"), /focus keyword.*\/blog/);
  assert.deepEqual(pageWarnings(c, [a, b, c]), []);
});

test("Arabic and percent-encoded addresses match the same redirect", () => {
  const live = new Set(["/services", "/about"]);
  const plan = planRedirect("/%D8%AE%D8%AF%D9%85%D8%A7%D8%AA%D9%86%D8%A7/", "/about", [], live);
  assert.equal(plan.from, "/خدماتنا", "stored as people read it");
  const c = compileRoutes({ live: { ar: {}, en: {} }, redirects: { [plan.from]: plan.to } });
  // the proxy sees the encoded form
  assert.deepEqual(decideRoute(new URL("https://x/خدماتنا").pathname, c), { kind: "redirect", to: "/about" });
  assert.deepEqual(decideRoute("/%E0%A4%A", c), { kind: "pass" }, "a broken escape is left as it is");
});

test("only old-site file endings can be redirected, and the proxy matcher lets them in", () => {
  const live = new Set(["/services"]);
  assert.equal(planRedirect("/old-page.html", "/services", [], live).from, "/old-page.html");
  assert.equal(planRedirect("/index.php", "/services", [], live).from, "/index.php");
  assert.match(planRedirect("/brochure.pdf", "/services", [], live).error, /\.html/);
  assert.match(planRedirect("/img/logo.png", "/services", [], live).error, /\.html/);
  assert.ok(planRedirect("/v1.2/page", "/services", [], live).from, "a dot in a folder name is fine");
  for (const ext of ["html", "htm", "php", "asp", "aspx", "HTML"]) assert.ok(LEGACY_EXTENSIONS.test(`/a.${ext}`), ext);
  const matcher = fs.readFileSync(new URL("../proxy.ts", import.meta.url), "utf8").match(/matcher: \[([^\]]*)\]/)[1];
  assert.ok(matcher.includes("\\\\.(?:html?|php|aspx?))"), "proxy.ts matcher and LEGACY_EXTENSIONS list the same endings");
});

test("page keys: the proxy's list matches the pages in the code, and their own routes are recognised", () => {
  const baseline = JSON.parse(fs.readFileSync(new URL("./baseline.json", import.meta.url), "utf8"));
  const arabic = Object.keys(baseline.pages).filter((p) => p !== "/en" && !p.startsWith("/en/"));
  // blog categories and articles live in the database (or come from the code without one): not in the static list
  const fromBlog = arabic.filter((p) => p.startsWith("/blog/"));
  assert.equal(fromBlog.length, 10);
  assert.deepEqual([...PAGE_KEY_LIST].sort(), arabic.filter((p) => !fromBlog.includes(p)).sort());
  for (const p of ["/", "/en", "/en/", "/services/seo", "/en/services/seo/", "/privacy", "/blog", "/en/blog"]) assert.ok(isKeyUrl(p, PAGE_KEY_LIST), p);
  for (const p of ["/services/seo-riyadh", "/en/x", "/old-page.html", "/enx", "/blogx", "/authors", "/en/authorsx"]) assert.ok(!isKeyUrl(p, PAGE_KEY_LIST), p);
});

test("blog posts, categories and author pages are known routes for the proxy", () => {
  for (const p of ["/blog/roas-vs-roi", "/blog/category/seo", "/en/blog/new-post/", "/authors/omar", "/en/authors/omar"]) assert.ok(isKeyUrl(p, PAGE_KEY_LIST), p);
});
