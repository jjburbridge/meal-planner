"use client";

import { format, parseISO } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  removeShoppingItemAction,
  toggleShoppingItemAction,
} from "@/app/actions/planner-actions";
import type { WeeklyShoppingListDoc } from "@/lib/sanity/types";

type Props = {
  weekLabel: string;
  weekStartIso: string;
  initialList: WeeklyShoppingListDoc | null;
  canEdit: boolean;
};

export function ShoppingListClient({
  weekLabel,
  weekStartIso,
  initialList,
  canEdit,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const items = initialList?.items ?? [];
  const listId = initialList?._id;

  function onToggle(itemKey: string | undefined, checked: boolean) {
    if (!listId || !itemKey || !canEdit) return;
    startTransition(async () => {
      await toggleShoppingItemAction(listId, itemKey, checked);
      router.refresh();
    });
  }

  function onRemove(itemKey: string | undefined) {
    if (!listId || !itemKey || !canEdit) return;
    startTransition(async () => {
      await removeShoppingItemAction(listId, itemKey);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">{weekLabel}</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Week starting{" "}
          <time dateTime={weekStartIso}>
            {(() => {
              try {
                return format(parseISO(weekStartIso), "MMMM d, yyyy");
              } catch {
                return weekStartIso;
              }
            })()}
          </time>
          . Add items from meal pages or plan meals on the calendar.
        </p>
      </div>

      {!canEdit && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Set <code className="rounded bg-amber-100/80 px-1 dark:bg-amber-900/60">SANITY_API_WRITE_TOKEN</code>{" "}
          to check off or remove items from here.
        </p>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Nothing on the list yet. Open a meal and add ingredients, or plan meals on the calendar.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {items.map((item) => {
            const key = item._key;
            const qty = [item.amount, item.unit].filter(Boolean).join(" ");
            return (
              <li
                key={key ?? `${item.name}-${qty}`}
                className="flex flex-wrap items-center gap-3 px-3 py-3 text-sm"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 rounded border-zinc-300"
                    checked={Boolean(item.checked)}
                    disabled={!canEdit || !listId || pending}
                    onChange={(e) => onToggle(key, e.target.checked)}
                  />
                  <span className="min-w-0">
                    <span
                      className={
                        item.checked
                          ? "font-medium text-zinc-400 line-through"
                          : "font-medium text-zinc-900 dark:text-zinc-50"
                      }
                    >
                      {item.name}
                    </span>
                    {qty ? (
                      <span className="ml-2 text-zinc-600 dark:text-zinc-400">{qty}</span>
                    ) : null}
                    {item.mealTitle && (
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        From: {item.mealTitle}
                      </span>
                    )}
                  </span>
                </label>
                {canEdit && listId && key && (
                  <button
                    type="button"
                    onClick={() => onRemove(key)}
                    disabled={pending}
                    className="shrink-0 text-xs font-medium text-zinc-500 hover:text-red-600 disabled:opacity-50 dark:hover:text-red-400"
                  >
                    Remove
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
          ← Back to calendar
        </Link>
      </p>
    </div>
  );
}
