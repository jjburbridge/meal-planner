import Link from "next/link";
import { notFound } from "next/navigation";
import { MealIngredientActions } from "@/components/meal-ingredient-actions";
import { MealRecipeSection } from "@/components/meal-recipe-section";
import { getSanityClient, hasSanityConfig } from "@/lib/sanity/client";
import { freezerByIdForMealQuery, mealBySlugQuery } from "@/lib/sanity/queries";
import { hasSanityWriteToken } from "@/lib/sanity/write-client";
import type { MealPreview } from "@/lib/sanity/types";

type FreezerCounts = {
  _id: string;
  quantityAdults?: number;
  quantityKids?: number;
};

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ freezer?: string }>;
};

export default async function MealPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { freezer: freezerParam } = await searchParams;
  if (!hasSanityConfig()) notFound();

  const client = getSanityClient();
  const meal = await client.fetch<MealPreview | null>(mealBySlugQuery, { slug });

  if (!meal?.title) notFound();

  const canEdit = hasSanityWriteToken();

  let freezerContext: FreezerCounts | null = null;
  if (freezerParam?.trim()) {
    freezerContext = await client.fetch<FreezerCounts | null>(freezerByIdForMealQuery, {
      freezerId: freezerParam.trim(),
      mealId: meal._id,
    });
  }

  const isFreezerView = Boolean(freezerContext);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-10">
      <Link
        href="/"
        className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        ← Back to calendar
      </Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{meal.title}</h1>
        {isFreezerView ? (
          <p className="text-sm font-medium text-sky-700 dark:text-sky-400">
            From the freezer — heat and serve. Ingredients and recipe are hidden unless you open
            the full meal view.
          </p>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Reusable meal — assign it to any day in Sanity.
          </p>
        )}
      </header>

      {isFreezerView && freezerContext ? (
        <section
          className="rounded-2xl border-2 border-sky-200 bg-sky-50 px-6 py-6 dark:border-sky-800 dark:bg-sky-950/50"
          aria-labelledby="freezer-stock-heading"
        >
          <h2 id="freezer-stock-heading" className="sr-only">
            Freezer stock
          </h2>
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300">
            On hand
          </p>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="rounded-xl bg-white px-4 py-5 shadow-sm dark:bg-zinc-900">
              <p className="text-3xl font-bold tabular-nums text-sky-700 dark:text-sky-400">
                {freezerContext.quantityAdults ?? 0}
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">Adults</p>
            </div>
            <div className="rounded-xl bg-white px-4 py-5 shadow-sm dark:bg-zinc-900">
              <p className="text-3xl font-bold tabular-nums text-sky-700 dark:text-sky-400">
                {freezerContext.quantityKids ?? 0}
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">Kids</p>
            </div>
          </div>
          <p className="mt-5 text-center">
            <Link
              href={`/meals/${encodeURIComponent(slug)}`}
              className="text-sm font-medium text-sky-800 underline decoration-sky-300 underline-offset-2 hover:text-sky-950 dark:text-sky-300 dark:hover:text-sky-100"
            >
              View ingredients & full recipe
            </Link>
          </p>
        </section>
      ) : (
        <>
          {meal.ingredients && meal.ingredients.length > 0 ? (
            <MealIngredientActions
              mealId={meal._id}
              mealTitle={meal.title}
              ingredients={meal.ingredients}
              canEdit={canEdit}
            />
          ) : (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Ingredients
              </h2>
              <p className="text-sm text-zinc-500">No ingredients listed yet.</p>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Recipe
            </h2>
            <MealRecipeSection meal={meal} />
          </section>
        </>
      )}
    </main>
  );
}
