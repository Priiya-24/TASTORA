import { CUISINE_LIST, RECIPES } from '../data/recipes';
import type { CuisineType, MealCategory, Recipe } from '../types/recipe';

const REASONING_OR_AI_CUES = [
  'why',
  'how come',
  'science',
  'substitute',
  'substitutes',
  'replacement',
  'replace',
  'instead of',
  'difference',
  'compare',
  'versus',
  ' vs ',
  'calories',
  'nutrition',
  'protein',
  'healthy',
  'tip',
  'tips',
  'trick',
  'secret',
  'explain',
  'history',
  'origin',
  'pair',
  'pairing',
  'wine',
  'drink',
  'without',
  'dairy-free',
  'gluten-free',
  'vegan',
  'allerg',
  'store',
  'reheat',
  'freeze',
  'leftover',
  'fluffier',
  'crispy',
  'soggy',
  'burnt',
  'thick',
  'thin',
  'spicy',
  'too salty',
];

const FOLLOWUP_PRONOUNS = [
  'it',
  'its',
  'that',
  'those',
  'them',
  'this one',
  'that one',
  'the same',
  'step ',
  'another',
  'more',
  'else',
  'other',
];

const CATALOGUE_INTENT_CUES = [
  'recipe',
  'recipes',
  'dish',
  'dishes',
  'meal',
  'meals',
  'cook',
  'make',
  'prepare',
  'ingredient',
  'ingredients',
  'menu',
  'catalogue',
  'catalog',
  'tastora',
  'available',
  'have',
  'show',
  'list',
  'find',
  'search',
  'suggest',
  'recommend',
  'vegetarian',
  'non-vegetarian',
  'non-veg',
  'veg',
  'quick',
  'fast',
  'easy',
  'under',
  'minute',
  'minutes',
  'min',
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'dessert',
  'cuisine',
  'how do i make',
  'how to make',
  'how to cook',
];

function formatRecipeLink(r: Recipe): string {
  return `[${r.name}](/recipe/${r.slug})`;
}

function formatRecipeSummaryLine(r: Recipe): string {
  return `- ${formatRecipeLink(r)} — ${r.totalTime} min (${r.cuisine}, ${r.category}, ${r.dietary}, ${r.difficulty})`;
}

function findExactRecipeMatch(q: string): Recipe | null {
  // Check longer names first to avoid partial overlap
  const sorted = [...RECIPES].sort((a, b) => b.name.length - a.name.length);
  for (const recipe of sorted) {
    if (q.includes(recipe.name.toLowerCase())) {
      return recipe;
    }
  }
  return null;
}

function extractMaxMinutes(q: string): number | null {
  const match = q.match(/(?:under|less than|within|below|<=?|in)\s*(\d{1,3})\s*(?:min|mins|minute|minutes|m\b)/i);
  if (match) return Number(match[1]);
  if (q.includes('30 min') || q.includes('30-minute') || q.includes('half an hour')) return 30;
  if (q.includes('quick') || q.includes('fast')) return 30;
  return null;
}

function extractCuisine(q: string): CuisineType | null {
  for (const cuisine of CUISINE_LIST) {
    if (q.includes(cuisine.toLowerCase())) {
      return cuisine;
    }
  }
  return null;
}

function extractCategory(q: string): MealCategory | null {
  const categories: MealCategory[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];
  for (const cat of categories) {
    if (q.includes(cat.toLowerCase())) return cat;
  }
  return null;
}

function extractDietary(q: string): 'Vegetarian' | 'Non-Vegetarian' | null {
  if (/\bnon[-\s]?veg(etarian)?\b/i.test(q)) return 'Non-Vegetarian';
  if (/\bveg(etarian)?\b/i.test(q)) return 'Vegetarian';
  return null;
}

function findRecipesByIngredients(q: string): { matched: Recipe[]; terms: string[] } {
  const stopWords = new Set([
    'what', 'can', 'cook', 'make', 'with', 'using', 'have', 'from', 'the', 'and',
    'for', 'some', 'any', 'recipes', 'recipe', 'dishes', 'dish', 'ingredients',
    'ingredient', 'tastora', 'show', 'find', 'suggest', 'give', 'ideas', 'got',
    'there', 'are', 'which', 'that', 'this', 'food', 'meal', 'meals', 'prepare',
    'do', 'you', 'in', 'my', 'pantry', 'fridge', 'kitchen', 'use', 'only',
  ]);

  const tokens = q
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !stopWords.has(t));

  if (tokens.length === 0) return { matched: [], terms: [] };

  const matchedTerms = new Set<string>();
  const matched = RECIPES.filter((recipe) => {
    const ingText = recipe.ingredients.map((i) => i.name.toLowerCase()).join(' ');
    return tokens.some((token) => {
      const singular = token.endsWith('s') && token.length > 4 ? token.slice(0, -1) : token;
      if (ingText.includes(token) || ingText.includes(singular)) {
        matchedTerms.add(token);
        return true;
      }
      return false;
    });
  });

  return { matched, terms: Array.from(matchedTerms) };
}

export function tryLocalRecipeReply(rawQuery: string, hasHistory: boolean): string | null {
  const trimmed = rawQuery.trim();
  if (!trimmed || trimmed.length > 140) return null;

  const q = trimmed.toLowerCase();

  // Always route reasoning, cooking science, substitutions, or non-catalogue questions to Gemini
  if (REASONING_OR_AI_CUES.some((cue) => q.includes(cue))) {
    return null;
  }

  // Route conversational follow-ups with pronouns to Gemini when a chat is already active
  if (hasHistory && FOLLOWUP_PRONOUNS.some((p) => new RegExp(`\\b${p.trim()}\\b`, 'i').test(q))) {
    return null;
  }

  const exactRecipe = findExactRecipeMatch(q);
  if (exactRecipe) {
    const wantsIngredientsOnly =
      (q.includes('ingredient') || q.includes('require') || q.includes('need')) &&
      !q.includes('step') &&
      !q.includes('prepare') &&
      !q.includes('instruction') &&
      !q.includes('how to') &&
      !q.includes('how do i');

    const wantsStepsOnly =
      (q.includes('how do i') ||
        q.includes('how to') ||
        q.includes('prepare') ||
        q.includes('step') ||
        q.includes('instruction')) &&
      !q.includes('ingredient');

    const ingList = exactRecipe.ingredients
      .map(
        (i) =>
          `- ${i.amount !== null ? `${i.amount} ${i.unit} ` : `${i.unit} `}${i.name}${i.note ? ` (${i.note})` : ''}`
      )
      .join('\n');

    const stepList = exactRecipe.instructions
      .map((s, idx) => `${idx + 1}. ${s}`)
      .join('\n');

    if (wantsIngredientsOnly) {
      return `Here are the ingredients for ${formatRecipeLink(exactRecipe)} (${exactRecipe.servings} servings · ${exactRecipe.totalTime} min total):\n\n${ingList}\n\nOpen ${formatRecipeLink(exactRecipe)} to scale servings or view full cooking steps.`;
    }

    if (wantsStepsOnly) {
      return `Here is how to prepare ${formatRecipeLink(exactRecipe)} (${exactRecipe.prepTime} min prep · ${exactRecipe.cookTime} min cook):\n\n${stepList}\n\nYou can also check off steps and scale ingredients on ${formatRecipeLink(exactRecipe)}.`;
    }

    return `${formatRecipeLink(exactRecipe)} — ${exactRecipe.cuisine} · ${exactRecipe.category} · ${exactRecipe.dietary} · ${exactRecipe.totalTime} min (${exactRecipe.servings} servings)\n\n${exactRecipe.description}\n\n**Key Ingredients:**\n${exactRecipe.ingredients
      .slice(0, 6)
      .map((i) => `- ${i.amount !== null ? `${i.amount} ${i.unit} ` : ''}${i.name}`)
      .join('\n')}\n\nView the full ingredient list and step-by-step method on ${formatRecipeLink(exactRecipe)}.`;
  }

  // Must show clear catalogue/recipe lookup intent for filter/search shortcuts
  const cuisine = extractCuisine(q);
  const dietary = extractDietary(q);
  const maxMinutes = extractMaxMinutes(q);
  const category = extractCategory(q);
  const hasCatalogueIntent =
    CATALOGUE_INTENT_CUES.some((cue) => q.includes(cue)) ||
    Boolean(cuisine || dietary || maxMinutes !== null || category);

  if (!hasCatalogueIntent) {
    return null;
  }

  // Check if user asked for all recipes available on TASTORA
  const asksAllRecipes =
    (q.includes('which recipes') ||
      q.includes('all recipes') ||
      q.includes('what recipes') ||
      q.includes('list recipes') ||
      q.includes('available')) &&
    !cuisine &&
    !dietary &&
    maxMinutes === null &&
    !category;

  if (asksAllRecipes) {
    const indian = RECIPES.filter((r) => r.cuisine === 'Indian').map(formatRecipeLink).join(', ');
    const intl = RECIPES.filter((r) => r.cuisine !== 'Indian').map(formatRecipeLink).join(', ');
    return `TASTORA features **24 curated recipes** across 9 cuisines:\n\n**Indian (12):** ${indian}\n\n**International (12):** ${intl}\n\nClick any dish to open its full recipe, or ask me to filter by ingredient, cooking time, or diet.`;
  }

  // Apply structured local filters (cuisine, dietary, maxMinutes, category)
  if (cuisine || dietary || maxMinutes !== null || category) {
    const filtered = RECIPES.filter((r) => {
      if (cuisine && r.cuisine !== cuisine) return false;
      if (dietary && r.dietary !== dietary) return false;
      if (maxMinutes !== null && r.totalTime > maxMinutes) return false;
      if (category && r.category !== category) return false;
      return true;
    });

    if (filtered.length === 0) {
      return null;
    }

    const filterLabels = [
      dietary,
      cuisine,
      category,
      maxMinutes !== null ? `under ${maxMinutes} minutes` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    return `Here are the **${filtered.length}** TASTORA recipes matching **${filterLabels}**:\n\n${filtered
      .map(formatRecipeSummaryLine)
      .join('\n')}`;
  }

  // Ingredient search (e.g. "What can I cook with chickpeas?")
  const { matched, terms } = findRecipesByIngredients(q);
  if (matched.length > 0 && terms.length > 0) {
    return `Using **${terms.join(', ')}**, you can make ${
      matched.length === 1 ? 'this TASTORA recipe' : `these ${matched.length} TASTORA recipes`
    }:\n\n${matched.slice(0, 8).map(formatRecipeSummaryLine).join('\n')}`;
  }

  return null;
}
