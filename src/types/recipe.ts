export type CuisineType =
  | 'Indian'
  | 'Italian'
  | 'Chinese'
  | 'Korean'
  | 'Japanese'
  | 'Mexican'
  | 'Thai'
  | 'Mediterranean'
  | 'American';

export type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Dessert';

export type Difficulty = 'Easy' | 'Medium' | 'Refined';

export type DietaryType = 'Vegetarian' | 'Non-Vegetarian';

export interface Ingredient {
  name: string;
  amount: number | null;
  unit: string;
  note?: string;
}

export interface Recipe {
  id: string;
  slug: string;
  name: string;
  cuisine: CuisineType;
  category: MealCategory;
  dietary: DietaryType;
  difficulty: Difficulty;
  prepTime: number;
  cookTime: number;
  totalTime: number;
  servings: number;
  description: string;
  editorialNote: string;
  ingredients: Ingredient[];
  instructions: string[];
  featured?: boolean;
}

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner';

export type WeeklyMealPlan = Record<DayOfWeek, Record<MealSlot, string | null>>;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isLocal?: boolean;
  isError?: boolean;
  errorType?: 'MISSING_API_KEY' | 'RATE_LIMIT' | 'AUTH_ERROR' | 'NETWORK' | 'GENERAL';
}
