// Homepage sections generated from lib/site/data.ts and inserted into app/body.html at
// <!--hero-panel-->, <!--industries--> and <!--faq--> after it is localized.
import { CASES, FAQ, INDUSTRIES, INDUSTRY_ICON } from "./data";
import { to } from "./ui";
import type { Lang } from "../localize";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const L = (lang: Lang, en: string, ar: string) => esc(lang === "ar" ? ar : en);

function heroPanel(lang: Lang) {
  const rows = CASES
    .map(
      (c) =>
        `<li><a href="${to(lang, `/work/${c.slug}`)}"><b><bdi dir="ltr">${esc(c.big)}</bdi></b><span><span class="hp-who">${esc(c.client[lang])}</span><span class="hp-m">${esc(c.metric[lang])}</span></span></a></li>`,
    )
    .join("");
  return `<aside aria-labelledby="hp-h" class="hero-panel"><p class="hp-h" id="hp-h">${L(lang, "Verified client results", "نتائج موثقة لعملائنا")}</p><ul>${rows}</ul><a class="hp-all" href="${to(lang, "/work")}">${L(lang, "See all case studies", "شاهد كل دراسات الحالة")}</a></aside>`;
}

function industries(lang: Lang) {
  const cards = INDUSTRIES.map(
    (i) =>
      `<article class="ind"><svg aria-hidden="true"><use href="#${INDUSTRY_ICON[i.slug]}"></use></svg><h3><a class="stretch" href="${to(lang, `/industries/${i.slug}`)}">${esc(i.name[lang])}</a></h3><p>${esc(i.short[lang])}</p><span aria-hidden="true" class="more-link">${L(lang, "See how we help", "كيف نساعد")}</span></article>`,
  ).join("");
  return `<section aria-labelledby="h-ind" class="sec alt" id="industries"><div class="wrap"><div class="head"><span class="eyebrow">${L(lang, "Industries", "القطاعات")}</span><h2 id="h-ind">${L(lang, "Industries we serve", "القطاعات التي نخدمها")}</h2><p>${L(lang, "Each industry measures success differently. We start from your measure.", "كل قطاع يقيس النجاح بطريقة مختلفة، ونحن نبدأ من مقياسك أنت.")}</p></div><div class="inds">${cards}</div></div></section>`;
}

function faq(lang: Lang) {
  const items = FAQ.map((f) => `<details><summary>${esc(f.q[lang])}</summary><p>${esc(f.a[lang])}</p></details>`).join("");
  return `<section aria-labelledby="h-faq" class="sec" id="faq"><div class="wrap narrow"><div class="head"><span class="eyebrow">${L(lang, "FAQ", "الأسئلة الشائعة")}</span><h2 id="h-faq">${L(lang, "Questions before you start", "أسئلة قبل البدء")}</h2></div><div class="faq">${items}</div><p class="more-line"><a href="${to(lang, "/faq")}">${L(lang, "All questions and answers", "كل الأسئلة والإجابات")}</a></p></div></section>`;
}

export const homeSections = (html: string, lang: Lang) =>
  html.replace("<!--hero-panel-->", heroPanel(lang)).replace("<!--industries-->", industries(lang)).replace("<!--faq-->", faq(lang));

export const homeFaqSchema = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
});
