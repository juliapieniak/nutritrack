import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const recipes = [
  { name: 'Oatmeal', calories: 400, protein: 20, fat: 10, carbs: 50 },
  { name: 'Chicken Salad', calories: 500, protein: 40, fat: 15, carbs: 30 },
  { name: 'Salmon & Rice', calories: 300, protein: 20, fat: 15, carbs: 40 },
];

export default function RecipesPage() {
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Recipes</h1>

      {/* Filter buttons (placeholder) */}
      <div className="flex gap-2">
        <Button variant="outline">Low Calorie</Button>
        <Button variant="outline">High Protein</Button>
      </div>

      {/* Recipes list */}
      <div className="grid md:grid-cols-3 gap-4 mt-4">
        {recipes.map((recipe, idx) => (
          <Card key={idx} className="p-4 space-y-2">
            <h2 className="font-semibold text-lg">{recipe.name}</h2>
            <p className="text-sm">{recipe.calories} kcal</p>
            <p className="text-xs text-muted-foreground">
              P: {recipe.protein}g • F: {recipe.fat}g • C: {recipe.carbs}g
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
