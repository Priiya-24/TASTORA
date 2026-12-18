import type { CuisineType } from '../types/recipe';
import type { NavRoute } from './Header';

interface FooterProps {
  onNavigate: (route: NavRoute) => void;
  onSelectCuisine: (cuisine: CuisineType) => void;
  onOpenTasty: () => void;
}

const FOOTER_CUISINES: CuisineType[] = [
  'Indian',
  'Italian',
  'Korean',
  'Japanese',
  'Thai',
  'Mediterranean',
];

export function Footer({ onNavigate, onSelectCuisine, onOpenTasty }: FooterProps) {
  return (
    <footer className="bg-[#342A29] text-[#FAF6F0] border-t border-[#E8D4B7]/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#FAF6F0]/12">
          <div className="md:col-span-2 max-w-md">
            <span className="font-serif text-2xl tracking-[0.06em] font-semibold text-[#E8D4B7]">
              TASTORA
            </span>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#E8D4B7]/80">
              Discover. Cook. Enjoy.
            </p>
            <p className="mt-4 text-sm text-[#FAF6F0]/75 leading-relaxed">
              An editorial culinary journal celebrating Indian heritage classics and global home cooking, curated with practical precision for everyday kitchens.
            </p>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.16em] text-[#E8D4B7] font-medium mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/80">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#E8D4B7] transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('explore')} className="hover:text-[#E8D4B7] transition-colors">
                  Explore Recipes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('cuisines')} className="hover:text-[#E8D4B7] transition-colors">
                  Cuisines
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('cookbook')} className="hover:text-[#E8D4B7] transition-colors">
                  My Cookbook
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('meal-planner')} className="hover:text-[#E8D4B7] transition-colors">
                  Meal Planner
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#E8D4B7] transition-colors">
                  About TASTORA
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.16em] text-[#E8D4B7] font-medium mb-4">
              Cuisines & Companion
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/80">
              {FOOTER_CUISINES.map((cuisine) => (
                <li key={cuisine}>
                  <button
                    type="button"
                    onClick={() => onSelectCuisine(cuisine)}
                    className="hover:text-[#E8D4B7] transition-colors"
                  >
                    {cuisine} Kitchen
                  </button>
                </li>
              ))}
              <li className="pt-2">
                <button
                  type="button"
                  onClick={onOpenTasty}
                  className="text-[#E8D4B7] hover:underline font-medium"
                >
                  Ask TASTY AI
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FAF6F0]/60">
          <p>© {new Date().getFullYear()} TASTORA. Crafted for curious cooks everywhere.</p>
          <p>24 curated Indian & international recipes · Powered by TASTY AI</p>
        </div>
      </div>
    </footer>
  );
}
