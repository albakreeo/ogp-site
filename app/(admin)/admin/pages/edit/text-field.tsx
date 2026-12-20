"use client";

import { useState } from "react";

/** One uncontrolled text input or textarea, with an optional length counter, hint and error. */
export function TextField({
  name,
  label,
  defaultValue,
  rtl = false,
  rows,
  max,
  counterAt,
  error,
  hint,
  prefix,
  placeholder,
  readOnly,
}: {
  name: string;
  label: string;
  defaultValue: string;
  rtl?: boolean;
  /** Set for a textarea. */
  rows?: number;
  max: number;
  /** Show a counter that turns amber above this length. */
  counterAt?: number;
  error?: string;
  hint?: string;
  prefix?: string;
  placeholder?: string;
  readOnly?: boolean;
}) {
  const [len, setLen] = useState(defaultValue.length);
  const over = counterAt !== undefined && len > counterAt;
  const id = `f-${name}`;
  const props = {
    id,
    name,
    defaultValue,
    placeholder,
    readOnly,
    maxLength: max,
    dir: rtl ? "rtl" : "ltr",
    "aria-invalid": error ? true : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setLen(e.target.value.length),
  };
  const control = rows ? <textarea {...props} rows={rows} /> : <input {...props} />;
  return (
    <div className="fld">
      <div className="fld-top">
        <label htmlFor={id}>{label}</label>
        {counterAt !== undefined && (
          <span className={over ? "cnt warn" : "cnt"}>
            {len} / {counterAt}
          </span>
        )}
      </div>
      {prefix ? (
        <div className="with-prefix">
          <span>{prefix}</span>
          {control}
        </div>
      ) : (
        control
      )}
      {over && <span className="cnt warn small">Longer than {counterAt} characters: search results may cut it off.</span>}
      {error && <span className="err">{error}</span>}
      {hint && <span className="muted small">{hint}</span>}
    </div>
  );
}
