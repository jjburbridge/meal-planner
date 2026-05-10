import { defineField, defineType } from "sanity";

export const ingredient = defineType({
  name: "ingredient",
  title: "Ingredient",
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
      description: 'Quantity as you cook, e.g. "2" or "1/2"',
    }),
    defineField({
      name: "unit",
      title: "Unit",
      type: "string",
      description: 'e.g. "cup", "tbsp", "clove"',
    }),
  ],
  preview: {
    select: { title: "name", amount: "amount", unit: "unit" },
    prepare({ title, amount, unit }) {
      const qty = [amount, unit].filter(Boolean).join(" ");
      return { title: qty ? `${title} (${qty})` : title };
    },
  },
});
