import { endOfYear, format, startOfYear } from "date-fns";
import { MealPlannerCalendar } from "@/components/meal-planner-calendar";
import { getSanityClient, hasSanityConfig } from "@/lib/sanity/client";
import {
  dayPlansInRangeQuery,
  freezersForPickerQuery,
  mealsForPickerQuery,
} from "@/lib/sanity/queries";
import { hasSanityWriteToken } from "@/lib/sanity/write-client";
import type { DayPlan, SchedulePickerOption } from "@/lib/sanity/types";

type FreezerPickerRow = {
  _id: string;
  quantityAdults?: number;
  quantityKids?: number;
  mealTitle?: string | null;
};

type MealPickerRow = {
  _id: string;
  title?: string | null;
};

export default async function Home() {
  const now = new Date();
  const start = format(startOfYear(now), "yyyy-MM-dd");
  const end = format(endOfYear(now), "yyyy-MM-dd");

  let dayPlans: DayPlan[] = [];
  let pickerOptions: SchedulePickerOption[] = [];
  if (hasSanityConfig()) {
    const client = getSanityClient();
    const [dayPlanData, meals, freezers] = await Promise.all([
      client.fetch<DayPlan[]>(dayPlansInRangeQuery, { start, end }),
      client.fetch<MealPickerRow[]>(mealsForPickerQuery),
      client.fetch<FreezerPickerRow[]>(freezersForPickerQuery),
    ]);
    dayPlans = dayPlanData;
    pickerOptions = [
      ...meals.map((m) => ({
        _id: m._id,
        kind: "meal" as const,
        displayLabel: m.title?.trim() || "Untitled meal",
      })),
      ...freezers.map((f) => {
        const a = f.quantityAdults ?? 0;
        const k = f.quantityKids ?? 0;
        return {
          _id: f._id,
          kind: "freezer" as const,
          displayLabel: `${f.mealTitle?.trim() || "Meal"} (freezer A${a} · K${k})`,
        };
      }),
    ].sort((a, b) =>
      a.displayLabel.localeCompare(b.displayLabel, undefined, { sensitivity: "base" }),
    );
  }

  const canEdit = hasSanityWriteToken();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10">
      <header className="space-y-2">
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          Meal planner
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Your month at a glance</h1>
        <p className="max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Click a day to schedule a meal from your library, or manage content in the Studio. Use{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">Shopping list</span> for
          the week (Monday–Sunday) and add ingredients from any meal page. Day slots can point to
          a <span className="font-medium text-zinc-800 dark:text-zinc-200">meal</span> or a{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">freezer</span> entry.
        </p>
      </header>
      {!hasSanityConfig() && (
        <aside className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          <p className="font-medium">Connect Sanity to load meals</p>
          <p className="mt-1 text-amber-900/90 dark:text-amber-200/90">
            Copy <code className="rounded bg-amber-100/80 px-1 dark:bg-amber-900/60">apps/web/.env.example</code>{" "}
            to <code className="rounded bg-amber-100/80 px-1 dark:bg-amber-900/60">apps/web/.env.local</code> and set{" "}
            <code className="rounded bg-amber-100/80 px-1 dark:bg-amber-900/60">NEXT_PUBLIC_SANITY_PROJECT_ID</code>{" "}
            (same project as the studio). The calendar will stay empty until then.
          </p>
        </aside>
      )}
      <MealPlannerCalendar
        initialMonth={now}
        dayPlans={dayPlans}
        pickerOptions={pickerOptions}
        canEdit={canEdit}
      />
    </main>
  );
}
