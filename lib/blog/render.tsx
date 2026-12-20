// Renders a post body (Tiptap JSON that went through sanitizeDoc) with the markup the article pages always had:
// text before the first H2 stands alone, every H2 opens a <section>, bullet items are the design's <Point> lines,
// tables are the site's .tbl tables in their sideways-scrolling .tblw box.
// Nothing here uses dangerouslySetInnerHTML: text goes through React, so a body cannot inject markup.
import { Fragment } from "react";
import type { Lang } from "../localize";
import { L, Point, to } from "../site/ui";
import { docHeadings, safeHref } from "./body";
import { summaryPoints } from "./rules";
import type { TiptapDoc, TiptapMark, TiptapNode } from "./types";

/**
 * <img> attributes for a Vercel Blob image served by the Next.js optimizer (the widths are in next.config.mjs).
 * `base` is the width of `src`; `widths` the candidates of the srcSet.
 */
export const blobImg = (src: string, sizes: string, widths: number[] = [640, 828, 1200, 1920], base = 1200) => {
  const url = (w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
  return { src: url(base), srcSet: widths.map((w) => `${url(w)} ${w}w`).join(", "), sizes, loading: "lazy", decoding: "async" } as const;
};

// The pages of the site, by key (lib/site/pages.tsx lists them; importing it here would be a cycle).
const KEY = /^\/(?:(?:services|work|industries|tools|blog|authors)(?:\/[a-z0-9-]+)*|process|engagement|about|faq|free-audit|contact|privacy)?$/;

/** A link written as a page key ("/services/seo") goes to the page's live address in this language; anything else stays as written. */
function href(lang: Lang, raw: string) {
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(raw)!;
  return KEY.test(path) ? `${to(lang, path)}${rest}` : raw;
}

function withMarks(lang: Lang, node: React.ReactNode, marks: TiptapMark[] | undefined) {
  let out = node;
  let link: string | null = null;
  for (const m of marks ?? []) {
    if (m.type === "bold") out = <strong>{out}</strong>;
    else if (m.type === "italic") out = <em>{out}</em>;
    else if (m.type === "link") link = safeHref(m.attrs?.href);
  }
  if (!link) return out;
  return /^https?:/i.test(link) ? (
    <a href={link} rel="noopener noreferrer" target="_blank">
      {out}
    </a>
  ) : (
    <a href={href(lang, link)}>{out}</a>
  );
}

function inline(lang: Lang, nodes: TiptapNode[] | undefined): React.ReactNode[] {
  return (nodes ?? []).map((n, i) => {
    if (n.type === "hardBreak") return <br key={i} />;
    if (n.type !== "text" || typeof n.text !== "string") return null;
    return <Fragment key={i}>{withMarks(lang, n.text, n.marks)}</Fragment>;
  });
}

type Ctx = { lang: Lang; /** heading ids, used only when the contents box is on */ ids: string[]; next: number };

/** What one list item holds: its paragraphs as running text, anything else (a nested list) as blocks. */
function itemContent(c: Ctx, li: TiptapNode): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  (li.content ?? []).forEach((child, i) => {
    if (child.type !== "paragraph") return void out.push(block(c, child, i));
    if (out.length) out.push(<br key={`br${i}`} />);
    out.push(<Fragment key={i}>{inline(c.lang, child.content)}</Fragment>);
  });
  return out;
}

/** A table cell's paragraphs, one line each. */
function cellContent(lang: Lang, cell: TiptapNode): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  (cell.content ?? []).forEach((para, i) => {
    const kids = inline(lang, para.content);
    if (!kids.length) return;
    if (out.length) out.push(<br key={`br${i}`} />);
    out.push(<Fragment key={i}>{kids}</Fragment>);
  });
  return out;
}

/**
 * A table as the site's other tables: a first row of header cells only is the head (its cells name their columns);
 * a header cell further down names its row.
 */
function PostTable({ lang, rows }: { lang: Lang; rows: TiptapNode[] }) {
  const head = rows[0]?.content?.length && rows[0].content.every((x) => x.type === "tableHeader") ? rows[0] : null;
  const body = head ? rows.slice(1) : rows;
  const cell = (x: TiptapNode, i: number, scope: "col" | "row") =>
    x.type === "tableHeader" ? (
      <th key={i} scope={scope}>
        {cellContent(lang, x)}
      </th>
    ) : (
      <td key={i}>{cellContent(lang, x)}</td>
    );
  return (
    <div className="tblw">
      <table className="tbl">
        {head && (
          <thead>
            <tr>{(head.content ?? []).map((x, i) => cell(x, i, "col"))}</tr>
          </thead>
        )}
        {body.length > 0 && (
          <tbody>
            {body.map((r, j) => (
              <tr key={j}>{(r.content ?? []).map((x, i) => cell(x, i, "row"))}</tr>
            ))}
          </tbody>
        )}
      </table>
    </div>
  );
}

function block(c: Ctx, n: TiptapNode, key: number): React.ReactNode {
  switch (n.type) {
    case "paragraph": {
      const kids = inline(c.lang, n.content);
      return kids.length ? <p key={key}>{kids}</p> : null;
    }
    case "heading": {
      const id = c.ids[c.next++];
      const kids = inline(c.lang, n.content);
      return n.attrs?.level === 3 ? (
        <h3 id={id} key={key}>
          {kids}
        </h3>
      ) : (
        <h2 id={id} key={key}>
          {kids}
        </h2>
      );
    }
    case "bulletList":
      return (
        <Fragment key={key}>
          {(n.content ?? []).map((li, i) => (
            <Point key={i}>{itemContent(c, li)}</Point>
          ))}
        </Fragment>
      );
    case "orderedList":
      return (
        <ol key={key}>
          {(n.content ?? []).map((li, i) => (
            <li key={i}>{itemContent(c, li)}</li>
          ))}
        </ol>
      );
    case "blockquote":
      return <blockquote key={key}>{(n.content ?? []).map((x, i) => block(c, x, i))}</blockquote>;
    case "table":
      return <PostTable key={key} lang={c.lang} rows={n.content ?? []} />;
    case "image": {
      const src = n.attrs?.src;
      if (typeof src !== "string") return null;
      const w = Number(n.attrs?.width) || 1200;
      const h = Number(n.attrs?.height) || 675;
      return (
        <figure key={key}>
          <img alt={typeof n.attrs?.alt === "string" ? n.attrs.alt : ""} height={h} width={w} {...blobImg(src, "(max-width: 900px) 100vw, 860px")} />
        </figure>
      );
    }
    default:
      // a rule only ends the section before it; unknown nodes show their content, if any
      return n.type === "horizontalRule" || !n.content ? null : <Fragment key={key}>{n.content.map((x, i) => block(c, x, i))}</Fragment>;
  }
}

/** The body of a post. `toc` gives the H2/H3 headings the ids (s-1, s-2, ...) the contents box links to. */
export function PostBody({ lang, doc, toc }: { lang: Lang; doc: TiptapDoc; toc: boolean }) {
  const c: Ctx = { lang, ids: toc ? docHeadings(doc).map((h) => h.id) : [], next: 0 };
  const out: React.ReactNode[] = [];
  let section: React.ReactNode[] | null = null;
  const close = () => {
    if (section) out.push(<section key={`s${out.length}`}>{section}</section>);
    section = null;
  };
  doc.content.forEach((n, i) => {
    if (n.type === "heading" && n.attrs?.level !== 3) close();
    if (n.type === "horizontalRule") return close();
    const el = block(c, n, i);
    if (n.type === "heading" && n.attrs?.level !== 3) section = [el];
    else (section ?? out).push(el);
  });
  close();
  return <>{out}</>;
}

/** The key takeaways box at the top of an article, one point a line; nothing when the post has none. */
export function Takeaways({ lang, summary }: { lang: Lang; summary: string }) {
  const points = summaryPoints(summary);
  if (!points.length) return null;
  return (
    <aside aria-labelledby="takeaways-h" className="takeaways">
      <p id="takeaways-h">{L(lang, "Key takeaways", "أهم النقاط")}</p>
      {points.map((x, i) => (
        <Point key={i}>{x}</Point>
      ))}
    </aside>
  );
}

/** The contents box: links to the headings of the body (same ids as PostBody gives them). */
export function Toc({ lang, doc }: { lang: Lang; doc: TiptapDoc }) {
  const items = docHeadings(doc);
  if (!items.length) return null;
  return (
    <nav aria-label={L(lang, "Contents", "محتويات المقال")} className="toc">
      <p>{L(lang, "In this article", "محتويات المقال")}</p>
      <ol>
        {items.map((h) => (
          <li className={h.level === 3 ? "sub" : undefined} key={h.id}>
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
