import { useState } from 'react';
import { ArrowRight, ChefHat } from 'lucide-react';
import { HERO_IMAGE } from '../utils/recipeImages';

interface AboutPageProps {
  onExplore: () => void;
  onOpenTasty: () => void;
}

export function AboutPage({ onExplore, onOpenTasty }: AboutPageProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-3xl pb-10 border-b border-[#342A29]/12 mb-12">
        <p className="text-xs uppercase tracking-[0.2em] text-[#702C3C] font-medium mb-3">
          About TASTORA
        </p>
        <h1 className="text-4xl sm:text-5xl font-serif font-medium text-[#342A29] leading-[1.12] text-balance">
          Celebrating the Craft of Home Cooking Across Borders.
        </h1>
        <p className="mt-5 text-lg text-[#6C5D5B] leading-relaxed">
          Discover. Cook. Enjoy. TASTORA is a modern culinary publication and cooking companion uniting vibrant Indian traditions with iconic dishes from across the globe.
        </p>
      </div>

      {/* Editorial Feature Image */}
      <div className="mb-14 border border-[#342A29]/12 bg-[#F2EAE0] overflow-hidden aspect-[16/9]">
        {!imgError ? (
          <img
            src={HERO_IMAGE}
            alt="TASTORA dining table featuring Indian curries, saffron rice, pasta, and warm flatbreads"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center">
            <ChefHat className="w-10 h-10 text-[#702C3C] mb-3" />
            <p className="font-serif text-2xl text-[#342A29]">TASTORA Editorial Kitchen</p>
          </div>
        )}
      </div>

      {/* Brand Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-[#342A29]/12">
        <div className="lg:col-span-4">
          <h2 className="text-2xl font-serif font-medium text-[#342A29]">
            Our Culinary Philosophy
          </h2>
          <p className="mt-2 text-sm text-[#6C5D5B]">
            24 complete recipes · 9 global cuisines · Built for real kitchens.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-5 text-base text-[#342A29]/90 leading-relaxed max-w-prose">
          <p className="first-letter:text-5xl first-letter:font-serif first-letter:font-medium first-letter:text-[#702C3C] first-letter:float-left first-letter:mr-3 first-letter:mt-1">
            Great home cooking begins with clarity and inspiration. TASTORA was founded on a simple conviction: whether you are tempering whole cumin in warm ghee for Dal Tadka or emulsifying starchy pasta water into Creamy Mushroom Tagliatelle, every dish deserves thoughtful guidance without clutter.
          </p>
          <p>
            Our curated collection spans twelve beloved Indian classics—from velvety Paneer Butter Masala and crisp Masala Dosa to aromatic Vegetable Biryani—alongside twelve timeless international favourites spanning Italian, Korean, Japanese, Thai, Mexican, Chinese, Mediterranean, and American kitchens.
          </p>
          <p>
            Alongside your personal Cookbook and weekly Meal Planner, TASTORA brings TASTY into the kitchen: an intelligent cooking companion grounded in our recipe catalogue and ready to help with ingredient ideas, cooking science, and everyday questions alike.
          </p>
        </div>
      </div>

      <div className="pt-12 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onExplore}
          className="px-6 py-3.5 bg-[#702C3C] text-[#FAF6F0] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#58202D] transition-colors"
        >
          <span>Explore the Collection</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenTasty}
          className="px-6 py-3.5 border border-[#342A29]/25 text-[#342A29] text-sm font-medium hover:border-[#702C3C] hover:text-[#702C3C] transition-colors"
        >
          Chat with TASTY AI
        </button>
      </div>
    </div>
  );
}
