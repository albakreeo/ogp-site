// Sharing tags (Open Graph and Twitter/X) on every public page of the built site, without a database: a title, a
// text and an image with alt text everywhere; og:type article with the article's own dates on posts.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { metaTags, startSite } from "./site.mjs";

let site;
before(async () => {
  site = await startSite();
});
after(() => site?.stop());

const DEFAULT_ALT = {
  en: "OGP logo: Online Growth Partner, Riyadh. Performance marketing that proves its return.",
  ar: "شعار OGP: أونلاين جروث بارتنر، الرياض. تسويق بالأداء يثبت عائده.",
};
const isPost = (p) => /^(\/en)?\/blog\/(?!category\/)[a-z0-9-]+$/.test(p);
const jsonLd = (h) => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));

test("every page shares a title, a text and an image with alt text, the same on Twitter/X", async () => {
  const sitemap = await (await fetch(`${site.base}/sitemap.xml`)).text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.ok(paths.length > 90);
  let posts = 0;
  for (const p of paths) {
    const html = await (await fetch(site.base + p)).text();
    const m = metaTags(html);
    const lang = p === "/en" || p.startsWith("/en/") ? "en" : "ar";
    const one = (k) => {
      assert.equal(m[k]?.length, 1, `${p}: one ${k}`);
      return m[k][0];
    };
    for (const k of ["og:title", "og:description", "og:image", "og:image:alt", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"]) assert.ok(one(k), `${p}: ${k}`);
    assert.equal(one("twitter:card"), "summary_large_image", p);
    assert.equal(one("twitter:title"), one("og:title"), p);
    assert.equal(one("twitter:description"), one("og:description"), p);
    assert.equal(one("twitter:image"), one("og:image"), p);
    assert.equal(one("twitter:image:alt"), one("og:image:alt"), p);
    assert.match(one("og:image"), /^https:\/\/www\.ogpdigital\.com\//, `${p}: an absolute image URL`);
    if (one("og:image").endsWith("/og-default.png")) {
      assert.deepEqual([one("og:image:width"), one("og:image:height"), one("og:image:alt")], ["1200", "630", DEFAULT_ALT[lang]], p);
    }
    if (isPost(p)) {
      posts++;
      const post = jsonLd(html).find((d) => d["@type"] === "BlogPosting");
      assert.equal(one("og:type"), "article", p);
      assert.equal(one("article:published_time"), post.datePublished, `${p}: the date the article shows`);
      assert.equal(one("article:modified_time"), post.dateModified, p);
    } else {
      assert.equal(one("og:type"), "website", p);
      assert.equal(m["article:published_time"], undefined, p);
    }
  }
  assert.equal(posts, 12, "six articles in two languages");
});
