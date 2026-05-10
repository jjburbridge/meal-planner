import { defineField, defineType } from "sanity";

export const scheduleSlot = defineType({
  name: "scheduleSlot",
  title: "Scheduled meal",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      description: "Breakfast, lunch, dinner, snack…",
      initialValue: "Dinner",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "meal",
      title: "Meal or freezer",
      type: "reference",
      to: [{ type: "meal" }, { type: "freezer" }],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      label: "label",
      mealTitle: "meal.title",
      freezerAdults: "meal.quantityAdults",
      freezerKids: "meal.quantityKids",
      freezerMealTitle: "meal.meal.title",
    },
    prepare({ label, mealTitle, freezerAdults, freezerKids, freezerMealTitle }) {
      const name = mealTitle || freezerMealTitle;
      const hasFreezer =
        freezerMealTitle != null &&
        ((freezerAdults ?? 0) > 0 || (freezerKids ?? 0) > 0);
      const freezerNote = hasFreezer
        ? ` · freezer A${freezerAdults ?? 0} K${freezerKids ?? 0}`
        : "";
      return { title: `${label}: ${name || "Choose…"}${freezerNote}` };
    },
  },
});
