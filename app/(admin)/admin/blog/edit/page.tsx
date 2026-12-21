import { db } from "@/lib/db";
import { isLive, postKey, postState, riyadhDate, toRiyadhInput } from "@/lib/blog/rules";
import { loadBlog } from "@/lib/blog/store";
import type { Lang } from "@/lib/blog/types";
import { allEffective, pageDefaults } from "@/lib/pages/registry";
import { effective, pageWarnings } from "@/lib/pages/rules";
import { loadSiteData } from "@/lib/pages/store";
import { SERVICES } from "@/lib/site/data";
import { SITE_URL } from "@/lib/seo";
import { EditorForm } from "../../pages/edit/editor-form";
import { formValues, shareContext } from "../../pages/edit/values";
import { gate, uploadOn } from "../gate";
import { pageLinks } from "../page-links";
import { STATE_LABEL, catName, editPostHref, postTitle, stateText } from "../labels";
import { PostForm, type PostFormValues } from "./post-form";

export const dynamic = "force-dynamic";

const LANG_LABEL: Record<Lang, string> = { ar: "Arabic", en: "English" };

export default async function EditPostPage({ searchParams }: { searchParams: Promise<{ id?: string; lang?: string }> }) {
  const blocked = await gate();
  if (blocked) return blocked;

  const sp = await searchParams;
  const id = Number(sp.id);
  const lang: Lang = sp.lang === "en" ? "en" : "ar";
  const blog = await loadBlog(await db());
  const post = Number.isSafeInteger(id) ? blog.posts.find((p) => p.id === id) : undefined;
  if (!post) {
    return (
      <div className="card narrow">
        <h1>Post not found</h1>
        <p><a href="/admin/blog">Back to Blog</a></p>
      </div>
    );
  }

  const now = Date.now();
  const state = postState(post, now);
  const key = postKey(post.slug);
  const data = await loadSiteData();
  const eff = (l: Lang) => {
    const d = pageDefaults(l, key, blog);
    return d ? { d, e: effective(d, data) } : null;
  };
  const seo = { ar: eff("ar"), en: eff("en") };
  const seoNow = seo[lang];

  const initial: PostFormValues = {
    id: post.id,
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
    t: {
      ar: { title: post.t.ar.title, lead: post.t.ar.lead, summary: post.t.ar.summary, body: JSON.stringify(post.t.ar.body), coverAlt: post.t.ar.coverAlt },
      en: { title: post.t.en.title, lead: post.t.en.lead, summary: post.t.en.summary, body: JSON.stringify(post.t.en.body), coverAlt: post.t.en.coverAlt },
    },
  };

  return (
    <div className="stack">
      <div className="editor-top">
        <p><a href="/admin/blog">← Blog</a></p>
        <h1>{postTitle(post)}</h1>
        <p>
          <span className={`badge ${state}`}>{STATE_LABEL[state]}</span> {stateText(post, state)}
        </p>
        <ul className="urls">
          {(["ar", "en"] as const).map((l) => {
            const e = seo[l]?.e;
            if (!e) return null;
            return (
              <li key={l}>
                <span className="muted">{LANG_LABEL[l]}:</span>{" "}
                {isLive(post, now) ? <a href={e.url} target="_blank" rel="noopener">{e.url} ↗</a> : <code>{e.url}</code>}
                {!isLive(post, now) && <span className="muted small"> (not public until it is published)</span>}
              </li>
            );
          })}
        </ul>
      </div>

      <PostForm
        // keyed by the post only: a save refreshes this page, and the form must keep its fields and its message
        key={post.id}
        initial={initial}
        categories={blog.categories.map((c) => ({ value: String(c.id), label: catName(c) }))}
        authors={blog.authors.map((a) => ({ value: String(a.id), label: a.t.en.name.trim() || a.t.ar.name.trim() || a.slug }))}
        services={SERVICES.map((s) => ({ value: s.slug, label: s.h1.en }))}
        posts={blog.posts.filter((p) => p.id !== post.id).map((p) => ({ value: String(p.id), label: postTitle(p) }))}
        pages={pageLinks(data)}
        uploadOn={uploadOn()}
        startLang={lang}
        lastText={{ ar: riyadhDate(post.contentAt.ar), en: riyadhDate(post.contentAt.en) }}
        today={riyadhDate(new Date(now).toISOString())}
      />

      <section className="stack" id="seo" aria-labelledby="seo-h">
        <div className="card">
          <h2 id="seo-h">SEO and URL</h2>
          <p className="muted">
            Search title and description, social sharing, the page address (a new address adds a 301 from the old one), indexing and questions are edited like on any other page.
          </p>
          <nav aria-label="SEO language" className="tabs">
            {(["ar", "en"] as const).map((l) => (
              <a key={l} href={`${editPostHref(post.id, l)}#seo`} aria-current={l === lang ? "page" : undefined} className={l === lang ? "tab on" : "tab"}>
                {l === "ar" ? "Edit SEO and URL (Arabic)" : "Edit SEO and URL (English)"}
              </a>
            ))}
            <a href={`/admin/pages/edit?${new URLSearchParams({ key, lang })}`}>Open in Pages</a>
          </nav>
        </div>
        {seoNow ? (
          <EditorForm
            key={`${key}|${lang}`}
            pageKey={key}
            lang={lang}
            initial={formValues(seoNow.e)}
            defaultFaq={seoNow.d.faq}
            origin={SITE_URL}
            warnings={pageWarnings(seoNow.e, allEffective(data).flatMap((p) => [p.ar, p.en]))}
            share={shareContext(seoNow.d, data, SITE_URL)}
            uploadOn={uploadOn()}
          />
        ) : (
          <p className="note warn">The search settings of this post are not available.</p>
        )}
      </section>
    </div>
  );
}
