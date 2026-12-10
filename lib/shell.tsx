import type { Viewport } from "next";
import Script from "next/script";
import { archivo, kufi, plexArabic } from "./fonts";
import { JsonLd, organizationSchema } from "./schema";
import type { Lang } from "./localize";

const GTM_ID = "GTM-W8QSFDCZ";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export const icons = {
  icon: [
    { url: "/favicon.ico", sizes: "any" },
    { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
    { url: "/icons/favicon-16.png", type: "image/png", sizes: "16x16" },
  ],
  apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
};
export const manifest = "/site.webmanifest";

/** The <html> document shared by the Arabic and English sites: lang/dir, fonts, GTM, JSON-LD. */
export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const fontVars = lang === "ar" ? `${archivo.variable} ${plexArabic.variable} ${kufi.variable}` : archivo.variable;
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={fontVars}>
      <head>
        <JsonLd data={organizationSchema(lang)} />
      </head>
      <body>
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            className="gtm-ns"
            title="Google Tag Manager"
          />
        </noscript>
        {children}
      </body>
    </html>
  );
}
