import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';

export type NavRoute =
  | 'home'
  | 'explore'
  | 'cuisines'
  | 'cookbook'
  | 'meal-planner'
  | 'about'
  | 'recipe';

interface HeaderProps {
  activeRoute: NavRoute;
  favoritesCount: number;
  onNavigate: (route: NavRoute) => void;
  onQuickSearch: (query: string) => void;
}

const NAV_ITEMS: Array<{ route: NavRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'explore', label: 'Explore Recipes' },
  { route: 'cuisines', label: 'Cuisines' },
  { route: 'cookbook', label: 'My Cookbook' },
  { route: 'meal-planner', label: 'Meal Planner' },
  { route: 'about', label: 'About' },
];

export function Header({
  activeRoute,
  favoritesCount,
  onNavigate,
  onQuickSearch,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleLinkClick = (route: NavRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch(searchTerm.trim());
    setSearchOpen(false);
    setSearchTerm('');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-sm border-b border-[#342A29]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-serif text-2xl font-semibold tracking-[0.06em] text-[#342A29] hover:text-[#702C3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#702C3C]"
        >
          TASTORA
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeRoute === item.route ||
              (activeRoute === 'recipe' && item.route === 'explore');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#702C3C] ${
                  isActive
                    ? 'text-[#702C3C]'
                    : 'text-[#342A29]/80 hover:text-[#702C3C]'
                }`}
              >
                {item.label}
                {item.route === 'cookbook' && favoritesCount > 0 ? ` (${favoritesCount})` : ''}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#702C3C]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search trigger & mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search recipes"
            className="w-10 h-10 flex items-center justify-center text-[#342A29] hover:text-[#702C3C] hover:bg-[#E8D4B7]/35 transition-colors focus-visible:outline-2 focus-visible:outline-[#702C3C]"
          >
            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-11 h-11 flex items-center justify-center text-[#342A29] hover:text-[#702C3C] transition-colors focus-visible:outline-2 focus-visible:outline-[#702C3C]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable quick search bar */}
      {searchOpen && (
        <div className="border-t border-[#342A29]/10 bg-[#FAF6F0]">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-[#6C5D5B] shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search recipes by dish name or ingredient (e.g. paneer, garlic, pasta)..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-[#342A29] placeholder:text-[#6C5D5B]/75 focus:outline-none py-1.5"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-[#702C3C] text-[#FAF6F0] hover:bg-[#58202D] transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          className="lg:hidden border-t border-[#342A29]/10 bg-[#FAF6F0] px-4 py-4 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`w-full text-left px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E8D4B7]/45 text-[#702C3C]'
                    : 'text-[#342A29] hover:bg-[#E8D4B7]/25'
                }`}
              >
                {item.label}
                {item.route === 'cookbook' && favoritesCount > 0 ? ` (${favoritesCount})` : ''}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
