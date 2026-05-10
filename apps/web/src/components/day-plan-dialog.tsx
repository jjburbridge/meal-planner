"use client";

import { format, parseISO } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addMealToDayAction } from "@/app/actions/planner-actions";
import { mealDetailHref, resolveSlotDisplay } from "@/lib/sanity/resolve-slot-display";
import type { DayPlan, SchedulePickerOption } from "@/lib/sanity/types";

type Props = {
  open: boolean;
  dateIso: string | null;
  plan: DayPlan | undefined;
  pickerOptions: SchedulePickerOption[];
  canEdit: boolean;
  onClose: () => void;
};

export function DayPlanDialog({
  open,
  dateIso,
  plan,
  pickerOptions,
  canEdit,
  onClose,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [entryId, setEntryId] = useState("");
  const [label, setLabel] = useState("Dinner");
  const [error, setError] = useState<string | null>(null);

  if (!open || !dateIso) return null;

  const activeDate = dateIso;

  const heading = (() => {
    try {
      return format(parseISO(dateIso), "EEEE, MMMM d, yyyy");
    } catch {
      return dateIso;
    }
  })();

  function resetForm() {
    setEntryId("");
    setLabel("Dinner");
    setError(null);
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await addMealToDayAction(activeDate, entryId, label);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      resetForm();
      router.refresh();
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close"
        onClick={handleClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-plan-title"
        className="relative z-10 w-full max-w-lg rounded-t-2xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 sm:rounded-2xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="day-plan-title" className="text-lg font-semibold tracking-tight">
              {heading}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Add a meal from your library or a freezer entry (adult and kid counts on hand).
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg px-2 py-1 text-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
          >
            Close
          </button>
        </div>

        <section className="mb-5 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Scheduled
          </h3>
          {(plan?.slots?.length ?? 0) === 0 ? (
            <p className="text-sm text-zinc-500">No meals yet for this day.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {plan?.slots?.map((slot) => {
                const display = resolveSlotDisplay(slot);
                const { title, slug, subtitle } = display;
                return (
                  <li key={slot._key ?? `${slot.label}-${title}`}>
                    {slug ? (
                      <Link
                        href={mealDetailHref(slug, display)}
                        className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        {slot.label ? `${slot.label}: ` : ""}
                        {title}
                        {subtitle ? (
                          <span className="font-normal text-zinc-500"> · {subtitle}</span>
                        ) : null}
                      </Link>
                    ) : (
                      <span>
                        {slot.label ? `${slot.label}: ` : ""}
                        {title}
                        {subtitle ? ` · ${subtitle}` : ""}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {canEdit ? (
          <form onSubmit={handleSubmit} className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Add meal or freezer
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block text-zinc-600 dark:text-zinc-400">
                  Meal or freezer entry
                </span>
                <select
                  required
                  value={entryId}
                  onChange={(e) => setEntryId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <option value="">Choose…</option>
                  <optgroup label="Meals">
                    {pickerOptions
                      .filter((o) => o.kind === "meal")
                      .map((o) => (
                        <option key={o._id} value={o._id}>
                          {o.displayLabel}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Freezer">
                    {pickerOptions
                      .filter((o) => o.kind === "freezer")
                      .map((o) => (
                        <option key={o._id} value={o._id}>
                          {o.displayLabel}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-zinc-600 dark:text-zinc-400">Label</span>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Breakfast, Lunch…"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </label>
            </div>
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            {pickerOptions.length === 0 && (
              <p className="text-sm text-zinc-500">
                No meals or freezer items yet. Add them in the Studio first.
              </p>
            )}
            <button
              type="submit"
              disabled={pending || pickerOptions.length === 0}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {pending ? "Saving…" : "Add to day"}
            </button>
          </form>
        ) : (
          <p className="border-t border-zinc-200 pt-4 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            To add meals from the calendar, set{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">SANITY_API_WRITE_TOKEN</code>{" "}
            in <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">apps/web/.env.local</code>{" "}
            (Editor token from sanity.io).
          </p>
        )}
      </div>
    </div>
  );
}
