import { D } from "@/lib/engine";

export const RECIPE_CATEGORIES = ["breakfast", "soup", "main", "dinner", "dessert", "snack"] as const;
export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];
export const MEAL_SLOTS = ["breakfast", "lunch", "dinner", "dessert"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

export interface Ingredient { name: string; quantity: string | null; unit: string | null }
export interface ShoppingItem { key: string; name: string; unit: string | null; quantity: string | null; partial: boolean; recipes: string[] }

/** Stable key for one shopping line: same name + unit (case/space-insensitive) are summed together. */
export const itemKey = (name: string, unit: string | null) => `${name.trim().toLowerCase().replace(/\s+/g, " ")}|${(unit ?? "").trim().toLowerCase()}`;

/**
 * Everything to buy for the given recipes (one entry per planned meal, so a recipe planned twice counts twice).
 * Quantities are summed with decimal math; `partial` marks a line where some recipes gave no quantity ("to taste").
 */
export function shoppingList(recipes: { title: string; ingredients: Ingredient[] }[]): ShoppingItem[] {
  const map = new Map<string, { name: string; unit: string | null; sum: InstanceType<typeof D> | null; partial: boolean; recipes: Set<string> }>();
  for (const r of recipes) for (const ing of r.ingredients) {
    if (!ing.name.trim()) continue;
    const key = itemKey(ing.name, ing.unit);
    const e = map.get(key) ?? { name: ing.name.trim(), unit: ing.unit?.trim() || null, sum: null, partial: false, recipes: new Set<string>() };
    if (ing.quantity) e.sum = (e.sum ?? new D(0)).plus(ing.quantity);
    else e.partial = true;
    e.recipes.add(r.title);
    map.set(key, e);
  }
  return [...map.entries()]
    .map(([key, e]) => ({ key, name: e.name, unit: e.unit, quantity: e.sum ? e.sum.toString() : null, partial: e.partial && e.sum !== null, recipes: [...e.recipes] }))
    .sort((a, b) => a.name.localeCompare(b.name, "sk"));
}

/** Which recipe categories can fill each slot, in order of preference. */
const SLOT_SOURCES: Record<Exclude<MealSlot, "dessert">, RecipeCategory[]> = {
  breakfast: ["breakfast"],
  lunch: ["main", "soup"],
  dinner: ["dinner", "main"],
};

/**
 * Random plan for the given days: breakfast, lunch and dinner each from a fitting category.
 * Each slot draws from a shuffled pool and only repeats a recipe once the pool is used up. `rng` returns [0, 1).
 */
export function randomPlan(days: string[], recipes: { id: string; category: RecipeCategory }[], rng: () => number = Math.random) {
  const out: { day: string; slot: MealSlot; recipeId: string }[] = [];
  for (const [slot, cats] of Object.entries(SLOT_SOURCES) as [MealSlot, RecipeCategory[]][]) {
    const pool = recipes.filter((r) => r.category === cats.find((c) => recipes.some((x) => x.category === c)));
    if (!pool.length) continue;
    let bag: string[] = [];
    for (const day of days) {
      if (!bag.length) {
        bag = pool.map((r) => r.id);
        for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      }
      out.push({ day, slot, recipeId: bag.pop()! });
    }
  }
  return out;
}
