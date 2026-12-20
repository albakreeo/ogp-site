"use client";

import { upload } from "@vercel/blob/client";
import { fileError, uploadPath, type UploadFolder } from "./upload-text";

export type Uploaded = { url: string; width?: number; height?: number };

/** Width and height of a picture, read in the browser (the page reserves the space before it loads); none if unreadable. */
async function sizeOf(file: File): Promise<{ width?: number; height?: number }> {
  try {
    const bmp = await createImageBitmap(file);
    const out = { width: bmp.width, height: bmp.height };
    bmp.close();
    return out;
  } catch {
    return {};
  }
}

/**
 * Sends one picture to the Vercel Blob store: /admin/blog/upload hands out a one-time permit, then the file goes
 * straight to the store. Throws an Error with a message the editor can read.
 */
export async function uploadImage(file: File, folder: UploadFolder, onProgress?: (percent: number) => void): Promise<Uploaded> {
  const bad = fileError(file);
  if (bad) throw new Error(bad);
  const size = await sizeOf(file);
  try {
    const blob = await upload(uploadPath(folder, file), file, {
      access: "public",
      handleUploadUrl: "/admin/blog/upload",
      contentType: file.type,
      onUploadProgress: onProgress ? (p) => onProgress(Math.round(p.percentage)) : undefined,
    });
    return { url: blob.url, ...size };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    // the SDK hides the route's answer behind this text: a logged-out session, a missing store, a refused file
    if (/client token/i.test(msg)) throw new Error("The upload could not start. Reload the page and try again; if it keeps failing, check the Blob store connection.");
    throw new Error("The upload failed. Check the connection and try again.");
  }
}
