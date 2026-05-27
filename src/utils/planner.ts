export function normalizeDate(d: string | Date): string {
  return new Date(d).toLocaleDateString('en-CA');
}

export function getCaloriesForDay(
  meals: { planned_date: string; recipe: { calories: number } }[],
  date: string,
): number {
  return meals
    .filter((meal) => normalizeDate(meal.planned_date) === date)
    .reduce((sum, meal) => sum + meal.recipe.calories, 0);
}
