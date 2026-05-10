import { defineField, defineType } from "sanity";

export const weeklyShoppingList = defineType({
  name: "weeklyShoppingList",
  title: "Weekly shopping list",
  type: "document",
  fields: [
    defineField({
      name: "weekStart",
      title: "Week starts (Monday)",
      type: "date",
      description: "Store the Monday of the week in ISO yyyy-MM-dd.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "items",
      title: "Items",
      type: "array",
      of: [{ type: "shoppingListItem" }],
    }),
  ],
  preview: {
    select: { weekStart: "weekStart", items: "items" },
    prepare({ weekStart, items }) {
      const n = Array.isArray(items) ? items.length : 0;
      return {
        title: weekStart ? `Week of ${weekStart}` : "Shopping list",
        subtitle: `${n} item${n === 1 ? "" : "s"}`,
      };
    },
  },
});
