export default function PlannerPage() {
  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Meal Planner</h1>

      {/* Placeholder calendar */}
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} className="border rounded p-2 flex flex-col items-center justify-center">
            <span className="font-semibold">{i + 1}</span>
            <span className="text-xs text-muted-foreground">Total: 0 kcal</span>
          </div>
        ))}
      </div>
    </div>
  );
}
