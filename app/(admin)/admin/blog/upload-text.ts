// The image upload rules and texts, in one place: the admin screens, the upload route and the e2e test use them.
// No runtime imports: the client components and the route share it.
export const UPLOAD_OFF = "Image upload is off: connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN)";

/** Picture types the browser may upload; the Next.js image optimizer serves all of them. */
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"] as const;
export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");
const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/avif": "avif" };

/** Large enough for a photo straight from a camera, small enough to stop a mistake (a video, a scan). */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/**
 * Store folders: post covers, pictures inside posts, author photos, share images of pages and posts, and pictures
 * inside the text cards of pages (/admin/pages).
 */
export type UploadFolder = "blog/covers" | "blog/posts" | "blog/authors" | "og" | "pages";
export const UPLOAD_FOLDERS: readonly UploadFolder[] = ["blog/covers", "blog/posts", "blog/authors", "og", "pages"];

/** A store path for a file: its folder, the file name in plain latin letters, the extension of its type. */
export function uploadPath(folder: UploadFolder, file: { name: string; type: string }): string {
  const base = file.name.replace(/\.[^.]*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return `${folder}/${base || "image"}.${EXT[file.type] ?? "png"}`;
}

/** What the route accepts as a path: one of the folders, a plain file name, a picture extension. */
export const UPLOAD_PATH = /^(?:blog\/(?:covers|posts|authors)|og|pages)\/[a-z0-9-]{1,60}\.(png|jpg|webp|avif)$/;

/** Why a chosen file cannot be uploaded, or null when it can. */
export function fileError(file: { type: string; size: number }): string | null {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return "Choose a PNG, JPEG, WebP or AVIF image.";
  if (file.size > MAX_IMAGE_BYTES) return `The image is too large (at most ${MAX_IMAGE_BYTES / 1024 / 1024} MB).`;
  return null;
}
