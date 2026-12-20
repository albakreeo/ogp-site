// The December 2026 design: homepage sections, new pages, links, languages and the admin-editable headings.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test } from "node:test";
import { CONTENT_FIELDS, pageText, readDefaults } from "../lib/content.ts";
import { readPage, startSite } from "./site.mjs";

const TOOLS = ["google-ads", "meta", "snapchat", "tiktok", "ga4", "gtm", "adjust", "looker-studio", "salla", "zid", "woocommerce"];
const HOME_SECTIONS = ["hero", "stats", "goals", "results", "services", "process", "industries", "growth", "tools", "why", "faq", "latest", "cta"];

let site;
const pages = {};
before(async () => {
  site = await startSite();
  const sitemap = await (await fetch(`${site.base}/sitemap.xml`)).text();
  for (const [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const p = new URL(url).pathname;
    pages[p] = await (await fetch(site.base + p)).text();
  }
});
after(() => site?.stop());

const visible = (html) => html.replace(/<script\b.*?<\/script>/gs, " ").replace(/<style\b.*?<\/style>/gs, " ").replace(/<[^>]+>/g, " ");

test("the homepage has the prototype's sections in its order, in both languages", () => {
  for (const p of ["/", "/en"]) {
    const ids = [...pages[p].matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, HOME_SECTIONS, p);
  }
});

test("no testimonials and no prototype notes anywhere", () => {
  for (const [p, html] of Object.entries(pages)) {
    const found = /client testimonials|شهادات العملاء|شهادة العميل|نموذج تصميم|للمعاينة|for the preview|\[رقم\]/i.exec(visible(html));
    assert.ok(!found, `${p}: ${found?.[0]}`);
  }
});

test("tools and contact pages exist in both languages with breadcrumbs, the form and one H1", () => {
  for (const path of [...TOOLS.map((t) => `/tools/${t}`), "/contact"]) {
    for (const p of [path, `/en${path}`]) {
      assert.ok(pages[p], `${p} is in the sitemap`);
      const d = readPage(pages[p]);
      assert.equal(d.h1, 1, p);
      assert.equal(d.formFields.length, 7, p); // company (honeypot), name, phone, email, site, need, consent
      assert.ok(d.title && d.title.length <= 65, `${p}: title "${d.title}"`);
      assert.ok(d.description.length >= 70 && d.description.length <= 165, `${p}: description of ${d.description.length}`);
      assert.ok(d.jsonLd.some((x) => x.startsWith("BreadcrumbList")), p);
    }
  }
});

test("titles and descriptions are unique", () => {
  for (const key of ["title", "description"]) {
    const seen = new Map();
    for (const [p, html] of Object.entries(pages)) {
      const v = readPage(html)[key];
      assert.ok(!seen.has(v), `${p} and ${seen.get(v)} share the ${key} "${v}"`);
      seen.set(v, p);
    }
  }
});

test("English pages carry no Arabic besides the language switch", () => {
  for (const [p, html] of Object.entries(pages)) {
    if (!/^\/en(\/(?!blog)|$)/.test(p)) continue; // articles may quote Arabic
    const left = visible(html).replace(/العربية/g, "").match(/[؀-ۿ][^<]{0,40}/);
    assert.ok(!left, `${p}: ${left?.[0]}`);
  }
});

test("every internal link opens and every anchor has a target", async () => {
  const status = new Map();
  for (const [p, html] of Object.entries(pages)) {
    for (const [, raw] of html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
      const [path, hash] = raw.replace(/&amp;/g, "&").split("#");
      if (/^(https?:|mailto:|tel:)/.test(raw)) continue;
      if (path && !status.has(path)) status.set(path, pages[path] ? 200 : (await fetch(site.base + path)).status);
      if (path) assert.equal(status.get(path), 200, `${p} links to ${path}`);
      const target = path ? pages[path] : html;
      if (hash) assert.ok(target?.includes(`id="${hash}"`), `${p} links to ${raw}`);
    }
  }
});

test("ids are unique and every icon and label reference resolves", () => {
  for (const [p, html] of Object.entries(pages)) {
    const body = html.replace(/<script\b.*?<\/script>/gs, "");
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], `${p}: duplicate ids`);
    for (const [, id] of body.matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(id), `${p}: icon ${id}`);
    for (const [, refs] of body.matchAll(/\saria-(?:labelledby|controls|describedby)="([^"]+)"/g)) for (const id of refs.split(" ")) assert.ok(ids.includes(id), `${p}: aria reference ${id}`);
  }
});

test("the ten admin headings keep their defaults and accept overrides", () => {
  const html = fs.readFileSync(new URL("../app/body.html", import.meta.url), "utf8");
  const defaults = readDefaults(html);
  for (const { key } of CONTENT_FIELDS) assert.ok(defaults[key]?.ar && defaults[key]?.en, key);
  const t = pageText(html, { "content.hero_h1.ar": "عنوان <جديد> & آخر" }, "ar");
  assert.equal(t.hero_h1, "عنوان <جديد> & آخر");
  assert.equal(t.services_h2, defaults.services_h2.ar);
  assert.equal(pageText(html, { "content.hero_h1.ar": "x" }, "en").hero_h1, defaults.hero_h1.en);
});

test("the default headings are on the pages", () => {
  const defaults = readDefaults(fs.readFileSync(new URL("../app/body.html", import.meta.url), "utf8"));
  for (const { key } of CONTENT_FIELDS) {
    const prefix = key === "clients_h2" ? "/work" : "";
    for (const lang of ["ar", "en"]) {
      const p = lang === "en" ? `/en${prefix}` : prefix || "/";
      assert.ok(visible(pages[p]).replace(/&#x27;/g, "'").replace(/&amp;/g, "&").includes(defaults[key][lang]), `${key} on ${p}`);
    }
  }
});
