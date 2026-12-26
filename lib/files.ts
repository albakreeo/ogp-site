// robots.txt and llms.txt, editable in /admin/files and stored in site_settings: the default text (exactly what the
// site served before they became editable), and the checks an edit must pass. Pure: the routes, the admin and
// `node --test` use it.

/** site_settings keys. No row = the default text. */
export const ROBOTS_KEY = "files.robots";
export const LLMS_KEY = "files.llms";

/** Most characters each file may have (search engines read robots.txt up to 500 KB; these stay far below). */
export const LIMITS = { robots: 10_000, llms: 30_000 };

export const sitemapUrl = (origin: string) => `${origin}/sitemap.xml`;

/** The robots.txt Next.js generated from app/robots.ts until it became editable. */
export const defaultRobots = (origin: string) => `User-Agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${sitemapUrl(origin)}\n`;

/**
 * The company summary for AI assistants (public/llms.txt until it became editable), with the summary in Arabic too.
 * The site serves it with the Blog section (llmsBlogSection) below it.
 */
export const DEFAULT_LLMS = `# OGP — Online Growth Partner

> OGP (Online Growth Partner, أونلاين جروث بارتنر) is a digital performance marketing agency based in Riyadh, Saudi Arabia. It manages paid advertising, builds conversion tracking and improves conversion rates for online stores, apps, schools and service businesses in Saudi Arabia and the Gulf. Google Partner and certified Adjust partner.
>
> أونلاين جروث بارتنر (OGP) وكالة تسويق بالأداء في الرياض، المملكة العربية السعودية. تدير الإعلانات المدفوعة وتبني تتبع التحويلات وتحسّن معدل التحويل للمتاجر الإلكترونية والتطبيقات والمدارس وشركات الخدمات في السعودية والخليج. شريك قوقل، وشريك Adjust معتمد.

Key facts:
- Location: Riyadh, Saudi Arabia. Serves Saudi Arabia and the GCC.
- Experience: 8+ years in tracking engineering and performance analytics; 50+ brands; SAR 7M+ in ad budgets managed.
- Co-Founder & CEO: Omar Waheeb Al-Bakree (عمر وهيب البكري).
- Legal name: Online Growth Partner Co. (OGP). Unified National Number: 7034236914.
- Languages: Arabic and English.

## Services

- Paid ads: Google, Meta, TikTok and Snapchat campaigns managed for return on ad spend.
- Tracking and analytics: GTM, GA4, pixels and dashboards; mobile app measurement with Adjust.
- SEO and Google Maps: technical SEO and local content for the Saudi market.
- Conversion rate optimization: user journeys, A/B tests and landing pages.
- Websites and online stores built to increase sales.
- Mobile apps with built-in measurement from install to purchase.
- Landing pages for campaigns and launches.
- Retargeting and regular performance reports.

## Results (documented on the website)

- Tania Water: 5.6× return on ad spend, measured through Adjust.
- Ghiras Al-Akhlaq private school: 5.2× first-year revenue vs. ad spend, with a custom enrollment landing page.
- Drive 7 (car tinting and protection): 10×+ total sales vs. ad spend across four ad platforms.
- Daleel Store (digital cards): 8× growth in monthly orders.

## Pages

- [Homepage, Arabic](https://www.ogpdigital.com/): services, results, process, growth simulator and the free audit form.
- [Homepage, English](https://www.ogpdigital.com/en): the same content in English.
- [Services](https://www.ogpdigital.com/services) ([English](https://www.ogpdigital.com/en/services)): one page per service: paid-ads, tracking-analytics, seo, cro, web-ecommerce, mobile-apps, landing-pages, retargeting (e.g. https://www.ogpdigital.com/en/services/paid-ads).
- [Case studies](https://www.ogpdigital.com/work) ([English](https://www.ogpdigital.com/en/work)): tania-water, ghiras-alakhlaq, drive-7, daleel-store (e.g. https://www.ogpdigital.com/en/work/tania-water).
- [Industries](https://www.ogpdigital.com/industries) ([English](https://www.ogpdigital.com/en/industries)): ecommerce, mobile-apps, education, services.
- [Methodology](https://www.ogpdigital.com/process) ([English](https://www.ogpdigital.com/en/process)): how work starts, the growth cycle and what reports include.
- [About](https://www.ogpdigital.com/about) ([English](https://www.ogpdigital.com/en/about)): company, founder, partnerships.
- [FAQ](https://www.ogpdigital.com/faq) ([English](https://www.ogpdigital.com/en/faq)): pricing, timing, reports, contracts, minimum budget, measurement.
- [Free audit](https://www.ogpdigital.com/free-audit) ([English](https://www.ogpdigital.com/en/free-audit))
- [Tools](https://www.ogpdigital.com/tools/google-ads) ([English](https://www.ogpdigital.com/en/tools/google-ads)): how OGP uses each platform: google-ads, meta, snapchat, tiktok, ga4, gtm, adjust, looker-studio, salla, zid, woocommerce.
- [Contact](https://www.ogpdigital.com/contact) ([English](https://www.ogpdigital.com/en/contact))
- [Privacy policy, Arabic](https://www.ogpdigital.com/privacy)
- [Privacy policy, English](https://www.ogpdigital.com/en/privacy)

## Contact

- Free audit request: https://www.ogpdigital.com/free-audit
- Phone and WhatsApp: +966 57 929 4514
- Email: info@ogpdigital.com
`;

/** Lines without trailing spaces, Unix line endings, no blank lines at the end, one final newline. */
function tidy(raw: string): { lines: string[]; text: string } {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/[ \t]+$/, ""));
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  return { lines, text: lines.length ? `${lines.join("\n")}\n` : "" };
}

/** The directives search engines read, by their lower-case name. */
const DIRECTIVES: Record<string, string> = { "user-agent": "User-agent", allow: "Allow", disallow: "Disallow", "crawl-delay": "Crawl-delay", sitemap: "Sitemap" };

const MAX_ERRORS = 10;

export type RobotsCheck = {
  /** The text to store: tidied, with the site's Sitemap line added back when it was removed. */
  text: string;
  errors: string[];
  /** Some group for every robot (*) disallows the whole site: the editor must confirm it. */
  blocksAll: boolean;
  sitemapAdded: boolean;
};

/**
 * Checks robots.txt as typed in /admin/files: "Directive: value" lines (comments and blank lines allowed), known
 * directives only, Allow/Disallow/Crawl-delay after a User-agent line, paths starting with / or *, full sitemap URLs.
 */
export function checkRobots(raw: string, origin: string): RobotsCheck {
  const { lines, text } = tidy(raw);
  if (!text) return { text, errors: ["robots.txt is empty. Use “Reset to default” to go back to the default file."], blocksAll: false, sitemapAdded: false };
  const errors: string[] = [];
  if (text.length > LIMITS.robots) errors.push(`robots.txt is longer than ${LIMITS.robots.toLocaleString("en")} characters.`);
  const map = sitemapUrl(origin);
  let agents: string[] = [];
  let rulesSeen = false;
  let blocksAll = false;
  let hasSitemap = false;
  lines.forEach((line, i) => {
    const n = i + 1;
    const body = line.replace(/#.*$/, "").trim();
    if (!body) return;
    const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(body);
    if (!m) return errors.push(`Line ${n}: write “Directive: value”, for example “Disallow: /admin”.`);
    const name = m[1].toLowerCase();
    const value = m[2].trim();
    const known = DIRECTIVES[name];
    if (!known) return errors.push(`Line ${n}: search engines do not read “${m[1]}”. Use User-agent, Allow, Disallow, Crawl-delay or Sitemap.`);
    if (name === "sitemap") {
      if (!/^https?:\/\/[^\s/]+\S*$/i.test(value)) return errors.push(`Line ${n}: the sitemap needs a full https:// address.`);
      if (value === map) hasSitemap = true;
      return;
    }
    if (name === "user-agent") {
      if (!value) return errors.push(`Line ${n}: name the robot after “User-agent:” (* means every robot).`);
      // a User-agent line after rules starts a new group
      if (rulesSeen) [agents, rulesSeen] = [[], false];
      agents.push(value);
      return;
    }
    if (!agents.length) return errors.push(`Line ${n}: ${known} must come after a User-agent line.`);
    rulesSeen = true;
    if (name === "crawl-delay") {
      if (!/^\d+(?:\.\d+)?$/.test(value)) errors.push(`Line ${n}: Crawl-delay takes a number of seconds.`);
      return;
    }
    if (value && !/^[/*]/.test(value)) return errors.push(`Line ${n}: a path must start with / or * (for example /admin).`);
    if (name === "disallow" && (value === "/" || value === "/*") && agents.includes("*")) blocksAll = true;
  });
  const out = hasSitemap ? text : `${text}\nSitemap: ${map}\n`;
  return { text: out, errors: errors.slice(0, MAX_ERRORS), blocksAll, sitemapAdded: !hasSitemap };
}

/** An HTML tag or comment. Markdown autolinks (<https://…>) and "a < b" are not. */
const HTML = /<!--|<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/i;

/** Checks llms.txt as typed in /admin/files: a Markdown file that starts with a "# " title, without HTML. */
export function checkLlms(raw: string): { text: string; errors: string[] } {
  const { lines, text } = tidy(raw);
  if (!text) return { text, errors: ["llms.txt is empty. Use “Reset to default” to go back to the default file."] };
  const errors: string[] = [];
  if (!text.startsWith("# ")) errors.push("llms.txt must start with \"# \" and the site's name (a Markdown title), for example \"# OGP — Online Growth Partner\".");
  if (text.length > LIMITS.llms) errors.push(`llms.txt is longer than ${LIMITS.llms.toLocaleString("en")} characters.`);
  lines.forEach((l, i) => {
    if (HTML.test(l)) errors.push(`Line ${i + 1}: HTML is not allowed in llms.txt; use plain text and Markdown.`);
  });
  return { text, errors: errors.slice(0, MAX_ERRORS) };
}

/** One language of a blog page as llms.txt lists it: its live address, its title, and whether search engines may index it. */
export type LlmsLink = { url: string; title: string; indexable: boolean };
/** A page in both languages; an article is null in the language it is not written in. */
export type LlmsBlogPage = { type: "blog" | "category" | "article"; ar: LlmsLink | null; en: LlmsLink | null };

/** A title as Markdown link text: on one line, with brackets and backslashes escaped. */
const linkText = (s: string) => s.replace(/\s+/g, " ").trim().replace(/[\\[\]]/g, (c) => `\\${c}`);
const item = (origin: string, l: LlmsLink, after = "") => `- [${linkText(l.title)}](${origin}${l.url})${after}`;

/**
 * The Blog section of llms.txt, generated from the blog (it is not edited in /admin/files): the blog index and the
 * categories in both languages, then every live post per language, in blog order. A post is a separate article in each
 * language. Pages that are noindex or canonical to another address are left out. `pages` are the live pages only.
 */
export function llmsBlogSection(pages: LlmsBlogPage[], origin: string): string {
  // only what may be listed is left in a pair
  const listed = (l: LlmsLink | null) => (l?.indexable ? l : null);
  const of = (type: LlmsBlogPage["type"]) => pages.filter((p) => p.type === type).map((p) => ({ ar: listed(p.ar), en: listed(p.en) }));
  const articles = (lang: "ar" | "en") => of("article").flatMap((p) => (p[lang] ? [item(origin, p[lang])] : []));
  const lines = [
    "## Blog",
    "",
    "Practical articles on paid ads, conversion tracking, conversion rate and SEO for businesses in Saudi Arabia. Each post is written for one language: the Arabic and English articles are separate.",
    "",
  ];
  for (const p of of("blog")) {
    if (p.ar) lines.push(`- [Blog, Arabic](${origin}${p.ar.url})`);
    if (p.en) lines.push(`- [Blog, English](${origin}${p.en.url})`);
  }
  const cats = of("category").flatMap((p) => {
    if (p.en && p.ar) return [item(origin, p.en, ` ([Arabic: ${linkText(p.ar.title)}](${origin}${p.ar.url}))`)];
    if (p.en) return [item(origin, p.en)];
    return p.ar ? [item(origin, p.ar, " (Arabic)")] : [];
  });
  const block = (heading: string, items: string[]) => (items.length ? ["", `### ${heading}`, "", ...items] : []);
  lines.push(
    ...block("Categories", cats),
    ...block("Articles in Arabic", articles("ar")),
    ...block("Articles in English", articles("en")),
  );
  return `${lines.join("\n")}\n`;
}

/** What /llms.txt serves: the text edited in /admin/files (or the default), a blank line, then the Blog section. */
export const servedLlms = (text: string, blogSection: string) => `${text.endsWith("\n") ? text : `${text}\n`}\n${blogSection}`;
