import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getSiteData } from "@/lib/pages/data";
import { allEffective } from "@/lib/pages/registry";
import { hreflang } from "@/lib/pages/rules";

export const revalidate = 86400;

const absolute = (links: Record<string, string>) => Object.fromEntries(Object.entries(links).map(([lang, url]) => [lang, `${SITE_URL}${url}`]));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return allEffective(await getSiteData()).flatMap(({ ar, en }) => {
    const links = hreflang(ar, en);
    const alternates = links ? { languages: absolute(links) } : undefined;
    return [ar, en].filter((e) => e.listed).map((e) => ({ url: `${SITE_URL}${e.url}`, lastModified: new Date(e.lastmod), alternates }));
  });
}
