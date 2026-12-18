import { useEffect, useState } from 'react';
import { RECIPES } from './data/recipes';
import type { CuisineType, DayOfWeek, MealSlot, WeeklyMealPlan } from './types/recipe';
import {
  createEmptyMealPlan,
  loadFavorites,
  loadMealPlan,
  saveFavorites,
  saveMealPlan,
} from './utils/storage';
import { Header, type NavRoute } from './components/Header';
import { Footer } from './components/Footer';
import { TastyChat } from './components/TastyChat';
import { HomePage } from './pages/HomePage';
import { ExplorePage, type ExploreFilters } from './pages/ExplorePage';
import { CuisinesPage } from './pages/CuisinesPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { CookbookPage } from './pages/CookbookPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { AboutPage } from './pages/AboutPage';

interface ParsedLocation {
  route: NavRoute;
  recipeSlug?: string;
}

function parsePath(pathname: string): ParsedLocation {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { route: 'home' };
  if (clean === '/explore') return { route: 'explore' };
  if (clean === '/cuisines') return { route: 'cuisines' };
  if (clean === '/cookbook') return { route: 'cookbook' };
  if (clean === '/meal-planner') return { route: 'meal-planner' };
  if (clean === '/about') return { route: 'about' };
  if (clean.startsWith('/recipe/')) {
    const slug = clean.slice('/recipe/'.length);
    return { route: 'recipe', recipeSlug: slug };
  }
  return { route: 'home' };
}

function routeToPath(route: NavRoute, slug?: string): string {
  switch (route) {
    case 'home':
      return '/';
    case 'explore':
      return '/explore';
    case 'cuisines':
      return '/cuisines';
    case 'cookbook':
      return '/cookbook';
    case 'meal-planner':
      return '/meal-planner';
    case 'about':
      return '/about';
    case 'recipe':
      return slug ? `/recipe/${slug}` : '/explore';
  }
}

export default function App() {
  const [locationState, setLocationState] = useState<ParsedLocation>(() =>
    parsePath(window.location.pathname)
  );
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [mealPlan, setMealPlan] = useState<WeeklyMealPlan>(() => loadMealPlan());
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineType>('Indian');
  const [exploreFilters, setExploreFilters] = useState<ExploreFilters>({
    query: '',
    cuisine: 'All',
    dietary: 'All',
    maxTime: 'All',
    category: 'All',
  });
  const [tastyOpen, setTastyOpen] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      setLocationState(parsePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (route: NavRoute, slug?: string) => {
    const nextPath = routeToPath(route, slug);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setLocationState({ route, recipeSlug: slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (recipeId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [...prev, recipeId];
      saveFavorites(next);
      return next;
    });
  };

  const handleAssignMeal = (day: DayOfWeek, slot: MealSlot, recipeId: string) => {
    setMealPlan((prev) => {
      const next: WeeklyMealPlan = {
        ...prev,
        [day]: {
          ...prev[day],
          [slot]: recipeId,
        },
      };
      saveMealPlan(next);
      return next;
    });
  };

  const handleRemoveMeal = (day: DayOfWeek, slot: MealSlot) => {
    setMealPlan((prev) => {
      const next: WeeklyMealPlan = {
        ...prev,
        [day]: {
          ...prev[day],
          [slot]: null,
        },
      };
      saveMealPlan(next);
      return next;
    });
  };

  const handleClearWeek = () => {
    const empty = createEmptyMealPlan();
    setMealPlan(empty);
    saveMealPlan(empty);
  };

  const handleSelectRecipe = (slug: string) => {
    navigate('recipe', slug);
  };

  const handleSelectCuisine = (cuisine: CuisineType) => {
    setSelectedCuisine(cuisine);
    navigate('cuisines');
  };

  const handleQuickSearch = (query: string) => {
    setExploreFilters({
      query,
      cuisine: 'All',
      dietary: 'All',
      maxTime: 'All',
      category: 'All',
    });
    navigate('explore');
  };

  const activeRecipe =
    locationState.route === 'recipe' && locationState.recipeSlug
      ? RECIPES.find((r) => r.slug === locationState.recipeSlug)
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#342A29]">
      <Header
        activeRoute={locationState.route}
        favoritesCount={favorites.length}
        onNavigate={(route) => navigate(route)}
        onQuickSearch={handleQuickSearch}
      />

      <main className="flex-1">
        {locationState.route === 'home' && (
          <HomePage
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectRecipe={handleSelectRecipe}
            onExplore={() => navigate('explore')}
            onSelectCuisine={handleSelectCuisine}
            onOpenTasty={() => setTastyOpen(true)}
          />
        )}

        {locationState.route === 'explore' && (
          <ExplorePage
            filters={exploreFilters}
            onChangeFilters={setExploreFilters}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectRecipe={handleSelectRecipe}
          />
        )}

        {locationState.route === 'cuisines' && (
          <CuisinesPage
            selectedCuisine={selectedCuisine}
            onSelectCuisine={setSelectedCuisine}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectRecipe={handleSelectRecipe}
          />
        )}

        {locationState.route === 'recipe' && (
          activeRecipe ? (
            <RecipeDetailPage
              recipe={activeRecipe}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onSelectRecipe={handleSelectRecipe}
              onBack={() => navigate('explore')}
              onAddToMealPlan={handleAssignMeal}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 py-20 text-center">
              <h1 className="text-3xl font-serif font-medium text-[#342A29]">
                Recipe Not Found
              </h1>
              <p className="mt-3 text-sm text-[#6C5D5B]">
                We couldn&apos;t find that recipe in the TASTORA catalogue. Explore our 24 curated recipes below.
              </p>
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="mt-6 px-6 py-3 bg-[#702C3C] text-[#FAF6F0] text-sm font-medium hover:bg-[#58202D] transition-colors"
              >
                Explore Recipes
              </button>
            </div>
          )
        )}

        {locationState.route === 'cookbook' && (
          <CookbookPage
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectRecipe={handleSelectRecipe}
            onExplore={() => navigate('explore')}
          />
        )}

        {locationState.route === 'meal-planner' && (
          <MealPlannerPage
            mealPlan={mealPlan}
            onAssignMeal={handleAssignMeal}
            onRemoveMeal={handleRemoveMeal}
            onClearWeek={handleClearWeek}
            onSelectRecipe={handleSelectRecipe}
          />
        )}

        {locationState.route === 'about' && (
          <AboutPage
            onExplore={() => navigate('explore')}
            onOpenTasty={() => setTastyOpen(true)}
          />
        )}
      </main>

      <Footer
        onNavigate={(route) => navigate(route)}
        onSelectCuisine={handleSelectCuisine}
        onOpenTasty={() => setTastyOpen(true)}
      />

      <TastyChat
        isOpen={tastyOpen}
        onToggle={setTastyOpen}
        onNavigateToRecipe={handleSelectRecipe}
      />
    </div>
  );
}
