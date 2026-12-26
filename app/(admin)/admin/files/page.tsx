import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { isDbConfigured } from "@/lib/db";
import { LIMITS, LLMS_KEY, ROBOTS_KEY } from "@/lib/files";
import { defaultFile, readFile } from "@/lib/files-store";
import { effectivePages } from "@/lib/pages/registry";
import { PAGE_TYPES, excludedTypes } from "@/lib/pages/rules";
import { loadSiteData } from "@/lib/pages/store";
import type { Effective } from "@/lib/pages/types";
import { SITE_URL } from "@/lib/seo";
import { LANG_LABEL, TYPE_LABEL, editHref } from "../pages/labels";
import { FileForm, SitemapRules } from "./forms";

export const dynamic = "force-dynamic";

/** Why a live page is not in sitemap.xml. */
function reasons(e: Effective): string[] {
  return [
    e.typeExcluded && `${TYPE_LABEL[e.type]} pages left out`,
    !e.inSitemap && "“Include in sitemap.xml” off",
    e.noindex && "noindex",
    !e.canonicalSelf && "canonical elsewhere",
  ].filter((r): r is string => Boolean(r));
}

export default async function FilesPage() {
  if (!isAdminAuthorized((await headers()).get("authorization"))) {
    return <p className="muted">Authentication required.</p>;
  }
  if (!isDbConfigured) {
    return (
      <div className="card narrow">
        <h1>Not connected to a database</h1>
        <p className="muted">Add a Neon Postgres database to the Vercel project, then redeploy.</p>
      </div>
    );
  }

  const [robots, llms, data] = await Promise.all([readFile(ROBOTS_KEY), readFile(LLMS_KEY), loadSiteData()]);
  // the live pages, as sitemap.xml lists them (drafts and scheduled posts are never in it)
  const pages = effectivePages(data);
  const excluded = excludedTypes(data.settings);
  const types = PAGE_TYPES.filter((t) => t !== "home").map((t) => ({
    type: t,
    label: TYPE_LABEL[t],
    // a page in two languages counts once
    pages: new Set(pages.filter((e) => e.type === t).map((e) => e.key)).size,
    excluded: excluded.includes(t),
  }));
  const out = pages.filter((e) => !e.listed);

  return (
    <div className="stack">
      <div>
        <h1>robots.txt, llms.txt &amp; sitemap</h1>
        <p className="muted">The files search engines and AI assistants read. Saving updates them at once.</p>
      </div>

      <FileForm file="robots" title="robots.txt" url="/robots.txt" initial={robots.text ?? defaultFile(ROBOTS_KEY)} custom={robots.text !== null} rows={10}>
        <p>
          Tells search engines what to crawl. One rule a line: <code>User-agent</code>, <code>Allow</code>, <code>Disallow</code>, <code>Crawl-delay</code>,{" "}
          <code>Sitemap</code>; <code>#</code> starts a comment. Rules come after a <code>User-agent</code> line.
        </p>
        <p>
          The line <code className="anywhere">Sitemap: {SITE_URL}/sitemap.xml</code> is always kept. Up to {LIMITS.robots.toLocaleString("en")} characters.
        </p>
      </FileForm>

      <FileForm file="llms" title="llms.txt" url="/llms.txt" initial={llms.text ?? defaultFile(LLMS_KEY)} custom={llms.text !== null} rows={18}>
        <p>
          A short summary of the company and its pages for AI assistants such as ChatGPT and Perplexity. Markdown: it starts with <code># </code> and the
          company name; no HTML. Up to {LIMITS.llms.toLocaleString("en")} characters.
        </p>
        <p>
          The site adds a <strong>Blog</strong> section below this text by itself: the blog, its categories and every published article in Arabic and in
          English, with their titles and addresses. It updates when a post is published, changed or taken down; it is not edited here and does not count
          towards the limit.
        </p>
      </FileForm>

      <SitemapRules types={types} />

      <div className="card" aria-labelledby="out-h">
        <h2 id="out-h">Pages left out of sitemap.xml now</h2>
        {out.length === 0 ? (
          <p className="none">None: every live page is in sitemap.xml.</p>
        ) : (
          <>
            <p className="muted small">{out.length} of {pages.length} live page versions. Open a page to change its own settings.</p>
            <div className="table-card">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Page</th>
                    <th>Language</th>
                    <th>URL</th>
                    <th>Why</th>
                    <th aria-label="Edit" />
                  </tr>
                </thead>
                <tbody>
                  {out.map((e) => (
                    <tr key={`${e.key}|${e.lang}`}>
                      <td data-label="Page" className="anywhere">
                        <div>
                          <span dir={e.lang === "ar" ? "rtl" : "ltr"} lang={e.lang}>{e.breadcrumb}</span>
                          <small>{TYPE_LABEL[e.type]}</small>
                        </div>
                      </td>
                      <td data-label="Language">{LANG_LABEL[e.lang]}</td>
                      <td data-label="URL" className="anywhere">
                        <a href={e.url} target="_blank" rel="noopener">{e.url}</a>
                      </td>
                      <td data-label="Why">
                        <div>{reasons(e).map((r) => <span key={r} className="badge">{r}</span>)}</div>
                      </td>
                      <td data-label="">
                        <a href={editHref(e.key, e.lang)} aria-label={`Edit ${e.url}`}>Edit</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
