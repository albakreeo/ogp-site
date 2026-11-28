import type { Metadata } from "next";
import "@/lib/privacy.css";
import { archivo, kufi, plexArabic } from "@/lib/fonts";
import { icons } from "@/lib/shell";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة | OGP",
  description: "الصفحة التي تبحث عنها غير موجودة. عد إلى الصفحة الرئيسية لموقع OGP أو تواصل معنا.",
  robots: { index: false, follow: true },
  icons,
};

const links = [
  { href: "/", label: "الصفحة الرئيسية" },
  { href: "/#services", label: "خدماتنا" },
  { href: "/#results", label: "النتائج" },
  { href: "/#contact", label: "اطلب تحليلك المجاني" },
];

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={`${archivo.variable} ${plexArabic.variable} ${kufi.variable}`}>
      <body>
        <div className="pv" dir="rtl">
          <header className="pv-top">
            <div className="pv-bar">
              <a className="home" href="/">OGP</a>
              <nav className="pv-langs" aria-label="Language">
                <a href="/en" hrefLang="en" lang="en">English</a>
              </nav>
            </div>
          </header>
          <main className="pv-main nf">
            <div className="pv-doc">
              <p className="upd">خطأ 404</p>
              <h1>عذراً، لم نجد هذه الصفحة</h1>
              <p>ربما تغيّر الرابط أو حُذفت الصفحة. هذه بعض الصفحات التي قد تفيدك:</p>
              <ul className="nf-links">
                {links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
              <p lang="en" dir="ltr" className="nf-en">
                Page not found. <a href="/en">Go to the English site</a>.
              </p>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
