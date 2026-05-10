import type { DayPlanSlot } from "@/lib/sanity/types";

export type ResolvedSlotDisplay = {
  title: string;
  slug?: string;
  subtitle?: string;
  /** Sanity freezer document id — adds `?freezer=` on meal links so the page can hide recipe/ingredients. */
  freezerDocumentId?: string;
};

export function mealDetailHref(slug: string, display: ResolvedSlotDisplay): string {
  const base = `/meals/${encodeURIComponent(slug)}`;
  if (display.freezerDocumentId) {
    return `${base}?freezer=${encodeURIComponent(display.freezerDocumentId)}`;
  }
  return base;
}

function freezerCountsSubtitle(quantityAdults?: number, quantityKids?: number): string {
  const a = quantityAdults ?? 0;
  const k = quantityKids ?? 0;
  if (a === 0 && k === 0) return "Freezer";
  return `Freezer A${a} · K${k}`;
}

/**
 * Normalizes a day-plan slot where `meal` may reference a meal document or a freezer document.
 */
export function resolveSlotDisplay(slot: DayPlanSlot): ResolvedSlotDisplay {
  const entry = slot.meal;
  if (!entry) return { title: "Meal" };

  if (entry._type === "freezer") {
    const subtitle = freezerCountsSubtitle(entry.quantityAdults, entry.quantityKids);
    const freezerDocumentId = entry._id;
    if (entry.nestedMeal) {
      return {
        title: entry.nestedMeal.title ?? "Meal",
        slug: entry.nestedMeal.slug,
        subtitle,
        freezerDocumentId,
      };
    }
    return { title: "Freezer item", subtitle, freezerDocumentId };
  }

  return {
    title: entry.title ?? "Meal",
    slug: entry.slug,
  };
}
