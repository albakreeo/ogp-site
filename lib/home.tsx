import "@/app/site.css";
import { getSettings } from "./settings";
import { buildMetadata } from "./seo";
import type { Lang } from "./localize";
import { JsonLd, faqSchema } from "./schema";
import { FAQ } from "./site/data";
import { HomeSections } from "./site/home-sections";
import { Frame } from "./site/ui";
import { siteText } from "./text";

// The pages are prerendered; saving in /admin/seo revalidates / and /en so the next visit
// gets the updated tags and headings. They also refresh daily (footer year, sitemap date).
export const homeMetadata = async (lang: Lang) => buildMetadata(await getSettings(), lang);

export async function HomePage({ lang }: { lang: Lang }) {
  return (
    <Frame lang={lang} path="/">
      <JsonLd data={faqSchema(lang, FAQ)} />
      <HomeSections lang={lang} text={await siteText(lang)} />
    </Frame>
  );
}
