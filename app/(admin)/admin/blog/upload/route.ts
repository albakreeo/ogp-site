import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, UPLOAD_OFF, UPLOAD_PATH } from "../upload-text";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });

/**
 * Browsers send a saved Basic Auth login along with a form another site posts here; server actions are guarded
 * against that by Next.js, a route handler is not. A browser always names the posting site in Origin.
 */
function fromOtherSite(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.get("host");
  } catch {
    return true;
  }
}

/**
 * Client upload to Vercel Blob (see @vercel/blob/client `upload`): the admin's browser asks here for a short-lived
 * token for one picture, then sends the file straight to the store, so large photos never pass through this
 * function. The token only allows the picture types and size below, in the folders of upload-text.ts.
 * No upload-completed callback: Vercel's call would not carry the admin login, and the URL is saved with the form.
 */
export async function POST(req: Request) {
  if (fromOtherSite(req)) return fail("Uploads are accepted from the admin only.", 403);
  // the proxy asks for the login first; this is the second lock, so the route is never open by mistake
  if (!isAdminAuthorized(req.headers.get("authorization"))) return fail("Authentication required.", 401);
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return fail(UPLOAD_OFF, 503);

  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return fail("The upload request could not be read.", 400);
  }
  if (body?.type !== "blob.generate-client-token") return fail("Only image uploads from the admin are accepted here.", 400);

  try {
    const out = await handleUpload({
      token,
      request: req,
      body,
      onBeforeGenerateToken: async (pathname, _payload, multipart) => {
        if (multipart || !UPLOAD_PATH.test(pathname)) throw new Error("bad path");
        return {
          allowedContentTypes: [...IMAGE_TYPES],
          maximumSizeInBytes: MAX_IMAGE_BYTES,
          // a new name for every file, so an upload never replaces a picture a page already shows
          addRandomSuffix: true,
          allowOverwrite: false,
          validUntil: Date.now() + 10 * 60_000,
          // the image optimizer and browsers may keep a picture for a year: its URL never changes content
          cacheControlMaxAge: 365 * 24 * 3600,
        };
      },
    });
    return NextResponse.json(out, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof Error && err.message === "bad path") return fail("This file cannot be uploaded here.", 400);
    console.error("blob client token failed", err);
    return fail("The upload could not start. Check the Blob store connection and try again.", 500);
  }
}
