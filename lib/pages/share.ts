// The picture a page shows when it is shared (og:image, twitter:image): the one set for the page in /admin/pages,
// else the caller's fallbacks in order (a post's cover, the homepage's share image from /admin/seo), else the
// default card. Pure: the metadata, the editor's share preview and `node --test` use it.
import type { Effective, Lang } from "./types";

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

/** What a page shares: its own title, text and image where set (null = the page title, the meta description, the fallbacks). */
export function shareFor(e: Effective, fallbacks: (ShareImage | null | undefined)[] = []): { title?: string; description?: string; image: ShareImage } {
  return { title: e.ogTitle ?? undefined, description: e.ogDescription ?? undefined, image: shareImage(ownShareImage(e), fallbacks, e.lang) };
}
