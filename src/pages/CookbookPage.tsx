import { Bookmark, Trash2 } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { RecipeCard } from '../components/RecipeCard';

interface CookbookPageProps {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (slug: string) => void;
  onExplore: () => void;
}

export function CookbookPage({
  favorites,
  onToggleFavorite,
  onSelectRecipe,
  onExplore,
}: CookbookPageProps) {
  const savedRecipes = RECIPES.filter((r) => favorites.includes(r.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-[#342A29]/12 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#702C3C] font-medium mb-2">
            Personal Archive
          </p>
          <h1 className="text-4xl sm:text-5xl font-serif font-medium text-[#342A29]">
            My Cookbook
          </h1>
        </div>
        <p className="text-sm text-[#6C5D5B] tabular-nums">
          {savedRecipes.length} {savedRecipes.length === 1 ? 'saved recipe' : 'saved recipes'}
        </p>
      </div>

      {savedRecipes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {savedRecipes.map((recipe) => (
            <div key={recipe.id} className="flex flex-col">
              <RecipeCard
                recipe={recipe}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onSelectRecipe={onSelectRecipe}
              />
              <button
                type="button"
                onClick={() => onToggleFavorite(recipe.id)}
                className="mt-2 py-2 px-3 text-xs font-medium text-[#6C5D5B] hover:text-[#702C3C] border border-[#342A29]/10 bg-[#F2EAE0]/60 hover:bg-[#F2EAE0] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove from My Cookbook</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#F2EAE0] border border-[#342A29]/10 py-16 px-6 text-center max-w-xl mx-auto">
          <Bookmark className="w-8 h-8 text-[#702C3C] mx-auto mb-4" />
          <h2 className="text-2xl font-serif font-medium text-[#342A29]">
            Your Cookbook is Awaiting Its First Recipe
          </h2>
          <p className="mt-3 text-sm text-[#6C5D5B] leading-relaxed">
            Bookmark any Indian or international dish across TASTORA to build your personal kitchen collection—saved automatically in your browser.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-6 px-6 py-3 bg-[#702C3C] text-[#FAF6F0] text-sm font-medium hover:bg-[#58202D] transition-colors"
          >
            Explore Recipes
          </button>
        </div>
      )}
    </div>
  );
}
