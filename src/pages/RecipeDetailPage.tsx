import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, CalendarPlus, Check, Minus, Plus } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import type { DayOfWeek, MealSlot, Recipe } from '../types/recipe';
import { formatDuration, formatQuantity } from '../utils/formatters';
import { DAYS_OF_WEEK, MEAL_SLOTS } from '../utils/storage';
import { RecipeVisual } from '../components/RecipeVisual';
import { RecipeCard } from '../components/RecipeCard';

interface RecipeDetailPageProps {
  recipe: Recipe;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (slug: string) => void;
  onBack: () => void;
  onAddToMealPlan: (day: DayOfWeek, slot: MealSlot, recipeId: string) => void;
}

export function RecipeDetailPage({
  recipe,
  favorites,
  onToggleFavorite,
  onSelectRecipe,
  onBack,
  onAddToMealPlan,
}: RecipeDetailPageProps) {
  const [servings, setServings] = useState(recipe.servings);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('Dinner');
  const [planFeedback, setPlanFeedback] = useState('');

  useEffect(() => {
    setServings(recipe.servings);
    setCompletedSteps([]);
    setPlannerOpen(false);
    setPlanFeedback('');
  }, [recipe.id, recipe.servings]);

  const isFavorite = favorites.includes(recipe.id);
  const scale = servings / recipe.servings;

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handlePlanSave = () => {
    onAddToMealPlan(selectedDay, selectedSlot, recipe.id);
    setPlanFeedback(`Added to ${selectedDay} (${selectedSlot})`);
    setTimeout(() => {
      setPlannerOpen(false);
      setPlanFeedback('');
    }, 1500);
  };

  const relatedRecipes = RECIPES.filter(
    (r) =>
      r.id !== recipe.id &&
      (r.cuisine === recipe.cuisine || r.category === recipe.category)
  ).slice(0, 3);

  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-[#6C5D5B] hover:text-[#702C3C] transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explore</span>
      </button>

      {/* Editorial Header Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pb-12 border-b border-[#342A29]/12">
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#702C3C] font-medium mb-3">
            <span>{recipe.cuisine}</span>
            <span aria-hidden="true">·</span>
            <span>{recipe.category}</span>
            <span aria-hidden="true">·</span>
            <span className={recipe.dietary === 'Vegetarian' ? 'text-[#3F6A44]' : 'text-[#702C3C]'}>
              {recipe.dietary}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif font-medium text-[#342A29] leading-[1.12] text-balance">
            {recipe.name}
          </h1>

          <p className="mt-5 text-base text-[#342A29]/85 leading-relaxed">
            {recipe.description}
          </p>

          <p className="mt-4 text-sm italic font-serif text-[#6C5D5B] leading-relaxed border-t border-[#342A29]/10 pt-4">
            {recipe.editorialNote}
          </p>

          {/* Unboxed Recipe Metrics Grid */}
          <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-[#342A29]/12 tabular-nums">
            <div>
              <dt className="text-xs text-[#6C5D5B]">Prep Time</dt>
              <dd className="mt-1 text-base font-medium text-[#342A29]">
                {formatDuration(recipe.prepTime)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C5D5B]">Cook Time</dt>
              <dd className="mt-1 text-base font-medium text-[#342A29]">
                {formatDuration(recipe.cookTime)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C5D5B]">Total Time</dt>
              <dd className="mt-1 text-base font-medium text-[#342A29]">
                {formatDuration(recipe.totalTime)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C5D5B]">Difficulty</dt>
              <dd className="mt-1 text-base font-medium text-[#342A29]">{recipe.difficulty}</dd>
            </div>
          </dl>

          {/* Primary Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleFavorite(recipe.id)}
              className={`px-5 py-3 text-sm font-medium inline-flex items-center gap-2 transition-colors border whitespace-nowrap shrink-0 ${
                isFavorite
                  ? 'bg-[#702C3C] text-[#FAF6F0] border-[#702C3C]'
                  : 'bg-transparent text-[#342A29] border-[#342A29]/25 hover:border-[#702C3C] hover:text-[#702C3C]'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
              <span>{isFavorite ? 'Saved in Cookbook' : 'Save to Cookbook'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPlannerOpen((prev) => !prev)}
              className="px-5 py-3 text-sm font-medium inline-flex items-center gap-2 border border-[#342A29]/25 text-[#342A29] hover:border-[#702C3C] hover:text-[#702C3C] transition-colors whitespace-nowrap shrink-0"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Add to Meal Plan</span>
            </button>
          </div>

          {/* Inline Meal Planner Quick Selector */}
          {plannerOpen && (
            <div className="mt-4 p-4 bg-[#F2EAE0] border border-[#342A29]/15 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quick-plan-day" className="block text-xs text-[#6C5D5B] mb-1">
                    Day of Week
                  </label>
                  <select
                    id="quick-plan-day"
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value as DayOfWeek)}
                    className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29]"
                  >
                    {DAYS_OF_WEEK.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="quick-plan-slot" className="block text-xs text-[#6C5D5B] mb-1">
                    Meal Slot
                  </label>
                  <select
                    id="quick-plan-slot"
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value as MealSlot)}
                    className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29]"
                  >
                    {MEAL_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePlanSave}
                  className="px-4 py-2 bg-[#702C3C] text-[#FAF6F0] text-xs font-medium hover:bg-[#58202D] transition-colors"
                >
                  Save to Plan
                </button>
                {planFeedback && (
                  <span className="text-xs font-medium text-[#3F6A44]">{planFeedback}</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="border border-[#342A29]/12 overflow-hidden">
            <RecipeVisual recipe={recipe} aspectClass="aspect-[4/3]" />
          </div>
        </div>
      </div>

      {/* Ingredients & Instructions Two-Column Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 py-12 border-b border-[#342A29]/12">
        {/* Left: Ingredients + Servings Scaler */}
        <section className="lg:col-span-5 bg-[#F2EAE0]/80 border border-[#342A29]/10 p-6 sm:p-8 h-fit">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#342A29]/12 mb-6">
            <h2 className="text-2xl font-serif font-medium text-[#342A29]">Ingredients</h2>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#6C5D5B] mr-1">Servings</span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                aria-label="Decrease servings"
                className="w-8 h-8 flex items-center justify-center border border-[#342A29]/20 bg-[#FAF6F0] text-[#342A29] hover:border-[#702C3C] hover:text-[#702C3C] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-semibold text-[#342A29] tabular-nums">
                {servings}
              </span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.min(24, s + 1))}
                aria-label="Increase servings"
                className="w-8 h-8 flex items-center justify-center border border-[#342A29]/20 bg-[#FAF6F0] text-[#342A29] hover:border-[#702C3C] hover:text-[#702C3C] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <ul className="divide-y divide-[#342A29]/8">
            {recipe.ingredients.map((ing, idx) => {
              const qty = formatQuantity(ing.amount, scale);
              return (
                <li key={idx} className="py-3 flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-[#342A29]">
                    {ing.name}
                    {ing.note && (
                      <span className="text-xs text-[#6C5D5B]"> ({ing.note})</span>
                    )}
                  </span>
                  <span className="text-[#702C3C] font-medium tabular-nums whitespace-nowrap shrink-0">
                    {qty ? `${qty} ${ing.unit}` : ing.unit}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Right: Step-by-step Instructions */}
        <section className="lg:col-span-7">
          <div className="pb-5 border-b border-[#342A29]/12 mb-6 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-serif font-medium text-[#342A29]">
              Method &amp; Instructions
            </h2>
            <span className="text-xs text-[#6C5D5B] tabular-nums">
              {completedSteps.length} of {recipe.instructions.length} steps checked
            </span>
          </div>

          <ol className="space-y-6">
            {recipe.instructions.map((step, idx) => {
              const done = completedSteps.includes(idx);
              return (
                <li key={idx} className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => toggleStep(idx)}
                    aria-label={`Mark step ${idx + 1} as ${done ? 'incomplete' : 'complete'}`}
                    className={`mt-0.5 w-8 h-8 shrink-0 flex items-center justify-center text-xs font-semibold tabular-nums border transition-colors ${
                      done
                        ? 'bg-[#702C3C] border-[#702C3C] text-[#FAF6F0]'
                        : 'bg-[#FAF6F0] border-[#342A29]/25 text-[#342A29] hover:border-[#702C3C]'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : String(idx + 1).padStart(2, '0')}
                  </button>
                  <p
                    className={`text-base leading-relaxed transition-opacity ${
                      done ? 'text-[#6C5D5B] line-through' : 'text-[#342A29]'
                    }`}
                  >
                    {step}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {/* Related Recipes */}
      {relatedRecipes.length > 0 && (
        <section className="pt-12">
          <h2 className="text-3xl font-serif font-medium text-[#342A29] mb-8">
            Related Recipes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {relatedRecipes.map((rel) => (
              <RecipeCard
                key={rel.id}
                recipe={rel}
                isFavorite={favorites.includes(rel.id)}
                onToggleFavorite={onToggleFavorite}
                onSelectRecipe={onSelectRecipe}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
