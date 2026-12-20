// The blog's pure rules: the whitelist the post body goes through before it is saved or shown, the article
// converter used by the one-time import, slugs, publish states and the post checks behind /admin/blog.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BLOB_IMAGE, docHeadings, docText, isEmptyDoc, readMinutes, safeHref, sanitizeDoc, sectionsToDoc } from "../lib/blog/body.ts";
import { authorKey, categoryKey, fromRiyadhInput, isLive, parseBlogKey, postKey, postState, riyadhDate, slugError, toRiyadhInput, validatePost } from "../lib/blog/rules.ts";

const IMG = "https://abc123.public.blob.vercel-storage.com/blog/chart-x1.png";
const p = (...content) => ({ type: "paragraph", content });
const t = (text, marks) => (marks ? { type: "text", text, marks } : { type: "text", text });
const doc = (...content) => ({ type: "doc", content });

test("links: only safe addresses are kept", () => {
  for (const ok of ["/services/seo", "/en/blog/roas-vs-roi#s-2", "#s-1", "https://example.com/a?b=1", "http://example.com", "mailto:info@ogpdigital.com", "tel:+966579294514"]) {
    assert.equal(safeHref(ok), ok, ok);
  }
  for (const bad of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "vbscript:x", "//evil.com/x", "ftp://x", "", 5, null, "/\\evil.com"]) {
    assert.equal(safeHref(bad), null, String(bad));
  }
});

test("the body keeps paragraphs, H2/H3, lists, quotes, bold, italic and safe links", () => {
  const input = doc(
    { type: "heading", attrs: { level: 2, id: "x", textAlign: "center" }, content: [t("Title")] },
    p(t("plain "), t("bold", [{ type: "bold" }]), t(" and "), t("it", [{ type: "italic" }]), t(" "), t("link", [{ type: "link", attrs: { href: "/services/seo", target: "_blank", class: "x" } }])),
    { type: "heading", attrs: { level: 3 }, content: [t("Sub")] },
    { type: "bulletList", content: [{ type: "listItem", content: [p(t("one"))] }, { type: "listItem", content: [p(t("two"))] }] },
    { type: "orderedList", content: [{ type: "listItem", content: [p(t("first"))] }] },
    { type: "blockquote", content: [p(t("quoted"))] },
    { type: "horizontalRule" },
    p(t("a"), { type: "hardBreak" }, t("b")),
  );
  const { doc: out, errors } = sanitizeDoc(input);
  assert.deepEqual(errors, []);
  assert.deepEqual(out.content[0], { type: "heading", attrs: { level: 2 }, content: [t("Title")] }, "unknown attributes are dropped");
  assert.deepEqual(out.content[1].content[5], t("link", [{ type: "link", attrs: { href: "/services/seo" } }]), "a link keeps only its href");
  assert.deepEqual(out.content.map((n) => n.type), ["heading", "paragraph", "heading", "bulletList", "orderedList", "blockquote", "horizontalRule", "paragraph"]);
  assert.deepEqual(out.content[7].content.map((n) => n.type), ["text", "hardBreak", "text"]);
});

test("anything else is removed: scripts, raw HTML, unknown marks, unsafe links, other heading levels", () => {
  const input = doc(
    { type: "script", content: [t("alert(1)")] },
    { type: "htmlBlock", attrs: { html: "<img src=x onerror=alert(1)>" } },
    { type: "heading", attrs: { level: 1 }, content: [t("Big")] },
    { type: "heading", attrs: { level: 5 }, content: [t("Small")] },
    p(t("u", [{ type: "underline" }, { type: "bold" }]), t("x", [{ type: "link", attrs: { href: "javascript:alert(1)" } }]), t("y", [{ type: "textStyle", attrs: { color: "red" } }])),
    { type: "codeBlock", content: [t("kept as text")] },
    p({ type: "mention", attrs: { id: 1 } }, t("after")),
    p(t("")),
    p({ type: "text", text: 42 }),
    "not a node",
    null,
  );
  const { doc: out, errors } = sanitizeDoc(input);
  assert.deepEqual(errors, []);
  const json = JSON.stringify(out);
  for (const word of ["script", "html", "onerror", "underline", "javascript", "textStyle", "red", "mention", "codeBlock"]) assert.ok(!json.includes(word), word);
  assert.deepEqual(out.content.find((n) => n.type === "heading"), { type: "heading", attrs: { level: 2 }, content: [t("Big")] }, "H1 in a body becomes H2: the page has its own H1");
  assert.equal(out.content.filter((n) => n.type === "heading")[1].attrs.level, 3, "H4-H6 become H3");
  assert.ok(json.includes('"text":"u","marks":[{"type":"bold"}]'), "unknown marks go, known ones stay");
  assert.ok(json.includes('{"type":"text","text":"x"}'), "an unsafe link keeps its text without the link");
  assert.ok(json.includes("kept as text") && json.includes("after"), "the text of unknown nodes is kept");
  assert.ok(!out.content.some((n) => n.type === "paragraph" && !n.content?.length), "empty paragraphs are dropped");
});

test("images: only from the Blob store, and every image needs alt text", () => {
  assert.ok(BLOB_IMAGE.test(IMG));
  for (const bad of ["https://evil.com/a.png", "http://abc.public.blob.vercel-storage.com/a.png", "https://abc.public.blob.vercel-storage.com.evil.com/a.png", "javascript:alert(1)", "/img/x.png"]) {
    assert.ok(!BLOB_IMAGE.test(bad), bad);
  }
  const good = sanitizeDoc(doc({ type: "image", attrs: { src: IMG, alt: "  ROAS chart  ", width: 1200, height: "630", title: "x", onload: "x" } }));
  assert.deepEqual(good.errors, []);
  assert.deepEqual(good.doc.content[0], { type: "image", attrs: { src: IMG, alt: "ROAS chart", width: 1200, height: 630 } });
  const noAlt = sanitizeDoc(doc(p(t("x")), { type: "image", attrs: { src: IMG } }, { type: "image", attrs: { src: IMG, alt: "   " } }));
  assert.equal(noAlt.errors.length, 2);
  assert.match(noAlt.errors[0], /Image 1 .*alt text/);
  assert.match(noAlt.errors[1], /Image 2 .*alt text/);
  const foreign = sanitizeDoc(doc({ type: "image", attrs: { src: "https://evil.com/a.png", alt: "a" } }));
  assert.equal(foreign.errors.length, 1);
  assert.match(foreign.errors[0], /Image 1/);
  assert.ok(!JSON.stringify(foreign.doc).includes("evil.com"), "a foreign image is removed");
  const badSize = sanitizeDoc(doc({ type: "image", attrs: { src: IMG, alt: "a", width: "100%", height: -3 } }));
  assert.deepEqual(badSize.doc.content[0].attrs, { src: IMG, alt: "a" }, "sizes are positive whole numbers or nothing");
  // a picture in a list or a quote is refused, never dropped without a word
  const img = { type: "image", attrs: { src: IMG, alt: "a" } };
  const nested = sanitizeDoc(doc({ type: "bulletList", content: [{ type: "listItem", content: [p(t("one")), img] }] }, { type: "blockquote", content: [img] }));
  assert.equal(nested.errors.length, 2);
  assert.match(nested.errors[0], /Image 1 is inside a list or a quote/);
  assert.match(nested.errors[1], /Image 2 is inside a list or a quote/);
  assert.ok(!JSON.stringify(nested.doc).includes('"image"'));
});

test("garbage in, an empty document out", () => {
  for (const x of [null, undefined, 7, "text", [], { type: "paragraph" }, { type: "doc", content: "x" }]) {
    const { doc: out, errors } = sanitizeDoc(x);
    assert.deepEqual(out, { type: "doc", content: [] }, String(x));
    assert.deepEqual(errors, []);
    assert.ok(isEmptyDoc(out));
  }
  assert.ok(!isEmptyDoc(doc(p(t("x")))));
  assert.ok(!isEmptyDoc(doc({ type: "image", attrs: { src: IMG, alt: "a" } })), "an image alone is content");
  assert.ok(isEmptyDoc(doc({ type: "horizontalRule" })));
});

test("deeply nested input is cut off instead of overflowing", () => {
  let n = p(t("deep"));
  for (let i = 0; i < 5000; i++) n = { type: "blockquote", content: [n] };
  const { doc: out } = sanitizeDoc(doc(n));
  assert.ok(JSON.stringify(out).length < 5000);
});

test("text, headings and reading time", () => {
  const d = doc(
    { type: "heading", attrs: { level: 2 }, content: [t("First part")] },
    p(t("one "), t("two", [{ type: "bold" }]), t(" three")),
    { type: "bulletList", content: [{ type: "listItem", content: [p(t("four"))] }] },
    { type: "heading", attrs: { level: 3 }, content: [t("Detail")] },
    { type: "heading", attrs: { level: 2 }, content: [t("Second part")] },
  );
  assert.equal(docText(d), "First part one two three four Detail Second part");
  assert.deepEqual(docHeadings(d), [
    { level: 2, text: "First part", id: "s-1" },
    { level: 3, text: "Detail", id: "s-2" },
    { level: 2, text: "Second part", id: "s-3" },
  ]);
  assert.equal(readMinutes("lead", d), 1);
  const long = doc(p(t(Array.from({ length: 1290 }, () => "word").join(" "))));
  assert.equal(readMinutes("one two three four five six seven eight nine ten", long), 7, "(10 + 1290) / 200 rounds to 7");
});

test("the import turns an article's sections into a body with the same words and the closing link", () => {
  const d = sectionsToDoc(
    [
      { h: "Start here", p: ["Para one.", "Para two."], list: ["Item A", "Item B"] },
      { h: "Then", p: ["Para three."] },
    ],
    { text: "Closing words.", anchor: "Paid ads in Riyadh", href: "/en/services/paid-ads" },
  );
  assert.deepEqual(d, {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [t("Start here")] },
      p(t("Para one.")),
      p(t("Para two.")),
      { type: "bulletList", content: [{ type: "listItem", content: [p(t("Item A"))] }, { type: "listItem", content: [p(t("Item B"))] }] },
      { type: "heading", attrs: { level: 2 }, content: [t("Then")] },
      p(t("Para three.")),
      { type: "horizontalRule" },
      p(t("Closing words.")),
      p(t("Paid ads in Riyadh", [{ type: "link", attrs: { href: "/en/services/paid-ads" } }])),
    ],
  });
  assert.deepEqual(sanitizeDoc(d), { doc: d, errors: [] }, "the converter's output passes the whitelist unchanged");
});

test("slugs and page keys", () => {
  for (const ok of ["roas-vs-roi", "ga4", "a1-b2"]) assert.equal(slugError(ok), null, ok);
  for (const bad of ["", "Roas", "roas--roi", "-x", "x-", "روابط", "a/b", "category", "x".repeat(81)]) assert.ok(slugError(bad), bad);
  assert.equal(postKey("roas-vs-roi"), "/blog/roas-vs-roi");
  assert.equal(categoryKey("seo"), "/blog/category/seo");
  assert.equal(authorKey("omar"), "/authors/omar");
  assert.deepEqual(parseBlogKey("/blog"), { kind: "index" });
  assert.deepEqual(parseBlogKey("/blog/category/seo"), { kind: "category", slug: "seo" });
  assert.deepEqual(parseBlogKey("/blog/roas-vs-roi"), { kind: "post", slug: "roas-vs-roi" });
  assert.deepEqual(parseBlogKey("/authors/omar"), { kind: "author", slug: "omar" });
  for (const no of ["/blog/category", "/blog/a/b", "/blog/category/a/b", "/authors", "/authors/a/b", "/services/seo", "/blog/Bad"]) assert.equal(parseBlogKey(no), null, no);
});

test("publish states: draft, scheduled until its time, then published", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  assert.equal(postState({ status: "draft", publishAt: null }, now), "draft");
  assert.equal(postState({ status: "draft", publishAt: "2026-12-01T00:00:00Z" }, now), "draft");
  assert.equal(postState({ status: "published", publishAt: "2026-12-20T12:00:01Z" }, now), "scheduled");
  assert.equal(postState({ status: "published", publishAt: "2026-12-20T12:00:00Z" }, now), "published");
  assert.equal(isLive({ status: "published", publishAt: "2026-12-02T00:00:00+03:00" }, now), true);
  assert.equal(isLive({ status: "published", publishAt: "2026-12-21T00:00:00Z" }, now), false);
  assert.equal(isLive({ status: "published", publishAt: null }, now), false);
});

test("Riyadh time for dates and the date-time picker", () => {
  assert.equal(riyadhDate("2026-12-02T00:00:00+03:00"), "2026-12-02");
  assert.equal(riyadhDate("2026-12-01T21:30:00Z"), "2026-12-02", "after 21:00 UTC it is the next day in Riyadh");
  assert.equal(toRiyadhInput("2026-12-20T06:05:09Z"), "2026-12-20T09:05:09");
  assert.equal(fromRiyadhInput("2026-12-20T09:05:09"), "2026-12-20T06:05:09.000Z");
  assert.equal(fromRiyadhInput("2026-12-20T09:05"), "2026-12-20T06:05:00.000Z");
  for (const bad of ["", "tomorrow", "2026-13-01T00:00", "2026-12-20"]) assert.equal(fromRiyadhInput(bad), null, bad);
});

const filled = (over = {}) => ({
  id: 1,
  version: "v",
  status: "published",
  publishAt: "2026-12-20T06:00:00.000Z",
  categoryId: 1,
  authorId: null,
  toc: false,
  relatedService: null,
  relatedPosts: [],
  cover: null,
  t: {
    ar: { title: "عنوان", lead: "مقدمة", body: doc(p(t("نص"))), coverAlt: "" },
    en: { title: "Title", lead: "Lead", body: doc(p(t("Text"))), coverAlt: "" },
  },
  ...over,
});
const ctx = { categories: [1, 2], authors: [7], posts: [1, 2, 3, 4, 5], services: ["seo", "paid-ads"] };

test("a post can be published only with both languages filled in", () => {
  assert.deepEqual(validatePost(filled(), ctx).errors, {});
  const onlyArabic = filled({ t: { ...filled().t, en: { title: "", lead: "", body: doc(), coverAlt: "" } } });
  const e = validatePost(onlyArabic, ctx).errors;
  assert.ok(e.title_en && e.lead_en && e.body_en, JSON.stringify(e));
  assert.deepEqual(validatePost({ ...onlyArabic, status: "draft" }, ctx).errors, {}, "a draft may be half written");
  assert.ok(validatePost(filled({ categoryId: null }), ctx).errors.category, "a published post needs a category");
  assert.ok(validatePost(filled({ categoryId: 9 }), ctx).errors.category, "an unknown category");
  assert.ok(validatePost(filled({ authorId: 9 }), ctx).errors.author, "an unknown author");
  assert.ok(validatePost(filled({ publishAt: "" }), ctx).errors.publishAt, "a published post needs its time");
});

test("post checks: images need alt text, related posts and service, cover alt, lengths", () => {
  const img = (alt) => doc({ type: "image", attrs: alt === undefined ? { src: IMG } : { src: IMG, alt } });
  const noAlt = validatePost(filled({ status: "draft", t: { ...filled().t, ar: { ...filled().t.ar, body: img() } } }), ctx);
  assert.match(noAlt.errors.body_ar, /alt text/, "refused even in a draft");
  const ok = validatePost(filled({ t: { ...filled().t, ar: { ...filled().t.ar, body: img("رسم بياني") } } }), ctx);
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.t.ar.body.content[0].attrs.alt, "رسم بياني", "the sanitised bodies come back for saving");
  assert.ok(validatePost(filled({ relatedPosts: [2, 3, 4, 5] }), ctx).errors.relatedPosts, "at most three");
  assert.ok(validatePost(filled({ relatedPosts: [1] }), ctx).errors.relatedPosts, "not the post itself");
  assert.ok(validatePost(filled({ relatedPosts: [99] }), ctx).errors.relatedPosts, "an unknown post");
  assert.ok(validatePost(filled({ relatedService: "dentists" }), ctx).errors.relatedService);
  assert.equal(validatePost(filled({ relatedService: "seo", relatedPosts: [2, 3] }), ctx).errors.relatedService, undefined);
  assert.ok(validatePost(filled({ cover: IMG }), ctx).errors.coverAlt_ar, "a cover needs alt text in both languages");
  assert.ok(validatePost(filled({ cover: "https://evil.com/x.png", t: { ar: { ...filled().t.ar, coverAlt: "a" }, en: { ...filled().t.en, coverAlt: "a" } } }), ctx).errors.cover);
  assert.ok(validatePost(filled({ t: { ...filled().t, en: { ...filled().t.en, title: "x".repeat(201) } } }), ctx).errors.title_en);
});

test("image uploads: store paths in the blog folders, picture types and size only", async () => {
  const { UPLOAD_PATH, fileError, uploadPath } = await import("../app/(admin)/admin/blog/upload-text.ts");
  assert.equal(uploadPath("blog/posts", { name: "ROAS Chart (final) 2.PNG", type: "image/png" }), "blog/posts/roas-chart-final-2.png");
  assert.equal(uploadPath("blog/covers", { name: "صورة الغلاف.jpeg", type: "image/jpeg" }), "blog/covers/image.jpg", "a name without latin letters");
  assert.equal(uploadPath("blog/authors", { name: "a".repeat(90) + ".webp", type: "image/webp" }), `blog/authors/${"a".repeat(60)}.webp`);
  for (const ok of ["blog/posts/chart-1.png", "blog/covers/x.jpg", "blog/authors/omar.webp", "blog/posts/a.avif"]) assert.match(ok, UPLOAD_PATH, ok);
  for (const bad of ["blog/posts/x.svg", "blog/../x.png", "other/x.png", "blog/posts/x.png.html", "blog/posts/.png", "blog/posts/A.png", "/blog/posts/x.png", "blog/posts/a/b.png"]) {
    assert.doesNotMatch(bad, UPLOAD_PATH, bad);
  }
  assert.equal(fileError({ type: "image/png", size: 1000 }), null);
  assert.match(fileError({ type: "image/svg+xml", size: 1000 }), /PNG, JPEG, WebP or AVIF/);
  assert.match(fileError({ type: "image/gif", size: 1000 }), /PNG, JPEG, WebP or AVIF/);
  assert.match(fileError({ type: "image/jpeg", size: 9 * 1024 * 1024 }), /too large/);
});
