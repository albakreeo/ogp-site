"use client";

import { useRef, useState } from "react";
import { LIMITS, sameFaq } from "@/lib/pages/rules";
import type { FaqItem } from "@/lib/pages/types";

/** Questions and answers of one language, posted as JSON in the hidden "faq" input. */
export function FaqEditor({ initial, defaults, rtl, error }: { initial: FaqItem[]; defaults: FaqItem[]; rtl: boolean; error?: string }) {
  const [rows, setRows] = useState(() => initial.map((x, id) => ({ ...x, id })));
  const nextId = useRef(initial.length);
  const dir = rtl ? "rtl" : "ltr";
  const items = rows.map(({ q, a }) => ({ q, a }));

  const edit = (id: number, patch: Partial<FaqItem>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const move = (from: number, to: number) => {
    const next = [...rows];
    next.splice(to, 0, ...next.splice(from, 1));
    setRows(next);
  };

  return (
    <fieldset>
      <legend>Questions (FAQ)</legend>
      <input type="hidden" name="faq" value={JSON.stringify(items)} />
      {defaults.length === 0 && (
        <p className="muted small">This page has no question block by default. Questions you add appear in a new FAQ band on the page.</p>
      )}
      {rows.map((r, n) => (
        <div key={r.id} className="faq-item">
          <div className="faq-head">
            <span>Question {n + 1}</span>
            <div>
              <button type="button" className="ghost" disabled={n === 0} onClick={() => move(n, n - 1)} aria-label={`Move question ${n + 1} up`}>↑</button>
              <button type="button" className="ghost" disabled={n === rows.length - 1} onClick={() => move(n, n + 1)} aria-label={`Move question ${n + 1} down`}>↓</button>
              <button type="button" className="ghost" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label={`Remove question ${n + 1}`}>Remove</button>
            </div>
          </div>
          <input value={r.q} onChange={(e) => edit(r.id, { q: e.target.value })} dir={dir} maxLength={LIMITS.question} placeholder="Question" aria-label={`Question ${n + 1}`} />
          <textarea value={r.a} onChange={(e) => edit(r.id, { a: e.target.value })} dir={dir} maxLength={LIMITS.answer} rows={3} placeholder="Answer" aria-label={`Answer ${n + 1}`} />
        </div>
      ))}
      {error && <span className="err">{error}</span>}
      <div className="inline">
        <button type="button" className="ghost" disabled={rows.length >= LIMITS.faqItems} onClick={() => setRows([...rows, { q: "", a: "", id: nextId.current++ }])}>
          Add question
        </button>
        <button type="button" className="ghost" disabled={sameFaq(items, defaults)} onClick={() => setRows(defaults.map((x) => ({ ...x, id: nextId.current++ })))}>
          Reset to the default questions
        </button>
      </div>
      <p className="muted small">FAQPage schema is generated from these questions.</p>
    </fieldset>
  );
}
