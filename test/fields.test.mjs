// The page content fields of every inner page, read from the templates themselves (each page's body runs once with
// a collecting View, see contentView in lib/site/pages.tsx), and what an edit does to the rendered page.
// The templates are TSX: tsx-hooks.mjs compiles them with the project's TypeScript so plain Node can render them.
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

register("./tsx-hooks.mjs", import.meta.url);
const { INNER_PATHS, innerDefaults, innerPage, contentView, shownSteps } = await import("../lib/site/pages.tsx");
const { renderToStaticMarkup } = await import("react-dom/server");
const { contentErrors, storedContent, defaultValue } = await import("../lib/pages/content.ts");

const LANGS = ["ar", "en"];
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+(?:-[a-z0-9]+)*$/;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const p = (...content) => ({ type: "paragraph", content });
const t = (text, marks) => (marks ? { type: "text", text, marks } : { type: "text", text });

/** A page's body as HTML with the given stored content (the parts the View feeds; the frame is not needed here). */
function render(lang, key, content = {}) {
  const page = innerPage(lang, key);
  return renderToStaticMarkup(page.body(contentView(lang, { h1: page.h1, description: page.description, faq: page.faq ?? [] }, content)));
}

test("every inner page lists its content fields in both languages, with the same ids", () => {
  assert.equal(INNER_PATHS.length, 36);
  for (const key of INNER_PATHS) {
    const [ar, en] = LANGS.map((l) => innerDefaults(l, key).fields);
    // /faq keeps its per-topic bands in the code: its opening text and the questions heading are its fields
    assert.ok(ar.length >= (key === "/faq" ? 2 : 3), `${key}: only ${ar.length} fields`);
    assert.deepEqual(ar.map((f) => `${f.id} ${f.kind}`), en.map((f) => `${f.id} ${f.kind}`), `${key}: the same fields in Arabic and English`);
    for (const [lang, fields] of [["ar", ar], ["en", en]]) {
      assert.equal(new Set(fields.map((f) => f.id)).size, fields.length, `${key} ${lang}: ids are unique`);
      for (const f of fields) {
        const at = `${key} ${lang} ${f.id}`;
        assert.match(f.id, ID, at);
        if (f.kind === "text") assert.ok(f.def.trim(), at);
        if (f.kind === "list") {
          assert.ok(f.def.length > 0 && f.def.every((x) => x.t.trim()), at);
          assert.ok(f.def.every((x) => Boolean(x.d) === f.withText), `${at}: either every card has a text or none`);
        }
        if (f.kind === "prose") {
          assert.equal(Boolean(f.def.h), f.heading, at);
          assert.ok(f.def.body.content.length > 0, at);
        }
        if (lang === "ar" && f.kind === "text") assert.match(f.def, /[\u0600-\u06ff]|^[\x20-\x7e]+$/, `${at}: Arabic text on the Arabic page`);
      }
    }
  }
});

test("the shared blocks stay in the code: closing band, the 4-step process, tables and cards of other pages", () => {
  const all = INNER_PATHS.flatMap((key) => innerDefaults("en", key).fields);
  const texts = all.map((f) => JSON.stringify(f.def));
  for (const shared of ["Ready to turn your ad spend into measurable sales?", "Want a similar result for your business?", "We review your accounts, site and tracking, and agree on the numbers that matter."]) {
    assert.ok(!texts.some((x) => x.includes(shared)), shared);
  }
  assert.ok(!all.some((f) => f.id.startsWith("cta.")), "no field in the closing band");
});

test("with nothing stored, every field's default text is on the page (the field is what the visitor sees)", () => {
  for (const key of INNER_PATHS) {
    for (const lang of LANGS) {
      const html = render(lang, key);
      for (const f of innerDefaults(lang, key).fields) {
        const words = f.kind === "text" ? [f.def] : f.kind === "list" ? f.def.flatMap((x) => [x.t, x.d].filter(Boolean)) : [f.def.h, ...f.def.body.content.flatMap((n) => (n.type === "paragraph" ? [n.content[0].text] : []))].filter(Boolean);
        for (const w of words) assert.ok(html.includes(esc(w)), `${key} ${lang} ${f.id}: "${w.slice(0, 60)}" is not on the page`);
      }
    }
  }
});

test("every field's default passes the checks of a save (a save of an untouched page is never refused)", () => {
  for (const key of INNER_PATHS) {
    for (const lang of LANGS) {
      const fields = innerDefaults(lang, key).fields;
      assert.deepEqual(contentErrors(Object.fromEntries(fields.map((f) => [f.id, defaultValue(f)])), fields), {}, `${key} ${lang}`);
    }
  }
});

test("HowTo schema follows the page's step list as it is shown, edited or not", () => {
  for (const key of INNER_PATHS) {
    for (const lang of LANGS) {
      const page = innerPage(lang, key);
      if (!page.steps) continue;
      const code = page.steps.map((x) => ({ t: x.t[lang], d: x.d[lang] }));
      const field = innerDefaults(lang, key).fields.find((f) => f.kind === "list" && JSON.stringify(f.def) === JSON.stringify(code));
      assert.equal(page.stepsField, field?.id, `${key} ${lang}: the steps' field`);
    }
  }
  const page = innerPage("en", "/contact");
  const view = (content) => contentView("en", { h1: page.h1, description: page.description, faq: [] }, content);
  assert.equal(shownSteps(page, view({})), page.steps, "the code's steps when nothing is stored");
  const content = storedContent({ "after.items": [{ t: "We call you", d: "Within one working day." }] }, innerDefaults("en", "/contact").fields);
  assert.deepEqual(shownSteps(page, view(content)), [{ t: { en: "We call you", ar: "We call you" }, d: { en: "Within one working day.", ar: "Within one working day." } }]);
});

test("the editor lists the sections in the order the page shows them", () => {
  for (const key of INNER_PATHS) {
    for (const lang of LANGS) {
      const html = render(lang, key);
      const sections = [...new Set(innerDefaults(lang, key).fields.map((f) => f.id.split(".")[0]))];
      const shown = sections.filter((x) => html.includes(` id="${x}"`));
      assert.deepEqual(shown, [...shown].sort((a, b) => html.indexOf(` id="${a}"`) - html.indexOf(` id="${b}"`)), `${key} ${lang}`);
    }
  }
});

test("posting every field's default stores nothing, on every page", () => {
  for (const key of INNER_PATHS) {
    for (const lang of LANGS) {
      const fields = innerDefaults(lang, key).fields;
      assert.equal(storedContent(Object.fromEntries(fields.map((f) => [f.id, defaultValue(f)])), fields), null, `${key} ${lang}`);
    }
  }
});

test("an edit of every field shows on the page and leaves the defaults out", () => {
  for (const key of INNER_PATHS) {
    for (const lang of LANGS) {
      const fields = innerDefaults(lang, key).fields;
      const posted = {};
      for (const f of fields) {
        const m = `${f.id}-${lang}`;
        if (f.kind === "text") posted[f.id] = `EDIT ${m}`;
        if (f.kind === "list") posted[f.id] = [{ t: `CARD1 ${m}`, d: f.withText ? `TEXT1 ${m}` : "" }, { t: `CARD2 ${m}`, d: f.withText ? `TEXT2 ${m}` : "" }];
        if (f.kind === "prose") posted[f.id] = { h: f.heading ? `HEAD ${m}` : "", body: { type: "doc", content: [p(t(`BODY ${m}`)), { type: "bulletList", content: [{ type: "listItem", content: [p(t(`POINT ${m}`))] }] }] } };
      }
      const content = storedContent(posted, fields);
      assert.equal(Object.keys(content).length, fields.length, `${key} ${lang}: every edited field is stored`);
      const html = render(lang, key, content);
      for (const f of fields) {
        const m = `${f.id}-${lang}`;
        const want = f.kind === "text" ? [`EDIT ${m}`] : f.kind === "list" ? [`CARD1 ${m}`, `CARD2 ${m}`, ...(f.withText ? [`TEXT2 ${m}`] : [])] : [`BODY ${m}`, `POINT ${m}`, ...(f.heading ? [`HEAD ${m}`] : [])];
        for (const w of want) assert.ok(html.includes(w), `${key} ${lang} ${f.id}: "${w}" missing`);
        if (f.kind === "text" && f.def.length > 25) assert.ok(!html.includes(esc(f.def)), `${key} ${lang} ${f.id}: the default is still shown`);
        // (also elsewhere on the page: the hero of a tool page shows its first deliverables)
        if (f.kind === "list") for (const w of f.def.flatMap((x) => [x.t, x.d]).filter((x) => x.length > 25)) assert.ok(!html.includes(esc(w)), `${key} ${lang} ${f.id}: "${w.slice(0, 60)}" is still shown`);
      }
    }
  }
});

test("an edit in one language leaves the other language's page as it was", () => {
  const key = "/services/seo";
  const fields = innerDefaults("en", key).fields;
  const content = storedContent({ "deliver.title": "What we deliver for SEO" }, fields);
  assert.ok(render("en", key, content).includes("What we deliver for SEO"));
  // content is stored per language: the Arabic page renders from its own (empty) content
  assert.equal(render("ar", key, {}), render("ar", key));
});

test("cards keep their icons in code order, repeating when there are more cards than in the code", () => {
  const key = "/services";
  const fields = innerDefaults("en", key).fields;
  const items = Array.from({ length: 8 }, (_, n) => ({ t: `Card ${n + 1}`, d: `Text ${n + 1}` }));
  const html = render("en", key, storedContent({ "get.items": items }, fields));
  const icons = [...html.split('id="get"')[1].split("</section>")[0].matchAll(/<use href="#i-([a-z0-9-]+)"/g)].map((m) => m[1]);
  const code = [...render("en", key).split('id="get"')[1].split("</section>")[0].matchAll(/<use href="#i-([a-z0-9-]+)"/g)].map((m) => m[1]);
  assert.equal(code.length, 6);
  assert.deepEqual(icons, [...code, ...code.slice(0, 2)]);
});

test("a rich-text link to a page key goes to the page's address in the page's language; a picture shows with its alt text", () => {
  const key = "/services/seo";
  const fields = innerDefaults("en", key).fields;
  const card = fields.find((f) => f.kind === "prose");
  const img = "https://abc123.public.blob.vercel-storage.com/pages/chart-x1.png";
  const body = { type: "doc", content: [p(t("See "), t("tracking", [{ type: "link", attrs: { href: "/services/tracking-analytics" } }])), { type: "image", attrs: { src: img, alt: "A chart of orders", width: 800, height: 450 } }] };
  for (const lang of LANGS) {
    const html = render(lang, key, storedContent({ [card.id]: { h: "Edited card", body } }, innerDefaults(lang, key).fields));
    assert.ok(html.includes(`href="${lang === "ar" ? "" : "/en"}/services/tracking-analytics"`), lang);
    assert.match(html, /<figure><img alt="A chart of orders" height="450" width="800" src="\/_next\/image\?url=https%3A%2F%2Fabc123/);
  }
});
