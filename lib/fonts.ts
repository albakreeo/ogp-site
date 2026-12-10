// Fonts are self-hosted by next/font (downloaded at build time and served from this domain),
// so the page no longer waits for a render-blocking stylesheet from fonts.googleapis.com.
// Latin letters and digits use Archivo on both sites. Its automatic fallback is off because that one is
// full Arial, which would also draw the Arabic text: app/site.css has a Latin-only copy of it.
import { Archivo, IBM_Plex_Sans_Arabic, Noto_Kufi_Arabic } from "next/font/google";

export const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--f-latin",
  adjustFontFallback: false,
});

export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--f-ar-body",
});

export const kufi = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--f-ar-head",
});
