import fs from "node:fs";
import path from "node:path";
import Script from "next/script";
import "@/app/site.css";
import { applyContent } from "./content";
import { getSettings } from "./settings";
import { buildMetadata } from "./seo";
import { localize, type Lang } from "./localize";

const html = fs.readFileSync(path.join(process.cwd(), "app", "body.html"), "utf8");

// The pages are prerendered; saving in /admin/seo revalidates / and /en so the next visit
// gets the updated tags and headings. They also refresh daily (footer year, sitemap date).
export const homeMetadata = async (lang: Lang) => buildMetadata(await getSettings(), lang);

export async function HomePage({ lang }: { lang: Lang }) {
  const content = localize(applyContent(html, await getSettings()), lang);
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: content }} />
      <Script src="/site.js" strategy="afterInteractive" />
    </>
  );
}
