import { Card } from "@/components/ui/card"
import { AlertCircle, Flame, Drumstick, Wheat, Droplets, UtensilsCrossed } from "lucide-react"

interface NutritionData {
  dishName?: string
  ingredients?: string[]
  calories?: number
  protein?: number
  carbs?: number
  fat?: number
  fiber?: number
  sugar?: number
  error?: string
}

interface NutritionCardProps {
  data: NutritionData
}

export default function NutritionCard({ data }: NutritionCardProps) {
  if (data.error) {
    return (
      <Card className="border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <p className="text-sm text-red-700">Unable to analyze nutritional content from this image.</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">Nutrition Information</h3>

      {data.dishName && (
        <div className="mb-6 rounded-lg bg-slate-50 border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-3">
            <UtensilsCrossed className="h-5 w-5 text-slate-600" />
            <h4 className="text-base font-semibold text-slate-900">{data.dishName}</h4>
          </div>
          {data.ingredients && data.ingredients.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">Ingredients:</p>
              <div className="flex flex-wrap gap-2">
                {data.ingredients.map((ingredient, index) => (
                  <span
                    key={index}
                    className="inline-block rounded-full bg-white border border-slate-200 px-3 py-1 text-xs text-slate-700"
                  >
                    {ingredient}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Calories - Featured */}
      <div className="mb-6 rounded-lg bg-blue-50 p-4 border border-blue-100">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-blue-100 p-2">
            <Flame className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-600">Total Calories</p>
            <p className="text-2xl font-bold text-slate-900">{data.calories || 0} kcal</p>
          </div>
        </div>
      </div>

      {/* Macronutrients Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Drumstick className="h-4 w-4 text-orange-600" />
            <p className="text-xs font-medium text-slate-600">Protein</p>
          </div>
          <p className="text-xl font-bold text-slate-900">{data.protein || 0}g</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wheat className="h-4 w-4 text-amber-600" />
            <p className="text-xs font-medium text-slate-600">Carbs</p>
          </div>
          <p className="text-xl font-bold text-slate-900">{data.carbs || 0}g</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="h-4 w-4 text-yellow-600" />
            <p className="text-xs font-medium text-slate-600">Fat</p>
          </div>
          <p className="text-xl font-bold text-slate-900">{data.fat || 0}g</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wheat className="h-4 w-4 text-green-600" />
            <p className="text-xs font-medium text-slate-600">Fiber</p>
          </div>
          <p className="text-xl font-bold text-slate-900">{data.fiber || 0}g</p>
        </div>
      </div>

      {data.sugar !== undefined && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-medium text-slate-600 mb-1">Sugar</p>
          <p className="text-lg font-bold text-slate-900">{data.sugar}g</p>
        </div>
      )}
    </Card>
  )
}
