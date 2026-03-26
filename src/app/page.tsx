import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function DashboardPage() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  // przykładowe dane
  const calories = 1200;
  const goalCalories = 2000;

  const protein = 80;
  const goalProtein = 120;

  const fat = 40;
  const goalFat = 70;

  const carbs = 150;
  const goalCarbs = 250;

  const remainingCalories = goalCalories - calories;

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">{today}</p>
      </div>

      {/* Meals */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-4 space-y-2">
          <h2 className="font-semibold text-lg">Breakfast</h2>
          <p className="text-sm">Oatmeal – 400 kcal</p>
          <p className="text-xs text-muted-foreground">P: 20g • F: 10g • C: 50g</p>
        </Card>

        <Card className="p-4 space-y-2">
          <h2 className="font-semibold text-lg">Lunch</h2>
          <p className="text-sm">Chicken Salad – 500 kcal</p>
          <p className="text-xs text-muted-foreground">P: 40g • F: 15g • C: 30g</p>
        </Card>

        <Card className="p-4 space-y-2">
          <h2 className="font-semibold text-lg">Dinner</h2>
          <p className="text-sm">Salmon & Rice – 300 kcal</p>
          <p className="text-xs text-muted-foreground">P: 20g • F: 15g • C: 40g</p>
        </Card>
      </div>

      {/* Summary */}
      <Card className="p-6 space-y-6">
        <h2 className="text-xl font-semibold">Daily Summary</h2>

        {/* Remaining calories */}
        <div className="text-lg font-medium">Remaining: {remainingCalories} kcal</div>

        {/* Calories */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Calories</span>
            <span>
              {calories} / {goalCalories}
            </span>
          </div>
          <Progress value={(calories / goalCalories) * 100} />
        </div>

        {/* Protein */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Protein</span>
            <span>
              {protein}g / {goalProtein}g
            </span>
          </div>
          <Progress value={(protein / goalProtein) * 100} />
        </div>

        {/* Fat */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Fat</span>
            <span>
              {fat}g / {goalFat}g
            </span>
          </div>
          <Progress value={(fat / goalFat) * 100} />
        </div>

        {/* Carbs */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Carbs</span>
            <span>
              {carbs}g / {goalCarbs}g
            </span>
          </div>
          <Progress value={(carbs / goalCarbs) * 100} />
        </div>
      </Card>
    </div>
  );
}
