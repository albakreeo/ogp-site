"use client";

import { useState } from "react";
import { uploadImage } from "./upload-client";
import { IMAGE_ACCEPT, UPLOAD_OFF, type UploadFolder } from "./upload-text";

/** An image kept as a URL in a hidden input (`name`), with a preview and, when a Blob store is connected, an upload button. */
export function ImageField({
  name,
  label,
  initial,
  uploadOn,
  folder,
  hint,
  invalid,
}: {
  name: string;
  label: string;
  initial: string | null;
  uploadOn: boolean;
  folder: UploadFolder;
  hint?: string;
  invalid?: boolean;
}) {
  const [url, setUrl] = useState(initial ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setProgress(0);
    setError("");
    try {
      setUrl((await uploadImage(file, folder, setProgress)).url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The upload failed.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="fld image-field" id={`wrap-${name}`} tabIndex={-1} aria-invalid={invalid}>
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
            accept={IMAGE_ACCEPT}
            disabled={progress !== null}
            aria-label={`${label}: choose a file`}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = "";
            }}
          />
          {progress !== null && <span className="muted" role="status">Uploading… {progress}%</span>}
        </div>
      ) : (
        <p className="muted small">{UPLOAD_OFF}</p>
      )}
      {error && <span className="err" role="alert">{error}</span>}
      {hint && <span className="muted small">{hint}</span>}
    </div>
  );
}
