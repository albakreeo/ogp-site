import type { Metadata } from "next";
import "@/app/site.css";
import { archivo, kufi, plexArabic } from "@/lib/fonts";
import { icons } from "@/lib/shell";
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
        <Frame lang="ar" path="/">
          <main id="top">
            <section className="phero nf" id="hero">
              <div className="amb" />
              <div className="dots" />
              <div className="spot" />
              <div className="wrap">
                <span className="eyebrow">خطأ 404</span>
                <h1>عذراً، لم نجد هذه الصفحة</h1>
                <p className="sub">ربما تغيّر الرابط أو حُذفت الصفحة. هذه بعض الصفحات التي قد تفيدك:</p>
                <ul className="chips">
                  {links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href}>{l.label}</a>
                    </li>
                  ))}
                </ul>
                <p className="sub" dir="ltr" lang="en">
                  Page not found. <a href="/en">Go to the English site</a>.
                </p>
              </div>
            </section>
          </main>
        </Frame>
      </body>
    </html>
  );
}
