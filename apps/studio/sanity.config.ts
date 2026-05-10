import { defineConfig } from "sanity";
import { deskTool } from "sanity/desk";
import { schemaTypes } from "./schemaTypes";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

if (!projectId) {
  throw new Error(
    "Set SANITY_STUDIO_PROJECT_ID (see apps/studio/.env.example). Create a project at https://www.sanity.io/manage",
  );
}

export default defineConfig({
  name: "default",
  title: "Meal Planner",
  projectId,
  dataset,
  plugins: [deskTool()],
  schema: {
    types: schemaTypes,
  },
});
