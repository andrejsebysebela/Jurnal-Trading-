import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { ChevronLeft, ChevronRight, Shuffle, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { MealSelect } from "@/components/recipes/meal-select";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listMealPlan, listRecipes } from "@/lib/db/queries";
import { requireUser } from "@/lib/db/session";
import { getI18n } from "@/lib/i18n/server";
import { MEAL_SLOTS } from "@/lib/recipes";
import { cn } from "@/lib/utils/cn";
import { randomizeWeek } from "@/server/actions/recipes";

export async function generateMetadata() {
  return { title: (await getI18n()).t.recipes.plan.title };
}

export default async function MealPlanPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const { supabase, profile } = await requireUser();
  const { t, f } = await getI18n();
  const R = t.recipes;
  const P = R.plan;
  const today = formatInTimeZone(new Date(), profile.timezone, "yyyy-MM-dd");
  const { week } = await searchParams;
  const base = week && /^\d{4}-\d{2}-\d{2}$/.test(week) && !Number.isNaN(parseISO(week).getTime()) ? week : today;
  const monday = startOfWeek(parseISO(base), { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => format(addDays(monday, i), "yyyy-MM-dd"));
  const [recipes, plan] = await Promise.all([listRecipes(supabase), listMealPlan(supabase, days[0], days[6])]);
  const options = recipes.map((r) => ({ id: r.id, title: r.title, category: r.category }));
  const at = (day: string, slot: string) => plan.find((p) => p.day === day && p.slot === slot)?.recipe_id ?? null;
  const label = (d: string) => f.date(`${d}T12:00:00Z`, "UTC", f.locale === "sk" ? "EEEE d. M." : "EEEE d MMM");
  const range = `${f.date(`${days[0]}T12:00:00Z`, "UTC", "d. M.")} – ${f.date(`${days[6]}T12:00:00Z`, "UTC", "d. M. yyyy")}`;
  const weekHref = (d: Date) => `/meal-plan?week=${format(d, "yyyy-MM-dd")}`;

  return (
    <>
      <PageHeader
        title={P.title}
        description={P.subtitle}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="secondary" size="icon" aria-label={P.prevWeek}><Link href={weekHref(addDays(monday, -7))}><ChevronLeft /></Link></Button>
            <span className="num min-w-36 text-center text-sm font-semibold">{range}</span>
            <Button asChild variant="secondary" size="icon" aria-label={P.nextWeek}><Link href={weekHref(addDays(monday, 7))}><ChevronRight /></Link></Button>
            <Button asChild variant="ghost" size="sm"><Link href="/meal-plan">{P.thisWeek}</Link></Button>
            <ConfirmButton variant="primary" action={randomizeWeek.bind(null, days[0])} title={P.randomTitle} description={P.randomBody} confirmLabel={P.random} success={P.randomDone} tone="primary"><Shuffle />{P.random}</ConfirmButton>
          </div>
        }
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {days.map((d) => {
          const count = plan.filter((p) => p.day === d).length;
          return (
            <Card key={d} className={cn("p-4", d === today && "ring-1 ring-gold/60")}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold capitalize">{label(d)}</p>
                <Button asChild variant="ghost" size="sm" className="shrink-0 text-xs"><Link href={`/meal-plan/${d}`} aria-label={`${P.shopping} – ${label(d)}`}><ShoppingCart />{count}</Link></Button>
              </div>
              <div className="space-y-2">
                {MEAL_SLOTS.map((slot) => (
                  <div key={slot} className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-muted">{R.slots[slot]}</span>
                    <MealSelect day={d} slot={slot} value={at(d, slot)} recipes={options} label={`${R.slots[slot]} – ${label(d)}`} />
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
