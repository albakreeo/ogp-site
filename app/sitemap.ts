import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { homePath, privacyPath } from "@/lib/localize";
import { db, isDbConfigured } from "@/lib/db";
import { INNER_PATHS } from "@/lib/site/pages";
import { to } from "@/lib/site/ui";

// Date the page code/content last changed. Bump it when you edit app/body.html or the privacy text.
const HOME_UPDATED = "2026-11-28";
const PRIVACY_UPDATED = "2026-11-28";
// Services, case studies, industries, process, about, FAQ and free audit (lib/site/data.ts, lib/site/pages.tsx).
const INNER_UPDATED = "2026-11-28";

/** Latest admin edit of tags or headings, so lastmod moves when the homepage text changes. */
async function settingsUpdatedAt(): Promise<Date | null> {
  if (!isDbConfigured) return null;
  try {
    const pool = await db();
    const { rows } = await pool.query<{ t: Date | null }>("select max(updated_at) as t from site_settings");
    return rows[0]?.t ?? null;
  } catch {
    return null;
  }
}

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const edited = await settingsUpdatedAt();
  const home = new Date(HOME_UPDATED);
  const homeLast = edited && edited > home ? edited : home;
  const entry = (paths: { ar: string; en: string }, lastModified: Date) =>
    (["ar", "en"] as const).map((l) => ({
      url: `${SITE_URL}${paths[l]}`,
      lastModified,
      alternates: { languages: { ar: `${SITE_URL}${paths.ar}`, en: `${SITE_URL}${paths.en}`, "x-default": `${SITE_URL}${paths.ar}` } },
    }));
  return [
    ...entry({ ar: homePath("ar"), en: homePath("en") }, homeLast),
    ...INNER_PATHS.flatMap((p) => entry({ ar: to("ar", p), en: to("en", p) }, new Date(INNER_UPDATED))),
    ...entry({ ar: privacyPath("ar"), en: privacyPath("en") }, new Date(PRIVACY_UPDATED)),
  ];
}
