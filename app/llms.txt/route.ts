import { LLMS_KEY, llmsBlogSection, servedLlms, type LlmsBlogPage } from "@/lib/files";
import { servedFile, textResponse } from "@/lib/files-store";
import { getSiteData } from "@/lib/pages/data";
import { allEffective } from "@/lib/pages/registry";
import type { Effective } from "@/lib/pages/types";
import { SITE_URL } from "@/lib/seo";

// The text edited in /admin/files (without an edit, the default from lib/files.ts), then the Blog section generated
// from the live blog. Saving a file or a post refreshes it at once (revalidatePublic); ten minutes, like the blog,
// so a scheduled post is listed soon after its time.
export const revalidate = 600;

const BLOG_TYPES = new Set(["blog", "category", "article"]);
const link = (e: Effective | null) => e && ({ url: e.url, title: e.h1, indexable: !e.noindex && e.canonicalSelf });

export async function GET() {
  const [text, data] = await Promise.all([servedFile(LLMS_KEY), getSiteData()]);
  const pages = allEffective(data)
    .filter((p) => BLOG_TYPES.has(p.type))
    .map((p) => ({ type: p.type, ar: link(p.ar), en: link(p.en) }) as LlmsBlogPage);
  return textResponse(servedLlms(text, llmsBlogSection(pages, SITE_URL)));
}
