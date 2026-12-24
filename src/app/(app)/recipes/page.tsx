import { ChefHat, Link2, Plus } from "lucide-react";
import Link from "next/link";
import { RecipeDialog } from "@/components/recipes/recipe-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { listRecipes } from "@/lib/db/queries";
import { requireUser } from "@/lib/db/session";
import { getI18n } from "@/lib/i18n/server";
import { RECIPE_CATEGORIES, type RecipeCategory } from "@/lib/recipes";
import { cn } from "@/lib/utils/cn";

export async function generateMetadata() {
  return { title: (await getI18n()).t.recipes.title };
}

const chip = "rounded-full border px-3 py-1 text-xs font-medium transition-colors";

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { supabase } = await requireUser();
  const { t } = await getI18n();
  const R = t.recipes;
  const { c } = await searchParams;
  const active = RECIPE_CATEGORIES.includes(c as RecipeCategory) ? (c as RecipeCategory) : null;
  const recipes = await listRecipes(supabase);
  const shown = active ? recipes.filter((r) => r.category === active) : recipes;
  const add = <Button variant="primary"><Plus />{R.add}</Button>;

  return (
    <>
      <PageHeader title={R.title} description={R.subtitle} actions={<RecipeDialog trigger={add} />} />
      {!recipes.length ? <EmptyState icon={ChefHat} title={R.empty} description={R.emptyBody} action={<RecipeDialog trigger={add} />} /> : (
        <>
          <nav className="mb-5 flex flex-wrap gap-2" aria-label={R.category}>
            <Link href="/recipes" className={cn(chip, !active ? "border-gold/60 bg-gold/10 text-gold" : "border-line text-fg-2 hover:text-fg")} aria-current={!active ? "page" : undefined}>{R.all} · {recipes.length}</Link>
            {RECIPE_CATEGORIES.map((cat) => {
              const n = recipes.filter((r) => r.category === cat).length;
              return n ? <Link key={cat} href={`/recipes?c=${cat}`} className={cn(chip, active === cat ? "border-gold/60 bg-gold/10 text-gold" : "border-line text-fg-2 hover:text-fg")} aria-current={active === cat ? "page" : undefined}>{R.categories[cat]} · {n}</Link> : null;
            })}
          </nav>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((r) => (
              <Link key={r.id} href={`/recipes/${r.id}`} className="group rounded-[var(--radius-card)] border border-line/70 bg-card p-4 transition-colors hover:border-gold/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">{R.categories[r.category]}</p>
                <p className="mt-1 truncate font-semibold group-hover:text-gold">{r.title}</p>
                <p className="mt-2 flex items-center gap-2 text-xs text-fg-2">
                  {r.ingredients.length} × {R.ingredients.toLowerCase()}
                  {r.source_url && <Link2 className="size-3.5 text-muted" aria-label={R.source} />}
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
