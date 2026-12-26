import { db } from "@/lib/db";
import { authorKey } from "@/lib/blog/rules";
import { loadBlog } from "@/lib/blog/store";
import { loadSiteData } from "@/lib/pages/store";
import { gate, uploadOn } from "../gate";
import { countByLang, urlOf } from "../labels";
import { AuthorForm } from "./author-form";

export const dynamic = "force-dynamic";

export default async function AuthorsPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const blocked = await gate();
  if (blocked) return blocked;

  const sp = await searchParams;
  const [blog, data] = await Promise.all([db().then(loadBlog), loadSiteData()]);
  const editing = blog.authors.find((a) => String(a.id) === sp.id);
  const posts = (id: number) => countByLang(blog.posts.filter((p) => p.authorId === id));

  return (
    <div className="stack">
      <div className="head">
        <div>
          <p><a href="/admin/blog">← Blog</a></p>
          <h1>Authors</h1>
          <p className="muted">A post without an author is written by the OGP organisation.</p>
        </div>
      </div>

      {blog.authors.length === 0 ? (
        <div className="card empty">
          <h2>No authors yet</h2>
        </div>
      ) : (
        <div className="card table-card">
          <table className="tbl">
            <thead>
              <tr>
                <th>Author</th>
                <th>Job title</th>
                <th>Posts</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {blog.authors.map((a) => (
                <tr key={a.id}>
                  <td data-label="Author" className="anywhere">
                    <div>
                      <a href={`/admin/blog/authors?id=${a.id}`}>{a.t.en.name || a.t.ar.name || a.slug}</a>
                      <small>{a.slug}</small>
                    </div>
                  </td>
                  <td data-label="Job title">{a.t.en.jobTitle || a.t.ar.jobTitle}</td>
                  <td data-label="Posts">{posts(a.id)}</td>
                  <td data-label="">
                    <div className="inline">
                      <a href={`/admin/blog/authors?id=${a.id}`} aria-label={`Edit ${a.t.en.name || a.slug}`}>Edit</a>
                      <a href={urlOf("ar", authorKey(a.slug), blog, data)} target="_blank" rel="noopener" aria-label={`View the page of ${a.t.en.name || a.slug}`}>View</a>
                      <a href={urlOf("en", authorKey(a.slug), blog, data)} target="_blank" rel="noopener" aria-label={`View the English page of ${a.t.en.name || a.slug}`}>EN</a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing ? (
        <AuthorForm
          key={editing.id}
          uploadOn={uploadOn()}
          author={{
            id: editing.id,
            slug: editing.slug,
            photo: editing.photo ?? "",
            name_ar: editing.t.ar.name,
            name_en: editing.t.en.name,
            jobTitle_ar: editing.t.ar.jobTitle,
            jobTitle_en: editing.t.en.jobTitle,
            bio_ar: editing.t.ar.bio,
            bio_en: editing.t.en.bio,
          }}
        />
      ) : (
        <AuthorForm uploadOn={uploadOn()} />
      )}
    </div>
  );
}
