import { defineField, defineType } from "sanity";

export const meal = defineType({
  name: "meal",
  title: "Meal",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "ingredients",
      title: "Ingredients",
      type: "array",
      of: [{ type: "ingredient" }],
    }),
    defineField({
      name: "recipeFormat",
      title: "Recipe format",
      type: "string",
      options: {
        list: [
          { title: "Rich text (in Studio)", value: "portableText" },
          { title: "External link", value: "url" },
        ],
        layout: "radio",
      },
      initialValue: "portableText",
    }),
    defineField({
      name: "recipeUrl",
      title: "Recipe URL",
      type: "url",
      description: "Shown as an “open recipe” button on the site when format is External link.",
      hidden: ({ parent }) =>
        (parent as { recipeFormat?: string })?.recipeFormat !== "url",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as { recipeFormat?: string } | undefined;
          if (parent?.recipeFormat === "url" && !value) {
            return "Enter a recipe URL";
          }
          return true;
        }),
    }),
    defineField({
      name: "recipe",
      title: "Recipe",
      type: "array",
      hidden: ({ parent }) =>
        (parent as { recipeFormat?: string })?.recipeFormat === "url",
      of: [
        {
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "H2", value: "h2" },
            { title: "H3", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullet", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Strong", value: "strong" },
              { title: "Emphasis", value: "em" },
              { title: "Code", value: "code" },
            ],
          },
        },
      ],
    }),
  ],
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return { title: title || "Untitled meal" };
    },
  },
});
