// How soon a cached page is rebuilt. The routes export a fixed `revalidate` (600 s for the blog, so a scheduled
// post shows up within ten minutes of its time). BLOG_REVALIDATE_S shortens it for the local end-to-end check
// only: a cached value with that lifetime, read while the page renders, lowers the page's own refresh time to it.
// Unset (as in production) this does nothing.
import { unstable_cache } from "next/cache";

const seconds = Number(process.env.BLOG_REVALIDATE_S) || 0;
const tick = seconds > 0 ? unstable_cache(async () => 1, ["blog-refresh-time"], { revalidate: seconds }) : null;

export async function applyTestRefreshTime(): Promise<void> {
  if (tick) await tick();
}
