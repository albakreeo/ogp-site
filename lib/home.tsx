import { buildMetadata, seoValues, SEO_DEFAULTS } from "./seo";
import { DEFAULT_SHARE_ALT, shareFor } from "./pages/share";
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
  // the share image set in /admin/seo is the homepage's fallback (it has no alt text field: the default card's applies)
  const siteImage = seoValues(data.settings).ogImage;
  const share = shareFor(e, [siteImage ? { url: siteImage, alt: DEFAULT_SHARE_ALT[lang] } : null]);
  return buildMetadata(data.settings, lang, { canonical: e.canonical, noindex: e.noindex, languages: hreflang(ar, en), share });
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
