"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { assertAdmin } from "@/lib/admin-auth";
import { LLMS_KEY, ROBOTS_KEY, checkLlms, checkRobots } from "@/lib/files";
import { defaultFile, writeFile } from "@/lib/files-store";
import { SITEMAP_EXCLUDE_KEY, excludedTypes } from "@/lib/pages/rules";
import { SITE_URL } from "@/lib/seo";
import { saveSettings } from "@/lib/settings";

export type FileState = {
  status: "idle" | "saved" | "reset" | "error" | "confirm";
  message?: string;
  errors?: string[];
  notes?: string[];
  /** The text now stored (or the default after a reset). */
  text?: string;
  /** Whether a custom text is stored now. */
  custom?: boolean;
  /** Bumped by every save and reset, so the text box starts again from what is stored. */
  rev: number;
};

export type RulesState = { status: "idle" | "saved" | "error"; message?: string; rev: number };

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const DB_DOWN = "Not saved: the database did not answer. Try again.";

/** Both files and this screen, after any save: the next request to /robots.txt or /llms.txt gets the new text. */
function refresh() {
  revalidatePath("/robots.txt");
  revalidatePath("/llms.txt");
  revalidatePath("/admin/files");
}

/** Save or reset robots.txt or llms.txt. robots.txt that hides the whole site is saved only with `confirm`. */
export async function saveFileAction(prev: FileState, fd: FormData): Promise<FileState> {
  assertAdmin((await headers()).get("authorization"));
  const key = str(fd, "file") === "llms" ? LLMS_KEY : ROBOTS_KEY;
  const name = key === LLMS_KEY ? "llms.txt" : "robots.txt";
  try {
    if (str(fd, "intent") === "reset") {
      await writeFile(key, null);
      refresh();
      return { status: "reset", text: defaultFile(key), custom: false, rev: prev.rev + 1 };
    }
    const raw = str(fd, "text");
    const checked = key === ROBOTS_KEY ? checkRobots(raw, SITE_URL) : { ...checkLlms(raw), blocksAll: false, sitemapAdded: false };
    if (checked.errors.length) return { status: "error", message: `Not saved. Fix ${name}:`, errors: checked.errors, rev: prev.rev };
    if (checked.blocksAll && str(fd, "confirm") !== "1") return { status: "confirm", rev: prev.rev };
    await writeFile(key, checked.text);
    refresh();
    return {
      status: "saved",
      text: checked.text,
      custom: checked.text !== defaultFile(key),
      notes: checked.sitemapAdded ? [`The line “Sitemap: ${SITE_URL}/sitemap.xml” was added back: search engines find the pages through it.`] : [],
      rev: prev.rev + 1,
    };
  } catch (err) {
    console.error(`saving ${name} failed`, err);
    return { status: "error", message: DB_DOWN, rev: prev.rev };
  }
}

/** The page types left out of sitemap.xml. */
export async function saveSitemapRulesAction(prev: RulesState, fd: FormData): Promise<RulesState> {
  assertAdmin((await headers()).get("authorization"));
  const types = excludedTypes({ [SITEMAP_EXCLUDE_KEY]: fd.getAll("exclude").map(String).join(",") });
  try {
    // an empty list removes the setting: every type is listed again
    await saveSettings({ [SITEMAP_EXCLUDE_KEY]: types.join(",") });
  } catch (err) {
    console.error("saving the sitemap rules failed", err);
    return { status: "error", message: DB_DOWN, rev: prev.rev };
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/files");
  revalidatePath("/admin/pages");
  return { status: "saved", rev: prev.rev + 1 };
}
