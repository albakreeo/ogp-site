"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { assertAdmin } from "@/lib/admin-auth";
import { livePublicPaths } from "@/lib/pages/registry";
import { addRedirect, deleteRedirect, loadSiteData } from "@/lib/pages/store";

/** `added` counts successful saves, so the form knows when to clear itself. */
export type AddState = { added: number; message?: string; error?: string };

export async function addRedirectAction(prev: AddState, fd: FormData): Promise<AddState> {
  assertAdmin((await headers()).get("authorization"));
  try {
    const res = await addRedirect(String(fd.get("from") ?? ""), String(fd.get("to") ?? ""), livePublicPaths(await loadSiteData()));
    if (!res.ok) return { added: prev.added, error: res.error };
    revalidatePath("/admin/redirects");
    return { added: prev.added + 1, message: `Saved: ${res.from} → ${res.to}` };
  } catch (err) {
    console.error("adding a redirect failed", err);
    return { added: prev.added, error: "Not saved: the database did not answer. Try again." };
  }
}

export async function deleteRedirectAction(fd: FormData): Promise<void> {
  assertAdmin((await headers()).get("authorization"));
  const id = Number(fd.get("id"));
  if (Number.isSafeInteger(id) && id > 0) await deleteRedirect(id);
  revalidatePath("/admin/redirects");
}
