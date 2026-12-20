import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { UPLOAD_NO_PACKAGE, UPLOAD_OFF } from "../upload-text";

export const dynamic = "force-dynamic";

// Placeholder until @vercel/blob is installed: the screens already call this route and show its error.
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

export async function POST(req: Request) {
  if (fromOtherSite(req)) {
    return NextResponse.json({ error: "Uploads are accepted from the admin only." }, { status: 403, headers: { "cache-control": "no-store" } });
  }
  // the proxy asks for the login first; this is the second lock, so the route is never open by mistake
  if (!isAdminAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401, headers: { "cache-control": "no-store" } });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: UPLOAD_OFF }, { status: 503, headers: { "cache-control": "no-store" } });
  }
  return NextResponse.json({ error: UPLOAD_NO_PACKAGE }, { status: 501, headers: { "cache-control": "no-store" } });
}
