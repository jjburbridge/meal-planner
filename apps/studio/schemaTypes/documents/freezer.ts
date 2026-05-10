import { defineField, defineType } from "sanity";

export const freezer = defineType({
  name: "freezer",
  title: "Freezer",
  type: "document",
  fields: [
    defineField({
      name: "meal",
      title: "Meal",
      type: "reference",
      to: [{ type: "meal" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "quantityAdults",
      title: "Quantity (adults)",
      type: "number",
      description: "Adult portions or containers on hand.",
      initialValue: 1,
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: "quantityKids",
      title: "Quantity (kids)",
      type: "number",
      description: "Kid portions or containers on hand.",
      initialValue: 0,
      validation: (Rule) => Rule.required().integer().min(0),
    }),
  ],
  validation: (Rule) =>
    Rule.custom((doc) => {
      const a = (doc as { quantityAdults?: number })?.quantityAdults ?? 0;
      const k = (doc as { quantityKids?: number })?.quantityKids ?? 0;
      if (a + k <= 0) {
        return "Set at least one adult or kid portion (greater than zero).";
      }
      return true;
    }),
  preview: {
    select: {
      mealTitle: "meal.title",
      quantityAdults: "quantityAdults",
      quantityKids: "quantityKids",
    },
    prepare({ mealTitle, quantityAdults, quantityKids }) {
      const a = quantityAdults ?? 0;
      const k = quantityKids ?? 0;
      return {
        title: mealTitle ? String(mealTitle) : "Meal",
        subtitle: `A${a} · K${k}`,
      };
    },
  },
});
