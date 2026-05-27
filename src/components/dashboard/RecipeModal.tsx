import type { Recipe, RecipeStep } from '@/types/recipe.types';

interface Props {
  recipe: Recipe;
  steps: RecipeStep[];
  onClose: () => void;
}

export function RecipeModal({ recipe, steps, onClose }: Props) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-[32px] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-400">Recipe details</p>
            <h2 className="text-3xl font-bold mt-1">{recipe.name}</h2>
          </div>
          <button onClick={onClose} className="text-xl">
            ✕
          </button>
        </div>
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div>
            <p className="text-sm text-gray-400">Calories</p>
            <p className="text-xl font-bold">{recipe.calories}</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">Protein</p>
            <p className="text-xl font-bold">{recipe.protein}g</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">Fat</p>
            <p className="text-xl font-bold">{recipe.fat}g</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">Carbs</p>
            <p className="text-xl font-bold">{recipe.carbs}g</p>
          </div>
        </div>
        <div className="mt-8">
          <h3 className="text-2xl font-bold mb-4">Preparation Steps</h3>
          {steps.length === 0 ? (
            <p className="text-gray-500">No steps added for this recipe.</p>
          ) : (
            <div className="space-y-4">
              {steps.map((step) => (
                <div key={step.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <p className="text-sm text-gray-400 mb-1">Step {step.step_number}</p>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
