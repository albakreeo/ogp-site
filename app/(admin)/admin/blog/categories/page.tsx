import { db } from "@/lib/db";
import { categoryKey } from "@/lib/blog/rules";
import { loadBlog } from "@/lib/blog/store";
import { loadSiteData } from "@/lib/pages/store";
import { SERVICES } from "@/lib/site/data";
import { gate } from "../gate";
import { countByLang, urlOf } from "../labels";
import { CategoryForm } from "./category-form";

export const dynamic = "force-dynamic";

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const blocked = await gate();
  if (blocked) return blocked;

  const sp = await searchParams;
  const [blog, data] = await Promise.all([db().then(loadBlog), loadSiteData()]);
  const editing = blog.categories.find((c) => String(c.id) === sp.id);
  const services = SERVICES.map((s) => ({ value: s.slug as string, label: s.name.en }));
  const serviceName = new Map(services.map((s) => [s.value, s.label]));
  const nextPosition = blog.categories.reduce((n, c) => Math.max(n, c.position + 1), 0);
  const posts = (id: number) => countByLang(blog.posts.filter((p) => p.categoryId === id));

  return (
    <div className="stack">
      <div className="head">
        <div>
          <p><a href="/admin/blog">← Blog</a></p>
          <h1>Categories</h1>
          <p className="muted">The category strip on the blog lists them in this order. Categories are never deleted.</p>
        </div>
      </div>

      {blog.categories.length === 0 ? (
        <div className="card empty">
          <h2>No categories yet</h2>
        </div>
      ) : (
        <div className="card table-card">
          <table className="tbl">
            <thead>
              <tr>
                <th>Category</th>
                <th>Position</th>
                <th>Service</th>
                <th>Posts</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {blog.categories.map((c) => (
                <tr key={c.id}>
                  <td data-label="Category" className="anywhere">
                    <div>
                      <a href={`/admin/blog/categories?id=${c.id}`}>{c.t.en.name || c.t.ar.name || c.slug}</a>
                      <small>{c.slug}</small>
                    </div>
                  </td>
                  <td data-label="Position">{c.position}</td>
                  <td data-label="Service">{c.service ? (serviceName.get(c.service) ?? c.service) : ""}</td>
                  <td data-label="Posts">{posts(c.id)}</td>
                  <td data-label="">
                    <div className="inline">
                      <a href={`/admin/blog/categories?id=${c.id}`} aria-label={`Edit ${c.t.en.name || c.slug}`}>Edit</a>
                      <a href={urlOf("ar", categoryKey(c.slug), blog, data)} target="_blank" rel="noopener" aria-label={`View the page of ${c.t.en.name || c.slug}`}>View</a>
                      <a href={urlOf("en", categoryKey(c.slug), blog, data)} target="_blank" rel="noopener" aria-label={`View the English page of ${c.t.en.name || c.slug}`}>EN</a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing ? (
        <CategoryForm
          key={editing.id}
          services={services}
          nextPosition={nextPosition}
          category={{
            id: editing.id,
            slug: editing.slug,
            service: editing.service ?? "",
            position: editing.position,
            name_ar: editing.t.ar.name,
            name_en: editing.t.en.name,
            description_ar: editing.t.ar.description,
            description_en: editing.t.en.description,
          }}
        />
      ) : (
        <CategoryForm services={services} nextPosition={nextPosition} />
      )}
    </div>
  );
}
