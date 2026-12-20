"use client";

import Image from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useId, useRef, useState } from "react";
import { BLOB_IMAGE, TABLE_LIMITS, safeHref } from "@/lib/blog/body";
import type { Lang } from "@/lib/blog/types";
import { uploadImage } from "./upload-client";
import { IMAGE_ACCEPT, UPLOAD_OFF, type UploadFolder } from "./upload-text";

const LANG_NAME: Record<Lang, string> = { ar: "Arabic", en: "English" };

/** The body as the editor loads it; unreadable text gives an empty document (the save keeps what the input holds). */
function parse(json: string): object {
  try {
    const doc = JSON.parse(json) as { type?: string; content?: unknown };
    return doc?.type === "doc" && Array.isArray(doc.content) ? doc : { type: "doc", content: [] };
  } catch {
    return { type: "doc", content: [] };
  }
}

/**
 * Pictures come only from the site's own Blob store: one pasted from another site is left out at once rather than
 * refused at save. Pictures already in the body are JSON and never pass through this rule.
 */
const BlobImage = Image.extend({
  parseHTML() {
    return [{ tag: 'img[src*=".public.blob.vercel-storage.com/"]' }];
  },
}).configure({ inline: false, allowBase64: false });

type Panel = "link" | "image" | null;

/** A page of this site the link panel offers: its key (what the link stores) and the name shown in the list. */
export type PageLink = { key: string; label: string };

/** The cursor is in a list or a quote, where the site shows no pictures, tables or dividers. */
const inBlockOnly = (e: Editor) => e.isActive("bulletList") || e.isActive("orderedList") || e.isActive("blockquote");
const NOT_HERE = "Put the cursor in a plain paragraph (not in a list or a quote) to insert an image.";
const NO_WRAP = "A picture cannot go in a list or a quote: it stays on a line of its own.";
const TABLE_NOT_HERE = "Put the cursor in a plain paragraph (not in a list or a quote) to insert a table.";
const IN_TABLE = "A table cell holds plain text only (bold, italic, links): headings, lists, quotes, dividers and pictures go outside the table.";

/** The table around the cursor, if any: its size and whether its first row is a header row. */
function tableAt(e: Editor): { rows: number; cols: number; header: boolean } | null {
  const { $from } = e.state.selection;
  for (let d = $from.depth; d > 0; d--) {
    const node = $from.node(d);
    if (node.type.name !== "table") continue;
    const first = node.firstChild;
    let cols = 0;
    node.forEach((row) => (cols = Math.max(cols, row.childCount)));
    let header = Boolean(first?.childCount);
    first?.forEach((c) => (header &&= c.type.name === "tableHeader"));
    return { rows: node.childCount, cols, header };
  }
  return null;
}

/**
 * The article text: a Tiptap editor limited to what the site shows (body.ts keeps the same list on save): H2 and
 * H3, paragraphs, lists, quotes, bold, italic, links, dividers, pictures with alt text and simple tables (plain text
 * cells, an optional header row, no merged cells). It fills the hidden input
 * `name` with the Tiptap JSON, which is what the form posts; until the text is changed the input keeps the body
 * exactly as it was loaded.
 * variant "page" is the text card of a page section: H3 only (the card's own heading is the H2), no quotes,
 * dividers or tables. Without `name` there is no hidden input: the caller takes the text from `onChange`.
 */
export function BodyEditor({
  lang,
  name,
  initial,
  uploadOn,
  invalid,
  variant = "post",
  label = "Article text",
  folder = "blog/posts",
  onChange,
  pages,
}: {
  lang: Lang;
  /** The hidden input that carries the body in a form; none when left out. */
  name?: string;
  /** The body as a Tiptap JSON string. */
  initial: string;
  /** Images can be uploaded (a Blob store is connected). */
  uploadOn: boolean;
  invalid?: boolean;
  variant?: "post" | "page";
  label?: string;
  /** Where uploaded pictures go in the store. */
  folder?: UploadFolder;
  /** Called with the document on every change. */
  onChange?: (doc: object) => void;
  /** Pages of this site the link panel lets one pick (the link stores the page's key). */
  pages?: PageLink[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, setNotice] = useState("");
  const dir = lang === "ar" ? "rtl" : "ltr";

  // Filled once, and React holds no value for it: with value or defaultValue every re-render (a save, an error)
  // would put the body as it was loaded back into a hidden input, over what the editor has put there since.
  useEffect(() => {
    if (name && input.current) input.current.value = initial;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const page = variant === "page";
  // the latest onChange without making the editor depend on it
  const changed = useRef(onChange);
  useEffect(() => {
    changed.current = onChange;
  });

  const editor = useEditor({
    // rendered in the browser only: the server has no editor to match
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: page ? [3] : [2, 3] },
        ...(page ? { blockquote: false, horizontalRule: false } : {}),
        // not shown on the site, so not offered
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        link: {
          openOnClick: false,
          // off: with it a link also swallows the words typed right after it; links come from the Link button or a paste
          autolink: false,
          defaultProtocol: "https",
          // the site sets target and rel itself (external links open in a new tab)
          HTMLAttributes: { target: null, rel: null, class: null },
          isAllowedUri: (url) => safeHref(url) !== null,
        },
      }),
      BlobImage,
      // no column resizing: the site sizes the columns itself
      ...(page ? [] : [Table.configure({ resizable: false }), TableRow, TableHeader, TableCell]),
    ],
    content: parse(initial),
    editorProps: {
      attributes: {
        class: "rich",
        dir,
        lang,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": `${label} (${LANG_NAME[lang]})`,
      },
    },
    onUpdate: ({ editor: e }) => {
      const doc = e.getJSON();
      if (input.current) input.current.value = JSON.stringify(doc);
      changed.current?.(doc);
    },
  });

  return (
    <div className="fld body-editor" id={name ? `wrap-${name}` : undefined} tabIndex={-1} aria-invalid={invalid ? true : undefined}>
      <span className="lbl">{label}</span>
      {/* what the editor puts here is what gets saved */}
      {name && <input type="hidden" name={name} ref={input} />}
      <div className="rte">
        <div className="rte-top">
          {editor ? (
            <Toolbar editor={editor} lang={lang} variant={variant} panel={panel} setPanel={setPanel} uploadOn={uploadOn} setNotice={setNotice} />
          ) : (
            <div className="rte-bar" aria-hidden="true" />
          )}
        </div>
        {editor && panel === "link" && <LinkPanel editor={editor} pages={pages} close={() => setPanel(null)} />}
        {editor && panel === "image" && <ImagePanel editor={editor} lang={lang} folder={folder} close={() => setPanel(null)} />}
        {editor && <AltPanel editor={editor} lang={lang} />}
        {notice && (
          <p className="rte-note err" role="alert">
            {notice}
          </p>
        )}
        {editor ? <EditorContent editor={editor} /> : <div className="rich" dir={dir} aria-busy="true" />}
      </div>
      {editor && !page && <Count editor={editor} />}
      {!uploadOn && <p className="muted small">{UPLOAD_OFF}</p>}
    </div>
  );
}

function Toolbar({
  editor,
  lang,
  variant,
  panel,
  setPanel,
  uploadOn,
  setNotice,
}: {
  editor: Editor;
  lang: Lang;
  variant: "post" | "page";
  panel: Panel;
  setPanel: (p: Panel) => void;
  uploadOn: boolean;
  setNotice: (s: string) => void;
}) {
  const page = variant === "page";
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      image: e.isActive("image"),
      table: page ? null : tableAt(e),
      // the table commands exist only where the table extensions are loaded
      canSplit: page ? false : e.can().splitCell(),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const run = (fn: (c: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => {
    setNotice("");
    fn(editor.chain().focus()).run();
  };
  const btn = (label: string, title: string, on: boolean | null, action: () => void, disabled = false) => (
    <button
      type="button"
      className={on ? "on" : undefined}
      aria-pressed={on === null ? undefined : on}
      title={title}
      aria-label={title}
      disabled={disabled}
      // keep the selection in the text while the button is pressed
      onMouseDown={(e) => e.preventDefault()}
      onClick={action}
    >
      {label}
    </button>
  );
  /** Blocks that cannot go in a table cell: refused there with a word instead of being flattened on save. */
  const block = (action: () => void) => () => (s.table ? setNotice(IN_TABLE) : action());
  const t = s.table;
  return (
    <>
      <div className="rte-bar" role="toolbar" aria-label={`Text formatting (${LANG_NAME[lang]})`}>
        <span className="grp">
          {!page && btn("H2", "Heading (H2)", s.h2, block(() => run((c) => c.toggleHeading({ level: 2 }))))}
          {btn("H3", "Subheading (H3)", s.h3, block(() => run((c) => c.toggleHeading({ level: 3 }))))}
          {btn("¶", "Plain paragraph", null, () => run((c) => c.setParagraph()))}
        </span>
        <span className="grp">
          {btn("B", "Bold", s.bold, () => run((c) => c.toggleBold()))}
          {btn("I", "Italic", s.italic, () => run((c) => c.toggleItalic()))}
          {btn("Link", "Link", s.link || panel === "link", () => {
            setNotice("");
            if (editor.state.selection.empty && !s.link) setNotice("Select the words to link first.");
            else setPanel(panel === "link" ? null : "link");
          })}
        </span>
        <span className="grp">
          {btn("• List", "Bulleted list", s.bullet, block(() => (s.image ? setNotice(NO_WRAP) : run((c) => c.toggleBulletList()))))}
          {btn("1. List", "Numbered list", s.ordered, block(() => (s.image ? setNotice(NO_WRAP) : run((c) => c.toggleOrderedList()))))}
          {!page && btn("Quote", "Quote", s.quote, block(() => (s.image ? setNotice(NO_WRAP) : run((c) => c.toggleBlockquote()))))}
          {!page && btn("Divider", "Divider (also ends the section above it)", null, block(() => {
            if (s.bullet || s.ordered || s.quote) setNotice("Put the cursor in a plain paragraph (not in a list or a quote) to add a divider.");
            else run((c) => c.setHorizontalRule());
          }))}
        </span>
        <span className="grp">
          {btn("Image", uploadOn ? "Insert an image" : UPLOAD_OFF, panel === "image", block(() => {
            setNotice("");
            // the site shows pictures between blocks, not inside a list or a quote
            if (s.bullet || s.ordered || s.quote) setNotice(NOT_HERE);
            else setPanel(panel === "image" ? null : "image");
          }), !uploadOn)}
          {!page && btn("Table", "Insert a table", null, () => {
            if (t) setNotice("The cursor is already in a table.");
            else if (s.bullet || s.ordered || s.quote) setNotice(TABLE_NOT_HERE);
            else run((c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }));
          })}
        </span>
        <span className="grp">
          {btn("Undo", "Undo", null, () => run((c) => c.undo()), !s.canUndo)}
          {btn("Redo", "Redo", null, () => run((c) => c.redo()), !s.canRedo)}
        </span>
      </div>
      {t && (
        // shown while the cursor is in a table
        <div className="rte-bar rte-sub" role="toolbar" aria-label={`Table (${LANG_NAME[lang]})`}>
          <span className="lbl">Table</span>
          <span className="grp">
            {btn("+ Row", "Add a row below", null, () => run((c) => c.addRowAfter()), t.rows >= TABLE_LIMITS.rows)}
            {btn("− Row", "Remove this row", null, () => run((c) => c.deleteRow()), t.rows <= 1)}
          </span>
          <span className="grp">
            {btn("+ Column", "Add a column after this one", null, () => run((c) => c.addColumnAfter()), t.cols >= TABLE_LIMITS.cols)}
            {btn("− Column", "Remove this column", null, () => run((c) => c.deleteColumn()), t.cols <= 1)}
          </span>
          <span className="grp">
            {btn("Header row", "First row as a header row", t.header, () => run((c) => c.toggleHeaderRow()))}
            {s.canSplit && btn("Split cell", "Split cell (the site shows no merged cells)", null, () => run((c) => c.splitCell()))}
            {btn("Delete table", "Delete the table", null, () => run((c) => c.deleteTable()))}
          </span>
        </div>
      )}
    </>
  );
}

function LinkPanel({ editor, pages, close }: { editor: Editor; pages?: PageLink[]; close: () => void }) {
  const id = useId();
  const [href, setHref] = useState(() => String(editor.getAttributes("link").href ?? ""));
  const [error, setError] = useState("");
  const apply = () => {
    const v = href.trim();
    // a bare domain gets https://, like a browser's address bar
    const url = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(v) ? `https://${v}` : v;
    if (!safeHref(url)) {
      setError("Use a site address (/services/…), a full link (https://…), mailto: or tel:.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    close();
  };
  return (
    <div className="rte-panel" role="group" aria-label="Link">
      {pages && (
        <>
          <select
            aria-label="Link to a page on this site"
            value={pages.some((p) => p.key === href) ? href : ""}
            onChange={(e) => {
              setHref(e.target.value);
              setError("");
            }}
          >
            <option value="">Choose a page…</option>
            {pages.map((p) => (
              <option key={p.key} value={p.key}>{p.label}</option>
            ))}
          </select>
          <span className="muted small">Links to a page of this site follow it when its URL changes.</span>
        </>
      )}
      <label htmlFor={id}>Link address</label>
      <input
        id={id}
        dir="ltr"
        value={href}
        autoFocus
        placeholder="/services/seo or https://…"
        aria-invalid={error ? true : undefined}
        onChange={(e) => setHref(e.target.value)}
        onKeyDown={(e) => {
          // Enter applies the link instead of saving the whole post
          if (e.key === "Enter") {
            e.preventDefault();
            apply();
          } else if (e.key === "Escape") close();
        }}
      />
      <button type="button" onClick={apply}>Apply</button>
      {editor.isActive("link") && (
        <button type="button" className="ghost" onClick={() => (editor.chain().focus().extendMarkRange("link").unsetLink().run(), close())}>
          Remove link
        </button>
      )}
      <button type="button" className="ghost" onClick={() => (editor.commands.focus(), close())}>Cancel</button>
      {error && <span className="err" role="alert">{error}</span>}
    </div>
  );
}

function ImagePanel({ editor, lang, folder, close }: { editor: Editor; lang: Lang; folder: UploadFolder; close: () => void }) {
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const ready = Boolean(file) && alt.trim() !== "" && progress === null;
  async function insert() {
    if (!file || !alt.trim()) return;
    // the cursor may have moved into a list or a quote since the panel opened
    if (inBlockOnly(editor)) {
      setError(NOT_HERE);
      return;
    }
    setError("");
    setProgress(0);
    try {
      const img = await uploadImage(file, folder, setProgress);
      if (inBlockOnly(editor)) throw new Error(NOT_HERE);
      editor.chain().focus().setImage({ src: img.url, alt: alt.trim(), width: img.width, height: img.height }).run();
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The upload failed.");
      setProgress(null);
    }
  }
  return (
    <div className="rte-panel" role="group" aria-label="Insert an image">
      <label htmlFor={`${id}-f`}>Image file</label>
      <input id={`${id}-f`} type="file" accept={IMAGE_ACCEPT} disabled={progress !== null} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <label htmlFor={`${id}-a`}>Description of the image (alt text, required)</label>
      <input
        id={`${id}-a`}
        value={alt}
        maxLength={300}
        dir={lang === "ar" ? "rtl" : "ltr"}
        lang={lang}
        disabled={progress !== null}
        onChange={(e) => setAlt(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            void insert();
          }
        }}
      />
      <button type="button" disabled={!ready} onClick={() => void insert()}>
        {progress === null ? "Upload and insert" : `Uploading… ${progress}%`}
      </button>
      <button type="button" className="ghost" disabled={progress !== null} onClick={() => (editor.commands.focus(), close())}>Cancel</button>
      {file && !alt.trim() && <span className="muted small">Describe the image to insert it: people who cannot see it and search engines read this text.</span>}
      {error && <span className="err" role="alert">{error}</span>}
    </div>
  );
}

/** Shown while a picture is selected: its alt text can be changed, and a picture without one is pointed out. */
function AltPanel({ editor, lang }: { editor: Editor; lang: Lang }) {
  const img = useEditorState({
    editor,
    selector: ({ editor: e }) => (e.isActive("image") ? `${e.getAttributes("image").src ?? ""}\n${e.getAttributes("image").alt ?? ""}` : null),
  });
  if (img === null) return null;
  const [src, alt] = img.split("\n");
  // keyed by the picture: another picture (or a new alt text) starts the field afresh
  return <AltForm key={img} editor={editor} lang={lang} src={src} saved={alt} />;
}

function AltForm({ editor, lang, src, saved }: { editor: Editor; lang: Lang; src: string; saved: string }) {
  const id = useId();
  const [alt, setAlt] = useState(saved);
  const img = { src, alt: saved };
  const apply = () => editor.chain().focus().updateAttributes("image", { alt: alt.trim() }).run();
  return (
    <div className="rte-panel" role="group" aria-label="Selected image">
      <label htmlFor={id}>Description of the selected image (alt text)</label>
      <input
        id={id}
        value={alt}
        maxLength={300}
        dir={lang === "ar" ? "rtl" : "ltr"}
        lang={lang}
        aria-invalid={img.alt.trim() ? undefined : true}
        onChange={(e) => setAlt(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            apply();
          }
        }}
      />
      <button type="button" disabled={!alt.trim() || alt.trim() === img.alt} onClick={apply}>Apply</button>
      {!BLOB_IMAGE.test(img.src) && <span className="err">This picture is not in the site&apos;s image store: remove it and upload it with Image.</span>}
      {!img.alt.trim() && <span className="err">This picture has no description yet: the post cannot be saved without one.</span>}
    </div>
  );
}

function Count({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: ({ editor: e }) => e.getText().split(/\s+/).filter(Boolean).length });
  return (
    <span className="muted small" aria-live="off">
      {words} {words === 1 ? "word" : "words"} · about {Math.max(1, Math.round(words / 200))} min read
    </span>
  );
}
