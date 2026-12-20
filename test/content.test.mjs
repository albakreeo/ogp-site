// The page content rules behind /admin/pages "Page content": what is stored (only what differs from the code), the
// checks (card titles, alt text, pictures from our store, no tables), and how a stored value is read back.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONTENT_LIMITS,
  contentErrors,
  contentGroups,
  currentValue,
  defaultValue,
  fieldLabel,
  isLongText,
  pageDoc,
  sectionDoc,
  shownList,
  shownProse,
  shownText,
  storedContent,
} from "../lib/pages/content.ts";

const IMG = "https://abc123.public.blob.vercel-storage.com/pages/chart-x1.png";
const t = (text, marks) => (marks ? { type: "text", text, marks } : { type: "text", text });
const p = (...content) => ({ type: "paragraph", content });
const doc = (...content) => ({ type: "doc", content });

const FIELDS = [
  { id: "hero.lead", kind: "text", def: "We grow stores.", long: true },
  { id: "deliver.title", kind: "text", def: "What exactly we do", long: false },
  { id: "deliver.items", kind: "list", withText: true, def: [{ t: "Audit", d: "We check the account." }, { t: "Plan", d: "We write the plan." }] },
  { id: "mistakes.items", kind: "list", withText: false, def: [{ t: "No tracking", d: "" }] },
  { id: "platforms.sectors", kind: "prose", heading: true, def: { h: "Sectors we serve", body: sectionDoc(["Stores and apps."], ["Riyadh", "Jeddah"]) } },
  { id: "method.text", kind: "prose", heading: false, def: { h: "", body: sectionDoc(["First paragraph.", "Second paragraph."]) } },
];
const defaults = () => Object.fromEntries(FIELDS.map((f) => [f.id, defaultValue(f)]));

test("a text card of the code becomes paragraphs and a bullet list", () => {
  assert.deepEqual(sectionDoc(["One.", "Two."], ["a", "b"]), doc(p(t("One.")), p(t("Two.")), { type: "bulletList", content: [{ type: "listItem", content: [p(t("a"))] }, { type: "listItem", content: [p(t("b"))] }] }));
  assert.deepEqual(sectionDoc(["Only."]), doc(p(t("Only."))));
});

test("nothing is stored when every posted value is the code default", () => {
  assert.equal(storedContent(defaults(), FIELDS), null);
  assert.deepEqual(contentErrors(defaults(), FIELDS), {});
  // as the editor posts them: text trimmed, lists and the card text loaded back unchanged
  const typed = { ...defaults(), "hero.lead": "  We grow stores. ", "deliver.items": [{ t: " Audit ", d: "We check the account.\r\n" }, { t: "Plan", d: "We write the plan." }, { t: "", d: "" }] };
  assert.equal(storedContent(typed, FIELDS), null);
  assert.equal(storedContent(undefined, FIELDS), null);
  assert.equal(storedContent({}, FIELDS), null);
});

test("an empty value means the default: text, cards and text cards", () => {
  const empty = { "hero.lead": "   ", "deliver.items": [], "platforms.sectors": { h: "", body: doc() }, "method.text": { h: "", body: doc(p(t("  "))) } };
  assert.equal(storedContent(empty, FIELDS), null);
  assert.deepEqual(contentErrors(empty, FIELDS), {});
});

test("only what differs from the code is stored, cleaned", () => {
  const body = doc(p(t("Our "), t("SEO", [{ type: "bold" }]), t(" page", [{ type: "link", attrs: { href: "/services/seo", target: "_blank" } }])));
  const s = storedContent(
    {
      ...defaults(),
      "deliver.title": " What we do\nfor you ",
      "deliver.items": [{ t: "Audit", d: "We check everything." }, { t: "Plan", d: "We write the plan." }, { t: "Launch", d: "We go live." }],
      "mistakes.items": [{ t: "No tracking", d: "ignored: these cards have no text" }, { t: "Broken pixels" }],
      "platforms.sectors": { h: "Sectors", body },
    },
    FIELDS,
  );
  assert.deepEqual(s, {
    "deliver.title": "What we do for you",
    "deliver.items": [{ t: "Audit", d: "We check everything." }, { t: "Plan", d: "We write the plan." }, { t: "Launch", d: "We go live." }],
    "mistakes.items": [{ t: "No tracking", d: "" }, { t: "Broken pixels", d: "" }],
    "platforms.sectors": { h: "Sectors", body: doc(p(t("Our "), t("SEO", [{ type: "bold" }]), t(" page", [{ type: "link", attrs: { href: "/services/seo" } }]))) },
  });
});

test("ids the page no longer has are ignored, and a field of another kind never takes a wrong value", () => {
  assert.equal(storedContent({ "old.title": "Gone", "deliver.title": ["not", "text"] }, FIELDS), null);
  assert.deepEqual(contentErrors({ "old.title": "Gone" }, FIELDS), {});
});

test("cards need a title, a text where the cards have one, at most 12 and within the limits", () => {
  const e1 = contentErrors({ "deliver.items": [{ t: "", d: "Text without a title" }] }, FIELDS);
  assert.match(e1["deliver.items"], /“What exactly we do” → Cards: card 1 needs a title/);
  const e2 = contentErrors({ "deliver.items": [{ t: "A", d: "a" }, { t: "B", d: "" }] }, FIELDS);
  assert.match(e2["deliver.items"], /card 2 needs its text/);
  const many = Array.from({ length: CONTENT_LIMITS.items + 1 }, (_, n) => ({ t: `T${n}`, d: "x" }));
  assert.match(contentErrors({ "deliver.items": many }, FIELDS)["deliver.items"], /at most 12 cards/);
  assert.match(contentErrors({ "deliver.items": [{ t: "x".repeat(201), d: "y" }] }, FIELDS)["deliver.items"], /card 1 is too long/);
  assert.match(contentErrors({ "deliver.items": "nope" }, FIELDS)["deliver.items"], /could not be read/);
  assert.equal(storedContent({ "deliver.items": [{ t: "", d: "Text without a title" }] }, FIELDS), null, "a refused value is never stored");
});

test("text limits: headings are short, longer texts may be longer", () => {
  assert.equal(isLongText("deliver.title"), false);
  assert.equal(isLongText("hero.aside"), false);
  assert.equal(isLongText("hero.where-title"), false);
  assert.equal(isLongText("hero.lead"), true);
  assert.equal(isLongText("deliver.sub"), true);
  assert.match(contentErrors({ "deliver.title": "x".repeat(201) }, FIELDS)["deliver.title"], /longer than 200/);
  assert.deepEqual(contentErrors({ "hero.lead": "x".repeat(900) }, FIELDS), {});
  assert.match(contentErrors({ "hero.lead": "x".repeat(1001) }, FIELDS)["hero.lead"], /longer than 1000/);
});

test("a picture in a text card needs alt text and must come from our Blob store", () => {
  const withImage = (attrs) => ({ "platforms.sectors": { h: "Sectors", body: doc(p(t("Text")), { type: "image", attrs }) } });
  assert.match(contentErrors(withImage({ src: IMG, alt: " " }), FIELDS)["platforms.sectors"], /Image 1 needs alt text/);
  assert.match(contentErrors(withImage({ src: "https://example.com/x.png", alt: "A chart" }), FIELDS)["platforms.sectors"], /image store/);
  assert.equal(storedContent(withImage({ src: IMG, alt: " " }), FIELDS), null);
  const ok = storedContent(withImage({ src: IMG, alt: " A chart ", width: 800, height: 450, title: "x" }), FIELDS);
  assert.deepEqual(ok["platforms.sectors"].body.content[1], { type: "image", attrs: { src: IMG, alt: "A chart", width: 800, height: 450 } });
});

test("text cards: headings in the text are H3, quotes open up, dividers go, tables are refused", () => {
  const { doc: d, errors } = pageDoc(doc({ type: "heading", attrs: { level: 2 }, content: [t("Big")] }, { type: "blockquote", content: [p(t("Quoted"))] }, { type: "horizontalRule" }, p(t("End"))));
  assert.deepEqual(errors, []);
  assert.deepEqual(d, doc({ type: "heading", attrs: { level: 3 }, content: [t("Big")] }, p(t("Quoted")), p(t("End"))));
  const table = { type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", content: [p(t("cell"))] }] }] };
  assert.match(contentErrors({ "platforms.sectors": { h: "S", body: doc(p(t("x")), table) } }, FIELDS)["platforms.sectors"], /Remove the table/);
  // unsafe links lose the link, never the words
  const { doc: safe } = pageDoc(doc(p(t("click", [{ type: "link", attrs: { href: "javascript:alert(1)" } }]))));
  assert.deepEqual(safe, doc(p(t("click"))));
});

test("text cards need both a heading and text when the card has a heading; a card without one keeps none", () => {
  assert.match(contentErrors({ "platforms.sectors": { h: "", body: doc(p(t("Text"))) } }, FIELDS)["platforms.sectors"], /needs a heading/);
  assert.match(contentErrors({ "platforms.sectors": { h: "Heading", body: doc() } }, FIELDS)["platforms.sectors"], /needs some text/);
  const s = storedContent({ "method.text": { h: "ignored", body: doc(p(t("New method."))) } }, FIELDS);
  assert.deepEqual(s, { "method.text": { h: "", body: doc(p(t("New method."))) } });
});

test("the whole content has a size limit and must be an object", () => {
  assert.match(contentErrors("unreadable", FIELDS)[""], /could not be read/);
  assert.match(contentErrors([1, 2], FIELDS)[""], /could not be read/);
  assert.match(contentErrors({ "hero.lead": "x".repeat(CONTENT_LIMITS.total + 10) }, FIELDS)[""], /too long/);
});

test("stored values are read back only in the right shape; anything else shows the code", () => {
  assert.equal(shownText("Edited"), "Edited");
  assert.equal(shownText(""), null);
  assert.equal(shownText(5), null);
  assert.deepEqual(shownList([{ t: "A", d: "a" }], true), [{ t: "A", d: "a" }]);
  assert.equal(shownList([{ t: "A", d: "" }], true), null, "cards with text need it");
  assert.deepEqual(shownList([{ t: "A", d: "x" }], false), [{ t: "A", d: "" }]);
  assert.equal(shownList([], true), null);
  assert.equal(shownList("A", true), null);
  assert.equal(shownProse({ h: "", body: doc(p(t("x"))) }, true), null, "a heading card without its heading");
  assert.deepEqual(shownProse({ h: "H", body: doc(p(t("x"))) }, true), { h: "H", body: doc(p(t("x"))) });
  // cleaned again on the way out, like a post body
  assert.deepEqual(shownProse({ h: "H", body: doc(p(t("x")), { type: "image", attrs: { src: "https://evil.example/x.png", alt: "x" } }) }, true), { h: "H", body: doc(p(t("x"))) });
  assert.equal(shownProse({ h: "H", body: doc() }, true), null);
});

test("the editor is filled with the stored value, else the default", () => {
  const prose = FIELDS[4];
  assert.equal(currentValue(FIELDS[0], {}), "We grow stores.");
  assert.equal(currentValue(FIELDS[0], { "hero.lead": "Edited" }), "Edited");
  assert.deepEqual(currentValue(prose, {}), { h: "Sectors we serve", body: prose.def.body });
  assert.deepEqual(currentValue(FIELDS[2], { "deliver.items": [{ t: "X", d: "" }] }), FIELDS[2].def, "a wrong stored shape shows the default");
});

test("the editor's blocks follow the page's sections and name them by their heading", () => {
  const groups = contentGroups(FIELDS);
  assert.deepEqual(groups.map((g) => [g.section, g.label, g.fields.map(fieldLabel)]), [
    ["hero", "Opening section", ["Text under the H1"]],
    ["deliver", "What exactly we do", ["Heading", "Cards"]],
    ["mistakes", "Mistakes", ["Cards"]],
    ["platforms", "Sectors we serve", ["Sectors we serve"]],
    ["method", "Method", ["Text card"]],
  ]);
  // a template reads `sub` before `title` (the props are in alphabetical order): the heading still comes first
  const sub = { id: "deliver.sub", kind: "text", def: "Clear deliverables", long: true };
  assert.deepEqual(contentGroups([sub, ...FIELDS.slice(1, 3)])[0].fields.map((f) => f.id), ["deliver.title", "deliver.sub", "deliver.items"]);
  assert.equal(fieldLabel({ id: "hero.where-title", kind: "text", def: "", long: false }), "Where: heading");
  assert.equal(fieldLabel({ id: "result.measured", kind: "text", def: "", long: true }), "Measured");
});
