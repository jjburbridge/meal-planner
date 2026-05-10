"use client";

import { format, startOfWeek } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addShoppingItemsAction } from "@/app/actions/planner-actions";
import type { Ingredient } from "@/lib/sanity/types";

type Props = {
  mealId: string;
  mealTitle: string;
  ingredients: Ingredient[];
  canEdit: boolean;
};

export function MealIngredientActions({ mealId, mealTitle, ingredients, canEdit }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");

  function addOne(ing: Ingredient) {
    const name = ing.name?.trim();
    if (!canEdit || !name) return;
    setMessage(null);
    startTransition(async () => {
      const res = await addShoppingItemsAction(weekStart, [
        {
          name,
          amount: ing.amount,
          unit: ing.unit,
          mealId,
          mealTitle,
        },
      ]);
      setMessage(res.ok ? "Added to this week’s list." : res.error);
      if (res.ok) router.refresh();
    });
  }

  function addAll() {
    if (!canEdit) return;
    setMessage(null);
    const rows =
      ingredients
        ?.filter((i) => i.name?.trim())
        .map((i) => ({
          name: i.name!.trim(),
          amount: i.amount,
          unit: i.unit,
          mealId,
          mealTitle,
        })) ?? [];
    if (!rows.length) return;
    startTransition(async () => {
      const res = await addShoppingItemsAction(weekStart, rows);
      setMessage(res.ok ? `Added ${rows.length} ingredient(s) to this week’s list.` : res.error);
      if (res.ok) router.refresh();
    });
  }

  if (!ingredients?.length) return null;

  return (
    <div className="space-y-3">
      <p className="text-xs text-zinc-500">
        Adds to this week’s list (week starting Monday).{" "}
        <Link href="/shopping" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
          Open shopping list
        </Link>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Ingredients
        </h2>
        {canEdit && (
          <button
            type="button"
            onClick={addAll}
            disabled={pending}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {pending ? "Adding…" : "Add all to shopping list"}
          </button>
        )}
      </div>
      {!canEdit && (
        <p className="text-xs text-zinc-500">
          Set <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">SANITY_API_WRITE_TOKEN</code>{" "}
          to add ingredients to your weekly list from here.
        </p>
      )}
      {message && (
        <p className="text-sm text-emerald-700 dark:text-emerald-400" role="status">
          {message}
        </p>
      )}
      <ul className="space-y-2 text-sm">
        {ingredients.map((ing, i) => (
          <li
            key={ing._key ?? `${ing.name}-${i}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800"
          >
            <div className="min-w-0">
              <span className="font-medium text-zinc-900 dark:text-zinc-50">{ing.name}</span>
              {(ing.amount || ing.unit) && (
                <span className="ml-2 text-zinc-600 dark:text-zinc-400">
                  {[ing.amount, ing.unit].filter(Boolean).join(" ")}
                </span>
              )}
            </div>
            {canEdit && ing.name?.trim() && (
              <button
                type="button"
                onClick={() => addOne(ing)}
                disabled={pending}
                className="shrink-0 text-xs font-medium text-emerald-700 hover:underline disabled:opacity-50 dark:text-emerald-400"
              >
                Add to list
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
