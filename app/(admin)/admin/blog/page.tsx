import { db } from "@/lib/db";
import { isLive, postKey, postState } from "@/lib/blog/rules";
import { loadBlog } from "@/lib/blog/store";
import type { PostState } from "@/lib/blog/types";
import { loadSiteData } from "@/lib/pages/store";
import { gate } from "./gate";
import { STATE_LABEL, catName, editPostHref, fmtTime, postTitle, urlOf } from "./labels";

export const dynamic = "force-dynamic";

const FILTERS: { value: string; label: string; state?: PostState }[] = [
  { value: "", label: "All" },
  { value: "published", label: "Published", state: "published" },
  { value: "scheduled", label: "Scheduled", state: "scheduled" },
  { value: "drafts", label: "Drafts", state: "draft" },
];

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const blocked = await gate();
  if (blocked) return blocked;

  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.value && f.value === sp.state) ?? FILTERS[0];
  const [blog, data] = await Promise.all([db().then(loadBlog), loadSiteData()]);
  const now = Date.now();
  const states = new Map(blog.posts.map((p) => [p.id, postState(p, now)]));
  const count = (f: (typeof FILTERS)[number]) => (f.state ? blog.posts.filter((p) => states.get(p.id) === f.state).length : blog.posts.length);
  const rows = blog.posts.filter((p) => !filter.state || states.get(p.id) === filter.state);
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
          <a href="/admin/blog/new" className="btn">New post</a>
          <a href="/admin/blog/authors">Authors</a>
          <a href="/admin/blog/categories">Categories</a>
        </nav>
      </div>

      <nav aria-label="Filter" className="chips">
        {FILTERS.map((f) => (
          <a key={f.value} href={f.value ? `/admin/blog?state=${f.value}` : "/admin/blog"} className={f === filter ? "chip on" : "chip"} aria-current={f === filter ? "page" : undefined}>
            {f.label} <span>{count(f)}</span>
          </a>
        ))}
      </nav>

      {rows.length === 0 ? (
        <div className="card empty">
          <h2>No posts here yet</h2>
          <p><a href="/admin/blog/new">Write the first one</a></p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="tbl">
            <thead>
              <tr>
                <th>Post</th>
                <th>State</th>
                <th>Publish time</th>
                <th>Category</th>
                <th>Author</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const state = states.get(p.id)!;
                const c = p.categoryId ? cat.get(p.categoryId) : undefined;
                const a = p.authorId ? author.get(p.authorId) : undefined;
                return (
                  <tr key={p.id}>
                    <td data-label="Post" className="anywhere">
                      <div>
                        <a href={editPostHref(p.id)}>{postTitle(p)}</a>
                        <small>{p.slug}</small>
                      </div>
                    </td>
                    <td data-label="State"><span className={`badge ${state}`}>{STATE_LABEL[state]}</span></td>
                    <td data-label="Publish time">{fmtTime(p.publishAt)}</td>
                    <td data-label="Category">{c ? catName(c) : ""}</td>
                    <td data-label="Author">{a ? a.t.en.name || a.t.ar.name : "OGP"}</td>
                    <td data-label="">
                      <div className="inline">
                        <a href={editPostHref(p.id)} aria-label={`Edit ${postTitle(p)}`}>Edit</a>
                        {isLive(p, now) && (
                          <>
                            <a href={urlOf("ar", postKey(p.slug), blog, data)} target="_blank" rel="noopener" aria-label={`View ${postTitle(p)}`}>View</a>
                            <a href={urlOf("en", postKey(p.slug), blog, data)} target="_blank" rel="noopener" aria-label={`View ${postTitle(p)} in English`}>EN</a>
                          </>
                        )}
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
