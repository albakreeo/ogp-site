import { db } from "@/lib/db";
import { isLive, postKey, postState, riyadhDate, toRiyadhInput } from "@/lib/blog/rules";
import { loadBlog } from "@/lib/blog/store";
import { effectivePages, pageDefaults } from "@/lib/pages/registry";
import { effective, pageWarnings } from "@/lib/pages/rules";
import { loadSiteData } from "@/lib/pages/store";
import { SERVICES } from "@/lib/site/data";
import { SITE_URL } from "@/lib/seo";
import { EditorForm } from "../../pages/edit/editor-form";
import { formValues, shareContext } from "../../pages/edit/values";
import { LANG_LABEL, editHref } from "../../pages/labels";
import { gate, uploadOn } from "../gate";
import { pageLinks } from "../page-links";
import { STATE_LABEL, catName, postTitle, stateText } from "../labels";
import { PostForm, type PostFormValues } from "./post-form";

export const dynamic = "force-dynamic";

/** One article in one language: its texts, its settings, its search fields and its URL. */
export default async function EditPostPage({ searchParams }: { searchParams: Promise<{ id?: string; lang?: string }> }) {
  const blocked = await gate();
  if (blocked) return blocked;

  const sp = await searchParams;
  const id = Number(sp.id);
  const blog = await loadBlog(await db());
  // the Arabic and the English article with the same address share the id; a link without a language opens the one there is
  const articles = blog.posts.filter((p) => p.id === id).sort((a, b) => a.lang.localeCompare(b.lang));
  const post = sp.lang ? articles.find((p) => p.lang === sp.lang) : articles[0];
  if (!post) {
    return (
      <div className="card narrow">
        <h1>Post not found</h1>
        <p><a href="/admin/blog">Back to Blog</a></p>
      </div>
    );
  }

  const { lang } = post;
  const now = Date.now();
  const state = postState(post, now);
  const key = postKey(post.slug);
  const data = await loadSiteData();
  const live = isLive(post, now);
  const defaults = pageDefaults(lang, key, blog)!; // the article is in `blog`, so it has them
  const seo = effective(defaults, data);

  const initial: PostFormValues = {
    id: post.id,
    lang,
    version: post.version,
    status: post.status,
    publishAt: post.publishAt ? toRiyadhInput(post.publishAt) : "",
    categoryId: post.categoryId ? String(post.categoryId) : "",
    authorId: post.authorId ? String(post.authorId) : "",
    toc: post.toc,
    relatedService: post.relatedService ?? "",
    relatedPosts: post.relatedPosts.map(String),
    cover: post.cover ?? "",
    updatedOn: post.updatedOn ?? "",
    title: post.title,
    lead: post.lead,
    summary: post.summary,
    body: JSON.stringify(post.body),
    coverAlt: post.coverAlt,
  };

  return (
    <div className="stack">
      <div className="editor-top">
        <p><a href="/admin/blog">← Blog</a></p>
        <h1><span dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>{postTitle(post)}</span></h1>
        <p>
          <span className={`badge ${state}`}>{STATE_LABEL[state]}</span> {stateText(post, state)}
        </p>
        <p>
          <span className="muted">{LANG_LABEL[lang]} article:</span>{" "}
          {live ? <a href={seo.url} target="_blank" rel="noopener">{seo.url} ↗</a> : <code>{seo.url}</code>}
          {!live && <span className="muted small"> (not public until it is published)</span>}
        </p>
      </div>

      <PostForm
        // keyed by the article only: a save refreshes this page, and the form must keep its fields and its message
        key={`${post.id}|${lang}`}
        initial={initial}
        categories={blog.categories.map((c) => ({ value: String(c.id), label: catName(c) }))}
        authors={blog.authors.map((a) => ({ value: String(a.id), label: a.t.en.name.trim() || a.t.ar.name.trim() || a.slug }))}
        services={SERVICES.map((s) => ({ value: s.slug, label: s.h1.en }))}
        posts={blog.posts.filter((p) => p.lang === lang && p.id !== post.id).map((p) => ({ value: String(p.id), label: postTitle(p) }))}
        pages={pageLinks(data)[lang]}
        uploadOn={uploadOn()}
        lastText={riyadhDate(post.contentAt)}
        today={riyadhDate(new Date(now).toISOString())}
      />

      <section className="stack" id="seo" aria-labelledby="seo-h">
        <div className="card">
          <h2 id="seo-h">SEO and URL</h2>
          <p className="muted">
            Search title and description, social sharing, the page address (a new address adds a 301 from the old one), indexing and questions are edited like on any other page.
          </p>
          <p><a href={editHref(key, lang)}>Open in Pages</a></p>
        </div>
        <EditorForm
          key={`${key}|${lang}`}
          pageKey={key}
          lang={lang}
          initial={formValues(seo)}
          defaultFaq={defaults.faq}
          origin={SITE_URL}
          warnings={pageWarnings(seo, effectivePages(data))}
          share={shareContext(defaults, data, SITE_URL)}
          uploadOn={uploadOn()}
          warnOnLeave
        />
      </section>
    </div>
  );
}
