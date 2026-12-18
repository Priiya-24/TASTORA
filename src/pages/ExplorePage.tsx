import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CUISINE_LIST, RECIPES } from '../data/recipes';
import type { CuisineType, DietaryType, MealCategory } from '../types/recipe';
import { RecipeCard } from '../components/RecipeCard';

export interface ExploreFilters {
  query: string;
  cuisine: CuisineType | 'All';
  dietary: DietaryType | 'All';
  maxTime: 'All' | '30' | '45' | '46+';
  category: MealCategory | 'All';
}

interface ExplorePageProps {
  filters: ExploreFilters;
  onChangeFilters: (next: ExploreFilters) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (slug: string) => void;
}

const CATEGORIES: Array<MealCategory | 'All'> = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snack',
  'Dessert',
];

export function ExplorePage({
  filters,
  onChangeFilters,
  favorites,
  onToggleFavorite,
  onSelectRecipe,
}: ExplorePageProps) {
  const clearFilters = () => {
    onChangeFilters({
      query: '',
      cuisine: 'All',
      dietary: 'All',
      maxTime: 'All',
      category: 'All',
    });
  };

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.cuisine !== 'All' ||
    filters.dietary !== 'All' ||
    filters.maxTime !== 'All' ||
    filters.category !== 'All';

  const filteredRecipes = RECIPES.filter((recipe) => {
    const q = filters.query.trim().toLowerCase();
    if (q) {
      const matchesName = recipe.name.toLowerCase().includes(q);
      const matchesCuisine = recipe.cuisine.toLowerCase().includes(q);
      const matchesIngredient = recipe.ingredients.some((ing) =>
        ing.name.toLowerCase().includes(q)
      );
      if (!matchesName && !matchesCuisine && !matchesIngredient) return false;
    }

    if (filters.cuisine !== 'All' && recipe.cuisine !== filters.cuisine) {
      return false;
    }

    if (filters.dietary !== 'All' && recipe.dietary !== filters.dietary) {
      return false;
    }

    if (filters.category !== 'All' && recipe.category !== filters.category) {
      return false;
    }

    if (filters.maxTime === '30' && recipe.totalTime > 30) return false;
    if (filters.maxTime === '45' && recipe.totalTime > 45) return false;
    if (filters.maxTime === '46+' && recipe.totalTime <= 45) return false;

    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="pb-8 border-b border-[#342A29]/12 mb-8">
        <p className="text-xs uppercase tracking-[0.18em] text-[#702C3C] font-medium mb-2">
          Curated Catalogue
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="text-4xl sm:text-5xl font-serif font-medium text-[#342A29]">
            Explore Recipes
          </h1>
          <p className="text-sm text-[#6C5D5B] tabular-nums">
            Showing {filteredRecipes.length} of {RECIPES.length} recipes
          </p>
        </div>
      </div>

      {/* Search and Filters Panel */}
      <div className="bg-[#F2EAE0] border border-[#342A29]/10 p-5 sm:p-6 mb-10 space-y-5">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6C5D5B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
              placeholder="Search by recipe name or ingredient (e.g. Paneer, Pasta, Garlic, Chickpeas)..."
              aria-label="Search recipes by name or ingredient"
              className="w-full pl-10 pr-10 py-3 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29] placeholder:text-[#6C5D5B]/75 focus:outline-none focus:border-[#702C3C]"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, query: '' })}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6C5D5B] hover:text-[#342A29]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-5 py-3 border border-[#702C3C] text-[#702C3C] text-sm font-medium hover:bg-[#702C3C] hover:text-[#FAF6F0] transition-colors whitespace-nowrap shrink-0"
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-[#342A29]/8">
          <div>
            <label htmlFor="filter-cuisine" className="block text-xs font-medium text-[#6C5D5B] mb-1.5">
              Cuisine
            </label>
            <select
              id="filter-cuisine"
              value={filters.cuisine}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  cuisine: e.target.value as CuisineType | 'All',
                })
              }
              className="w-full px-3 py-2.5 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29] focus:outline-none focus:border-[#702C3C]"
            >
              <option value="All">All Cuisines</option>
              {CUISINE_LIST.map((cuisine) => (
                <option key={cuisine} value={cuisine}>
                  {cuisine}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-dietary" className="block text-xs font-medium text-[#6C5D5B] mb-1.5">
              Dietary
            </label>
            <select
              id="filter-dietary"
              value={filters.dietary}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  dietary: e.target.value as DietaryType | 'All',
                })
              }
              className="w-full px-3 py-2.5 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29] focus:outline-none focus:border-[#702C3C]"
            >
              <option value="All">All Dietary</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-time" className="block text-xs font-medium text-[#6C5D5B] mb-1.5">
              Total Preparation Time
            </label>
            <select
              id="filter-time"
              value={filters.maxTime}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  maxTime: e.target.value as ExploreFilters['maxTime'],
                })
              }
              className="w-full px-3 py-2.5 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29] focus:outline-none focus:border-[#702C3C]"
            >
              <option value="All">Any Duration</option>
              <option value="30">Under 30 minutes</option>
              <option value="45">45 minutes or less</option>
              <option value="46+">Over 45 minutes</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-[#6C5D5B] mb-1.5">
              Meal Category
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  category: e.target.value as MealCategory | 'All',
                })
              }
              className="w-full px-3 py-2.5 bg-[#FAF6F0] border border-[#342A29]/15 text-sm text-[#342A29] focus:outline-none focus:border-[#702C3C]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Meals' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid or Friendly Empty State */}
      {filteredRecipes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={onToggleFavorite}
              onSelectRecipe={onSelectRecipe}
            />
          ))}
        </div>
      ) : (
        <div className="bg-[#F2EAE0] border border-[#342A29]/10 py-16 px-6 text-center max-w-xl mx-auto">
          <SlidersHorizontal className="w-8 h-8 text-[#702C3C] mx-auto mb-4" />
          <h2 className="text-2xl font-serif font-medium text-[#342A29]">
            No matching recipes found
          </h2>
          <p className="mt-2 text-sm text-[#6C5D5B] leading-relaxed">
            Try searching for another ingredient or broadening your cuisine, time, or dietary filters to explore our full 24-recipe collection.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 px-6 py-3 bg-[#702C3C] text-[#FAF6F0] text-sm font-medium hover:bg-[#58202D] transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
