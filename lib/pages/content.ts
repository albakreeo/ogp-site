// Page content: the section headings, texts, card lists and text cards of the inner pages that /admin/pages lets
// the team change per language ("Page content"). The fields and their defaults come from the page templates:
// lib/site/pages.tsx runs each page once with a collecting View, so there is no second list to keep in sync.
// This module holds the pure rules: the value shapes, limits, the Section → Tiptap converter, the checks, what is
// stored (only values that differ from the code), how a stored value is read back, and the editor's labels.
// No runtime imports except body.ts, so `node --test` runs it as it is (Node needs the ".ts" in that import).
import { isEmptyDoc, sanitizeDoc } from "../blog/body.ts";
import type { TiptapDoc, TiptapNode } from "../blog/types";

/** One card of a card grid in one language: its title and its text ("" where the cards have no text). */
export type ListItem = { t: string; d: string };
/** A text card in one language: its heading ("" when the card has none) and its body. */
export type ProseValue = { h: string; body: TiptapDoc };
export type ContentValue = string | ListItem[] | ProseValue;
/** Stored content of one page in one language: field id -> value. Only values that differ from the code are kept. */
export type PageContent = Record<string, ContentValue>;

/**
 * A field of a page, with its default in one language. The id is "<section>.<part>": the section is the band's id
 * on the page (hero, deliver, faq, ...), the part says what it is (title, sub, lead, items, a text card's name).
 * - text: one line of text (headings, the line under a heading, the hero lead); `long` = shown as a text box.
 * - list: the cards of a grid; `withText` = each card has a text under its title. Icons stay in the code.
 * - prose: a text card, heading and rich text; `heading` = the card has a heading of its own.
 */
export type ContentField =
  | { id: string; kind: "text"; def: string; long: boolean }
  | { id: string; kind: "list"; def: ListItem[]; withText: boolean }
  | { id: string; kind: "prose"; def: ProseValue; heading: boolean };

export const CONTENT_LIMITS = {
  /** headings and short lines */
  title: 200,
  /** the line under a heading, the hero lead, a quote */
  text: 1000,
  items: 12,
  itemTitle: 200,
  itemText: 600,
  /** the words of one text card */
  bodyText: 10000,
  /** the whole posted content (JSON characters) */
  total: 400_000,
};

const SHORT_PARTS = /(?:^|-)(?:title|aside|name|role|label)$/;

/** Whether a text field is a short line (a heading) or a longer text, from the part of its id. */
export const isLongText = (id: string) => !SHORT_PARTS.test(partOf(id));

const sectionOf = (id: string) => id.split(".")[0];
const partOf = (id: string) => id.slice(id.indexOf(".") + 1);

/** One line of text as typed: line breaks become spaces, trimmed. */
const oneLine = (s: unknown) => (typeof s === "string" ? s.replace(/\r\n/g, "\n").replace(/\s*\n\s*/g, " ").trim() : "");

const text = (s: string): TiptapNode => ({ type: "text", text: s });
const para = (s: string): TiptapNode => ({ type: "paragraph", content: [text(s)] });

/** A text card of the code (its paragraphs and bullet points in one language) as a Tiptap document. */
export function sectionDoc(p: string[], list?: string[]): TiptapDoc {
  const content: TiptapNode[] = p.map(para);
  if (list?.length) content.push({ type: "bulletList", content: list.map((x) => ({ type: "listItem", content: [para(x)] })) });
  return { type: "doc", content };
}

/**
 * The rich text of a page's text card: the blog whitelist (sanitizeDoc: safe links, pictures from our Blob store
 * with alt text), narrowed to what a card shows. The card's heading is its H2, so headings in the text are H3;
 * quotes are opened up into their paragraphs and dividers go. Tables are refused: the editor offers none here.
 */
export function pageDoc(x: unknown): { doc: TiptapDoc; errors: string[] } {
  const { doc, errors } = sanitizeDoc(x);
  const out: TiptapNode[] = [];
  let tables = 0;
  const add = (nodes: TiptapNode[]) => {
    for (const n of nodes) {
      if (n.type === "heading") out.push({ ...n, attrs: { level: 3 } });
      else if (n.type === "blockquote") add(n.content ?? []);
      else if (n.type === "horizontalRule") continue;
      else if (n.type === "table") tables += 1;
      else out.push(n);
    }
  };
  add(doc.content);
  if (tables) errors.push(`Remove the ${tables === 1 ? "table" : "tables"}: page sections show text, lists and pictures only.`);
  return { doc: { type: "doc", content: out }, errors };
}

/** The words of a document, for the length limit. */
function words(n: TiptapNode): string {
  return n.type === "text" ? (n.text ?? "") : (n.content ?? []).map(words).join(" ");
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The default of a text card as it is compared and shown in the editor: through the same whitelist as an edit. */
const defaultBody = (f: Extract<ContentField, { kind: "prose" }>) => pageDoc(f.def.body).doc;

type Checked = { value: ContentValue | null; error?: string };

function checkText(f: Extract<ContentField, { kind: "text" }>, raw: unknown): Checked {
  const v = oneLine(raw);
  const max = f.long ? CONTENT_LIMITS.text : CONTENT_LIMITS.title;
  if (v.length > max) return { value: null, error: `is longer than ${max} characters.` };
  return { value: v || null };
}

function checkList(f: Extract<ContentField, { kind: "list" }>, raw: unknown): Checked {
  if (raw === undefined || raw === null) return { value: null };
  if (!Array.isArray(raw)) return { value: null, error: "could not be read." };
  const items: ListItem[] = [];
  for (const [n, x] of raw.entries()) {
    const t = oneLine(x?.t);
    const d = f.withText ? oneLine(x?.d) : "";
    if (!t && !d) continue;
    if (!t) return { value: null, error: `card ${n + 1} needs a title.` };
    if (f.withText && !d) return { value: null, error: `card ${n + 1} needs its text.` };
    if (t.length > CONTENT_LIMITS.itemTitle || d.length > CONTENT_LIMITS.itemText) return { value: null, error: `card ${n + 1} is too long.` };
    items.push({ t, d });
  }
  if (items.length > CONTENT_LIMITS.items) return { value: null, error: `use at most ${CONTENT_LIMITS.items} cards.` };
  return { value: items.length ? items : null };
}

function checkProse(f: Extract<ContentField, { kind: "prose" }>, raw: unknown): Checked {
  if (raw === undefined || raw === null) return { value: null };
  const r = raw as { h?: unknown; body?: unknown };
  if (typeof raw !== "object" || Array.isArray(raw)) return { value: null, error: "could not be read." };
  const h = f.heading ? oneLine(r.h) : "";
  const { doc, errors } = pageDoc(r.body);
  if (errors.length) return { value: null, error: errors.join(" ") };
  const empty = isEmptyDoc(doc);
  if (!h && empty) return { value: null };
  if (f.heading && !h) return { value: null, error: "needs a heading (or press Reset to default)." };
  if (empty) return { value: null, error: "needs some text (or press Reset to default)." };
  if (h.length > CONTENT_LIMITS.title) return { value: null, error: `the heading is longer than ${CONTENT_LIMITS.title} characters.` };
  if (words(doc).length > CONTENT_LIMITS.bodyText) return { value: null, error: `the text is longer than ${CONTENT_LIMITS.bodyText} characters.` };
  return { value: { h, body: doc } };
}

const check = (f: ContentField, raw: unknown): Checked =>
  f.kind === "text" ? checkText(f, raw) : f.kind === "list" ? checkList(f, raw) : checkProse(f, raw);

/** Whether a checked value is the field's default (then nothing is stored for it). */
function isDefault(f: ContentField, v: ContentValue): boolean {
  if (f.kind === "text") return v === f.def;
  if (f.kind === "list") return same(v, f.def);
  const p = v as ProseValue;
  return p.h === f.def.h && same(p.body, defaultBody(f));
}

/**
 * The posted content checked against the page's fields: errors by field id ({} when it can be saved). Ids the page
 * no longer has are left out; an empty value means the default.
 */
export function contentErrors(raw: unknown, fields: ContentField[]): Record<string, string> {
  const errors: Record<string, string> = {};
  if (raw === undefined || raw === null) return errors;
  if (typeof raw !== "object" || Array.isArray(raw)) return { "": "The page content could not be read." };
  if (JSON.stringify(raw).length > CONTENT_LIMITS.total) return { "": "The page content is too long." };
  const posted = raw as Record<string, unknown>;
  for (const f of fields) {
    if (!(f.id in posted)) continue;
    const { error } = check(f, posted[f.id]);
    if (error) errors[f.id] = `${fieldName(f, fields)}: ${error}`;
  }
  return errors;
}

/** What to store: the posted values that differ from the code, by field id; null when every field is the default. */
export function storedContent(raw: unknown, fields: ContentField[]): PageContent | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const posted = raw as Record<string, unknown>;
  const out: PageContent = {};
  for (const f of fields) {
    if (!(f.id in posted)) continue;
    const { value, error } = check(f, posted[f.id]);
    if (!error && value !== null && !isDefault(f, value)) out[f.id] = value;
  }
  return Object.keys(out).length ? out : null;
}

/* ---------- reading a stored value back (the public page) ---------- */

/** A stored text, or null for the default (missing, empty or of another kind). */
export const shownText = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

/** Stored cards, or null for the default. Cards always have a title; `withText` cards a text too. */
export function shownList(v: unknown, withText: boolean): ListItem[] | null {
  if (!Array.isArray(v) || !v.length || v.length > CONTENT_LIMITS.items) return null;
  const ok = v.every((x) => x && typeof x.t === "string" && x.t.trim() && typeof x.d === "string" && (!withText || x.d.trim()));
  return ok ? v.map((x) => ({ t: x.t, d: withText ? x.d : "" })) : null;
}

/** A stored text card, cleaned again on the way out like a post body; null for the default. */
export function shownProse(v: unknown, heading: boolean): ProseValue | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const r = v as { h?: unknown; body?: unknown };
  const h = typeof r.h === "string" ? r.h : "";
  if (heading && !h.trim()) return null;
  const { doc } = pageDoc(r.body);
  return isEmptyDoc(doc) ? null : { h: heading ? h : "", body: doc };
}

/** The value a field shows now (stored, else the default), as the editor is filled with it. */
export function currentValue(f: ContentField, content: PageContent): ContentValue {
  if (f.kind === "text") return shownText(content[f.id]) ?? f.def;
  if (f.kind === "list") return shownList(content[f.id], f.withText) ?? f.def;
  return shownProse(content[f.id], f.heading) ?? { h: f.def.h, body: defaultBody(f) };
}

/** The default a field goes back to with "Reset to default", in the shape the editor holds. */
export const defaultValue = (f: ContentField): ContentValue => (f.kind === "prose" ? { h: f.def.h, body: defaultBody(f) } : f.def);

/* ---------- labels for the editor ---------- */

const PART_LABEL: Record<string, string> = {
  title: "Heading",
  sub: "Text under the heading",
  lead: "Text under the H1",
  aside: "Card heading",
  problems: "Points in the card",
  items: "Cards",
  points: "Points",
  quote: "Quote",
  name: "Name",
  role: "Role",
};

const SECTION_LABEL: Record<string, string> = { hero: "Opening section", faq: "Questions section" };

const human = (s: string) => {
  const t = s.replace(/[-_.]+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** The label of a field inside its section block. */
export function fieldLabel(f: ContentField): string {
  if (f.kind === "prose") return f.def.h || "Text card";
  const part = partOf(f.id);
  if (PART_LABEL[part]) return PART_LABEL[part];
  // "where-title" -> "Where: heading"
  const m = /^(.*)-([a-z]+)$/.exec(part);
  if (m && PART_LABEL[m[2]]) return `${human(m[1])}: ${PART_LABEL[m[2]].toLowerCase()}`;
  return human(part);
}

/** The section a field is in, as the editor names it: its heading in the code, else a name for the band. */
function sectionLabel(section: string, fields: ContentField[]): string {
  const title = fields.find((f) => f.id === `${section}.title` && f.kind === "text");
  if (title) return title.def as string;
  if (SECTION_LABEL[section]) return SECTION_LABEL[section];
  const card = fields.find((f) => sectionOf(f.id) === section && f.kind === "prose" && f.def.h);
  return card ? (card.def as ProseValue).h : human(section);
}

/** "“What exactly we do” → Cards", for error messages. */
function fieldName(f: ContentField, fields: ContentField[]): string {
  return `“${sectionLabel(sectionOf(f.id), fields)}” → ${fieldLabel(f)}`;
}

export type ContentGroup = { section: string; label: string; fields: ContentField[] };

/** The fields by section, in page order, as the editor shows them (one collapsible block each). */
export function contentGroups(fields: ContentField[]): ContentGroup[] {
  const out: ContentGroup[] = [];
  for (const f of fields) {
    const section = sectionOf(f.id);
    let g = out.find((x) => x.section === section);
    if (!g) out.push((g = { section, label: sectionLabel(section, fields), fields: [] }));
    g.fields.push(f);
  }
  // the heading first, as the section shows it (templates pass `sub` before `title`), the rest in page order
  for (const g of out) g.fields.sort((a, b) => Number(partOf(b.id) === "title") - Number(partOf(a.id) === "title"));
  return out;
}

/** The text of a Tiptap document in one line (the block's summary of a text card). */
export const docPreview = (doc: TiptapDoc, max = 120) => {
  const s = words({ type: "doc", content: doc.content }).replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};
