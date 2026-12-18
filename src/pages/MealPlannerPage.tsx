import { useState } from 'react';
import { Calendar, Plus, Search, Trash2, X } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import type { DayOfWeek, MealSlot, WeeklyMealPlan } from '../types/recipe';
import { formatDuration } from '../utils/formatters';
import { DAYS_OF_WEEK, MEAL_SLOTS } from '../utils/storage';

interface MealPlannerPageProps {
  mealPlan: WeeklyMealPlan;
  onAssignMeal: (day: DayOfWeek, slot: MealSlot, recipeId: string) => void;
  onRemoveMeal: (day: DayOfWeek, slot: MealSlot) => void;
  onClearWeek: () => void;
  onSelectRecipe: (slug: string) => void;
}

export function MealPlannerPage({
  mealPlan,
  onAssignMeal,
  onRemoveMeal,
  onClearWeek,
  onSelectRecipe,
}: MealPlannerPageProps) {
  const [pickerTarget, setPickerTarget] = useState<{
    day: DayOfWeek;
    slot: MealSlot;
  } | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  const totalPlanned = DAYS_OF_WEEK.reduce((acc, day) => {
    return (
      acc +
      MEAL_SLOTS.filter((slot) => mealPlan[day][slot] !== null).length
    );
  }, 0);

  const filteredPickerRecipes = RECIPES.filter((r) => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.cuisine.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  });

  const handleChooseRecipe = (recipeId: string) => {
    if (!pickerTarget) return;
    onAssignMeal(pickerTarget.day, pickerTarget.slot, recipeId);
    setPickerTarget(null);
    setPickerSearch('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="pb-8 border-b border-[#342A29]/12 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#702C3C] font-medium mb-2">
            Weekly Table
          </p>
          <h1 className="text-4xl sm:text-5xl font-serif font-medium text-[#342A29]">
            Meal Planner
          </h1>
          <p className="mt-2 text-sm text-[#6C5D5B]">
            Organize Breakfast, Lunch, and Dinner from Monday to Sunday. Changes save automatically in your browser.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-[#6C5D5B] tabular-nums whitespace-nowrap">
            {totalPlanned} of 21 meals planned
          </span>
          {totalPlanned > 0 && (
            <button
              type="button"
              onClick={onClearWeek}
              className="px-4 py-2 text-xs font-medium border border-[#342A29]/20 text-[#342A29] hover:border-[#702C3C] hover:text-[#702C3C] transition-colors whitespace-nowrap shrink-0"
            >
              Clear Week
            </button>
          )}
        </div>
      </div>

      {/* Monday - Sunday Grid */}
      <div className="space-y-6">
        {DAYS_OF_WEEK.map((day) => (
          <section
            key={day}
            className="bg-white/65 border border-[#342A29]/12 p-5 sm:p-6"
          >
            <h2 className="text-2xl font-serif font-medium text-[#342A29] pb-4 border-b border-[#342A29]/10 mb-5 flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-[#702C3C]" />
              <span>{day}</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {MEAL_SLOTS.map((slot) => {
                const assignedId = mealPlan[day][slot];
                const recipe = assignedId
                  ? RECIPES.find((r) => r.id === assignedId) ?? null
                  : null;

                return (
                  <div
                    key={slot}
                    className="bg-[#FAF6F0] border border-[#342A29]/10 p-4 flex flex-col justify-between min-h-[132px]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs uppercase tracking-[0.14em] text-[#6C5D5B] font-medium">
                        {slot}
                      </span>
                      {recipe && (
                        <button
                          type="button"
                          onClick={() => onRemoveMeal(day, slot)}
                          aria-label={`Remove ${recipe.name} from ${day} ${slot}`}
                          className="text-[#6C5D5B] hover:text-[#702C3C] transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {recipe ? (
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectRecipe(recipe.slug)}
                          className="text-left font-serif text-lg font-medium text-[#342A29] hover:text-[#702C3C] transition-colors leading-snug"
                        >
                          {recipe.name}
                        </button>
                        <p className="mt-1.5 text-xs text-[#6C5D5B] tabular-nums">
                          {recipe.cuisine} · {formatDuration(recipe.totalTime)}
                        </p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPickerTarget({ day, slot });
                          setPickerSearch('');
                        }}
                        className="mt-auto w-full py-2.5 px-3 border border-dashed border-[#342A29]/25 text-xs font-medium text-[#6C5D5B] hover:border-[#702C3C] hover:text-[#702C3C] inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Recipe</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Recipe Picker Modal */}
      {pickerTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#342A29]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Choose recipe for ${pickerTarget.day} ${pickerTarget.slot}`}
        >
          <div className="bg-[#FAF6F0] border border-[#342A29]/20 w-full max-w-2xl max-h-[82vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-[#342A29]/12 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#702C3C] font-medium">
                  {pickerTarget.day} · {pickerTarget.slot}
                </p>
                <h2 className="text-2xl font-serif font-medium text-[#342A29]">
                  Select a TASTORA Recipe
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                aria-label="Close recipe selector"
                className="w-9 h-9 flex items-center justify-center text-[#342A29] hover:text-[#702C3C]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#342A29]/10 bg-[#F2EAE0]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6C5D5B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Filter recipes by name, cuisine, or meal..."
                  autoFocus
                  className="w-full pl-9 pr-4 py-2.5 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29] focus:outline-none focus:border-[#702C3C]"
                />
              </div>
            </div>

            <div className="overflow-y-auto p-4 divide-y divide-[#342A29]/10">
              {filteredPickerRecipes.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => handleChooseRecipe(recipe.id)}
                  className="w-full text-left py-3.5 px-3 hover:bg-[#E8D4B7]/35 transition-colors flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-serif text-lg font-medium text-[#342A29]">
                      {recipe.name}
                    </p>
                    <p className="text-xs text-[#6C5D5B] mt-0.5 tabular-nums">
                      {recipe.cuisine} · {recipe.category} · {recipe.dietary} ·{' '}
                      {formatDuration(recipe.totalTime)}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#702C3C] whitespace-nowrap shrink-0">
                    Select
                  </span>
                </button>
              ))}
              {filteredPickerRecipes.length === 0 && (
                <p className="py-8 text-center text-sm text-[#6C5D5B]">
                  No recipes match &ldquo;{pickerSearch}&rdquo;.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
