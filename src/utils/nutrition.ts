export function calculateTotalCalories(protein: number, carbs: number, fat: number): number {
  return protein * 4 + carbs * 4 + fat * 9;
}

export function calculateProgress(consumed: number, target: number): number {
  if (target === 0) return 0;
  return Math.min((consumed / target) * 100, 100);
}

export function calculateRemaining(consumed: number, target: number): number {
  return target - consumed;
}

export function calculateMacroPercent(macroGrams: number, kcalPerGram: number, totalCalories: number): number {
  if (totalCalories === 0) return 0;
  return Math.round((macroGrams * kcalPerGram) / totalCalories * 100);
}
