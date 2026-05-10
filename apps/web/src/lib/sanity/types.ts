import type { PortableTextBlock } from "@portabletext/types";

export type Ingredient = {
  _key?: string;
  name?: string;
  amount?: string;
  unit?: string;
};

export type MealPreview = {
  _id: string;
  title?: string;
  slug?: string;
  ingredients?: Ingredient[];
  recipeFormat?: "portableText" | "url";
  recipeUrl?: string | null;
  recipe?: PortableTextBlock[];
};

/** Resolved reference target for scheduleSlot.meal (meal or freezer document). */
export type ScheduleSlotEntry = {
  _type?: string;
  _id?: string;
  quantityAdults?: number;
  quantityKids?: number;
  title?: string;
  slug?: string;
  ingredients?: Ingredient[];
  recipeFormat?: "portableText" | "url";
  recipeUrl?: string | null;
  recipe?: PortableTextBlock[];
  nestedMeal?: MealPreview | null;
};

export type DayPlanSlot = {
  _key?: string;
  label?: string;
  meal?: ScheduleSlotEntry | null;
};

/** Option when adding a slot from the calendar (meal doc or freezer doc id). */
export type SchedulePickerOption = {
  _id: string;
  kind: "meal" | "freezer";
  displayLabel: string;
};

export type DayPlan = {
  _id: string;
  date?: string;
  slots?: DayPlanSlot[];
};

export type ShoppingListItemRow = {
  _key?: string;
  name?: string;
  amount?: string;
  unit?: string;
  mealId?: string;
  mealTitle?: string;
  checked?: boolean;
};

export type WeeklyShoppingListDoc = {
  _id: string;
  weekStart?: string;
  items?: ShoppingListItemRow[];
};
