import { useState } from 'react';
import { ArrowRight, ChefHat } from 'lucide-react';
import { CUISINE_DESCRIPTIONS, RECIPES } from '../data/recipes';
import type { CuisineType } from '../types/recipe';
import { HERO_IMAGE } from '../utils/recipeImages';
import { RecipeCard } from '../components/RecipeCard';

interface HomePageProps {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRecipe: (slug: string) => void;
  onExplore: () => void;
  onSelectCuisine: (cuisine: CuisineType) => void;
  onOpenTasty: () => void;
}

const FEATURED_CUISINES: CuisineType[] = [
  'Indian',
  'Italian',
  'Korean',
  'Japanese',
  'Thai',
  'Mediterranean',
];

export function HomePage({
  favorites,
  onToggleFavorite,
  onSelectRecipe,
  onExplore,
  onSelectCuisine,
  onOpenTasty,
}: HomePageProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  const featuredRecipes = RECIPES.filter((r) => r.featured).slice(0, 3);
  const quickRecipes = RECIPES.filter((r) => r.totalTime <= 30).slice(0, 4);
  const vegetarianRecipes = RECIPES.filter(
    (r) => r.dietary === 'Vegetarian' && !r.featured
  ).slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative border-b border-[#342A29]/12 bg-[#FAF6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center py-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#702C3C] font-medium mb-4">
                TASTORA · Discover. Cook. Enjoy.
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-serif font-medium text-[#342A29] leading-[1.1] text-balance">
                A World of Flavour, Curated for You.
              </h1>
              <p className="mt-5 text-base text-[#6C5D5B] leading-relaxed max-w-lg">
                An editorial culinary archive bringing together timeless Indian classics and beloved international dishes—tested for modern home kitchens and paired with TASTY, your personal AI cooking companion.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExplore}
                  className="px-6 py-3.5 bg-[#702C3C] text-[#FAF6F0] text-sm font-medium inline-flex items-center gap-2.5 hover:bg-[#58202D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#702C3C]"
                >
                  <span>Explore Recipes</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenTasty}
                  className="px-6 py-3.5 border border-[#342A29]/25 text-[#342A29] text-sm font-medium hover:border-[#702C3C] hover:text-[#702C3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#702C3C]"
                >
                  Ask TASTY AI
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[380px] bg-[#E8D4B7]/40 overflow-hidden border border-[#342A29]/10">
                {!heroImgError ? (
                  <img
                    src={HERO_IMAGE}
                    alt="TASTORA curated dining table with Indian curry, saffron biryani, handmade pasta, and warm flatbreads"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#F2EAE0]">
                    <ChefHat className="w-10 h-10 text-[#702C3C] mb-3" />
                    <p className="font-serif text-2xl text-[#342A29]">TASTORA Editorial Table</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Recipes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#342A29]/12 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#702C3C] font-medium mb-2">
              Chef&apos;s Selection
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#342A29]">
              Featured Recipes
            </h2>
          </div>
          <button
            type="button"
            onClick={onExplore}
            className="text-sm font-medium text-[#702C3C] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>Browse all 24 recipes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {featuredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={onToggleFavorite}
              onSelectRecipe={onSelectRecipe}
            />
          ))}
        </div>
      </section>

      {/* Popular Indian & International Cuisines */}
      <section className="bg-[#F2EAE0] border-y border-[#342A29]/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#342A29]/12 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#702C3C] font-medium mb-2">
                Global Pantry
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#342A29]">
                Popular Cuisines
              </h2>
            </div>
            <p className="text-sm text-[#6C5D5B] max-w-md">
              From velvety North Indian curries and crisp dosas to Italian pasta, Korean stone bowls, and Thai curries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_CUISINES.map((cuisine) => {
              const count = RECIPES.filter((r) => r.cuisine === cuisine).length;
              return (
                <button
                  key={cuisine}
                  type="button"
                  onClick={() => onSelectCuisine(cuisine)}
                  className="group text-left p-6 bg-[#FAF6F0] border border-[#342A29]/10 hover:border-[#702C3C]/50 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-2">
                      <h3 className="text-2xl font-serif font-medium text-[#342A29] group-hover:text-[#702C3C] transition-colors">
                        {cuisine}
                      </h3>
                      <span className="text-xs text-[#6C5D5B] tabular-nums whitespace-nowrap">
                        {count} {count === 1 ? 'recipe' : 'recipes'}
                      </span>
                    </div>
                    <p className="text-sm text-[#6C5D5B] leading-relaxed">
                      {CUISINE_DESCRIPTIONS[cuisine]}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#702C3C]">
                    <span>Explore {cuisine}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick and Easy Recipes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#342A29]/12 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#702C3C] font-medium mb-2">
              30 Minutes or Less
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#342A29]">
              Quick &amp; Easy Kitchens
            </h2>
          </div>
          <p className="text-sm text-[#6C5D5B]">
            Weeknight dishes built for brisk preparation without sacrificing flavour.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={onToggleFavorite}
              onSelectRecipe={onSelectRecipe}
            />
          ))}
        </div>
      </section>

      {/* Vegetarian Favourites */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#342A29]/12 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#3F6A44] font-medium mb-2">
              Plant-Forward Table
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#342A29]">
              Vegetarian Favourites
            </h2>
          </div>
          <p className="text-sm text-[#6C5D5B]">
            Vibrant vegetarian classics across Indian and global culinary traditions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {vegetarianRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={onToggleFavorite}
              onSelectRecipe={onSelectRecipe}
            />
          ))}
        </div>
      </section>

      {/* TASTY AI Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="bg-[#702C3C] text-[#FAF6F0] p-8 sm:p-12 lg:p-16 border border-[#702C3C]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#E8D4B7] font-medium mb-3">
                Your Culinary Companion
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#FAF6F0] text-balance">
                Meet TASTY — Intelligent Guidance at Your Stove.
              </h2>
              <p className="mt-4 text-base text-[#FAF6F0]/85 leading-relaxed max-w-2xl">
                Ask TASTY what to cook with ingredients already in your pantry, explore vegetarian or 30-minute TASTORA dishes, check step-by-step instructions, or ask everyday questions beyond the kitchen.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                type="button"
                onClick={onOpenTasty}
                className="px-7 py-4 bg-[#E8D4B7] text-[#342A29] text-sm font-semibold hover:bg-[#FAF6F0] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6F0]"
              >
                Open TASTY Chat
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
