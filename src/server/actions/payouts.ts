"use server";
import { formatInTimeZone } from "date-fns-tz";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/db/session";
import { getI18n } from "@/lib/i18n/server";
import { flattenErrors, payoutSchema } from "@/lib/validation/schemas";
import { fail, type ActionResult } from "./result";

export async function savePayout(input: unknown): Promise<ActionResult> {
  const { t } = await getI18n();
  const { supabase, profile } = await requireUser();
  const p = payoutSchema(t, formatInTimeZone(new Date(), profile.timezone, "yyyy-MM-dd")).safeParse(input);
  if (!p.success) return fail(t.common.fixFields, flattenErrors(p.error));
  const { error } = await supabase.from("payouts").insert({ account_id: p.data.accountId, amount: p.data.amount, paid_on: p.data.paidOn, note: p.data.note ?? null });
  // composite FK rejects accounts that are not the user's
  if (error) return fail(error.code === "23503" ? t.certificates.errors.account : error.message, error.code === "23503" ? { accountId: t.certificates.errors.account } : undefined);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deletePayout(id: string): Promise<ActionResult> {
  const { t } = await getI18n();
  if (!z.string().uuid().safeParse(id).success) return fail(t.common.genericError);
  const { supabase } = await requireUser();
  const { error } = await supabase.from("payouts").delete().eq("id", id);
  if (error) return fail(error.message);
  revalidatePath("/", "layout");
  return { ok: true };
}
