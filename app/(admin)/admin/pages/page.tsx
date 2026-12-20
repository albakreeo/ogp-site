import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { isDbConfigured } from "@/lib/db";
import { allEffective } from "@/lib/pages/registry";
import { loadSiteData } from "@/lib/pages/store";
import type { Effective, PageType } from "@/lib/pages/types";
import { LANG_LABEL, TYPE_LABEL, editHref } from "./labels";

export const dynamic = "force-dynamic";

function badges(e: Effective): string[] {
  return [
    e.noindex && "noindex",
    !e.listed && "not in sitemap",
    !e.canonicalSelf && "canonical elsewhere",
    e.customPath && "new URL",
    e.faqCustom && "edited questions",
  ].filter((b): b is string => Boolean(b));
}

function Row({ e }: { e: Effective }) {
  return (
    <tr>
      <td data-label="Page" className="anywhere">
        <div>
          <span dir={e.lang === "ar" ? "rtl" : "ltr"} lang={e.lang}>{e.breadcrumb}</span>
          <small>{e.key}</small>
        </div>
      </td>
      <td data-label="Type">{TYPE_LABEL[e.type]}</td>
      <td data-label="Language">{LANG_LABEL[e.lang]}</td>
      <td data-label="URL" className="anywhere">
        <a href={e.url} target="_blank" rel="noopener">{e.url}</a>
      </td>
      <td data-label="Status">
        {badges(e).length > 0 ? (
          <div>{badges(e).map((b) => <span key={b} className="badge">{b}</span>)}</div>
        ) : null}
      </td>
      <td data-label="Updated">
        <div>
          {e.lastmod.slice(0, 10)}
          {e.updatedAt && <small>edited</small>}
        </div>
      </td>
      <td data-label="">
        <a href={editHref(e.key, e.lang)} aria-label={`Edit ${e.url}`}>Edit</a>
      </td>
    </tr>
  );
}

export default async function PagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; lang?: string }>;
}) {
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

  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const type = sp.type && Object.hasOwn(TYPE_LABEL, sp.type) ? (sp.type as PageType) : "";
  const lang = sp.lang === "ar" || sp.lang === "en" ? sp.lang : "";

  // drafts and scheduled posts too: their SEO fields and URL can be set before they go live
  const all = allEffective(await loadSiteData(), true).flatMap((p) => [p.ar, p.en]);
  const needle = q.toLowerCase();
  const rows = all.filter(
    (e) =>
      (!type || e.type === type) &&
      (!lang || e.lang === lang) &&
      (!needle || [e.url, e.key, e.title, e.h1, e.breadcrumb].some((s) => s.toLowerCase().includes(needle))),
  );

  return (
    <div className="stack">
      <div>
        <h1>Pages</h1>
        <p className="muted">
          {rows.length} of {all.length}
        </p>
      </div>

      <form className="filters" action="/admin/pages" method="get">
        <input type="search" name="q" defaultValue={q} placeholder="Search URL, title, H1, name…" aria-label="Search pages" />
        <select name="type" defaultValue={type} aria-label="Page type">
          <option value="">All types</option>
          {Object.entries(TYPE_LABEL).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select name="lang" defaultValue={lang} aria-label="Language">
          <option value="">All languages</option>
          <option value="ar">Arabic</option>
          <option value="en">English</option>
        </select>
        <button type="submit">Filter</button>
        {(q || type || lang) && <a href="/admin/pages">Clear</a>}
      </form>

      {rows.length === 0 ? (
        <div className="card empty">
          <h2>No pages match these filters</h2>
        </div>
      ) : (
        <div className="card table-card">
          <table className="tbl">
            <thead>
              <tr>
                <th>Page</th>
                <th>Type</th>
                <th>Language</th>
                <th>URL</th>
                <th>Status</th>
                <th>Last updated</th>
                <th aria-label="Edit" />
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <Row key={`${e.key}|${e.lang}`} e={e} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
