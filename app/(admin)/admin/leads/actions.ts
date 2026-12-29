"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { assertAdmin } from "@/lib/admin-auth";
import { LEAD_STATUSES, deleteLead, updateLead, type LeadStatus } from "@/lib/leads-store";

const UUID = /^[0-9a-f-]{36}$/i;

/** The fields of the edit form, as text. */
export type LeadEdit = { status: string; tags: string; note: string };
export type SaveLeadResult = { ok: true; values: LeadEdit } | { ok: false; error: string };

/** Returns what was stored, so the card shows it; errors are returned because a thrown message is hidden in production. */
export async function updateLeadAction(formData: FormData): Promise<SaveLeadResult> {
  assertAdmin((await headers()).get("authorization"));
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "");
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim().toLowerCase().slice(0, 30))
    .filter(Boolean)
    .slice(0, 10);

  if (!UUID.test(id)) return { ok: false, error: "Invalid lead id." };
  if (!LEAD_STATUSES.includes(status as LeadStatus)) return { ok: false, error: "Invalid status." };
  if (note.length > 1000) return { ok: false, error: "Note is too long (max 1000 characters)." };

  const unique = [...new Set(tags)];
  let found: boolean;
  try {
    found = await updateLead(id, status as LeadStatus, note, unique);
  } catch (err) {
    console.error("Could not save the lead", err);
    return { ok: false, error: "Could not save. Try again." };
  }
  // no revalidation here: it would remove the card together with the message and what was typed
  if (!found) return { ok: false, error: "This lead was deleted." };
  revalidatePath("/admin/leads");
  return { ok: true, values: { status, tags: unique.join(", "), note: note.trim() } };
}

export async function deleteLeadAction(formData: FormData): Promise<void> {
  assertAdmin((await headers()).get("authorization"));
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) throw new Error("Invalid lead id.");
  await deleteLead(id);
  revalidatePath("/admin/leads");
}
