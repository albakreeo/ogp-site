import { buildMetadata, SEO_DEFAULTS } from "./seo";
import { shareFor } from "./pages/share";
import type { Lang } from "./localize";
import { JsonLd, faqIn, faqSchema, mainSchema, toQA } from "./schema";
import { getSiteData } from "./pages/data";
import { effective, hreflang } from "./pages/rules";
import type { PageDefaults, SiteData } from "./pages/types";
import { UPDATED } from "./pages/updated";
import { FAQ } from "./site/data";
import { homePosts } from "./site/blog-pages";
import { HomeSections } from "./site/home-sections";
import { Frame, L } from "./site/ui";
import { siteTextFrom } from "./text";

/** What the homepage shows when nothing is stored for it (see PageDefaults). */
export function homeDefaults(lang: Lang): PageDefaults {
  return {
    key: "/",
    lang,
    type: "home",
    title: SEO_DEFAULTS[lang].title,
    description: SEO_DEFAULTS[lang].description,
    h1: siteTextFrom({}, lang).hero_h1,
    breadcrumb: L(lang, "Home", "الرئيسية"),
    faq: faqIn(lang, FAQ),
    faqSchema: true,
    schemaType: null,
    howTo: false,
    updated: UPDATED.home,
  };
}

const effectiveHome = (lang: Lang, data: SiteData) => effective(homeDefaults(lang), data);

// The pages are prerendered; saving in the admin revalidates them so the next visit gets the updated
// tags and headings. They also refresh daily (footer year, sitemap date).
export async function homeMetadata(lang: Lang) {
  const data = await getSiteData();
  const [ar, en] = [effectiveHome("ar", data), effectiveHome("en", data)];
  const e = lang === "ar" ? ar : en;
  // without a share image of its own, the homepage shares the one set in /admin/seo (see fallbackShareImage)
  return buildMetadata(data.settings, lang, { canonical: e.canonical, noindex: e.noindex, languages: hreflang(ar, en), share: shareFor(e, data) });
}

export async function HomePage({ lang }: { lang: Lang }) {
  const data = await getSiteData();
  const e = effectiveHome(lang, data);
  const faq = e.faqCustom ? toQA(e.faq) : FAQ;
  const schema = [...(mainSchema(e) ?? []), ...(e.faqSchema ? [faqSchema(lang, faq)] : [])];
  return (
    <Frame lang={lang} path="/">
      {schema.map((s, n) => (
        <JsonLd data={s} key={n} />
      ))}
      <HomeSections faq={faq} lang={lang} posts={homePosts(lang, data)} text={siteTextFrom(data.settings, lang)} />
    </Frame>
  );
}
