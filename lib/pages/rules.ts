// Pure rules for editable pages: URL paths, stored-vs-default values, hreflang, the proxy's route
// decisions and redirect planning. No runtime imports except the pure content.ts (with its ".ts", as Node needs),
// so `node --test test/rules.test.mjs` runs it directly.
import { contentErrors, storedContent } from "./content.ts";
import type {
  Effective,
  FaqItem,
  Lang,
  LiveRoutes,
  PageDefaults,
  PageType,
  RouteDecision,
  RouteTable,
  SchemaChoice,
  SiteData,
  StoredValues,
  TranslationInput,
} from "./types";

export const SITE_ORIGINS = ["https://www.ogpdigital.com", "https://ogpdigital.com"];

export const SCHEMA_TYPES: SchemaChoice[] = ["auto", "Service", "Article", "BlogPosting", "HowTo", "WebPage", "AboutPage", "ContactPage", "CollectionPage", "none"];

/** Field limits, shared by the form (maxLength) and the server checks. */
export const LIMITS = {
  metaTitle: 200,
  metaDescription: 400,
  h1: 200,
  breadcrumb: 80,
  focusKeyword: 100,
  canonical: 500,
  faqItems: 30,
  question: 300,
  answer: 2000,
  ogTitle: 200,
  ogDescription: 400,
  ogImage: 500,
  ogImageAlt: 300,
};
/** Search-result and share-card lengths the editor warns about. */
export const HINTS = { metaTitle: 60, metaDescription: 160, ogTitle: 60, ogDescription: 160 };

/** Every page type, in the order the admin lists them. */
export const PAGE_TYPES: PageType[] = ["home", "hub", "service", "industry", "case-study", "tool", "about", "process", "engagement", "faq", "contact", "blog", "category", "article", "author", "legal"];

/** site_settings key of the page types left out of sitemap.xml (/admin/files), comma separated. */
export const SITEMAP_EXCLUDE_KEY = "sitemap.exclude_types";

/** The page types left out of sitemap.xml: known types only, in list order; the homepage is always listed. */
export function excludedTypes(settings: Record<string, string>): PageType[] {
  const picked = new Set((settings[SITEMAP_EXCLUDE_KEY] ?? "").split(",").map((t) => t.trim()));
  return PAGE_TYPES.filter((t) => t !== "home" && picked.has(t));
}

const RESERVED = new Set(["en", "admin", "api", "_next"]);
const SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "/services/seo" in a language: Arabic as is, English under /en. */
export const publicPath = (lang: Lang, path: string) => (lang === "ar" ? path : path === "/" ? "/en" : `/en${path}`);

/** The language and the path without /en of a public path. */
export function splitPublic(pathname: string): { lang: Lang; path: string } {
  if (pathname === "/en") return { lang: "en", path: "/" };
  if (pathname.startsWith("/en/")) return { lang: "en", path: pathname.slice(3) };
  return { lang: "ar", path: pathname };
}

const stripSlash = (p: string) => (p.length > 1 && p.endsWith("/") ? p.replace(/\/+$/, "") || "/" : p);

/** A path as people type it: the proxy sees /%D8%AE… where the Redirects screen gets /خ…, so both are compared decoded. */
const decoded = (p: string) => {
  try {
    return decodeURI(p);
  } catch {
    return p;
  }
};

/**
 * Old addresses with one of these endings go through the proxy (see the matcher in proxy.ts), so they can be
 * redirected. Any other path with a dot is a file and never reaches the proxy.
 */
export const LEGACY_EXTENSIONS = /\.(?:html?|php|aspx?)$/i;

/** Whether a public path is a page's own route (its key, or a blog or author route) in either language. */
export function isKeyUrl(pathname: string, keys: readonly string[]): boolean {
  const p = stripSlash(decoded(pathname));
  const key = p === "/en" ? "/" : p.startsWith("/en/") ? p.slice(3) : p;
  return keys.includes(key) || BLOG_ROUTE.test(key);
}

/**
 * Blog posts, categories and author pages live in the database, so the proxy cannot list them: addresses shaped
 * like their routes (a slug: lower-case Latin letters, digits, hyphens) count as known and the page itself answers
 * 404 for a slug that does not exist. Without this, every visit to a post would make the proxy re-read its route
 * table. Other addresses under /blog (Arabic, .html, deeper paths) can only be redirects, so they still do.
 */
const BLOG_ROUTE = /^\/(?:blog\/(?:category\/)?|authors\/)[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** What an editor typed for a URL path, made canonical: lower case, one leading slash, no trailing slash. */
export function normalizePath(input: string): string {
  const parts = input.trim().toLowerCase().split("/").filter(Boolean);
  return `/${parts.join("/")}`;
}

/** Why a URL path cannot be used, or null. Latin letters, digits and single hyphens, up to five segments. */
export function pathError(path: string): string | null {
  if (path === "/") return "The homepage address cannot be changed; give the page its own path.";
  if (!path.startsWith("/")) return "The path must start with /.";
  if (path.length > 120) return "The path is longer than 120 characters.";
  const parts = path.slice(1).split("/");
  if (parts.length > 5) return "Use at most five parts separated by /.";
  if (RESERVED.has(parts[0])) return `Paths cannot start with /${parts[0]}.`;
  for (const p of parts) {
    if (!SEGMENT.test(p)) return "Use lower-case Latin letters, digits and single hyphens between the slashes (for example /services/seo-riyadh).";
  }
  return null;
}

const later = (a: string, b: string | null | undefined) => (b && new Date(b).getTime() > new Date(a).getTime() ? b : a);

const isSelf = (canonical: string, url: string) => canonical === url || SITE_ORIGINS.some((o) => canonical === `${o}${url === "/" ? "" : url}` || canonical === `${o}${url}`);

/** The schema type picked for a page: an article's own, else the one picked for the page key (both languages). */
export const schemaChoice = (data: Pick<SiteData, "schemaTypes">, key: string, lang: Lang): string | undefined => data.schemaTypes[`${key}|${lang}`] ?? data.schemaTypes[key];

/** The values a page uses in one language: what is stored, else the code default. */
export function effective(d: PageDefaults, data: SiteData): Effective {
  const r = data.translations[`${d.key}|${d.lang}`];
  const path = d.key === "/" ? "/" : (r?.path ?? d.key);
  const url = publicPath(d.lang, path);
  const faqCustom = Boolean(r && r.faq !== null);
  const faq = faqCustom ? r!.faq! : d.faq;
  const canonical = r?.canonical ?? url;
  const canonicalSelf = isSelf(canonical, url);
  const noindex = r?.noindex ?? false;
  const inSitemap = r?.inSitemap ?? true;
  const typeExcluded = excludedTypes(data.settings).includes(d.type);
  // a post's date is its own updated date (see blogDefaults): a save of its SEO fields does not move it
  let lastmod = d.type === "article" ? d.updated : later(d.updated, r?.updatedAt);
  if (d.key === "/") lastmod = later(lastmod, data.settingsUpdatedAt);
  const chosen = schemaChoice(data, d.key, d.lang);
  return {
    key: d.key,
    lang: d.lang,
    type: d.type,
    path,
    url,
    customPath: path !== d.key,
    title: r?.metaTitle ?? d.title,
    description: r?.metaDescription ?? d.description,
    h1: r?.h1 ?? d.h1,
    breadcrumb: r?.breadcrumb ?? d.breadcrumb,
    faq,
    faqCustom,
    faqSchema: faqCustom ? faq.length > 0 : d.faqSchema && faq.length > 0,
    noindex,
    canonical,
    canonicalSelf,
    inSitemap,
    typeExcluded,
    listed: !noindex && canonicalSelf && inSitemap && !typeExcluded,
    schemaType: chosen && chosen !== "auto" ? chosen : null,
    focusKeyword: r?.focusKeyword ?? null,
    ogTitle: r?.ogTitle ?? null,
    ogDescription: r?.ogDescription ?? null,
    ogImage: r?.ogImage ?? null,
    ogImageAlt: r?.ogImage ? (r.ogImageAlt ?? null) : null,
    ogImageWidth: r?.ogImage ? (r.ogImageWidth ?? null) : null,
    ogImageHeight: r?.ogImage ? (r.ogImageHeight ?? null) : null,
    content: r?.content ?? {},
    updatedAt: r?.updatedAt ?? null,
    lastmod,
    version: r?.version ?? "",
  };
}

/**
 * hreflang for a page pair: both languages only when both are indexable and canonical to themselves. Never for a
 * blog post: the Arabic and the English post are separate articles, not translations of one page.
 */
export function hreflang(ar: Effective, en: Effective): Record<string, string> | null {
  if (ar.type === "article") return null;
  const ok = (e: Effective) => !e.noindex && e.canonicalSelf;
  return ok(ar) && ok(en) ? { ar: ar.url, en: en.url, "x-default": ar.url } : null;
}

/** Pages whose URL was changed, per language: key -> path. */
export function liveRoutes(data: SiteData): LiveRoutes {
  const out: LiveRoutes = { ar: {}, en: {} };
  for (const r of Object.values(data.translations)) if (r.path && r.path !== r.key && r.key !== "/") out[r.lang][r.key] = r.path;
  return out;
}

export type CompiledRoutes = { rewrite: Map<string, string>; moved: Map<string, string>; redirects: Map<string, string> };

/** Lookup maps for the proxy, built once per route-table load. */
export function compileRoutes(t: RouteTable): CompiledRoutes {
  const rewrite = new Map<string, string>();
  const moved = new Map<string, string>();
  for (const lang of ["ar", "en"] as const) {
    for (const [key, path] of Object.entries(t.live[lang])) {
      if (path === key) continue;
      rewrite.set(publicPath(lang, path), publicPath(lang, key));
      moved.set(publicPath(lang, key), publicPath(lang, path));
    }
  }
  return { rewrite, moved, redirects: new Map(Object.entries(t.redirects)) };
}

/** What the proxy does with a public path: serve a moved page from its internal route, 301 an old address, or nothing. */
export function decideRoute(pathname: string, c: CompiledRoutes): RouteDecision {
  const p = stripSlash(decoded(pathname));
  const internal = c.rewrite.get(p);
  if (internal) return { kind: "rewrite", to: internal };
  const live = c.moved.get(p);
  if (live) return { kind: "redirect", to: live };
  const target = c.redirects.get(p);
  if (target && target !== p) return { kind: "redirect", to: target };
  return { kind: "pass" };
}

type Redirect = { from: string; to: string };

/** Redirect changes when a page moves from oldUrl to newUrl (public paths). */
export function planMove(redirects: Redirect[], oldUrl: string, newUrl: string) {
  if (oldUrl === newUrl) return { deleteFrom: [] as string[], retarget: [] as Redirect[], insert: null as Redirect | null };
  return {
    // the new address is live now, so a redirect away from it would never run
    deleteFrom: redirects.filter((r) => r.from === newUrl).map((r) => r.from),
    // old links that pointed at the old address go straight to the new one
    retarget: redirects.filter((r) => r.to === oldUrl && r.from !== newUrl).map((r) => ({ from: r.from, to: newUrl })),
    insert: { from: oldUrl, to: newUrl } as Redirect | null,
  };
}

/** A redirect typed in the Redirects screen: checked, with the target followed to its end. */
export function planRedirect(fromRaw: string, toRaw: string, redirects: Redirect[], live: Set<string>): { error: string } | { from: string; to: string; retarget: Redirect[] } {
  const from = stripSlash(decoded(fromRaw.trim()));
  if (!from.startsWith("/") || /[?#\s]/.test(from)) return { error: "The old URL must be a path starting with / (no domain, no ? or #)." };
  if (/^\/(admin|api|_next)(\/|$)/.test(from)) return { error: "This path is reserved." };
  if (from.split("/").pop()!.includes(".") && !LEGACY_EXTENSIONS.test(from)) {
    return { error: "Of addresses with a file ending, only .html, .htm, .php, .asp and .aspx can be redirected." };
  }
  if (live.has(from)) return { error: "This URL is a live page. Change the page's URL in Pages instead." };
  const rawTo = toRaw.trim();
  let to: string;
  if (/^https:\/\/[^\s]+$/i.test(rawTo)) {
    const origin = SITE_ORIGINS.find((o) => rawTo === o || rawTo.startsWith(`${o}/`));
    to = origin ? stripSlash(rawTo.slice(origin.length) || "/") : rawTo;
  } else if (rawTo.startsWith("/") && !/[\s#]/.test(rawTo)) {
    to = stripSlash(decoded(rawTo));
  } else {
    return { error: "The new URL must be a path starting with / or a full https:// address." };
  }
  if (to === from) return { error: "The old and the new URL are the same." };
  const map = new Map(redirects.map((r) => [r.from, r.to]));
  const seen = new Set([from]);
  while (to.startsWith("/") && map.has(to)) {
    if (seen.has(to)) return { error: "These redirects would form a loop." };
    seen.add(to);
    to = map.get(to)!;
  }
  if (to === from || seen.has(to)) return { error: "These redirects would form a loop." };
  if (to.startsWith("/") && !live.has(to.split("?")[0])) return { error: `${to} is not a page on this site.` };
  return { from, to, retarget: redirects.filter((r) => r.to === from).map((r) => ({ from: r.from, to })) };
}

/** Questions as posted by the editor: trimmed, empty rows dropped, both fields required. */
export function cleanFaq(raw: unknown): { items: FaqItem[]; error?: string } {
  if (!Array.isArray(raw)) return { items: [], error: "The questions could not be read." };
  const items: FaqItem[] = [];
  for (const [n, x] of raw.entries()) {
    const q = typeof x?.q === "string" ? x.q.replace(/\r\n/g, "\n").trim() : "";
    const a = typeof x?.a === "string" ? x.a.replace(/\r\n/g, "\n").trim() : "";
    if (!q && !a) continue;
    if (!q || !a) return { items, error: `Question ${n + 1} needs both the question and the answer.` };
    if (q.length > LIMITS.question || a.length > LIMITS.answer) return { items, error: `Question ${n + 1} is too long.` };
    items.push({ q, a });
  }
  if (items.length > LIMITS.faqItems) return { items, error: `Use at most ${LIMITS.faqItems} questions.` };
  return { items };
}

export const sameFaq = (a: FaqItem[], b: FaqItem[]) => a.length === b.length && a.every((x, i) => x.q === b[i].q && x.a === b[i].a);

/** One line of text as typed: line breaks become spaces, trimmed. */
const oneLine = (s: string | undefined) => (s ?? "").replace(/\r\n/g, "\n").replace(/\s*\n\s*/g, " ").trim();

const text = (s: string, def: string) => {
  const v = oneLine(s);
  return v && v !== def ? v : null;
};

/** A pixel size as the browser read it; null when missing or not a sensible number. */
const pixels = (s: string | undefined) => {
  const v = (s ?? "").trim();
  if (!/^\d{1,5}$/.test(v)) return null;
  const n = Number(v);
  return n >= 1 && n <= 20000 ? n : null;
};

/** An absolute https address without spaces (the share image). */
const HTTPS_URL = /^https:\/\/[^\s/?#]+(?:[/?#]\S*)?$/i;

/** The social sharing values to store for one language: empty, or the same as the meta title or description, = null (the fallback). */
function storedOg(input: TranslationInput, d: PageDefaults) {
  const image = (input.ogImage ?? "").trim() || null;
  const [width, height] = image ? [pixels(input.ogImageWidth), pixels(input.ogImageHeight)] : [null, null];
  const sized = width !== null && height !== null;
  return {
    ogTitle: text(input.ogTitle ?? "", oneLine(input.metaTitle) || d.title),
    ogDescription: text(input.ogDescription ?? "", oneLine(input.metaDescription) || d.description),
    ogImage: image,
    ogImageAlt: image ? oneLine(input.ogImageAlt) || null : null,
    ogImageWidth: sized ? width : null,
    ogImageHeight: sized ? height : null,
  };
}

/** What to store for one language: anything equal to the code default is stored as null. */
export function toStored(input: TranslationInput, d: PageDefaults): StoredValues {
  const path = d.key === "/" ? null : normalizePath(input.path);
  const url = publicPath(d.lang, path ?? d.key);
  const canonical = input.canonical.trim();
  const faq = cleanFaq(input.faq).items;
  return {
    path: path && path !== d.key ? path : null,
    metaTitle: text(input.metaTitle, d.title),
    metaDescription: text(input.metaDescription, d.description),
    h1: text(input.h1, d.h1),
    focusKeyword: input.focusKeyword.trim() || null,
    noindex: input.noindex,
    canonical: canonical && !isSelf(stripSlash(canonical), url) ? stripSlash(canonical) : null,
    inSitemap: input.inSitemap,
    breadcrumb: text(input.breadcrumb, d.breadcrumb),
    faq: sameFaq(faq, d.faq) ? null : faq,
    ...storedOg(input, d),
    content: storedContent(input.content, d.fields ?? []),
  };
}

/** A saved version as it is put back: fields it was saved without (it predates them) are the default, null. */
export function restoredValues(v: Partial<StoredValues>): StoredValues {
  return {
    path: v.path ?? null,
    metaTitle: v.metaTitle ?? null,
    metaDescription: v.metaDescription ?? null,
    h1: v.h1 ?? null,
    focusKeyword: v.focusKeyword ?? null,
    noindex: v.noindex ?? false,
    canonical: v.canonical ?? null,
    inSitemap: v.inSitemap ?? true,
    breadcrumb: v.breadcrumb ?? null,
    faq: v.faq ?? null,
    ogTitle: v.ogTitle ?? null,
    ogDescription: v.ogDescription ?? null,
    ogImage: v.ogImage ?? null,
    ogImageAlt: v.ogImage ? (v.ogImageAlt ?? null) : null,
    ogImageWidth: v.ogImage ? (v.ogImageWidth ?? null) : null,
    ogImageHeight: v.ogImage ? (v.ogImageHeight ?? null) : null,
    // a version saved before page content existed puts every field back to the code default
    content: v.content ?? null,
  };
}

/** Field errors for one language of the form ({} when it can be saved). */
export function validateInput(input: TranslationInput, d: PageDefaults): Partial<Record<keyof TranslationInput, string>> {
  const errors: Partial<Record<keyof TranslationInput, string>> = {};
  if (d.key !== "/") {
    const p = normalizePath(input.path);
    const e = p === d.key ? null : pathError(p);
    if (e) errors.path = e;
  }
  const long = (k: "metaTitle" | "metaDescription" | "h1" | "breadcrumb" | "focusKeyword" | "ogTitle" | "ogDescription", label: string) => {
    if ((input[k] ?? "").trim().length > LIMITS[k]) errors[k] = `${label} is longer than ${LIMITS[k]} characters.`;
  };
  long("metaTitle", "The meta title");
  long("metaDescription", "The meta description");
  long("h1", "The H1");
  long("breadcrumb", "The breadcrumb name");
  long("focusKeyword", "The focus keyword");
  long("ogTitle", "The share title");
  long("ogDescription", "The share description");
  const image = (input.ogImage ?? "").trim();
  if (image) {
    if (image.length > LIMITS.ogImage || !HTTPS_URL.test(image)) errors.ogImage = "The share image must be a full https:// address.";
    const alt = oneLine(input.ogImageAlt);
    if (!alt) errors.ogImageAlt = "Add alt text for the share image (what the picture shows), or remove the image.";
    else if (alt.length > LIMITS.ogImageAlt) errors.ogImageAlt = `The alt text is longer than ${LIMITS.ogImageAlt} characters.`;
  }
  const c = input.canonical.trim();
  if (c && !(/^\/[^\s]*$/.test(c) || /^https:\/\/[^\s/]+(\/[^\s]*)?$/i.test(c))) errors.canonical = "Use a path starting with / or a full https:// address.";
  else if (c.length > LIMITS.canonical) errors.canonical = "The canonical URL is too long.";
  const faq = cleanFaq(input.faq);
  if (faq.error) errors.faq = faq.error;
  const content = Object.values(contentErrors(input.content, d.fields ?? []));
  if (content.length) errors.content = content.join("\n");
  return errors;
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Warnings shown in the editor: another page with the same meta title or focus keyword. */
export function pageWarnings(e: Effective, all: Effective[]): string[] {
  const others = all.filter((x) => x.key !== e.key || x.lang !== e.lang);
  const out: string[] = [];
  const sameTitle = others.filter((x) => norm(x.title) === norm(e.title));
  if (sameTitle.length) out.push(`The meta title is also used on ${sameTitle.map((x) => x.url).join(", ")}.`);
  if (e.focusKeyword) {
    const k = norm(e.focusKeyword);
    const sameKey = others.filter((x) => x.focusKeyword && norm(x.focusKeyword) === k);
    if (sameKey.length) out.push(`The focus keyword is also used on ${sameKey.map((x) => x.url).join(", ")}.`);
  }
  return out;
}
