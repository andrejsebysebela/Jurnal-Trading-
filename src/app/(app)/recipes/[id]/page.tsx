import { ArrowLeft, ExternalLink, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecipeDialog } from "@/components/recipes/recipe-dialog";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRecipe } from "@/lib/db/queries";
import { requireUser } from "@/lib/db/session";
import { fill } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { deleteRecipe } from "@/server/actions/recipes";

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireUser();
  const { t, f } = await getI18n();
  const R = t.recipes;
  const recipe = await getRecipe(supabase, id);
  if (!recipe) notFound();
  const steps = recipe.steps.split("\n").map((s) => s.trim()).filter(Boolean);

  return (
    <>
      <Link href="/recipes" className="mb-3 inline-flex items-center gap-1.5 text-sm text-fg-2 hover:text-fg"><ArrowLeft className="size-4" />{R.back}</Link>
      <PageHeader
        title={recipe.title}
        description={[R.categories[recipe.category], recipe.servings ? fill(R.servingsN, { n: recipe.servings }) : null].filter(Boolean).join(" · ")}
        actions={
          <div className="flex flex-wrap gap-2">
            {recipe.source_url && <Button asChild variant="secondary"><a href={recipe.source_url} target="_blank" rel="noopener noreferrer nofollow"><ExternalLink />{R.openSource}</a></Button>}
            <RecipeDialog recipe={recipe} trigger={<Button variant="secondary"><Pencil />{t.common.edit}</Button>} />
            <ConfirmButton variant="ghost" action={deleteRecipe.bind(null, recipe.id)} title={R.delete} description={R.deleteBody} success={R.deleted} redirectTo="/recipes" aria-label={R.delete}><Trash2 /></ConfirmButton>
          </div>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Card>
          <CardHeader><CardTitle>{R.ingredients}</CardTitle></CardHeader>
          <CardContent>{recipe.ingredients.length ? (
            <ul className="divide-y divide-line/60 text-sm">
              {recipe.ingredients.map((i, n) => (
                <li key={n} className="flex justify-between gap-4 py-2">
                  <span>{i.name}</span>
                  <span className="num shrink-0 text-fg-2">{i.quantity ? `${f.num(i.quantity, 3)} ${i.unit ?? ""}`.trim() : (i.unit ?? R.plan.toTaste)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">{R.noIngredients}</p>}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{R.stepsTitle}</CardTitle></CardHeader>
          <CardContent>{steps.length ? (
            <ol className="space-y-3 text-sm leading-relaxed">
              {steps.map((s, n) => (
                <li key={n} className="flex gap-3"><span className="num flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">{n + 1}</span><span className="pt-0.5">{s}</span></li>
              ))}
            </ol>
          ) : <p className="text-sm text-muted">{R.noSteps}</p>}
          {recipe.note && <p className="mt-4 border-t border-line/60 pt-3 text-sm text-fg-2">{recipe.note}</p>}</CardContent>
        </Card>
      </div>
    </>
  );
}
