import { startOfWeek, format, parseISO } from "date-fns";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShoppingChecklist } from "@/components/recipes/shopping-checklist";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listMealPlan, listRecipes, listShoppingChecks } from "@/lib/db/queries";
import { requireUser } from "@/lib/db/session";
import { fill } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { MEAL_SLOTS, shoppingList } from "@/lib/recipes";
import { daySchema } from "@/lib/validation/schemas";

export default async function MealDayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const { t, f } = await getI18n();
  if (!daySchema(t).safeParse(date).success) notFound();
  const { supabase } = await requireUser();
  const R = t.recipes;
  const P = R.plan;
  const [recipes, plan, checked] = await Promise.all([listRecipes(supabase), listMealPlan(supabase, date, date), listShoppingChecks(supabase, date)]);
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const meals = MEAL_SLOTS.flatMap((slot) => plan.filter((p) => p.slot === slot).map((p) => ({ slot, recipe: byId.get(p.recipe_id) }))).filter((m) => m.recipe);
  const items = shoppingList(meals.map((m) => m.recipe!));
  const title = f.date(`${date}T12:00:00Z`, "UTC", f.locale === "sk" ? "EEEE d. MMMM yyyy" : "EEEE d MMMM yyyy");
  const week = format(startOfWeek(parseISO(date), { weekStartsOn: 1 }), "yyyy-MM-dd");

  return (
    <>
      <Link href={`/meal-plan?week=${week}`} className="mb-3 inline-flex items-center gap-1.5 text-sm text-fg-2 hover:text-fg"><ArrowLeft className="size-4" />{P.back}</Link>
      <PageHeader title={fill(P.shoppingTitle, { day: title })} />
      {!meals.length ? <Card className="p-5"><p className="text-sm text-muted">{P.shoppingEmpty}</p></Card> : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <Card>
            <CardHeader><CardTitle>{P.meals}</CardTitle></CardHeader>
            <CardContent><ul className="space-y-2 text-sm">
              {meals.map((m) => (
                <li key={m.slot} className="flex items-baseline gap-3">
                  <span className="w-20 shrink-0 text-[11px] font-medium uppercase tracking-wider text-muted">{R.slots[m.slot]}</span>
                  <Link href={`/recipes/${m.recipe!.id}`} className="font-medium hover:text-gold">{m.recipe!.title}</Link>
                </li>
              ))}
            </ul></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>{P.shopping}</CardTitle></CardHeader>
            <CardContent>{items.length ? <ShoppingChecklist day={date} items={items} checked={checked} /> : <p className="text-sm text-muted">{R.noIngredients}</p>}</CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
