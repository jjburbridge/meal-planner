import { RecipeBody } from "@/components/recipe-body";
import type { MealPreview } from "@/lib/sanity/types";

function recipeIsUrl(meal: MealPreview): boolean {
  if (meal.recipeFormat === "url") return true;
  const hasUrl = Boolean(meal.recipeUrl?.trim());
  const hasBlocks = Boolean(meal.recipe && meal.recipe.length > 0);
  return hasUrl && !hasBlocks;
}

export function MealRecipeSection({ meal }: { meal: MealPreview }) {
  const url = meal.recipeUrl?.trim();
  const useUrl = recipeIsUrl(meal);

  if (useUrl) {
    if (!url) {
      return <p className="text-sm text-zinc-500">No recipe URL set yet.</p>;
    }
    return (
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
        >
          Open recipe
        </a>
        <span className="max-w-full truncate text-xs text-zinc-500" title={url}>
          {url}
        </span>
      </div>
    );
  }

  if (meal.recipe && meal.recipe.length > 0) {
    return <RecipeBody value={meal.recipe} />;
  }

  return <p className="text-sm text-zinc-500">No recipe yet.</p>;
}
