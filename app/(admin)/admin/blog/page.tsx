import { db } from "@/lib/db";
import { isLive, postKey, postState } from "@/lib/blog/rules";
import { loadBlog } from "@/lib/blog/store";
import type { BlogPost, Lang, PostState } from "@/lib/blog/types";
import { loadSiteData } from "@/lib/pages/store";
import { gate } from "./gate";
import { LANG_LABEL } from "../pages/labels";
import { STATE_LABEL, catName, editPostHref, fmtTime, postTitle, urlOf } from "./labels";

export const dynamic = "force-dynamic";

const STATES: { value: string; label: string; state?: PostState }[] = [
  { value: "", label: "All" },
  { value: "published", label: "Published", state: "published" },
  { value: "scheduled", label: "Scheduled", state: "scheduled" },
  { value: "drafts", label: "Drafts", state: "draft" },
];
const LANGS: { value: Lang | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "ar", label: LANG_LABEL.ar },
  { value: "en", label: LANG_LABEL.en },
];

/** The list with these filters. */
function listHref(state: string, lang: string): string {
  const q = new URLSearchParams({ ...(state && { state }), ...(lang && { lang }) }).toString();
  return q ? `/admin/blog?${q}` : "/admin/blog";
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ state?: string; lang?: string }> }) {
  const blocked = await gate();
  if (blocked) return blocked;

  const sp = await searchParams;
  const filter = STATES.find((f) => f.value && f.value === sp.state) ?? STATES[0];
  const lang = LANGS.find((l) => l.value && l.value === sp.lang) ?? LANGS[0];
  const [blog, data] = await Promise.all([db().then(loadBlog), loadSiteData()]);
  const now = Date.now();
  // one row per article: the Arabic and the English one with the same address are two
  const list = (f: (typeof STATES)[number], l: (typeof LANGS)[number]): BlogPost[] =>
    blog.posts.filter((p) => (!f.state || postState(p, now) === f.state) && (!l.value || p.lang === l.value));
  const rows = list(filter, lang);
  const newHref = lang.value ? `/admin/blog/new?lang=${lang.value}` : "/admin/blog/new";
  const cat = new Map(blog.categories.map((c) => [c.id, c]));
  const author = new Map(blog.authors.map((a) => [a.id, a]));

  return (
    <div className="stack">
      <div className="head">
        <div>
          <h1>Blog</h1>
          <p className="muted">Times are Riyadh time.</p>
        </div>
        <nav aria-label="Blog" className="inline">
          <a href={newHref} className="btn">New post</a>
          <a href="/admin/blog/authors">Authors</a>
          <a href="/admin/blog/categories">Categories</a>
        </nav>
      </div>

      {/* each count is what the other filter leaves */}
      <div className="chip-rows">
        <nav aria-label="State" className="chips">
          {STATES.map((f) => (
            <a key={f.value} href={listHref(f.value, lang.value)} className={f === filter ? "chip on" : "chip"} aria-current={f === filter ? "page" : undefined}>
              {f.label} <span>{list(f, lang).length}</span>
            </a>
          ))}
        </nav>
        <nav aria-label="Language" className="chips">
          {LANGS.map((l) => (
            <a key={l.value} href={listHref(filter.value, l.value)} className={l === lang ? "chip on" : "chip"} aria-current={l === lang ? "page" : undefined}>
              {l.label} <span>{list(filter, l).length}</span>
            </a>
          ))}
        </nav>
      </div>

      {rows.length === 0 ? (
        <div className="card empty">
          <h2>No posts here yet</h2>
          <p><a href={newHref}>Write the first one</a></p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="tbl">
            <thead>
              <tr>
                <th>Post</th>
                <th>Language</th>
                <th>State</th>
                <th>Publish time</th>
                <th>Category</th>
                <th>Author</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const state = postState(p, now);
                const name = `${postTitle(p)} (${LANG_LABEL[p.lang]})`;
                const c = p.categoryId ? cat.get(p.categoryId) : undefined;
                const a = p.authorId ? author.get(p.authorId) : undefined;
                return (
                  <tr key={`${p.id}|${p.lang}`}>
                    <td data-label="Post" className="anywhere">
                      <div>
                        <a href={editPostHref(p.id, p.lang)}><span dir={p.lang === "ar" ? "rtl" : "ltr"} lang={p.lang}>{postTitle(p)}</span></a>
                        <small>{p.slug}</small>
                      </div>
                    </td>
                    <td data-label="Language">{LANG_LABEL[p.lang]}</td>
                    <td data-label="State"><span className={`badge ${state}`}>{STATE_LABEL[state]}</span></td>
                    <td data-label="Publish time">{fmtTime(p.publishAt)}</td>
                    <td data-label="Category">{c ? catName(c) : ""}</td>
                    <td data-label="Author">{a ? a.t.en.name || a.t.ar.name : "OGP"}</td>
                    <td data-label="">
                      <div className="inline">
                        <a href={editPostHref(p.id, p.lang)} aria-label={`Edit ${name}`}>Edit</a>
                        {isLive(p, now) && <a href={urlOf(p.lang, postKey(p.slug), blog, data)} target="_blank" rel="noopener" aria-label={`View ${name}`}>View</a>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
