import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_REALM, isAdminAuthConfigured, isAdminAuthorized } from "@/lib/admin-auth";
import { routeTable } from "@/lib/pages/route-table";
import { decideRoute } from "@/lib/pages/rules";

/** HTTP Basic Auth in front of the admin. Its pages, route handlers and server actions re-check the header themselves. */
function admin(request: NextRequest) {
  if (!isAdminAuthConfigured) {
    return new NextResponse("Admin access is not configured on this deployment.", { status: 503 });
  }
  if (isAdminAuthorized(request.headers.get("authorization"))) {
    return NextResponse.next();
  }
  return new NextResponse("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": ADMIN_REALM },
  });
}

/**
 * Public pages: a page whose URL was changed in /admin/pages is served from its route (the page key), and its
 * old addresses and the redirects from /admin/redirects answer with a 301. Everything else passes through.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return admin(request);
  const d = decideRoute(pathname, await routeTable());
  if (d.kind === "rewrite") return NextResponse.rewrite(new URL(`${d.to}${search}`, request.url));
  if (d.kind === "redirect") {
    const to = /^https?:\/\//i.test(d.to) ? new URL(d.to) : new URL(`${d.to}${search}`, request.url);
    return NextResponse.redirect(to, 301);
  }
  return NextResponse.next();
}

export const config = {
  // every path except Next.js internals, the API and files with an extension (images, sitemap.xml, robots.txt, …)
  matcher: ["/admin/:path*", "/((?!_next/|api/|.*\\..*).*)"],
};
