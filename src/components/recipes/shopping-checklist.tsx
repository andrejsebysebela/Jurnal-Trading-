"use client";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/config";
import type { ShoppingItem } from "@/lib/recipes";
import { cn } from "@/lib/utils/cn";
import { toggleShoppingItem } from "@/server/actions/recipes";

export function ShoppingChecklist({ day, items, checked }: { day: string; items: ShoppingItem[]; checked: string[] }) {
  const { t, f } = useI18n();
  const P = t.recipes.plan;
  const [, start] = useTransition();
  const [done, toggle] = useOptimistic(new Set(checked), (s: Set<string>, { key, on }: { key: string; on: boolean }) => {
    const n = new Set(s);
    if (on) n.add(key); else n.delete(key);
    return n;
  });
  const amount = (i: ShoppingItem) =>
    i.quantity ? `${f.num(i.quantity, 3)}${i.unit ? ` ${i.unit}` : ""}${i.partial ? ` ${P.plusToTaste}` : ""}` : (i.unit ? `${i.unit} · ${P.toTaste}` : P.toTaste);
  const bought = items.filter((i) => done.has(i.key)).length;

  return (
    <div>
      <p className="mb-3 text-xs text-fg-2" aria-live="polite">{fill(P.bought, { done: bought, total: items.length })}</p>
      <ul className="divide-y divide-line/60">
        {items.map((i) => {
          const on = done.has(i.key);
          return (
            <li key={i.key}>
              <label className="flex cursor-pointer items-start gap-3 py-2.5">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[#FF8A2A]" checked={on}
                  onChange={(e) => {
                    const next = e.target.checked;
                    start(async () => {
                      toggle({ key: i.key, on: next });
                      const r = await toggleShoppingItem(day, i.key, next);
                      if (!r.ok) toast.error(r.error);
                    });
                  }} />
                <span className="min-w-0 flex-1">
                  <span className={cn("flex justify-between gap-4 text-sm", on && "text-muted line-through")}>
                    <span className="font-medium">{i.name}</span>
                    <span className="num shrink-0">{amount(i)}</span>
                  </span>
                  <span className="block truncate text-xs text-muted">{i.recipes.join(", ")}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
