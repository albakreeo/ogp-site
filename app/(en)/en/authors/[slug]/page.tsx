import { blogMetadata, BlogRoute } from "@/lib/site/blog-pages";
import "@/app/site.css";

type Props = { params: Promise<{ slug: string }> };

// Authors come from the database; any address is rendered on its first visit and then cached (see the blog route).
export const revalidate = 600;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  return blogMetadata("en", `/authors/${(await params).slug}`);
}

export default async function Page({ params }: Props) {
  return <BlogRoute keyPath={`/authors/${(await params).slug}`} lang="en" />;
}
