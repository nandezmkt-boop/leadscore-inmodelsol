"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/firebase";
import type { LeadStatus } from "@/types/lead";

const VALID_STATUSES: readonly LeadStatus[] = [
  "new",
  "contacted",
  "in_progress",
  "closed_won",
  "closed_lost",
];

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export async function deleteLead(id: string): Promise<ActionResult> {
  if (!id || typeof id !== "string") {
    return { ok: false, error: "ID inválido" };
  }
  try {
    const db = getDb();
    await db.collection("leads").doc(id).delete();
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error desconocido";
    console.error("[deleteLead]", msg);
    return { ok: false, error: msg };
  }
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus,
): Promise<ActionResult> {
  if (!id || typeof id !== "string") {
    return { ok: false, error: "ID inválido" };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { ok: false, error: "Estado inválido" };
  }
  try {
    const db = getDb();
    const update: { status: LeadStatus; contactedAt?: Date } = { status };
    if (status === "contacted") {
      update.contactedAt = new Date();
    }
    await db.collection("leads").doc(id).update(update);
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error desconocido";
    console.error("[updateLeadStatus]", msg);
    return { ok: false, error: msg };
  }
}
