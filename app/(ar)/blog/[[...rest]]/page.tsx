import { blogMetadata, BlogRoute } from "@/lib/site/blog-pages";
import "@/app/site.css";

type Props = { params: Promise<{ rest?: string[] }> };

// Posts come from the database and can be added at any time: any address is rendered on its first visit and then
// cached; saving in /admin/blog purges it, and the cache refreshes on its own every ten minutes.
export const revalidate = 600;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

const keyOf = async ({ params }: Props) => `/blog${((await params).rest ?? []).map((s) => `/${s}`).join("")}`;

export async function generateMetadata(props: Props) {
  return blogMetadata("ar", await keyOf(props));
}

export default async function Page(props: Props) {
  return <BlogRoute keyPath={await keyOf(props)} lang="ar" />;
}
