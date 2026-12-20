// The blog body: the whitelist every post body goes through before it is saved or shown, text helpers
// (reading time, headings for the table of contents) and the converter the one-time import uses.
// Pure module: no runtime imports, so `node --test` can run it as it is.
import type { TiptapDoc, TiptapMark, TiptapNode } from "./types";

/** Images may only come from our own Vercel Blob store (https, a subdomain of public.blob.vercel-storage.com, then a path). */
export const BLOB_IMAGE = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[^\s"'<>\\]+$/;

const MAX_DEPTH = 8;
const MAX_ALT = 300;
const MAX_SIZE = 20000;
/** The biggest table a post may hold. Bigger ones are refused, never cut. */
export const TABLE_LIMITS = { rows: 40, cols: 8 };

/** A link address that is safe to put in an href: our own paths, anchors, http(s), mailto and tel. Anything else is null. */
export function safeHref(x: unknown): string | null {
  if (typeof x !== "string" || x.length === 0 || x.length > 2000) return null;
  if (/[\u0000-\u001f\u007f\\]/.test(x)) return null;
  if (/^\/(?![/\\])/.test(x) || x.startsWith("#")) return x;
  if (/^https?:\/\/\S+$/i.test(x) || /^mailto:\S+$/i.test(x) || /^tel:\S+$/i.test(x)) return x;
  return null;
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Positive whole number, from a number or a numeric string; anything else is null. */
function size(x: unknown): number | null {
  const n = typeof x === "string" && /^\d+$/.test(x.trim()) ? Number(x) : x;
  return typeof n === "number" && Number.isInteger(n) && n > 0 && n <= MAX_SIZE ? n : null;
}

function marksOf(x: unknown): TiptapMark[] {
  if (!Array.isArray(x)) return [];
  const out: TiptapMark[] = [];
  for (const m of x) {
    if (!isObj(m) || out.some((o) => o.type === m.type)) continue;
    if (m.type === "bold" || m.type === "italic") out.push({ type: m.type });
    else if (m.type === "link") {
      const href = safeHref(isObj(m.attrs) ? m.attrs.href : null);
      if (href) out.push({ type: "link", attrs: { href } });
    }
  }
  return out;
}

/** Inline content: text with its marks and line breaks. Unknown nodes give up their text, nothing else. */
function inlines(nodes: unknown, depth: number): TiptapNode[] {
  if (!Array.isArray(nodes) || depth > MAX_DEPTH) return [];
  const out: TiptapNode[] = [];
  for (const n of nodes) {
    if (!isObj(n)) continue;
    if (n.type === "text") {
      if (typeof n.text !== "string" || n.text === "") continue;
      const marks = marksOf(n.marks);
      out.push(marks.length ? { type: "text", text: n.text, marks } : { type: "text", text: n.text });
    } else if (n.type === "hardBreak") out.push({ type: "hardBreak" });
    else if (Array.isArray(n.content)) out.push(...inlines(n.content, depth + 1));
  }
  return out;
}

const hasText = (inline: TiptapNode[]) => inline.some((n) => n.type === "text" && n.text!.trim() !== "");

type Ctx = { image: number; table: number; errors: string[] };

/** One paragraph of loose inline nodes, or nothing when they hold no words. */
function paraOf(nodes: unknown, depth: number): TiptapNode[] {
  const content = inlines(nodes, depth);
  return hasText(content) ? [{ type: "paragraph", content }] : [];
}

/**
 * What a table cell holds: paragraphs only. A heading becomes a paragraph; a list, a quote or a table pasted into
 * a cell is opened up into its paragraphs, so its words stay. A picture is refused (the site shows none in tables).
 */
function cellParas(nodes: unknown, depth: number, ctx: Ctx): TiptapNode[] {
  if (!Array.isArray(nodes) || depth > MAX_DEPTH) return [];
  const out: TiptapNode[] = [];
  let run: unknown[] = [];
  const flush = () => {
    out.push(...paraOf(run, depth));
    run = [];
  };
  for (const n of nodes) {
    if (!isObj(n)) continue;
    if (n.type === "text" || n.type === "hardBreak") {
      run.push(n);
      continue;
    }
    flush();
    if (n.type === "paragraph" || n.type === "heading") out.push(...paraOf(n.content, depth));
    else if (n.type === "image") {
      ctx.image += 1;
      ctx.errors.push(`Image ${ctx.image} is inside a table: move it to a line of its own between paragraphs.`);
    } else out.push(...cellParas(n.content, depth + 1, ctx));
  }
  flush();
  return out;
}

const isCell = (x: unknown): x is Record<string, unknown> => isObj(x) && (x.type === "tableCell" || x.type === "tableHeader");
/** A cell spanning more than one column or row. */
const isMerged = (attrs: unknown) => isObj(attrs) && ((size(attrs.colspan) ?? 1) > 1 || (size(attrs.rowspan) ?? 1) > 1);

/**
 * A table: rows of header and data cells, each cell one or more paragraphs (an empty cell keeps one empty paragraph,
 * which the editor needs). Short rows get empty cells up to the widest row. A table with no words is dropped; one
 * that is too big or has merged cells is refused with a message, so a save never changes its shape unseen.
 */
function tableOf(n: Record<string, unknown>, depth: number, ctx: Ctx): TiptapNode | null {
  const no = ++ctx.table;
  let merged = false;
  const rows: TiptapNode[][] = [];
  for (const r of Array.isArray(n.content) ? n.content : []) {
    if (!isObj(r) || r.type !== "tableRow" || !Array.isArray(r.content)) continue;
    const cells: TiptapNode[] = [];
    for (const c of r.content) {
      if (!isCell(c)) continue;
      if (isMerged(c.attrs)) merged = true;
      const content = cellParas(c.content, depth + 2, ctx);
      cells.push({ type: c.type as string, content: content.length ? content : [{ type: "paragraph" }] });
    }
    if (cells.length) rows.push(cells);
  }
  const cols = Math.max(0, ...rows.map((r) => r.length));
  const refuse = (why: string) => {
    ctx.errors.push(`Table ${no} ${why}`);
    return null;
  };
  if (merged) return refuse('has merged cells: the site shows simple tables only. Click the merged cell and press "Split cell".');
  if (rows.length > TABLE_LIMITS.rows) return refuse(`has more than ${TABLE_LIMITS.rows} rows: split it into smaller tables.`);
  if (cols > TABLE_LIMITS.cols) return refuse(`has more than ${TABLE_LIMITS.cols} columns: remove some columns or split the table.`);
  if (!rows.some((r) => r.some((c) => c.content!.some((x) => x.content?.length)))) return null;
  return {
    type: "table",
    content: rows.map((cells) => {
      const fill = Array.from({ length: cols - cells.length }, () => ({ type: cells[cells.length - 1].type, content: [{ type: "paragraph" }] }));
      return { type: "tableRow", content: [...cells, ...fill] };
    }),
  };
}

/**
 * Block content. `inside` is true in lists and quotes: there headings become paragraphs, rules go and images and
 * tables are refused, so the renderer only ever meets those at the top level.
 */
function blocks(nodes: unknown, depth: number, inside: boolean, ctx: Ctx): TiptapNode[] {
  if (!Array.isArray(nodes) || depth > MAX_DEPTH) return [];
  const out: TiptapNode[] = [];
  // Loose text between blocks (or inside an unknown node) is gathered into one paragraph.
  let run: unknown[] = [];
  const flush = () => {
    const content = inlines(run, depth);
    run = [];
    if (hasText(content)) out.push({ type: "paragraph", content });
  };
  for (const n of nodes) {
    if (!isObj(n)) continue;
    switch (n.type) {
      case "text":
      case "hardBreak":
        run.push(n);
        break;
      case "paragraph": {
        flush();
        const content = inlines(n.content, depth);
        if (hasText(content)) out.push({ type: "paragraph", content });
        break;
      }
      case "heading": {
        flush();
        const content = inlines(n.content, depth).filter((c) => c.type === "text");
        if (!hasText(content)) break;
        if (inside) out.push({ type: "paragraph", content });
        else {
          const level = isObj(n.attrs) && typeof n.attrs.level === "number" && n.attrs.level >= 3 ? 3 : 2;
          out.push({ type: "heading", attrs: { level }, content });
        }
        break;
      }
      case "bulletList":
      case "orderedList": {
        flush();
        const items: TiptapNode[] = [];
        for (const li of Array.isArray(n.content) ? n.content : []) {
          if (!isObj(li) || li.type !== "listItem") continue;
          const content = blocks(li.content, depth + 1, true, ctx);
          if (content.length) items.push({ type: "listItem", content });
        }
        if (items.length) out.push({ type: n.type as string, content: items });
        break;
      }
      case "blockquote": {
        flush();
        const content = blocks(n.content, depth + 1, true, ctx);
        if (content.length) out.push({ type: "blockquote", content });
        break;
      }
      case "horizontalRule":
        flush();
        if (!inside) out.push({ type: "horizontalRule" });
        break;
      case "table": {
        flush();
        if (inside) {
          ctx.errors.push(`Table ${++ctx.table} is inside a list or a quote: move it to a line of its own between paragraphs.`);
          break;
        }
        const table = tableOf(n, depth + 1, ctx);
        if (table) out.push(table);
        break;
      }
      case "image": {
        flush();
        ctx.image += 1;
        // the site shows pictures between blocks only: refused rather than dropped, so a save never loses one unseen
        if (inside) {
          ctx.errors.push(`Image ${ctx.image} is inside a list or a quote: move it to a line of its own between paragraphs.`);
          break;
        }
        const a = isObj(n.attrs) ? n.attrs : {};
        const src = typeof a.src === "string" ? a.src : "";
        if (!BLOB_IMAGE.test(src)) {
          ctx.errors.push(`Image ${ctx.image} was removed: images must be uploaded to the site's image store.`);
          break;
        }
        const alt = typeof a.alt === "string" ? a.alt.trim().slice(0, MAX_ALT) : "";
        if (!alt) {
          ctx.errors.push(`Image ${ctx.image} needs alt text (a short description of the picture).`);
          break;
        }
        const attrs: Record<string, unknown> = { src, alt };
        const w = size(a.width);
        const h = size(a.height);
        if (w) attrs.width = w;
        if (h) attrs.height = h;
        out.push({ type: "image", attrs });
        break;
      }
      default:
        // Unknown node: keep what it says, drop what it is.
        flush();
        out.push(...blocks(n.content, depth + 1, inside, ctx));
    }
  }
  flush();
  return out;
}

/**
 * The strict whitelist. Anything not listed is removed (its text stays): paragraphs, H2/H3 (H1 becomes H2, H4-H6 become H3),
 * bullet and numbered lists, quotes, rules, line breaks, bold, italic, safe links, images from our store with alt text,
 * and tables of plain cells (paragraphs only, at most TABLE_LIMITS, no merged cells).
 * Never throws; garbage gives an empty document. `errors` are things the editor must fix (images, tables).
 */
export function sanitizeDoc(x: unknown): { doc: TiptapDoc; errors: string[] } {
  const ctx: Ctx = { image: 0, table: 0, errors: [] };
  if (!isObj(x) || x.type !== "doc" || !Array.isArray(x.content)) return { doc: { type: "doc", content: [] }, errors: [] };
  return { doc: { type: "doc", content: blocks(x.content, 0, false, ctx) }, errors: ctx.errors };
}

function textOf(n: TiptapNode): string {
  if (n.type === "text") return n.text ?? "";
  if (n.type === "hardBreak") return " ";
  const parts = (n.content ?? []).map(textOf);
  return n.type === "paragraph" || n.type === "heading" ? parts.join("") : parts.join(" ");
}

/** All the words of a body in reading order, blocks separated by one space. */
export function docText(doc: TiptapDoc): string {
  return textOf(doc).replace(/\s+/g, " ").trim();
}

/** H2 and H3 headings in order with the ids the renderer gives them when the table of contents is on. */
export function docHeadings(doc: TiptapDoc): { id: string; level: 2 | 3; text: string }[] {
  const out: { id: string; level: 2 | 3; text: string }[] = [];
  const walk = (nodes: TiptapNode[]) => {
    for (const n of nodes) {
      if (n.type === "heading") {
        const level = n.attrs?.level === 3 ? 3 : 2;
        out.push({ id: `s-${out.length + 1}`, level, text: textOf(n).replace(/\s+/g, " ").trim() });
      } else if (n.content) walk(n.content);
    }
  };
  walk(doc.content);
  return out;
}

/** Reading time from the word count, at roughly 200 words a minute. */
export function readMinutes(lead: string, doc: TiptapDoc): number {
  const words = `${lead} ${docText(doc)}`.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** True when the body has no words and no image (a rule alone is not content). */
export function isEmptyDoc(doc: TiptapDoc): boolean {
  const has = (nodes: TiptapNode[]): boolean => nodes.some((n) => n.type === "image" || (n.type === "text" ? (n.text ?? "").trim() !== "" : has(n.content ?? [])));
  return !has(doc.content);
}

const text = (s: string): TiptapNode => ({ type: "text", text: s });
const para = (s: string): TiptapNode => ({ type: "paragraph", content: [text(s)] });

/**
 * An article's sections (one language) as a body: each section is an H2, its paragraphs and a bullet list;
 * the closing is a rule, a paragraph and a paragraph with the service link, which the renderer shows as today's closing.
 */
export function sectionsToDoc(sections: { h: string; p: string[]; list?: string[] }[], closing: { text: string; anchor: string; href: string }): TiptapDoc {
  const content: TiptapNode[] = [];
  for (const s of sections) {
    content.push({ type: "heading", attrs: { level: 2 }, content: [text(s.h)] });
    for (const p of s.p) content.push(para(p));
    if (s.list?.length) content.push({ type: "bulletList", content: s.list.map((item) => ({ type: "listItem", content: [para(item)] })) });
  }
  content.push({ type: "horizontalRule" });
  content.push(para(closing.text));
  content.push({ type: "paragraph", content: [{ type: "text", text: closing.anchor, marks: [{ type: "link", attrs: { href: closing.href } }] }] });
  return { type: "doc", content };
}
