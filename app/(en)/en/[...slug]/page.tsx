import { notFound } from "next/navigation";
import { INNER_PATHS, InnerPage, exists, innerMetadata, pathFromSlug } from "@/lib/site/pages";
import "@/app/site.css";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;
// The pages are editable in the admin (saving revalidates them); they also refresh daily like the homepage.
export const revalidate = 86400;
export const generateStaticParams = () => INNER_PATHS.map((p) => ({ slug: p.split("/").filter(Boolean) }));

export async function generateMetadata({ params }: Props) {
  return innerMetadata("en", pathFromSlug((await params).slug));
}

export default async function Page({ params }: Props) {
  const path = pathFromSlug((await params).slug);
  if (!exists(path)) notFound();
  return <InnerPage lang="en" path={path} />;
}
