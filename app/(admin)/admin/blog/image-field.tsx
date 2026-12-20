"use client";

import { useState } from "react";
import { UPLOAD_OFF } from "./upload-text";

/** An image kept as a URL in a hidden input (`name`), with a preview and, when a Blob store is connected, an upload button. */
export function ImageField({
  name,
  label,
  initial,
  uploadOn,
  hint,
}: {
  name: string;
  label: string;
  initial: string | null;
  uploadOn: boolean;
  hint?: string;
}) {
  const [url, setUrl] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/admin/blog/upload", { method: "POST", body });
      const out = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && out.url) setUrl(out.url);
      else setError(out.error ?? "The upload failed.");
    } catch {
      setError("The upload failed. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fld image-field">
      <span className="lbl">{label}</span>
      <input type="hidden" name={name} value={url} />
      {url && (
        <div className="preview">
          {/* a plain img: this is the admin, nothing here needs the image optimizer */}
          <img src={url} alt="" loading="lazy" />
          <button type="button" className="ghost" onClick={() => setUrl("")}>Remove</button>
        </div>
      )}
      {uploadOn ? (
        <div className="inline">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            disabled={busy}
            aria-label={`${label}: choose a file`}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = "";
            }}
          />
          {busy && <span className="muted">Uploading…</span>}
        </div>
      ) : (
        <p className="muted small">{UPLOAD_OFF}</p>
      )}
      {error && <span className="err" role="alert">{error}</span>}
      {hint && <span className="muted small">{hint}</span>}
    </div>
  );
}
