"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import {
  dayPlanByDateQuery,
  weeklyShoppingListQuery,
} from "@/lib/sanity/queries";
import { getSanityWriteClient } from "@/lib/sanity/write-client";

export type ActionResult = { ok: true } | { ok: false; error: string };

function safeKeySegment(key: string): boolean {
  return /^[a-zA-Z0-9_-]+$/.test(key);
}

export async function addMealToDayAction(
  date: string,
  entryId: string,
  label: string,
): Promise<ActionResult> {
  const client = getSanityWriteClient();
  if (!client) return { ok: false, error: "Add SANITY_API_WRITE_TOKEN to apps/web/.env.local." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "Invalid date." };
  if (!entryId?.trim()) return { ok: false, error: "Choose a meal or freezer item." };

  const trimmedLabel = label.trim() || "Meal";
  const existing = await client.fetch<{ _id: string } | null>(dayPlanByDateQuery, { date });
  const key = randomUUID().replace(/-/g, "").slice(0, 16);
  const slot = {
    _type: "scheduleSlot" as const,
    _key: key,
    label: trimmedLabel,
    meal: { _type: "reference" as const, _ref: entryId },
  };

  try {
    if (existing?._id) {
      await client
        .patch(existing._id)
        .setIfMissing({ slots: [] })
        .append("slots", [slot])
        .commit();
    } else {
      await client.create({
        _type: "dayPlan",
        date,
        slots: [slot],
      });
    }
    revalidatePath("/");
    revalidatePath("/shopping");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not save the day plan." };
  }
}

export type ShoppingItemInput = {
  name: string;
  amount?: string;
  unit?: string;
  mealId?: string;
  mealTitle?: string;
};

export async function addShoppingItemsAction(
  weekStart: string,
  items: ShoppingItemInput[],
): Promise<ActionResult> {
  const client = getSanityWriteClient();
  if (!client) return { ok: false, error: "Add SANITY_API_WRITE_TOKEN to apps/web/.env.local." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) return { ok: false, error: "Invalid week." };
  const cleaned = items
    .map((i) => ({
      name: i.name?.trim() ?? "",
      amount: i.amount?.trim() || undefined,
      unit: i.unit?.trim() || undefined,
      mealId: i.mealId?.trim() || undefined,
      mealTitle: i.mealTitle?.trim() || undefined,
    }))
    .filter((i) => i.name.length > 0);
  if (!cleaned.length) return { ok: false, error: "No items to add." };

  try {
    const doc = await client.fetch<{ _id: string } | null>(weeklyShoppingListQuery, {
      weekStart,
    });
    const newItems = cleaned.map((i) => ({
      _type: "shoppingListItem" as const,
      _key: randomUUID().replace(/-/g, "").slice(0, 16),
      name: i.name,
      amount: i.amount,
      unit: i.unit,
      mealId: i.mealId,
      mealTitle: i.mealTitle,
      checked: false,
    }));

    if (doc?._id) {
      await client
        .patch(doc._id)
        .setIfMissing({ items: [] })
        .append("items", newItems)
        .commit();
    } else {
      await client.create({
        _type: "weeklyShoppingList",
        weekStart,
        items: newItems,
      });
    }
    revalidatePath("/shopping");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not update the shopping list." };
  }
}

export async function toggleShoppingItemAction(
  listId: string,
  itemKey: string,
  checked: boolean,
): Promise<ActionResult> {
  const client = getSanityWriteClient();
  if (!client) return { ok: false, error: "Add SANITY_API_WRITE_TOKEN to apps/web/.env.local." };
  if (!safeKeySegment(itemKey)) return { ok: false, error: "Invalid item." };

  try {
    await client
      .patch(listId)
      .set({ [`items[_key=="${itemKey}"].checked`]: checked })
      .commit();
    revalidatePath("/shopping");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not update the item." };
  }
}

export async function removeShoppingItemAction(
  listId: string,
  itemKey: string,
): Promise<ActionResult> {
  const client = getSanityWriteClient();
  if (!client) return { ok: false, error: "Add SANITY_API_WRITE_TOKEN to apps/web/.env.local." };
  if (!safeKeySegment(itemKey)) return { ok: false, error: "Invalid item." };

  try {
    await client.patch(listId).unset([`items[_key=="${itemKey}"]`]).commit();
    revalidatePath("/shopping");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not remove the item." };
  }
}
