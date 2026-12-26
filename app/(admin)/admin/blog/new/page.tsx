import { db } from "@/lib/db";
import { loadBlog } from "@/lib/blog/store";
import { gate } from "../gate";
import { catName } from "../labels";
import { NewPostForm } from "./new-form";

export const dynamic = "force-dynamic";

export default async function NewPostPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const blocked = await gate();
  if (blocked) return blocked;
  const { lang } = await searchParams;
  const blog = await loadBlog(await db());
  return (
    <div className="stack">
      <p><a href="/admin/blog">← Blog</a></p>
      <NewPostForm categories={blog.categories.map((c) => ({ value: String(c.id), label: catName(c) }))} startLang={lang === "ar" || lang === "en" ? lang : ""} />
    </div>
  );
}
