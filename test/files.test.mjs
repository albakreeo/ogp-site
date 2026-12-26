// robots.txt and llms.txt, editable in /admin/files: the defaults are exactly what the site served before they became
// editable (test/fixtures holds those bytes), and the checks keep a bad edit from hiding the site or breaking a file.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test } from "node:test";
import { DEFAULT_LLMS, LIMITS, checkLlms, checkRobots, defaultRobots, llmsBlogSection, servedLlms } from "../lib/files.ts";
import { startSite } from "./site.mjs";

const ORIGIN = "https://www.ogpdigital.com";
const fixture = (f) => fs.readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");
const ROBOTS = defaultRobots(ORIGIN);

test("the defaults are the recorded texts (robots.txt as served before; llms.txt with its Arabic summary line)", () => {
  assert.equal(ROBOTS, fixture("robots.txt"));
  assert.equal(DEFAULT_LLMS, fixture("llms.txt"));
  // a short summary in Arabic right after the English one, in the same quote block (for Omar's review)
  assert.match(DEFAULT_LLMS, /^# OGP — Online Growth Partner\n\n> OGP \(Online Growth Partner[^\n]+\n>\n> [^\n]*أونلاين جروث بارتنر[^\n]+\n\n/);
  assert.ok(!fs.existsSync(new URL("../public/llms.txt", import.meta.url)), "the route serves llms.txt now: a file in public/ would clash with it");
});

test("robots.txt: the default passes unchanged; line endings and trailing spaces are tidied", () => {
  assert.deepEqual(checkRobots(ROBOTS, ORIGIN), { text: ROBOTS, errors: [], blocksAll: false, sitemapAdded: false });
  const messy = "User-agent: *  \r\nDisallow: /admin\r\n\r\n\r\nSitemap: https://www.ogpdigital.com/sitemap.xml\r\n\r\n";
  assert.equal(checkRobots(messy, ORIGIN).text, "User-agent: *\nDisallow: /admin\n\n\nSitemap: https://www.ogpdigital.com/sitemap.xml\n");
  const ok = "# crawlers\nUser-agent: Googlebot\nUser-agent: Bingbot\nAllow: /\nDisallow: /tmp/ # old files\nCrawl-delay: 2\n\nuser-agent: *\ndisallow: /*?sort=\nallow:\nSitemap: https://www.ogpdigital.com/sitemap.xml\n";
  assert.deepEqual(checkRobots(ok, ORIGIN).errors, [], "comments, several agents per group, lower-case names, an empty rule");
});

test("robots.txt: known directives only, rules after a User-agent line, paths and URLs checked, size limited", () => {
  const errs = (t) => checkRobots(t, ORIGIN).errors.join("\n");
  assert.match(errs("User-agent: *\nNoindex: /x\n"), /Line 2: .*Noindex/);
  assert.match(errs("Disallow: /admin\nUser-agent: *\n"), /Line 1: .*after a User-agent line/);
  assert.match(errs("User-agent: *\nDisallow admin\n"), /Line 2: /);
  assert.match(errs("User-agent: *\nDisallow: admin\n"), /Line 2: .*start with \/ or \*/);
  assert.match(errs("User-agent:\nDisallow: /x\n"), /Line 1: .*robot/);
  assert.match(errs("User-agent: *\nCrawl-delay: soon\n"), /Line 2: .*number/);
  assert.match(errs("User-agent: *\nSitemap: /sitemap.xml\n"), /Line 2: .*full http/);
  assert.match(errs(""), /empty/i);
  assert.match(errs(`User-agent: *\n${"Disallow: /x\n".repeat(LIMITS.robots / 10)}`), /longer than/);
});

test("robots.txt: the Sitemap line is always kept, added back when removed", () => {
  const r = checkRobots("User-agent: *\nDisallow: /admin\n", ORIGIN);
  assert.equal(r.sitemapAdded, true);
  assert.equal(r.text, "User-agent: *\nDisallow: /admin\n\nSitemap: https://www.ogpdigital.com/sitemap.xml\n");
  assert.equal(checkRobots("User-agent: *\nDisallow: /admin\nSitemap: https://example.com/other.xml\n", ORIGIN).sitemapAdded, true, "another sitemap does not count");
  assert.equal(checkRobots("Sitemap: https://www.ogpdigital.com/sitemap.xml\nUser-agent: *\nDisallow:\n", ORIGIN).sitemapAdded, false);
});

test("robots.txt: Disallow: / for every robot is flagged (the editor asks to confirm)", () => {
  const all = (t) => checkRobots(t, ORIGIN).blocksAll;
  assert.equal(all("User-agent: *\nDisallow: /\n"), true);
  assert.equal(all("User-agent: Googlebot\nUser-agent: *\nDisallow: /*\n"), true);
  assert.equal(all("User-agent: *\nDisallow: /admin\n"), false);
  assert.equal(all("User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n"), false, "one robot only");
  assert.equal(all(ROBOTS), false);
});

test("llms.txt: starts with a # title, plain text and Markdown only, size limited", () => {
  assert.deepEqual(checkLlms(DEFAULT_LLMS), { text: DEFAULT_LLMS, errors: [] });
  assert.equal(checkLlms("# OGP\r\n\r\n> Summary  \r\n\r\n\r\n").text, "# OGP\n\n> Summary\n", "line endings and the end tidied");
  const errs = (t) => checkLlms(t).errors.join("\n");
  assert.match(errs("OGP\n\nText\n"), /start with "# "/);
  assert.match(errs("#OGP\n"), /start with "# "/);
  assert.match(errs("# OGP\n\n<script>alert(1)</script>\n"), /Line 3: .*HTML/);
  assert.match(errs('# OGP\n<div class="x">a</div>\n'), /Line 2: .*HTML/);
  assert.match(errs("# OGP\n<!-- note -->\n"), /HTML/);
  assert.match(errs("# OGP\n<br/>\n"), /HTML/);
  assert.equal(errs("# OGP\n\n- Site: <https://www.ogpdigital.com/>\n- 2 < 3 and 5 > 4\n"), "", "Markdown autolinks and comparisons are not HTML");
  assert.match(errs(`# OGP\n${"x".repeat(LIMITS.llms)}\n`), /longer than/);
  assert.match(errs(""), /empty/i);
});

const link = (url, title, indexable = true) => ({ url, title, indexable });
const pair = (type, key, ar, en, over = {}) => ({ type, ar: link(key, ar, over.ar ?? true), en: link(`/en${key}`, en, over.en ?? true) });

test("llms.txt: the Blog section lists the blog, its categories in both languages and every post per language, as live URLs", () => {
  const pages = [
    pair("blog", "/blog", "المدونة", "Blog"),
    pair("category", "/blog/category/paid-ads", "الإعلانات المدفوعة", "Paid ads"),
    pair("category", "/blog/category/seo", "السيو", "SEO", { ar: false }),
    pair("article", "/blog/roas-vs-roi", "ROAS أم ROI؟", "ROAS vs ROI [2026]"),
    { type: "article", ar: link("/blog/ar-only", "مقال", true), en: null },
    { type: "article", ar: null, en: link("/en/blog/moved-en", "Hidden", false) },
    { type: "article", ar: link("/blog/x", "  سطر\nثان  ", true), en: link("/en/blog/new-address", "New address", true) },
  ];
  assert.equal(
    llmsBlogSection(pages, ORIGIN),
    `## Blog

Practical articles on paid ads, conversion tracking, conversion rate and SEO for businesses in Saudi Arabia. Each post is written for one language: the Arabic and English articles are separate.

- [Blog, Arabic](https://www.ogpdigital.com/blog)
- [Blog, English](https://www.ogpdigital.com/en/blog)

### Categories

- [Paid ads](https://www.ogpdigital.com/en/blog/category/paid-ads) ([Arabic: الإعلانات المدفوعة](https://www.ogpdigital.com/blog/category/paid-ads))
- [SEO](https://www.ogpdigital.com/en/blog/category/seo)

### Articles in Arabic

- [ROAS أم ROI؟](https://www.ogpdigital.com/blog/roas-vs-roi)
- [مقال](https://www.ogpdigital.com/blog/ar-only)
- [سطر ثان](https://www.ogpdigital.com/blog/x)

### Articles in English

- [ROAS vs ROI \\[2026\\]](https://www.ogpdigital.com/en/blog/roas-vs-roi)
- [New address](https://www.ogpdigital.com/en/blog/new-address)
`,
  );
  assert.ok(!llmsBlogSection([pair("blog", "/blog", "المدونة", "Blog")], ORIGIN).includes("### Articles"), "no heading without posts");
});

test("llms.txt is the edited text, then the generated Blog section", () => {
  const section = llmsBlogSection([pair("blog", "/blog", "المدونة", "Blog")], ORIGIN);
  assert.equal(servedLlms(DEFAULT_LLMS, section), `${DEFAULT_LLMS}\n${section}`);
  assert.equal(servedLlms("# OGP\n\nShort", section), `# OGP\n\nShort\n\n${section}`, "a stored text without its final newline");
});

let site;
before(async () => {
  site = await startSite();
});
after(() => site?.stop());

test("without a database the site serves the defaults, byte for byte, as plain UTF-8 text; llms.txt ends with the blog's articles", async () => {
  const res = await fetch(`${site.base}/robots.txt`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.equal(Buffer.compare(Buffer.from(await res.arrayBuffer()), Buffer.from(ROBOTS)), 0);

  const llms = await fetch(`${site.base}/llms.txt`);
  assert.equal(llms.status, 200);
  assert.equal(llms.headers.get("content-type"), "text/plain; charset=utf-8");
  const text = await llms.text();
  assert.ok(text.startsWith(`${DEFAULT_LLMS}\n## Blog\n`), text.slice(DEFAULT_LLMS.length - 50, DEFAULT_LLMS.length + 50));
  // every blog URL of the site (from the baseline: the articles in the code) is in its place
  const paths = Object.keys(JSON.parse(fixture("../baseline.json")).pages);
  const [, cats, arPosts, enPosts] = text.slice(DEFAULT_LLMS.length).split(/^### (?:Categories|Articles in Arabic|Articles in English)$/m);
  const posts = paths.filter((p) => /^(\/en)?\/blog\/(?!category\/)[a-z0-9-]+$/.test(p));
  assert.equal(posts.length, 12);
  for (const p of posts) assert.ok((p.startsWith("/en/") ? enPosts : arPosts).includes(`](${ORIGIN}${p})`), p);
  for (const p of paths.filter((x) => x.includes("/blog/category/"))) assert.ok(cats.includes(`(${ORIGIN}${p})`), p);
  for (const p of ["/blog", "/en/blog"]) assert.ok(text.includes(`](${ORIGIN}${p})\n`), p);
});
