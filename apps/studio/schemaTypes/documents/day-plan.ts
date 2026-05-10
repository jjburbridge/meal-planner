import { defineField, defineType } from "sanity";

export const dayPlan = defineType({
  name: "dayPlan",
  title: "Day plan",
  type: "document",
  fields: [
    defineField({
      name: "date",
      title: "Date",
      type: "date",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slots",
      title: "Meals for this day",
      type: "array",
      of: [{ type: "scheduleSlot" }],
    }),
  ],
  preview: {
    select: { date: "date", slots: "slots" },
    prepare({ date, slots }) {
      const count = Array.isArray(slots) ? slots.length : 0;
      return {
        title: date ? String(date) : "No date",
        subtitle: `${count} slot${count === 1 ? "" : "s"}`,
      };
    },
  },
});
