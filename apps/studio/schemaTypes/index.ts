import { meal } from "./documents/meal";
import { dayPlan } from "./documents/day-plan";
import { freezer } from "./documents/freezer";
import { weeklyShoppingList } from "./documents/weekly-shopping-list";
import { ingredient } from "./objects/ingredient";
import { scheduleSlot } from "./objects/schedule-slot";
import { shoppingListItem } from "./objects/shopping-list-item";

export const schemaTypes = [
  ingredient,
  shoppingListItem,
  scheduleSlot,
  meal,
  freezer,
  dayPlan,
  weeklyShoppingList,
];
