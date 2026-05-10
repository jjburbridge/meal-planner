import { addDays, format, parseISO, startOfWeek } from "date-fns";
import Link from "next/link";
import { ShoppingListClient } from "@/components/shopping-list-client";
import { getSanityClient, hasSanityConfig } from "@/lib/sanity/client";
import { weeklyShoppingListQuery } from "@/lib/sanity/queries";
import { hasSanityWriteToken } from "@/lib/sanity/write-client";
import type { WeeklyShoppingListDoc } from "@/lib/sanity/types";

type Search = { week?: string };

function parseWeekStart(raw: string | undefined): Date {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    try {
      const d = parseISO(raw);
      if (!Number.isNaN(d.getTime())) return startOfWeek(d, { weekStartsOn: 1 });
    } catch {
      /* fall through */
    }
  }
  return startOfWeek(new Date(), { weekStartsOn: 1 });
}

export default async function ShoppingPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const weekStartDate = parseWeekStart(sp.week);
  const weekStartIso = format(weekStartDate, "yyyy-MM-dd");
  const weekLabel = `${format(weekStartDate, "MMM d")} – ${format(addDays(weekStartDate, 6), "MMM d, yyyy")}`;

  const prevWeek = format(addDays(weekStartDate, -7), "yyyy-MM-dd");
  const nextWeek = format(addDays(weekStartDate, 7), "yyyy-MM-dd");

  let initialList: WeeklyShoppingListDoc | null = null;
  if (hasSanityConfig()) {
    const client = getSanityClient();
    initialList = await client.fetch<WeeklyShoppingListDoc | null>(weeklyShoppingListQuery, {
      weekStart: weekStartIso,
    });
  }

  const canEdit = hasSanityWriteToken();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-10">
      <nav className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          href={`/shopping?week=${prevWeek}`}
          className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← Previous week
        </Link>
        <Link
          href={`/shopping?week=${nextWeek}`}
          className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Next week →
        </Link>
      </nav>

      {!hasSanityConfig() && (
        <aside className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Connect Sanity (see <code className="rounded bg-amber-100/80 px-1 dark:bg-amber-900/60">apps/web/.env.local</code>)
          to load your list.
        </aside>
      )}

      <ShoppingListClient
        weekLabel={weekLabel}
        weekStartIso={weekStartIso}
        initialList={initialList}
        canEdit={canEdit}
      />
    </main>
  );
}
