import fs from "node:fs";
import path from "node:path";
import { pageText, type ContentKey } from "./content";
import type { Lang } from "./localize";
import { getSettings, type Settings } from "./settings";

const html = fs.readFileSync(path.join(process.cwd(), "app", "body.html"), "utf8");

/** The admin-editable headings and texts in one language, the overrides in `settings` applied. */
export const siteTextFrom = (settings: Settings, lang: Lang): Record<ContentKey, string> => pageText(html, settings, lang);

export const siteText = async (lang: Lang) => siteTextFrom(await getSettings(), lang);
