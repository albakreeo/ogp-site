// The blog's pure rules: the whitelist the post body goes through before it is saved or shown, the article
// converter used by the one-time import, slugs, publish states and the post checks behind /admin/blog.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BLOB_IMAGE, docHeadings, docText, isEmptyDoc, readMinutes, safeHref, sanitizeDoc, sectionsToDoc } from "../lib/blog/body.ts";
import { authorKey, categoryKey, findPost, fromRiyadhInput, isLive, livePosts, parseBlogKey, postDates, postKey, postState, postUpdatedOn, riyadhDate, slugError, toRiyadhInput, validatePost } from "../lib/blog/rules.ts";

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

/* ---------- tables ---------- */

// a cell as the editor saves it: Tiptap gives every cell colspan, rowspan and colwidth
const cell = (type, ...content) => ({ type, attrs: { colspan: 1, rowspan: 1, colwidth: null }, content });
const th = (...content) => cell("tableHeader", ...content);
const td = (...content) => cell("tableCell", ...content);
const row = (...cells) => ({ type: "tableRow", content: cells });
const table = (...rows) => ({ type: "table", content: rows });
// what the whitelist keeps of a cell: its type and paragraphs, nothing else
const kept = (type, ...paras) => ({ type, content: paras.length ? paras : [{ type: "paragraph" }] });

test("tables: rows of header and data cells with paragraph text (bold, italic, safe links) are kept", () => {
  const input = doc(
    p(t("Before")),
    table(
      row(th(p(t("Metric"))), th(p(t("Formula")))),
      row(td(p(t("ROAS", [{ type: "bold" }]))), td(p(t("Revenue "), t("÷", [{ type: "italic" }]), t(" spend"), { type: "hardBreak" }, t("see "), t("guide", [{ type: "link", attrs: { href: "/blog/roas-vs-roi", target: "_blank" } }])))),
      row(td(p(t("x", [{ type: "link", attrs: { href: "javascript:alert(1)" } }, { type: "underline" }]))), td(p(t("")))),
    ),
  );
  const { doc: out, errors } = sanitizeDoc(input);
  assert.deepEqual(errors, []);
  assert.deepEqual(out.content[1], {
    type: "table",
    content: [
      { type: "tableRow", content: [kept("tableHeader", p(t("Metric"))), kept("tableHeader", p(t("Formula")))] },
      {
        type: "tableRow",
        content: [
          kept("tableCell", p(t("ROAS", [{ type: "bold" }]))),
          kept("tableCell", p(t("Revenue "), t("÷", [{ type: "italic" }]), t(" spend"), { type: "hardBreak" }, t("see "), t("guide", [{ type: "link", attrs: { href: "/blog/roas-vs-roi" } }]))),
        ],
      },
      { type: "tableRow", content: [kept("tableCell", p(t("x"))), kept("tableCell")] },
    ],
  }, "cell attributes, unsafe links and unknown marks go; an empty cell keeps one empty paragraph");
  assert.deepEqual(sanitizeDoc(out), { doc: out, errors: [] }, "a cleaned table passes the whitelist unchanged");
  assert.equal(docText(out), "Before Metric Formula ROAS Revenue ÷ spend see guide x");
  assert.ok(!isEmptyDoc(doc(table(row(td(p(t("only cell"))))))), "a table with words is content");
});

test("tables: pasted cells are reduced to paragraphs, short rows are filled, empty tables go", () => {
  const messy = table(
    { type: "tableRow", attrs: { style: "height:40px" }, content: [th({ type: "heading", attrs: { level: 1 }, content: [t("Big title")] }), th(p(t("B")), p(t("second line")))] },
    row(td({ type: "bulletList", content: [{ type: "listItem", content: [p(t("one"))] }, { type: "listItem", content: [p(t("two"))] }] })),
    row(td(table(row(td(p(t("nested")))))), td({ type: "blockquote", content: [p(t("quoted"))] }), { type: "text", text: "loose" }),
    { type: "paragraph", content: [t("not a row")] },
    row(),
  );
  const { doc: out, errors } = sanitizeDoc(doc(messy));
  assert.deepEqual(errors, []);
  const rows = out.content[0].content;
  assert.deepEqual(rows[0], { type: "tableRow", content: [kept("tableHeader", p(t("Big title"))), kept("tableHeader", p(t("B")), p(t("second line")))] }, "a heading in a cell is a paragraph");
  assert.deepEqual(rows[1], { type: "tableRow", content: [kept("tableCell", p(t("one")), p(t("two"))), kept("tableCell")] }, "a list is opened up into its lines; the row is filled to the width of the table");
  assert.deepEqual(rows[2], { type: "tableRow", content: [kept("tableCell", p(t("nested"))), kept("tableCell", p(t("quoted")))] }, "a table in a cell gives up its text");
  assert.equal(rows.length, 3, "rows without cells and things that are not rows are left out");
  // a table nobody typed into yet is dropped like an empty paragraph
  assert.deepEqual(sanitizeDoc(doc(table(row(th(p()), th(p())), row(td(p()), td(p()))))), { doc: { type: "doc", content: [] }, errors: [] });
});

test("tables: refused, never cut, when too big, with merged cells, or in a list or a quote", () => {
  const rows = (n, cols = 2) => Array.from({ length: n }, (_, i) => row(...Array.from({ length: cols }, (_, j) => td(p(t(`r${i}c${j}`))))));
  assert.deepEqual(sanitizeDoc(doc(table(...rows(40, 8)))).errors, [], "40 rows by 8 columns is the limit");
  const tall = sanitizeDoc(doc(p(t("x")), table(...rows(2)), table(...rows(41))));
  assert.equal(tall.errors.length, 1);
  assert.match(tall.errors[0], /^Table 2 has more than 40 rows/);
  assert.ok(!JSON.stringify(tall.doc).includes("r40c0"), "a refused table is not kept");
  assert.match(sanitizeDoc(doc(table(...rows(2, 9)))).errors[0], /^Table 1 has more than 8 columns/);
  for (const attrs of [{ colspan: 2, rowspan: 1 }, { colspan: 1, rowspan: "3" }]) {
    const merged = sanitizeDoc(doc(table(row({ type: "tableCell", attrs, content: [p(t("wide"))] }, td(p(t("b")))))));
    assert.equal(merged.errors.length, 1, JSON.stringify(attrs));
    assert.match(merged.errors[0], /^Table 1 has merged cells/);
  }
  const nested = sanitizeDoc(doc({ type: "bulletList", content: [{ type: "listItem", content: [p(t("one")), table(...rows(1))] }] }, { type: "blockquote", content: [table(...rows(1))] }));
  assert.equal(nested.errors.length, 2);
  assert.match(nested.errors[0], /^Table 1 is inside a list or a quote/);
  assert.match(nested.errors[1], /^Table 2 is inside a list or a quote/);
  const img = sanitizeDoc(doc(table(row(td(p(t("a")), { type: "image", attrs: { src: IMG, alt: "a" } })))));
  assert.equal(img.errors.length, 1);
  assert.match(img.errors[0], /^Image 1 is inside a table/);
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
  lang: "en",
  version: "v",
  status: "published",
  publishAt: "2026-12-20T06:00:00.000Z",
  categoryId: 1,
  authorId: null,
  toc: false,
  relatedService: null,
  relatedPosts: [],
  cover: null,
  updatedOn: "",
  title: "Title",
  lead: "Lead",
  summary: "",
  body: doc(p(t("Text"))),
  coverAlt: "",
  ...over,
});
const arabic = (over = {}) => filled({ lang: "ar", title: "عنوان", lead: "مقدمة", body: doc(p(t("نص"))), ...over });
const ctx = { categories: [1, 2], authors: [7], posts: [1, 2, 3, 4, 5], services: ["seo", "paid-ads"] };

test("an article is published on its own: its own title, lead, text, category and time, and nothing of the other language", () => {
  assert.deepEqual(validatePost(filled(), ctx).errors, {}, "an English article with no Arabic one");
  assert.deepEqual(validatePost(arabic(), ctx).errors, {}, "an Arabic article with no English one");
  const empty = filled({ title: "", lead: "", body: doc() });
  const e = validatePost(empty, ctx).errors;
  assert.ok(e.title && e.lead && e.body, JSON.stringify(e));
  assert.doesNotMatch(Object.values(e).join(" "), /Arabic|English/, "one language in the editor: the messages name none");
  assert.deepEqual(validatePost({ ...empty, status: "draft" }, ctx).errors, {}, "a draft may be half written");
  assert.ok(validatePost(filled({ categoryId: null }), ctx).errors.category, "a published post needs a category");
  assert.ok(validatePost(filled({ categoryId: 9 }), ctx).errors.category, "an unknown category");
  assert.ok(validatePost(filled({ authorId: 9 }), ctx).errors.author, "an unknown author");
  assert.ok(validatePost(filled({ publishAt: "" }), ctx).errors.publishAt, "a published post needs its time");
  assert.ok(validatePost(filled({ lang: "fr" }), ctx).errors.lang, "Arabic or English only");
});

test("the public lists take the live articles of their language: the same address in both, or in one only", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  const post = (id, slug, lang, status, publishAt) => ({ id, slug, lang, status, publishAt });
  const blog = {
    posts: [
      post(1, "both", "ar", "published", "2026-12-19T00:00:00Z"),
      post(1, "both", "en", "draft", "2026-12-19T00:00:00Z"),
      post(2, "later", "ar", "published", "2026-12-21T00:00:00Z"),
      post(2, "later", "en", "published", "2026-12-18T00:00:00Z"),
      post(3, "arabic-only", "ar", "published", "2026-12-01T00:00:00Z"),
    ],
  };
  assert.deepEqual(livePosts(blog, "ar", now).map((x) => x.slug), ["both", "arabic-only"], "the scheduled Arabic article waits");
  assert.deepEqual(livePosts(blog, "en", now).map((x) => x.slug), ["later"], "the English draft stays off, the Arabic-only article is not listed");
  assert.equal(findPost(blog, "ar", "both"), blog.posts[0]);
  assert.equal(findPost(blog, "en", "both"), blog.posts[1], "the same slug in the other language is another article");
  assert.equal(findPost(blog, "en", "arabic-only"), undefined);
});

test("post checks: images need alt text, related posts and service, cover alt, lengths", () => {
  const img = (alt) => doc({ type: "image", attrs: alt === undefined ? { src: IMG } : { src: IMG, alt } });
  assert.match(validatePost(arabic({ status: "draft", body: img() }), ctx).errors.body, /alt text/, "refused even in a draft");
  const ok = validatePost(arabic({ body: img("رسم بياني") }), ctx);
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.text.body.content[0].attrs.alt, "رسم بياني", "the sanitised body comes back for saving");
  assert.ok(validatePost(filled({ relatedPosts: [2, 3, 4, 5] }), ctx).errors.relatedPosts, "at most three");
  assert.ok(validatePost(filled({ relatedPosts: [1] }), ctx).errors.relatedPosts, "not the post itself");
  assert.ok(validatePost(filled({ relatedPosts: [99] }), ctx).errors.relatedPosts, "an unknown post");
  assert.ok(validatePost(filled({ relatedService: "dentists" }), ctx).errors.relatedService);
  assert.deepEqual(validatePost(filled({ relatedService: "seo", relatedPosts: [2, 3] }), ctx).errors, {});
  assert.ok(validatePost(filled({ cover: IMG }), ctx).errors.coverAlt, "a cover needs alt text");
  assert.deepEqual(validatePost(filled({ cover: IMG, coverAlt: "A chart" }), ctx).errors, {}, "in this language only");
  assert.ok(validatePost(filled({ cover: "https://evil.com/x.png", coverAlt: "a" }), ctx).errors.cover);
  assert.ok(validatePost(filled({ title: "x".repeat(201) }), ctx).errors.title);
});

test("image uploads: store paths in the blog folders and the share-image folder, picture types and size only", async () => {
  const { UPLOAD_PATH, UPLOAD_FOLDERS, fileError, uploadPath } = await import("../app/(admin)/admin/blog/upload-text.ts");
  assert.ok(UPLOAD_FOLDERS.includes("og"), "share images of pages and posts (/admin/pages)");
  assert.equal(uploadPath("og", { name: "Share Card.png", type: "image/png" }), "og/share-card.png");
  assert.equal(uploadPath("blog/posts", { name: "ROAS Chart (final) 2.PNG", type: "image/png" }), "blog/posts/roas-chart-final-2.png");
  assert.equal(uploadPath("blog/covers", { name: "صورة الغلاف.jpeg", type: "image/jpeg" }), "blog/covers/image.jpg", "a name without latin letters");
  assert.equal(uploadPath("blog/authors", { name: "a".repeat(90) + ".webp", type: "image/webp" }), `blog/authors/${"a".repeat(60)}.webp`);
  for (const ok of ["blog/posts/chart-1.png", "blog/covers/x.jpg", "blog/authors/omar.webp", "blog/posts/a.avif", "og/share-1.png"]) assert.match(ok, UPLOAD_PATH, ok);
  for (const bad of ["blog/posts/x.svg", "blog/../x.png", "other/x.png", "blog/posts/x.png.html", "blog/posts/.png", "blog/posts/A.png", "/blog/posts/x.png", "blog/posts/a/b.png", "og/x.svg", "og/a/b.png", "blog/og/x.png", "og/../x.png"]) {
    assert.doesNotMatch(bad, UPLOAD_PATH, bad);
  }
  assert.equal(fileError({ type: "image/png", size: 1000 }), null);
  assert.match(fileError({ type: "image/svg+xml", size: 1000 }), /PNG, JPEG, WebP or AVIF/);
  assert.match(fileError({ type: "image/gif", size: 1000 }), /PNG, JPEG, WebP or AVIF/);
  assert.match(fileError({ type: "image/jpeg", size: 9 * 1024 * 1024 }), /too large/);
});

test("key takeaways: one point per line, cleaned, optional, at most 8 points", () => {
  const ok = validatePost(arabic({ summary: "  • النقطة الأولى \n\n- النقطة الثانية\r\n* third  \n   " }), ctx);
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.text.summary, "النقطة الأولى\nالنقطة الثانية\nthird", "bullets typed by hand and empty lines go");
  assert.equal(validatePost(filled(), ctx).text.summary, "", "no takeaways: the box is not shown");
  const nine = Array.from({ length: 9 }, (_, i) => `Point ${i + 1}`).join("\n");
  assert.match(validatePost(filled({ summary: nine }), ctx).errors.summary, /at most 8/);
  assert.match(validatePost(filled({ summary: "x".repeat(1501) }), ctx).errors.summary, /too long/);
  assert.deepEqual(validatePost(filled({ summary: nine.split("\n").slice(0, 8).join("\n") }), ctx).errors, {});
});

test("the updated date: empty means the last text change; never before the publish date or in the future (Riyadh dates)", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  // filled() publishes at 2026-12-20T06:00Z, which is 20 Dec in Riyadh
  assert.deepEqual(validatePost(filled({ updatedOn: "" }), ctx, now).errors, {});
  assert.deepEqual(validatePost(filled({ updatedOn: "2026-12-20" }), ctx, now).errors, {});
  assert.match(validatePost(filled({ updatedOn: "2026-12-21" }), ctx, now).errors.updatedOn, /future/);
  assert.match(validatePost(filled({ updatedOn: "2026-12-19" }), ctx, now).errors.updatedOn, /before the publish date/);
  for (const bad of ["2026-02-30", "20-12-2026", "yesterday", "2026-12-20T10:00"]) assert.match(validatePost(filled({ updatedOn: bad }), ctx, now).errors.updatedOn, /not a valid date/, bad);
  assert.deepEqual(validatePost(filled({ status: "draft", publishAt: "", updatedOn: "2026-12-01" }), ctx, now).errors, {}, "a draft without a time: any past date");
  assert.deepEqual(validatePost(filled({ publishAt: "2026-12-01T00:00:00+03:00", updatedOn: "2026-12-21" }), ctx, Date.parse("2026-12-20T22:00:00Z")).errors, {}, "after 21:00 UTC it is already the next day in Riyadh");

  const contentAt = "2026-12-19T22:30:00Z";
  assert.equal(postUpdatedOn({ updatedOn: null, updatedAt: "2026-12-21T09:00:00Z", contentAt }), "2026-12-20", "no date set: the Riyadh date of the article's last text change");
  assert.equal(postUpdatedOn({ updatedOn: "2026-12-05", updatedAt: "2026-12-19T22:30:00Z", contentAt }), "2026-12-05", "a date set by hand wins");
  assert.equal(postUpdatedOn({ updatedOn: null, updatedAt: "2026-12-19T22:30:00Z" }), "2026-12-20", "no text date known: the last save");
});

test("post dates for Open Graph and BlogPosting: published = the Riyadh publish date, modified = the updated date, never earlier", () => {
  const p = (over) => ({ publishAt: "2026-12-01T21:30:00Z", createdAt: "2026-11-20T08:00:00Z", updatedOn: null, updatedAt: "2026-12-05T10:00:00Z", ...over });
  assert.deepEqual(postDates(p()), { published: "2026-12-02", modified: "2026-12-05" });
  assert.deepEqual(postDates(p({ updatedOn: "2026-12-09" })), { published: "2026-12-02", modified: "2026-12-09" });
  assert.deepEqual(postDates(p({ updatedAt: "2026-11-25T10:00:00Z" })), { published: "2026-12-02", modified: "2026-12-02" }, "saved before it went live");
  assert.deepEqual(postDates(p({ publishAt: null })), { published: "2026-11-20", modified: "2026-12-05" }, "no publish time: the creation date");
  assert.deepEqual(postDates(p({ updatedAt: "2026-12-20T10:00:00Z", contentAt: "2026-12-07T10:00:00Z" })), { published: "2026-12-02", modified: "2026-12-07" }, "the text changed on 7 Dec");
  assert.deepEqual(postDates(p({ updatedAt: "2026-12-20T10:00:00Z", contentAt: "2026-11-25T10:00:00Z" })), { published: "2026-12-02", modified: "2026-12-02" }, "the text last changed before it went live");
});
