// End-to-end check of the "Page content" editor in /admin/pages/edit on a local stack (PGlite + `next start`, see
// stack.mjs) driven by headless Chromium. Not part of `node --test test/*.test.mjs`. Run after `npm run build`:
//   PLAYWRIGHT_CORE=<path to a playwright-core package> CHROMIUM=<chrome-headless-shell binary> node --test test/e2e/content.e2e.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test as nodeTest } from "node:test";
import { readPage } from "../site.mjs";
import { ADMIN, startStack } from "./stack.mjs";

const { chromium } = await import(`${process.env.PLAYWRIGHT_CORE}/index.mjs`);

// a made-up Blob token: upload permits are signed locally with it, and the store itself is answered in the browser
const TOKEN = ["vercel", "blob", "rw", "e2estore", "local-test-only"].join("_");
const CARD = fs.readFileSync(new URL("../../public/og-default.png", import.meta.url));
const IMG = "https://e2estore.public.blob.vercel-storage.com/pages/orders-chart-Zx81q.png";

let stack, browser, ctx, page;
before(async () => {
  stack = await startStack({ env: { BLOB_READ_WRITE_TOKEN: TOKEN } });
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  ctx = await browser.newContext({ httpCredentials: ADMIN, viewport: { width: 1440, height: 900 } });
  await ctx.route(/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//, (r) => r.fulfill({ status: 200, contentType: "image/png", body: CARD }));
  page = await ctx.newPage();
});
after(async () => {
  await browser?.close();
  await stack?.stop();
});

/** A failing step leaves a screenshot of the browser in E2E_SHOTS (when set). */
const test = (name, fn) =>
  nodeTest(name, async (t) => {
    try {
      await fn(t);
    } catch (err) {
      if (process.env.E2E_SHOTS) {
        fs.mkdirSync(process.env.E2E_SHOTS, { recursive: true });
        await page.screenshot({ path: `${process.env.E2E_SHOTS}/content-${name.replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}.png`, fullPage: true }).catch(() => {});
      }
      throw err;
    }
  });

const html = async (p) => (await fetch(stack.base + p)).text();
const routes = () => new Promise((r) => setTimeout(r, 1200)); // the proxy re-reads its route table every 500 ms here
const stored = async (key, lang) => (await stack.sql("select content from page_translations where page_key = $1 and lang = $2", [key, lang])).rows[0]?.content ?? null;
/** The HTML of one band of a page, by its id. */
const band = (h, id) => h.split(`id="${id}"`)[1]?.split("</section>")[0] ?? "";

async function edit(key, lang, p = page) {
  await p.goto(`${stack.base}/admin/pages/edit?key=${encodeURIComponent(key)}&lang=${lang}`);
  await p.waitForSelector('form [name="metaTitle"]');
}
const ALERT = '[role="alert"]:not(#__next-route-announcer__)';
async function save(p = page, button = "Save") {
  await p.getByRole("button", { name: button, exact: true }).click();
  await p.waitForSelector(`[role="status"]:has-text("Saved"), ${ALERT}:not(:empty)`);
  return (await p.locator(ALERT).allTextContents()).join(" ").trim();
}
/** Opens a section block of the content editor. */
async function open(section, p = page) {
  const block = p.locator(`details[data-section="${section}"]`);
  if (!(await block.evaluate((d) => d.open))) await block.locator("summary").click();
  return block;
}
const field = (id, p = page) => p.locator(`[data-field="${id}"]`);

/** Answers Vercel's Blob API in the browser: every upload "lands" at `url`. Returns the requests it got. */
async function fakeStore(p, url) {
  const sent = [];
  await p.route("https://vercel.com/api/blob/**", async (r) => {
    const req = r.request();
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "PUT" } });
    sent.push({ method: req.method(), url: req.url() });
    const pathname = new URL(url).pathname.slice(1);
    await r.fulfill({
      status: 200,
      headers: { "access-control-allow-origin": "*", "content-type": "application/json" },
      body: JSON.stringify({ url, downloadUrl: `${url}?download=1`, pathname, contentType: "image/png", contentDisposition: `inline; filename="${pathname.split("/").pop()}"` }),
    });
  });
  return sent;
}

test("the editor lists the page's sections; nothing is stored by a save without changes", async () => {
  await edit("/services/seo", "en");
  const sections = await page.locator("details[data-section]").evaluateAll((ds) => ds.map((d) => d.dataset.section));
  for (const s of ["hero", "deliver", "kpis", "platforms", "mistakes", "pricing", "faq"]) assert.ok(sections.includes(s), s);
  assert.ok(!sections.includes("cta"), "the closing band stays in the code");
  await page.getByText("What exactly we do").first().waitFor();
  assert.equal(await save(), "");
  assert.equal(await stored("/services/seo", "en"), null);
});

test("a heading and a card edited in English show on the English page; the Arabic page stays as it was", async () => {
  const arBefore = readPage(await html("/services/seo"));
  const icons = (h) => (band(h, "deliver").match(/<svg/g) ?? []).length;
  const iconsBefore = icons(await html("/en/services/seo"));
  await edit("/services/seo", "en");
  await open("deliver");
  await field("deliver.title").locator("input, textarea").first().fill("What we deliver, step by step");
  const card2 = field("deliver.items").getByLabel("Card 2 title");
  const was = await card2.inputValue();
  await card2.fill("Technical SEO audit (edited)");
  assert.equal(await save(), "");
  const en = await html("/en/services/seo");
  assert.ok(band(en, "deliver").includes("What we deliver, step by step"));
  assert.ok(band(en, "deliver").includes("Technical SEO audit (edited)"));
  assert.ok(!band(en, "deliver").includes(`>${was}<`), "the old card title is gone");
  assert.equal(icons(en), iconsBefore, "the cards keep their icons");
  const c = await stored("/services/seo", "en");
  assert.deepEqual(Object.keys(c).sort(), ["deliver.items", "deliver.title"], "only the edited fields are stored");
  assert.deepEqual(readPage(await html("/services/seo")), arBefore, "the Arabic page is untouched");
  assert.equal(await stored("/services/seo", "ar"), null);
});

test("a card added and the 'Reset to default' of a section", async () => {
  await edit("/services/seo", "en");
  const kpis = await open("kpis");
  const before = await field("kpis.items").getByLabel(/Card \d+ title/).count();
  await kpis.getByRole("button", { name: "Add card" }).click();
  await field("kpis.items").getByLabel(`Card ${before + 1} title`).fill("Calls from Google Maps");
  await field("kpis.items").getByLabel(`Card ${before + 1} text`).fill("Counted per week, with the source");
  assert.equal(await save(), "");
  assert.ok(band(await html("/en/services/seo"), "kpis").includes("Calls from Google Maps"));
  await edit("/services/seo", "en");
  const deliver = await open("deliver");
  await deliver.locator("summary .cb-reset").click();
  assert.equal(await save(), "");
  const c = await stored("/services/seo", "en");
  assert.deepEqual(Object.keys(c), ["kpis.items"], "the reset section is the code default again");
  assert.ok(band(await html("/en/services/seo"), "deliver").includes("What exactly we do"));
});

test("a rich-text link picked from the page list follows the page's new URL", async () => {
  await edit("/services/seo", "en");
  // the band has a text editor per card: the first one
  const block = (await open("platforms")).locator(".body-editor").first();
  const editor = block.locator(".rich[contenteditable=true]");
  await editor.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.type(" Read about tracking.");
  for (let i = 0; i < "tracking.".length; i++) await page.keyboard.press("Shift+ArrowLeft");
  await block.getByRole("button", { name: "Link", exact: true }).click();
  await block.getByLabel("Link to a page on this site").selectOption("/services/tracking-analytics");
  await block.getByRole("group", { name: "Link" }).getByRole("button", { name: "Apply" }).click();
  assert.equal(await save(), "");
  assert.ok(band(await html("/en/services/seo"), "platforms").includes('href="/en/services/tracking-analytics"'));
  const body = JSON.stringify(Object.entries(await stored("/services/seo", "en")).find(([k]) => k.startsWith("platforms."))[1]);
  assert.ok(body.includes('"href":"/services/tracking-analytics"'), "stored as the page key");

  await edit("/services/tracking-analytics", "en");
  await page.fill('[name="path"]', "/services/tracking-ga4");
  assert.equal(await save(), "");
  await routes();
  const h = band(await html("/en/services/seo"), "platforms");
  assert.ok(h.includes('href="/en/services/tracking-ga4"'), "the link follows the new URL");
  assert.ok(!h.includes('href="/en/services/tracking-analytics"'));
});

test("a picture goes to the pages/ folder with its alt text; one without alt text is refused", async () => {
  const sent = await fakeStore(page, IMG);
  await edit("/services/seo", "en");
  const block = (await open("platforms")).locator(".body-editor").first();
  await block.locator(".rich[contenteditable=true]").click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await block.getByRole("button", { name: "Insert an image" }).click();
  await block.getByLabel("Image file").setInputFiles({ name: "Orders Chart.png", mimeType: "image/png", buffer: CARD });
  await block.getByLabel(/alt text, required/).fill("Orders per week after the SEO work");
  await block.getByRole("button", { name: "Upload and insert" }).click();
  await block.locator(`img[src="${IMG}"]`).waitFor();
  assert.equal(new URL(sent.find((r) => r.url.includes("pathname=")).url).searchParams.get("pathname"), "pages/orders-chart.png");
  assert.equal(await save(), "");
  assert.match(band(await html("/en/services/seo"), "platforms"), /<figure><img alt="Orders per week after the SEO work"/);

  // the editor never lets a picture through without alt text; the server refuses one all the same
  await edit("/services/seo", "en");
  await page.locator('input[name="content"]').evaluate((el, img) => {
    const c = JSON.parse(el.value);
    const id = Object.keys(c).find((k) => k.startsWith("platforms."));
    c[id].body.content.push({ type: "image", attrs: { src: img, alt: "" } });
    el.value = JSON.stringify(c);
  }, IMG);
  assert.match(await save(), /needs alt text/);
  assert.match(band(await html("/en/services/seo"), "platforms"), /alt="Orders per week after the SEO work"/, "nothing changed");
});

test("two editors saving the same page's content get a conflict warning", async () => {
  const other = await ctx.newPage();
  await edit("/about", "ar");
  await edit("/about", "ar", other);
  await open("values");
  await field("values.title").locator("input, textarea").first().fill("قيمنا في العمل");
  assert.equal(await save(), "");
  await open("values", other);
  await field("values.title", other).locator("input, textarea").first().fill("قيمنا الثلاث");
  assert.match(await save(other), /Someone saved/);
  assert.equal(await save(other, "Save anyway"), "");
  assert.ok(band(await html("/about"), "values").includes("قيمنا الثلاث"));
  await other.close();
});

test("restoring the first version brings back the code's texts", async () => {
  await edit("/services/seo", "en");
  await page.getByText(/content fields? edited/).first().waitFor();
  await page.getByRole("button", { name: "Restore" }).last().click();
  await page.waitForURL(/restored/);
  assert.equal(await stored("/services/seo", "en"), null);
  const h = await html("/en/services/seo");
  assert.ok(!h.includes("Calls from Google Maps") && !h.includes("orders-chart"));
  assert.ok(band(h, "deliver").includes("What exactly we do"));
});
