import fs from "node:fs";
import path from "node:path";
import "@/app/site.css";
import { applyContent } from "./content";
import { getSettings } from "./settings";
import { buildMetadata } from "./seo";
import { localize, type Lang } from "./localize";
import { JsonLd } from "./schema";
import { Frame } from "./site/ui";
import { homeFaqSchema, homeSections } from "./site/home-sections";

const html = fs.readFileSync(path.join(process.cwd(), "app", "body.html"), "utf8");

// The pages are prerendered; saving in /admin/seo revalidates / and /en so the next visit
// gets the updated tags and headings. They also refresh daily (footer year, sitemap date).
export const homeMetadata = async (lang: Lang) => buildMetadata(await getSettings(), lang);

export async function HomePage({ lang }: { lang: Lang }) {
  const content = homeSections(localize(applyContent(html, await getSettings()), lang), lang);
  return (
    <Frame lang={lang} path="/">
      <JsonLd data={homeFaqSchema(lang)} />
      <div className="main-box" dangerouslySetInnerHTML={{ __html: content }} />
    </Frame>
  );
}
