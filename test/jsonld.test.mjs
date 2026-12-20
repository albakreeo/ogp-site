// The structured data of every article, in both languages, against what the article shows (see jsonld-check.mjs).
// Runs on the built site without a database.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { postProblems, visiblePost } from "./jsonld-check.mjs";
import { startSite } from "./site.mjs";

let site;
before(async () => {
  site = await startSite();
});
after(() => site?.stop());

const isPost = (p) => /^(\/en)?\/blog\/(?!category\/)[a-z0-9-]+$/.test(p);

test("every article's BlogPosting, BreadcrumbList and FAQPage say what the article shows", async () => {
  const sitemap = await (await fetch(`${site.base}/sitemap.xml`)).text();
  const posts = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter(isPost);
  assert.equal(posts.length, 12, "6 articles in 2 languages");
  const problems = [];
  for (const p of posts) {
    const html = await (await fetch(site.base + p)).text();
    const v = visiblePost(html);
    // the checker found the parts it compares (a changed layout must not make the test pass by finding nothing)
    assert.ok(v.h1 && v.lead && v.published && v.category && v.crumbs.length === 4, `${p}: ${JSON.stringify(v)}`);
    problems.push(...postProblems(html, p));
  }
  assert.deepEqual(problems, []);
});
