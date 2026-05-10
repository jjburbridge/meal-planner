import { defineField, defineType } from "sanity";

export const shoppingListItem = defineType({
  name: "shoppingListItem",
  title: "Shopping list item",
  type: "object",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "amount",
      title: "Amount",
      type: "string",
    }),
    defineField({
      name: "unit",
      title: "Unit",
      type: "string",
    }),
    defineField({
      name: "mealId",
      title: "Source meal id",
      type: "string",
    }),
    defineField({
      name: "mealTitle",
      title: "Source meal title",
      type: "string",
    }),
    defineField({
      name: "checked",
      title: "Got it",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "name", amount: "amount", unit: "unit", checked: "checked" },
    prepare({ title, amount, unit, checked }) {
      const qty = [amount, unit].filter(Boolean).join(" ");
      return {
        title: `${checked ? "✓ " : ""}${title}`,
        subtitle: qty || undefined,
      };
    },
  },
});
