// End-to-end check of saving a lead's status, tags and note in /admin/leads on a local stack (PGlite + `next start`,
// see stack.mjs) driven by headless Chromium. Not part of `node --test test/*.test.mjs`. Run after `npm run build`:
//   PLAYWRIGHT_CORE=<path to a playwright-core package> CHROMIUM=<chrome-headless-shell binary> node --test test/e2e/leads-edit.e2e.mjs
import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { ADMIN, startStack } from "./stack.mjs";

const { chromium } = await import(`${process.env.PLAYWRIGHT_CORE}/index.mjs`);

let stack, browser, page;
before(async () => {
  stack = await startStack();
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const ctx = await browser.newContext({ httpCredentials: ADMIN, viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  for (const [i, name] of ["First Lead", "Second Lead"].entries()) {
    const res = await fetch(`${stack.base}/api/lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": `198.51.100.${i + 1}` },
      body: JSON.stringify({ name, phone: "+966 55 123 4567", consent: true, lang: "en", need: "ads" }),
    });
    assert.equal(res.status, 200);
  }
});
after(async () => {
  await browser?.close();
  await stack?.stop();
});
beforeEach(async () => {
  await page.unrouteAll();
  await stack.sql("update leads set status = 'new', note = null, tags = '{}'");
  await page.goto(`${stack.base}/admin/leads`);
  await page.waitForLoadState("networkidle");
});

const card = (name) => page.locator("article.lead").filter({ hasText: name });
const fields = (name) => ({
  status: card(name).locator('select[name="status"]'),
  tags: card(name).locator('input[name="tags"]'),
  note: card(name).locator('textarea[name="note"]'),
  save: card(name).locator('.lead-edit button[type="submit"]'),
});
const values = async (name) => {
  const f = fields(name);
  return [await f.status.inputValue(), await f.tags.inputValue(), await f.note.inputValue()];
};
const tab = (label) => page.locator("nav.tabs a").filter({ hasText: label }).locator("span");
const saved = (name) => card(name).getByRole("status").filter({ hasText: "Saved" }).waitFor();
/** Holds or breaks the save request (a server action is a POST to the page). */
const onSave = (handler) => page.route("**/admin/leads*", (route) => (route.request().method() === "POST" ? handler(route) : route.continue()));

test("after Save the card shows the saved values, tags as normalised, and the tab counters follow", async () => {
  const f = fields("First Lead");
  await f.status.selectOption("contacted");
  await f.tags.fill("VIP, Call-Back, vip");
  await f.note.fill("  called on Monday  ");
  await f.save.click();
  await saved("First Lead");
  assert.deepEqual(await values("First Lead"), ["contacted", "vip, call-back", "called on Monday"]);
  await tab("Contacted").filter({ hasText: "1" }).waitFor();
  assert.equal(await tab("New").textContent(), "1");
});

test("two saves in a row, then back to the earlier status", async () => {
  const f = fields("First Lead");
  for (const status of ["qualified", "won", "new"]) {
    await f.status.selectOption(status);
    await f.save.click();
    await saved("First Lead");
    assert.equal(await f.status.inputValue(), status);
    assert.equal((await stack.sql("select status from leads where name = 'First Lead'")).rows[0].status, status);
  }
});

test("the button is disabled with Saving… while the request runs", async () => {
  let release;
  const held = new Promise((r) => (release = r));
  await onSave(async (route) => {
    await held;
    await route.continue();
  });
  const f = fields("First Lead");
  await f.status.selectOption("contacted");
  await f.save.click();
  await card("First Lead").getByRole("button", { name: "Saving…" }).waitFor();
  assert.equal(await f.save.isDisabled(), true);
  release();
  await saved("First Lead");
  assert.equal(await f.save.textContent(), "Save");
  assert.equal(await f.save.isDisabled(), false);
});

test("a failed save shows an error next to the button and keeps what was typed", async () => {
  await onSave((route) => route.abort());
  const f = fields("First Lead");
  await f.status.selectOption("lost");
  await f.tags.fill("Later");
  await f.note.fill("do not lose me");
  await f.save.click();
  await card("First Lead").getByRole("alert").filter({ hasText: "Could not save" }).waitFor();
  assert.deepEqual(await values("First Lead"), ["lost", "Later", "do not lose me"]);
  assert.equal(await f.save.isDisabled(), false);
});

test("saving one lead keeps unsaved text in another lead's card", async () => {
  await fields("Second Lead").note.fill("unsaved draft");
  await fields("First Lead").status.selectOption("contacted");
  await fields("First Lead").save.click();
  await saved("First Lead");
  assert.equal(await fields("Second Lead").note.inputValue(), "unsaved draft");
});

test("in a status tab a lead that no longer belongs to it leaves the list", async () => {
  await page.goto(`${stack.base}/admin/leads?status=new`);
  await page.waitForLoadState("networkidle");
  await fields("First Lead").status.selectOption("contacted");
  await fields("First Lead").save.click();
  await card("First Lead").waitFor({ state: "detached" });
  assert.equal(await card("Second Lead").count(), 1);
  assert.equal(await tab("Contacted").textContent(), "1");
});
