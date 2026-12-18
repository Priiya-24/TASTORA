import { CUISINE_DESCRIPTIONS, CUISINE_LIST, RECIPES } from '../data/recipes';
import type { CuisineType } from '../types/recipe';
import { RecipeCard } from '../components/RecipeCard';

interface CuisinesPageProps {
  selectedCuisine: CuisineType;
  onSelectCuisine: (cuisine: CuisineType) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (slug: string) => void;
}

export function CuisinesPage({
  selectedCuisine,
  onSelectCuisine,
  favorites,
  onToggleFavorite,
  onSelectRecipe,
}: CuisinesPageProps) {
  const matchingRecipes = RECIPES.filter((r) => r.cuisine === selectedCuisine);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-[#342A29]/12 mb-10">
        <p className="text-xs uppercase tracking-[0.18em] text-[#702C3C] font-medium mb-2">
          World Culinary Atlas
        </p>
        <h1 className="text-4xl sm:text-5xl font-serif font-medium text-[#342A29]">
          Cuisines
        </h1>
        <p className="mt-3 text-base text-[#6C5D5B] max-w-2xl">
          Select a culinary tradition below to explore its curated TASTORA dishes, regional flavours, and kitchen techniques.
        </p>
      </div>

      {/* Interactive Cuisine Category Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-14">
        {CUISINE_LIST.map((cuisine) => {
          const count = RECIPES.filter((r) => r.cuisine === cuisine).length;
          const isSelected = selectedCuisine === cuisine;
          return (
            <button
              key={cuisine}
              type="button"
              onClick={() => onSelectCuisine(cuisine)}
              className={`text-left p-5 border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#702C3C] ${
                isSelected
                  ? 'bg-[#702C3C] text-[#FAF6F0] border-[#702C3C]'
                  : 'bg-[#F2EAE0]/70 text-[#342A29] border-[#342A29]/12 hover:border-[#702C3C]/50 hover:bg-[#F2EAE0]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <h2 className="text-2xl font-serif font-medium">{cuisine}</h2>
                <span
                  className={`text-xs tabular-nums ${
                    isSelected ? 'text-[#E8D4B7]' : 'text-[#6C5D5B]'
                  }`}
                >
                  {count} {count === 1 ? 'recipe' : 'recipes'}
                </span>
              </div>
              <p
                className={`text-sm leading-relaxed ${
                  isSelected ? 'text-[#FAF6F0]/85' : 'text-[#6C5D5B]'
                }`}
              >
                {CUISINE_DESCRIPTIONS[cuisine]}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Cuisine Matching Recipes */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#342A29]/12 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#702C3C] font-medium mb-1">
              Curated Collection
            </p>
            <h2 className="text-3xl font-serif font-medium text-[#342A29]">
              {selectedCuisine} Recipes
            </h2>
          </div>
          <span className="text-sm text-[#6C5D5B] tabular-nums">
            {matchingRecipes.length} {matchingRecipes.length === 1 ? 'dish' : 'dishes'} available
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {matchingRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={onToggleFavorite}
              onSelectRecipe={onSelectRecipe}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
