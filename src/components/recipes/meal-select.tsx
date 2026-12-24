"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Select } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/client";
import { RECIPE_CATEGORIES, type MealSlot, type RecipeCategory } from "@/lib/recipes";
import { setMeal } from "@/server/actions/recipes";

export function MealSelect({ day, slot, value, recipes, label }: { day: string; slot: MealSlot; value: string | null; recipes: { id: string; title: string; category: RecipeCategory }[]; label: string }) {
  const { t } = useI18n();
  const R = t.recipes;
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Select aria-label={label} value={value ?? ""} disabled={pending} className="h-8 text-xs"
      onChange={(e) => {
        const id = e.target.value || null;
        start(async () => {
          const r = await setMeal(day, slot, id);
          if (!r.ok) { toast.error(r.error); return; }
          toast.success(id ? R.plan.planned : R.plan.cleared);
          router.refresh();
        });
      }}>
      <option value="">{R.plan.none}</option>
      {RECIPE_CATEGORIES.map((c) => {
        const list = recipes.filter((r) => r.category === c);
        return list.length ? <optgroup key={c} label={R.categories[c]}>{list.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</optgroup> : null;
      })}
    </Select>
  );
}
