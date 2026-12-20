"use client";

import { useId, useRef, useState } from "react";
import {
  CONTENT_LIMITS,
  contentGroups,
  defaultValue,
  docPreview,
  fieldLabel,
  type ContentField,
  type ContentGroup,
  type ContentValue,
  type ListItem,
  type ProseValue,
} from "@/lib/pages/content";
import type { TiptapDoc } from "@/lib/blog/types";
import type { Lang } from "@/lib/pages/types";
import { BodyEditor, type PageLink } from "../../blog/body-editor";

type Values = Record<string, ContentValue>;
/** A new value, or a change of the one held (for edits that arrive later than the render that made them). */
type Change = ContentValue | ((prev: ContentValue) => ContentValue);

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Labels taken from the page's own texts may be Arabic: rtl picks the admin's Arabic font (admin.css [dir="rtl"]). */
const dirOf = (s: string) => (/[\u0600-\u06ff]/.test(s) ? "rtl" : "ltr");

/**
 * The section texts of one page in one language ("Page content"): one collapsible block per section, with the
 * fields the page template offers (lines of text, card lists, text cards). Every field is posted, in one hidden
 * input `content` ({ field id: value }); the server keeps only what differs from the code. The values live in
 * state, so closing a block (which unmounts its text editor) or re-rendering never loses an edit.
 */
export function ContentEditor({
  fields,
  initial,
  lang,
  uploadOn,
  pages,
  errors,
}: {
  fields: ContentField[];
  /** What every field shows now, by field id. */
  initial: Values;
  lang: Lang;
  uploadOn: boolean;
  pages: PageLink[];
  /** Errors by field id ("" = the whole content). */
  errors: Record<string, string>;
}) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(fields.map((f) => [f.id, initial[f.id] ?? defaultValue(f)])));
  // bumped by "Reset to default": the fields of the block start afresh from the values (text editors included)
  const [resets, setResets] = useState<Record<string, number>>({});
  if (!fields.length) return null;

  const groups = contentGroups(fields);
  const set = (id: string, v: Change) => setValues((cur) => ({ ...cur, [id]: typeof v === "function" ? v(cur[id]) : v }));
  const reset = (g: ContentGroup) => {
    setValues((cur) => ({ ...cur, ...Object.fromEntries(g.fields.map((f) => [f.id, defaultValue(f)])) }));
    setResets((cur) => ({ ...cur, [g.section]: (cur[g.section] ?? 0) + 1 }));
  };

  return (
    <fieldset>
      <legend>Page content</legend>
      <input type="hidden" name="content" value={JSON.stringify(values)} />
      <p className="muted small">
        Section texts of this page in this language. Empty fields and Reset go back to the text in the code; layout, icons and buttons stay as designed.
      </p>
      {errors[""] && <span className="err" role="alert">{errors[""]}</span>}
      {groups.map((g) => (
        <Block
          key={g.section}
          group={g}
          values={values}
          lang={lang}
          uploadOn={uploadOn}
          pages={pages}
          errors={errors}
          resetCount={resets[g.section] ?? 0}
          set={set}
          reset={() => reset(g)}
        />
      ))}
    </fieldset>
  );
}

function Block({
  group,
  values,
  lang,
  uploadOn,
  pages,
  errors,
  resetCount,
  set,
  reset,
}: {
  group: ContentGroup;
  values: Values;
  lang: Lang;
  uploadOn: boolean;
  pages: PageLink[];
  errors: Record<string, string>;
  resetCount: number;
  set: (id: string, v: Change) => void;
  reset: () => void;
}) {
  const edited = group.fields.some((f) => !same(values[f.id], defaultValue(f)));
  // a block with an error opens (again) when its errors change
  const errorKey = group.fields.filter((f) => errors[f.id]).map((f) => `${f.id}:${errors[f.id]}`).join("|");
  const [open, setOpen] = useState(Boolean(errorKey));
  const [seenErrors, setSeenErrors] = useState(errorKey);
  if (errorKey !== seenErrors) {
    setSeenErrors(errorKey);
    if (errorKey) setOpen(true);
  }

  return (
    <details className="cblock" data-section={group.section} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="cb-title" dir={dirOf(group.label)}>{group.label}</span>
        {edited && <span className="cb-badge">edited</span>}
        <button
          type="button"
          className="ghost cb-reset"
          disabled={!edited}
          aria-label={`Reset “${group.label}” to default`}
          onClick={(e) => {
            // a button in the summary must not also open or close the block
            e.preventDefault();
            reset();
          }}
        >
          Reset to default
        </button>
      </summary>
      <div className="cb-body">
        {group.fields.map((f) => (
          <div key={`${f.id}:${resetCount}`} className="fld" data-field={f.id}>
            <FieldEditor field={f} value={values[f.id]} lang={lang} uploadOn={uploadOn} pages={pages} open={open} onChange={(v) => set(f.id, v)} />
            {errors[f.id] && <span className="err" role="alert">{errors[f.id]}</span>}
          </div>
        ))}
      </div>
    </details>
  );
}

function FieldEditor({
  field,
  value,
  lang,
  uploadOn,
  pages,
  open,
  onChange,
}: {
  field: ContentField;
  value: ContentValue;
  lang: Lang;
  uploadOn: boolean;
  pages: PageLink[];
  open: boolean;
  onChange: (v: Change) => void;
}) {
  const id = useId();
  const dir = lang === "ar" ? "rtl" : "ltr";
  const label = fieldLabel(field);

  if (field.kind === "text") {
    const v = value as string;
    const max = field.long ? CONTENT_LIMITS.text : CONTENT_LIMITS.title;
    return (
      <>
        <label htmlFor={id} dir={dirOf(label)}>{label}</label>
        {field.long ? (
          <textarea id={id} value={v} rows={3} dir={dir} lang={lang} maxLength={max} aria-label={label} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input id={id} value={v} dir={dir} lang={lang} maxLength={max} aria-label={label} onChange={(e) => onChange(e.target.value)} />
        )}
      </>
    );
  }

  if (field.kind === "list") {
    return <ListEditor label={label} value={value as ListItem[]} withText={field.withText} dir={dir} lang={lang} onChange={onChange} />;
  }

  const v = value as ProseValue;
  return (
    <>
      <span className="lbl" dir={dirOf(label)}>{label}</span>
      {field.heading && (
        <input
          value={v.h}
          dir={dir}
          lang={lang}
          maxLength={CONTENT_LIMITS.title}
          placeholder="Heading"
          aria-label="Heading"
          onChange={(e) => onChange({ ...v, h: e.target.value })}
        />
      )}
      {open ? (
        <ProseBody value={v} lang={lang} uploadOn={uploadOn} pages={pages} onChange={onChange} />
      ) : (
        <span className="muted small cb-preview" dir={dirOf(docPreview(v.body))}>{docPreview(v.body)}</span>
      )}
    </>
  );
}

/** The rich text of a card. Mounted only while its block is open; the latest text is kept by the parent. */
function ProseBody({
  value,
  lang,
  uploadOn,
  pages,
  onChange,
}: {
  value: ProseValue;
  lang: Lang;
  uploadOn: boolean;
  pages: PageLink[];
  onChange: (v: Change) => void;
}) {
  // the text as it was when the editor opened: later changes come from the editor itself, never back into it
  const [start] = useState(() => JSON.stringify(value.body));
  return (
    <BodyEditor
      lang={lang}
      variant="page"
      label="Text"
      folder="pages"
      initial={start}
      uploadOn={uploadOn}
      pages={pages}
      // the heading may have been changed meanwhile: only the text is replaced
      onChange={(doc) => onChange((prev) => ({ ...(prev as ProseValue), body: doc as TiptapDoc }))}
    />
  );
}

type Row = ListItem & { id: number };

/** The cards of a grid: titles (and texts), in order. Same moves as the questions of the FAQ editor. */
function ListEditor({
  label,
  value,
  withText,
  dir,
  lang,
  onChange,
}: {
  label: string;
  value: ListItem[];
  withText: boolean;
  dir: "rtl" | "ltr";
  lang: Lang;
  onChange: (v: ListItem[]) => void;
}) {
  const [rows, setRows] = useState<Row[]>(() => value.map((x, id) => ({ ...x, id })));
  const nextId = useRef(value.length);

  const update = (next: Row[]) => {
    setRows(next);
    onChange(next.map(({ t, d }) => ({ t, d })));
  };
  const edit = (id: number, patch: Partial<ListItem>) => update(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const move = (from: number, to: number) => {
    const next = [...rows];
    next.splice(to, 0, ...next.splice(from, 1));
    update(next);
  };

  return (
    <>
      <span className="lbl" dir={dirOf(label)}>{label}</span>
      {rows.map((r, n) => (
        <div key={r.id} className="card-item">
          <div className="card-head">
            <span>Card {n + 1}</span>
            <div>
              <button type="button" className="ghost" disabled={n === 0} onClick={() => move(n, n - 1)} aria-label={`Move card ${n + 1} up`}>↑</button>
              <button type="button" className="ghost" disabled={n === rows.length - 1} onClick={() => move(n, n + 1)} aria-label={`Move card ${n + 1} down`}>↓</button>
              <button type="button" className="ghost" onClick={() => update(rows.filter((x) => x.id !== r.id))} aria-label={`Remove card ${n + 1}`}>Remove</button>
            </div>
          </div>
          <input
            value={r.t}
            dir={dir}
            lang={lang}
            maxLength={CONTENT_LIMITS.itemTitle}
            placeholder="Title"
            aria-label={`Card ${n + 1} title`}
            onChange={(e) => edit(r.id, { t: e.target.value })}
          />
          {withText && (
            <textarea
              value={r.d}
              rows={3}
              dir={dir}
              lang={lang}
              maxLength={CONTENT_LIMITS.itemText}
              placeholder="Text"
              aria-label={`Card ${n + 1} text`}
              onChange={(e) => edit(r.id, { d: e.target.value })}
            />
          )}
        </div>
      ))}
      <div className="inline">
        <button type="button" className="ghost" disabled={rows.length >= CONTENT_LIMITS.items} onClick={() => update([...rows, { t: "", d: "", id: nextId.current++ }])}>
          Add card
        </button>
      </div>
      <span className="muted small">Icons and the layout stay as designed; with more cards than the original, the icons repeat in order.</span>
    </>
  );
}
