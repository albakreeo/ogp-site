import fs from "node:fs";
import path from "node:path";
import { pageText, type ContentKey } from "./content";
import type { Lang } from "./localize";
import { getSettings } from "./settings";

const html = fs.readFileSync(path.join(process.cwd(), "app", "body.html"), "utf8");

/** The admin-editable headings and texts in one language, overrides applied. */
export const siteText = async (lang: Lang): Promise<Record<ContentKey, string>> => pageText(html, await getSettings(), lang);
