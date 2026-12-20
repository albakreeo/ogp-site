"use client";

import { useEffect, useRef } from "react";
import type { Lang } from "@/lib/blog/types";

type Node = { type?: string; attrs?: Record<string, unknown>; content?: Node[]; text?: string; marks?: { type: string }[] };

function inline(nodes: Node[] | undefined) {
  return (nodes ?? []).map((n, i) => {
    if (n.type === "hardBreak") return <br key={i} />;
    let el: React.ReactNode = n.text ?? inline(n.content);
    for (const m of n.marks ?? []) {
      if (m.type === "bold") el = <strong>{el}</strong>;
      else if (m.type === "italic") el = <em>{el}</em>;
      else if (m.type === "link") el = <u>{el}</u>;
    }
    return <span key={i}>{el}</span>;
  });
}

/** Block nodes as plain elements. React escapes the text, so nothing from the body can run. */
function blocks(nodes: Node[] | undefined): React.ReactNode[] {
  return (nodes ?? []).map((n, i) => {
    switch (n.type) {
      case "heading":
        return n.attrs?.level === 3 ? <h4 key={i}>{inline(n.content)}</h4> : <h3 key={i}>{inline(n.content)}</h3>;
      case "paragraph":
        return <p key={i}>{inline(n.content)}</p>;
      case "bulletList":
        return <ul key={i}>{(n.content ?? []).map((li, j) => <li key={j}>{blocks(li.content)}</li>)}</ul>;
      case "orderedList":
        return <ol key={i}>{(n.content ?? []).map((li, j) => <li key={j}>{blocks(li.content)}</li>)}</ol>;
      case "blockquote":
        return <blockquote key={i}>{blocks(n.content)}</blockquote>;
      case "horizontalRule":
        return <hr key={i} />;
      case "image":
        return <p key={i} className="muted">[Image{typeof n.attrs?.alt === "string" && n.attrs.alt ? `: ${n.attrs.alt}` : ""}]</p>;
      default:
        return null;
    }
  });
}

function parse(json: string): Node[] {
  try {
    const doc = JSON.parse(json) as Node;
    return Array.isArray(doc.content) ? doc.content : [];
  } catch {
    return [];
  }
}

/**
 * The slot of the article text. Until the Tiptap packages are installed it shows a read-only preview and keeps
 * the body in the hidden input `name` (a Tiptap JSON string), which is what the form posts. The editor will
 * take this component's place with the same props: it fills the same input.
 */
export function BodyEditor({
  lang,
  name,
  initial,
  uploadOn: _uploadOn,
  invalid,
}: {
  lang: Lang;
  name: string;
  /** The body as a Tiptap JSON string. */
  initial: string;
  /** Images can be uploaded (a Blob store is connected). */
  uploadOn: boolean;
  invalid?: boolean;
}) {
  const content = parse(initial);
  const input = useRef<HTMLInputElement>(null);
  // Filled once, and React holds no value for it: with value or defaultValue every re-render (a save, an error)
  // would put the body as it was loaded back into a hidden input, over what the editor has put there since.
  useEffect(() => {
    if (input.current) input.current.value = initial;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="fld body-editor" id={`wrap-${name}`} tabIndex={-1} aria-invalid={invalid ? true : undefined}>
      <span className="lbl">Article text</span>
      {/* whatever sets this value (the editor, later) is what gets saved */}
      <input type="hidden" name={name} ref={input} />
      <div className="body-preview" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
        {content.length > 0 ? blocks(content) : <p className="muted">No text yet.</p>}
      </div>
      <p className="muted small">
        The rich text editor arrives with the Tiptap packages. Until then the body is kept as it is.
      </p>
    </div>
  );
}
