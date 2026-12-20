import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { isDbConfigured } from "@/lib/db";
import { parseBlogKey } from "@/lib/blog/rules";
import { allEffective, pageDefaults } from "@/lib/pages/registry";
import { SCHEMA_TYPES, effective, pageWarnings } from "@/lib/pages/rules";
import { listVersions, loadSiteData } from "@/lib/pages/store";
import type { Lang } from "@/lib/pages/types";
import { SITE_URL } from "@/lib/seo";
import { LANG_LABEL, TYPE_LABEL, editHref } from "../labels";
import { EditorForm } from "./editor-form";
import { SchemaCard } from "./schema-card";
import { uploadOn } from "../../blog/gate";
import { pageLinks } from "../../blog/page-links";
import { formValues, shareContext } from "./values";
import { Versions } from "./versions";

export const dynamic = "force-dynamic";

type Query = { key?: string; lang?: string; restored?: string; error?: string; from?: string; to?: string };

export default async function EditPage({ searchParams }: { searchParams: Promise<Query> }) {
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
  const key = sp.key ?? "";
  const lang: Lang = sp.lang === "en" ? "en" : "ar";
  const other: Lang = lang === "ar" ? "en" : "ar";
  const [data, versions] = await Promise.all([loadSiteData(), listVersions(key, lang)]);
  const defaults = pageDefaults(lang, key, data.blog);
  const otherDefaults = pageDefaults(other, key, data.blog);
  if (!defaults || !otherDefaults) {
    return (
      <div className="card narrow">
        <h1>Page not found</h1>
        <p><a href="/admin/pages">Back to Pages</a></p>
      </div>
    );
  }

  const e = effective(defaults, data);
  // a blog post's text is edited in the post editor; this screen holds its SEO fields and URL
  const blogKey = parseBlogKey(key);
  const post = blogKey?.kind === "post" ? data.blog.posts.find((p) => p.slug === blogKey.slug) : undefined;
  const linked = effective(otherDefaults, data);
  const warnings = pageWarnings(e, allEffective(data, true).flatMap((p) => [p.ar, p.en]));
  const stored = data.schemaTypes[key] ?? "auto";
  const schemaOptions = SCHEMA_TYPES.filter((t) => t !== "HowTo" || defaults.howTo || stored === "HowTo").map((t) => ({
    value: t,
    label: t === "auto" ? `Automatic (${defaults.schemaType ?? "none"})` : t === "none" ? "None" : t,
  }));

  return (
    <div className="stack">
      <div className="editor-top">
        <p>
          <a href="/admin/pages">← Pages</a>
          {post && <> · <a href={`/admin/blog/edit?id=${post.id}`}>Post editor</a></>}
        </p>
        <div>
          <h1><span dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>{e.breadcrumb}</span></h1>
          <p className="muted">
            {TYPE_LABEL[e.type]} · {key}
          </p>
        </div>
        <nav aria-label="Language" className="tabs">
          {(["ar", "en"] as const).map((l) => (
            <a key={l} href={editHref(key, l)} lang={l} aria-current={l === lang ? "page" : undefined} className={l === lang ? "tab on" : "tab"}>
              {l === "ar" ? <span dir="rtl">العربية</span> : "English"}
            </a>
          ))}
          <a href={e.url} target="_blank" rel="noopener">View page ↗</a>
        </nav>
        <p className="muted">
          Linked translation ({LANG_LABEL[other]}): <a href={editHref(key, other)}>{linked.url}</a>
        </p>
      </div>

      {sp.error && <p className="note bad" role="alert">{sp.error.slice(0, 300)}</p>}
      {sp.restored && (
        <p className="note good" role="status">
          Restored. The page updates on its next visit.
          {sp.from && sp.to ? ` 301 added: ${sp.from} → ${sp.to}` : ""}
        </p>
      )}

      {key !== "/" && <SchemaCard pageKey={key} current={stored} options={schemaOptions} />}

      {/* a restore changes `restored`, which starts the form again from what is stored now */}
      <EditorForm
        key={`${key}|${lang}|${sp.restored ?? ""}`}
        pageKey={key}
        lang={lang}
        initial={formValues(e, defaults.fields)}
        fields={defaults.fields ?? []}
        pages={pageLinks(data)[lang]}
        defaultFaq={defaults.faq}
        origin={SITE_URL}
        warnings={warnings}
        share={shareContext(defaults, data, SITE_URL)}
        uploadOn={uploadOn()}
      />

      <Versions versions={versions} defaults={defaults} />
    </div>
  );
}
