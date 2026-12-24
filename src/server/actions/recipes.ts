"use server";
import { addDays, format, parseISO } from "date-fns";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/db/session";
import { getI18n } from "@/lib/i18n/server";
import { MEAL_SLOTS, randomPlan, type RecipeCategory } from "@/lib/recipes";
import { daySchema, flattenErrors, recipeSchema } from "@/lib/validation/schemas";
import { fail, type ActionResult } from "./result";

const uuid = z.string().uuid();

export async function saveRecipe(input: unknown): Promise<ActionResult<{ id: string }>> {
  const { t } = await getI18n();
  const p = recipeSchema(t).safeParse(input);
  if (!p.success) return fail(t.common.fixFields, flattenErrors(p.error));
  const { supabase } = await requireUser();
  const { id, sourceUrl, ...rest } = p.data;
  const row = { title: rest.title, category: rest.category, servings: rest.servings ?? null, ingredients: rest.ingredients, steps: rest.steps, source_url: sourceUrl ?? null, note: rest.note ?? null };
  const q = id ? supabase.from("recipes").update(row).eq("id", id) : supabase.from("recipes").insert(row);
  const { data, error } = await q.select("id").single();
  if (error) return fail(error.message);
  revalidatePath("/recipes", "layout");
  revalidatePath("/meal-plan", "layout");
  return { ok: true, data: { id: data.id as string } };
}

export async function deleteRecipe(id: string): Promise<ActionResult> {
  const { t } = await getI18n();
  if (!uuid.safeParse(id).success) return fail(t.common.genericError);
  const { supabase } = await requireUser();
  const { error } = await supabase.from("recipes").delete().eq("id", id); // meal_plan rows cascade
  if (error) return fail(error.message);
  revalidatePath("/recipes", "layout");
  revalidatePath("/meal-plan", "layout");
  return { ok: true };
}

/** Put a recipe in a day's slot, or clear the slot when recipeId is null. */
export async function setMeal(day: string, slot: string, recipeId: string | null): Promise<ActionResult> {
  const { t } = await getI18n();
  if (!daySchema(t).safeParse(day).success || !z.enum(MEAL_SLOTS).safeParse(slot).success || (recipeId !== null && !uuid.safeParse(recipeId).success)) return fail(t.common.genericError);
  const { supabase } = await requireUser();
  const { error } = recipeId
    ? await supabase.from("meal_plan").upsert({ day, slot, recipe_id: recipeId }, { onConflict: "user_id,day,slot" })
    : await supabase.from("meal_plan").delete().eq("day", day).eq("slot", slot);
  if (error) return fail(error.message);
  revalidatePath("/meal-plan", "layout");
  return { ok: true };
}

/** Replace breakfast, lunch and dinner for the 7 days from `monday` with random recipes (desserts are kept). */
export async function randomizeWeek(monday: string): Promise<ActionResult> {
  const { t } = await getI18n();
  if (!daySchema(t).safeParse(monday).success) return fail(t.common.genericError);
  const { supabase } = await requireUser();
  const days = Array.from({ length: 7 }, (_, i) => format(addDays(parseISO(monday), i), "yyyy-MM-dd"));
  const { data: recipes, error: e1 } = await supabase.from("recipes").select("id,category");
  if (e1) return fail(e1.message);
  const plan = randomPlan(days, (recipes ?? []) as { id: string; category: RecipeCategory }[]);
  if (!plan.length) return fail(t.recipes.plan.randomEmpty);
  const { error: e2 } = await supabase.from("meal_plan").delete().gte("day", days[0]).lte("day", days[6]).in("slot", ["breakfast", "lunch", "dinner"]);
  if (e2) return fail(e2.message);
  const { error: e3 } = await supabase.from("meal_plan").insert(plan.map((p) => ({ day: p.day, slot: p.slot, recipe_id: p.recipeId })));
  if (e3) return fail(e3.message);
  revalidatePath("/meal-plan", "layout");
  return { ok: true };
}

export async function toggleShoppingItem(day: string, itemKey: string, checked: boolean): Promise<ActionResult> {
  const { t } = await getI18n();
  if (!daySchema(t).safeParse(day).success || !z.string().min(1).max(300).safeParse(itemKey).success) return fail(t.common.genericError);
  const { supabase } = await requireUser();
  const { error } = checked
    ? await supabase.from("shopping_checks").upsert({ day, item_key: itemKey }, { onConflict: "user_id,day,item_key", ignoreDuplicates: true })
    : await supabase.from("shopping_checks").delete().eq("day", day).eq("item_key", itemKey);
  if (error) return fail(error.message);
  return { ok: true };
}
