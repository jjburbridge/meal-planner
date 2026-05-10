export const dayPlansInRangeQuery = `*[_type == "dayPlan" && date >= $start && date <= $end] | order(date asc) {
  _id,
  date,
  slots[] {
    _key,
    label,
    meal-> {
      _type,
      _id,
      quantityAdults,
      quantityKids,
      title,
      "slug": slug.current,
      ingredients,
      recipeFormat,
      recipeUrl,
      recipe,
      "nestedMeal": meal-> {
        _id,
        title,
        "slug": slug.current,
        ingredients,
        recipeFormat,
        recipeUrl,
        recipe
      }
    }
  }
}`;

export const mealBySlugQuery = `*[_type == "meal" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  ingredients,
  recipeFormat,
  recipeUrl,
  recipe
}`;

/** Freezer row linked to this meal — validates ?freezer= on meal page. */
export const freezerByIdForMealQuery = `*[_type == "freezer" && _id == $freezerId && meal._ref == $mealId][0] {
  _id,
  quantityAdults,
  quantityKids
}`;

export const mealsForPickerQuery = `*[_type == "meal"] | order(title asc) {
  _id,
  title,
  "slug": slug.current
}`;

export const freezersForPickerQuery = `*[_type == "freezer"] | order(meal->title asc) {
  _id,
  quantityAdults,
  quantityKids,
  "mealTitle": meal->title
}`;

export const dayPlanByDateQuery = `*[_type == "dayPlan" && date == $date][0]{ _id }`;

export const weeklyShoppingListQuery = `*[_type == "weeklyShoppingList" && weekStart == $weekStart][0] {
  _id,
  weekStart,
  items[] {
    _key,
    name,
    amount,
    unit,
    mealId,
    mealTitle,
    checked
  }
}`;
