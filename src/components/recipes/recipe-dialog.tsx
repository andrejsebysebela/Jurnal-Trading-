"use client";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import type { Recipe } from "@/lib/db/types";
import { useI18n } from "@/lib/i18n/client";
import { RECIPE_CATEGORIES, type RecipeCategory } from "@/lib/recipes";
import { flattenErrors, recipeSchema } from "@/lib/validation/schemas";
import { saveRecipe } from "@/server/actions/recipes";

type Row = { name: string; quantity: string; unit: string };
const blank = (): Row => ({ name: "", quantity: "", unit: "" });

export function RecipeDialog({ recipe, trigger }: { recipe?: Recipe; trigger: React.ReactNode }) {
  const { t } = useI18n();
  const R = t.recipes;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const init = () => ({
    id: recipe?.id ?? "", title: recipe?.title ?? "", category: (recipe?.category ?? "main") as RecipeCategory,
    servings: recipe?.servings ? String(recipe.servings) : "", sourceUrl: recipe?.source_url ?? "", steps: recipe?.steps ?? "", note: recipe?.note ?? "",
    ingredients: recipe?.ingredients.length ? recipe.ingredients.map((i) => ({ name: i.name, quantity: i.quantity ?? "", unit: i.unit ?? "" })) : [blank()],
  });
  const [v, setV] = useState(init);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const setRow = (i: number, patch: Partial<Row>) => setV({ ...v, ingredients: v.ingredients.map((r, j) => (j === i ? { ...r, ...patch } : r)) });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // rows left completely empty are dropped, not reported as errors
    const input = { ...v, ingredients: v.ingredients.filter((r) => r.name.trim() || r.quantity.trim() || r.unit.trim()) };
    const parsed = recipeSchema(t).safeParse(input);
    if (!parsed.success) { setErrors(flattenErrors(parsed.error)); return; }
    start(async () => {
      const r = await saveRecipe(input);
      if (!r.ok) { setErrors(r.fieldErrors ?? {}); toast.error(r.error); return; }
      toast.success(R.saved);
      setOpen(false);
      if (!recipe) router.push(`/recipes/${r.data.id}`);
      router.refresh();
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) { setV(init()); setErrors({}); } }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={recipe ? R.edit : R.add} className="max-w-2xl">
        <form onSubmit={submit} className="grid grid-cols-2 gap-4" noValidate>
          <Field label={R.name} error={errors.title} className="col-span-2">
            <Input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} placeholder={R.namePlaceholder} maxLength={200} aria-invalid={!!errors.title} autoFocus />
          </Field>
          <Field label={R.category} error={errors.category}>
            <Select value={v.category} onChange={(e) => setV({ ...v, category: e.target.value as RecipeCategory })}>
              {RECIPE_CATEGORIES.map((c) => <option key={c} value={c}>{R.categories[c]}</option>)}
            </Select>
          </Field>
          <Field label={`${R.servings} (${t.common.optional})`} error={errors.servings}>
            <Input type="number" min={1} max={100} value={v.servings} onChange={(e) => setV({ ...v, servings: e.target.value })} inputMode="numeric" />
          </Field>
          <Field label={`${R.source} (${t.common.optional})`} error={errors.sourceUrl} className="col-span-2">
            <Input type="url" value={v.sourceUrl} onChange={(e) => setV({ ...v, sourceUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" aria-invalid={!!errors.sourceUrl} />
          </Field>

          <Field label={R.ingredients} group className="col-span-2" error={errors.ingredients}>
            <div className="space-y-2">
              {v.ingredients.map((row, i) => (
                <div key={i}>
                  <div className="grid grid-cols-[minmax(0,1fr)_88px_88px_36px] gap-2">
                    <Input aria-label={`${R.ingredient} ${i + 1}`} value={row.name} onChange={(e) => setRow(i, { name: e.target.value })} placeholder={R.ingredient} maxLength={200} aria-invalid={!!errors[`ingredients.${i}.name`]} />
                    <Input aria-label={`${R.quantity} ${i + 1}`} value={row.quantity} onChange={(e) => setRow(i, { quantity: e.target.value })} placeholder={R.quantity} inputMode="decimal" aria-invalid={!!errors[`ingredients.${i}.quantity`]} />
                    <Input aria-label={`${R.unit} ${i + 1}`} value={row.unit} onChange={(e) => setRow(i, { unit: e.target.value })} placeholder={R.unitPlaceholder} maxLength={20} />
                    <Button type="button" variant="ghost" size="icon" aria-label={R.removeIngredient} onClick={() => setV({ ...v, ingredients: v.ingredients.length > 1 ? v.ingredients.filter((_, j) => j !== i) : [blank()] })}><Trash2 /></Button>
                  </div>
                  {(errors[`ingredients.${i}.name`] || errors[`ingredients.${i}.quantity`]) && <p className="mt-1 text-xs text-loss" role="alert">{errors[`ingredients.${i}.name`] ?? errors[`ingredients.${i}.quantity`]}</p>}
                </div>
              ))}
              <Button type="button" variant="secondary" size="sm" onClick={() => setV({ ...v, ingredients: [...v.ingredients, blank()] })} disabled={v.ingredients.length >= 60}><Plus />{R.addIngredient}</Button>
            </div>
          </Field>

          <Field label={R.steps} error={errors.steps} className="col-span-2">
            <Textarea value={v.steps} onChange={(e) => setV({ ...v, steps: e.target.value })} placeholder={R.stepsPlaceholder} rows={6} maxLength={20000} />
          </Field>
          <Field label={`${R.note} (${t.common.optional})`} error={errors.note} className="col-span-2">
            <Input value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} maxLength={2000} />
          </Field>
          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t.common.cancel}</Button>
            <Button type="submit" variant="primary" disabled={pending}>{pending ? t.common.saving : t.common.save}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
