import type { Metadata } from "next";
import "@/app/site.css";
import { archivo, kufi, plexArabic } from "@/lib/fonts";
import { icons } from "@/lib/shell";
import { Band } from "@/lib/site/blocks";
import { Frame } from "@/lib/site/ui";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة | OGP",
  description: "الصفحة التي تبحث عنها غير موجودة. عد إلى الصفحة الرئيسية لموقع OGP أو تواصل معنا.",
  robots: { index: false, follow: true },
  icons,
};

const links = [
  { href: "/", label: "الصفحة الرئيسية" },
  { href: "/services", label: "خدماتنا" },
  { href: "/work", label: "أعمالنا ونتائج عملائنا" },
  { href: "/free-audit", label: "اطلب تحليلك المجاني" },
];

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={`${archivo.variable} ${plexArabic.variable} ${kufi.variable}`}>
      <body>
        <Frame audit="/free-audit" lang="ar" path="/">
          <Band h1 id="hero" kind="dot" sub="ربما تغيّر الرابط أو حُذفت الصفحة. هذه بعض الصفحات التي قد تفيدك:" title="عذراً، لم نجد هذه الصفحة">
            <nav aria-label="صفحات مفيدة" className="pills">
              {links.map((l) => (
                <a href={l.href} key={l.href}>
                  {l.label}
                </a>
              ))}
            </nav>
            <p className="mid" dir="ltr" lang="en">
              Error 404. Page not found. <a href="/en">Go to the English site</a>.
            </p>
          </Band>
        </Frame>
      </body>
    </html>
  );
}
