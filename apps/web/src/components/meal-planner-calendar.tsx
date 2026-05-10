"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DayPlanDialog } from "@/components/day-plan-dialog";
import { mealDetailHref, resolveSlotDisplay } from "@/lib/sanity/resolve-slot-display";
import type { DayPlan, SchedulePickerOption } from "@/lib/sanity/types";

type Props = {
  initialMonth: Date;
  dayPlans: DayPlan[];
  pickerOptions: SchedulePickerOption[];
  canEdit: boolean;
};

function planByDate(plans: DayPlan[]): Map<string, DayPlan> {
  const map = new Map<string, DayPlan>();
  for (const plan of plans) {
    if (plan.date) map.set(plan.date, plan);
  }
  return map;
}

export function MealPlannerCalendar({ initialMonth, dayPlans, pickerOptions, canEdit }: Props) {
  const [cursor, setCursor] = useState(initialMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const lookup = useMemo(() => planByDate(dayPlans), [dayPlans]);

  const gridStart = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  return (
    <div className="w-full max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">
          {format(cursor, "MMMM yyyy")}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            onClick={() => setCursor((d) => addMonths(d, -1))}
          >
            Previous
          </button>
          <button
            type="button"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            onClick={() => setCursor((d) => addMonths(d, 1))}
          >
            Next
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200 text-xs dark:border-zinc-800 dark:bg-zinc-800">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div
            key={d}
            className="bg-zinc-50 px-2 py-2 text-center font-medium text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400"
          >
            {d}
          </div>
        ))}
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const plan = lookup.get(key);
          const inMonth = isSameMonth(day, cursor);
          const today = isToday(day);

          return (
            <div
              key={key}
              className={[
                "relative min-h-[7.5rem] bg-white p-2 dark:bg-zinc-950",
                !inMonth && "opacity-40",
                today && "ring-1 ring-inset ring-emerald-500/60",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <button
                type="button"
                onClick={() => setSelectedDate(key)}
                className="absolute inset-0 z-0 rounded-[inherit] hover:bg-zinc-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-zinc-900/50"
                aria-label={`Plan meals for ${key}`}
              />
              <div className="relative z-10 mb-1 flex items-center justify-between gap-1 pointer-events-none">
                <span
                  className={[
                    "text-[11px] font-semibold",
                    today ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500",
                  ].join(" ")}
                >
                  {format(day, "d")}
                </span>
              </div>
              <ul className="relative z-10 space-y-1">
                {(plan?.slots ?? []).map((slot) => {
                  const display = resolveSlotDisplay(slot);
                  const { title, slug, subtitle } = display;
                  const hint = subtitle ? `${title} (${subtitle})` : title;

                  return (
                    <li key={slot._key ?? `${key}-${slot.label}`} className="relative z-10">
                      {slug ? (
                        <Link
                          href={mealDetailHref(slug, display)}
                          onClick={(e) => e.stopPropagation()}
                          className="block truncate rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
                          title={hint}
                        >
                          <span className="text-zinc-500 dark:text-zinc-400">
                            {slot.label ? `${slot.label}: ` : ""}
                          </span>
                          <span className="text-zinc-900 dark:text-zinc-50">{title}</span>
                          {subtitle ? (
                            <span className="text-zinc-400 dark:text-zinc-500"> · {subtitle}</span>
                          ) : null}
                        </Link>
                      ) : (
                        <span className="block truncate text-[11px] text-zinc-500" title={hint}>
                          {slot.label ? `${slot.label}: ` : ""}
                          {title}
                          {subtitle ? ` · ${subtitle}` : ""}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <DayPlanDialog
        open={selectedDate !== null}
        dateIso={selectedDate}
        plan={selectedDate ? lookup.get(selectedDate) : undefined}
        pickerOptions={pickerOptions}
        canEdit={canEdit}
        onClose={() => setSelectedDate(null)}
      />
    </div>
  );
}
