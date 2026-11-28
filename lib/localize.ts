// app/body.html holds both languages side by side (<span class="en">…</span><span class="ar">…</span>)
// so the admin can edit them together. Each language route gets its own HTML from it: the other
// language's elements are removed on the server, not hidden with CSS, so / is Arabic only and /en
// is English only.

export type Lang = "ar" | "en";

export const LANGS: Lang[] = ["ar", "en"];
export const homePath = (l: Lang) => (l === "ar" ? "/" : "/en");
export const privacyPath = (l: Lang) => (l === "ar" ? "/privacy" : "/en/privacy");

/** Removes every element carrying the other language's class, keeping its siblings intact. */
function dropLanguage(html: string, drop: Lang): string {
  const open = new RegExp(`<(span|p|div|li)\\b[^>]*\\bclass="${drop}"[^>]*>`, "g");
  let out = "";
  let pos = 0;
  let m: RegExpExecArray | null;
  open.lastIndex = 0;
  while ((m = open.exec(html))) {
    const tag = m[1];
    // find the matching close tag, counting nested elements of the same name
    const re = new RegExp(`<${tag}\\b[^>]*>|</${tag}>`, "g");
    re.lastIndex = m.index + m[0].length;
    let depth = 1;
    let end = -1;
    let t: RegExpExecArray | null;
    while ((t = re.exec(html))) {
      depth += t[0].startsWith("</") ? -1 : 1;
      if (depth === 0) {
        end = t.index + t[0].length;
        break;
      }
    }
    if (end < 0) throw new Error(`localize: unclosed <${tag} class="${drop}"> at ${m.index}`);
    out += html.slice(pos, m.index);
    pos = end;
    open.lastIndex = end;
  }
  return out + html.slice(pos);
}

// Widths the Next.js image optimizer accepts (next.config.mjs: images.imageSizes + deviceSizes).
export const IMAGE_SIZES = [32, 48, 64, 96, 128, 160, 256, 320, 384];
export const DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920];
const WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES];
const pick = (w: number) => WIDTHS.find((x) => x >= w) ?? WIDTHS[WIDTHS.length - 1];
const opt = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&amp;w=${w}&amp;q=75`;

/**
 * Serves every <img> through the Next.js image optimizer (AVIF/WebP, sized to the box it is shown in).
 * data-fit="H,W" is the largest box the image is displayed in, in CSS pixels.
 */
function optimizeImages(html: string): string {
  return html.replace(/<img\b([^>]*?)\/?>/g, (tag, attrs: string) => {
    const get = (k: string) => new RegExp(`\\b${k}="([^"]*)"`).exec(attrs)?.[1];
    const src = get("src");
    const fit = get("data-fit");
    if (!src || !fit || !src.startsWith("/img/")) return tag;
    const [maxH, maxW] = fit.split(",").map(Number);
    const w = Number(get("width")), h = Number(get("height"));
    const shown = Math.max(1, Math.round(Math.min(maxW, (maxH * w) / h)));
    const w1 = pick(shown), w2 = pick(shown * 2);
    const rest = attrs
      .replace(/\s*\bsrc="[^"]*"/, "")
      .replace(/\s*\bdata-fit="[^"]*"/, "")
      .trim();
    const srcset = w2 > w1 ? ` srcset="${opt(src, w1)} 1x, ${opt(src, w2)} 2x"` : "";
    const decoding = /\bdecoding=/.test(rest) ? "" : ' decoding="async"';
    return `<img ${rest} src="${opt(src, w1)}"${srcset}${decoding}/>`;
  });
}

export function localize(bilingual: string, lang: Lang): string {
  const other: Lang = lang === "ar" ? "en" : "ar";
  let html = dropLanguage(bilingual, other);
  html = html
    .replace('<div dir="rtl" id="app" lang="ar">', `<div dir="${lang === "ar" ? "rtl" : "ltr"}" id="app" lang="${lang}">`)
    .replace(/<option data-ar="([^"]*)" data-en="([^"]*)"([^>]*)>[^<]*<\/option>/g, (_m, ar: string, en: string, rest: string) =>
      `<option${rest}>${lang === "ar" ? ar : en}</option>`,
    )
    .replaceAll("{{alt_href}}", homePath(other))
    .replaceAll("{{alt_lang}}", other)
    .replaceAll("{{year}}", String(new Date().getFullYear()))
    .replaceAll('href="/privacy"', `href="${privacyPath(lang)}"`);
  return optimizeImages(html);
}
