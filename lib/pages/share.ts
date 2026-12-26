// The picture a page shows when it is shared (og:image, twitter:image): the one set for the page in /admin/pages,
// else the caller's fallbacks in order (a post's cover, the homepage's share image from /admin/seo), else the
// default card. Pure: the metadata, the editor's share preview and `node --test` use it.
import type { Effective, Lang, SiteData } from "./types";

export type ShareImage = { url: string; alt: string; width?: number; height?: number };

export const DEFAULT_SHARE_IMAGE = "/og-default.png";

/** What the default card (public/og-default.png, 1200×630) shows. */
export const DEFAULT_SHARE_ALT: Record<Lang, string> = {
  en: "OGP logo: Online Growth Partner, Riyadh. Performance marketing that proves its return.",
  ar: "شعار OGP: أونلاين جروث بارتنر، الرياض. تسويق بالأداء يثبت عائده.",
};

export const defaultShareImage = (lang: Lang): ShareImage => ({ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: DEFAULT_SHARE_ALT[lang] });

/** The share image stored for the page in this language, or null. The size only when both sides are known. */
export function ownShareImage(e: Pick<Effective, "ogImage" | "ogImageAlt" | "ogImageWidth" | "ogImageHeight">): ShareImage | null {
  if (!e.ogImage) return null;
  const sized = e.ogImageWidth && e.ogImageHeight ? { width: e.ogImageWidth, height: e.ogImageHeight } : {};
  return { url: e.ogImage, alt: e.ogImageAlt ?? "", ...sized };
}

/** The first image that is set: the page's own, then the fallbacks in order, then the default card. */
export function shareImage(own: ShareImage | null, fallbacks: (ShareImage | null | undefined)[], lang: Lang): ShareImage {
  return own ?? fallbacks.find((f): f is ShareImage => Boolean(f?.url)) ?? defaultShareImage(lang);
}

/** Where a page's share image comes from when none is set for it. */
export type ShareSource = "cover" | "photo" | "site" | "default";

/**
 * The share image a page uses when none is set for it: a post's cover (with its alt text), an author's photo, the
 * homepage's share image from /admin/seo (no alt text field there: the default card's), else the default card.
 */
export function fallbackShareImage(key: string, lang: Lang, data: Pick<SiteData, "blog" | "settings">): { image: ShareImage; source: ShareSource } {
  const post = key.startsWith("/blog/") ? data.blog.posts.find((p) => p.lang === lang && `/blog/${p.slug}` === key) : undefined;
  if (post?.cover) return { image: { url: post.cover, alt: post.coverAlt || post.title || post.slug }, source: "cover" };
  const author = key.startsWith("/authors/") ? data.blog.authors.find((a) => `/authors/${a.slug}` === key) : undefined;
  if (author?.photo) return { image: { url: author.photo, alt: author.t[lang].name || author.slug }, source: "photo" };
  const site = key === "/" ? (data.settings["seo.og_image"] ?? "").trim() : "";
  if (site) return { image: { url: site, alt: DEFAULT_SHARE_ALT[lang] }, source: "site" };
  return { image: defaultShareImage(lang), source: "default" };
}

/** What a page shares: its own title, text and image where set, else the page title, the meta description and the fallback image. */
export function shareFor(e: Effective, data: Pick<SiteData, "blog" | "settings">): { title?: string; description?: string; image: ShareImage } {
  return { title: e.ogTitle ?? undefined, description: e.ogDescription ?? undefined, image: ownShareImage(e) ?? fallbackShareImage(e.key, e.lang, data).image };
}
