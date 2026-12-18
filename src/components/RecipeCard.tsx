import { Bookmark } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { formatDuration } from '../utils/formatters';
import { RecipeVisual } from './RecipeVisual';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (slug: string) => void;
}

export function RecipeCard({
  recipe,
  isFavorite,
  onToggleFavorite,
  onSelectRecipe,
}: RecipeCardProps) {
  return (
    <article className="group flex flex-col bg-white/70 border border-[#342A29]/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(52,42,41,0.08)]">
      <div className="relative">
        <button
          type="button"
          onClick={() => onSelectRecipe(recipe.slug)}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#702C3C]"
          aria-label={`View recipe for ${recipe.name}`}
        >
          <RecipeVisual recipe={recipe} />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(recipe.id);
          }}
          aria-label={isFavorite ? `Remove ${recipe.name} from Cookbook` : `Save ${recipe.name} to Cookbook`}
          title={isFavorite ? 'Saved in My Cookbook' : 'Save to My Cookbook'}
          className={`absolute top-3 right-3 w-10 h-10 flex items-center justify-center border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#702C3C] ${
            isFavorite
              ? 'bg-[#702C3C] border-[#702C3C] text-[#FAF6F0]'
              : 'bg-[#FAF6F0]/90 border-[#342A29]/15 text-[#342A29] hover:bg-[#702C3C] hover:text-[#FAF6F0] hover:border-[#702C3C]'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6C5D5B] mb-1.5">
            <span>{recipe.cuisine}</span>
            <span aria-hidden="true">·</span>
            <span>{recipe.category}</span>
            <span aria-hidden="true">·</span>
            <span className={recipe.dietary === 'Vegetarian' ? 'text-[#3F6A44] font-medium' : 'text-[#702C3C] font-medium'}>
              {recipe.dietary === 'Vegetarian' ? 'Veg' : 'Non-Veg'}
            </span>
          </div>

          <h3 className="text-xl font-serif font-medium text-[#342A29] leading-snug">
            <button
              type="button"
              onClick={() => onSelectRecipe(recipe.slug)}
              className="text-left hover:text-[#702C3C] transition-colors focus-visible:outline-2 focus-visible:outline-[#702C3C]"
            >
              {recipe.name}
            </button>
          </h3>

          <p className="mt-2 text-sm text-[#6C5D5B] leading-relaxed line-clamp-2">
            {recipe.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#342A29]/8 flex items-center justify-between text-xs text-[#6C5D5B] tabular-nums">
          <span>{formatDuration(recipe.totalTime)}</span>
          <span>{recipe.difficulty}</span>
        </div>
      </div>
    </article>
  );
}
