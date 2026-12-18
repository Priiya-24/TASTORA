import type { DayOfWeek, MealSlot, WeeklyMealPlan } from '../types/recipe';

const FAVORITES_KEY = 'tastora_favorites_v1';
const MEAL_PLAN_KEY = 'tastora_meal_plan_v1';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner'];

export function createEmptyMealPlan(): WeeklyMealPlan {
  return {
    Monday: { Breakfast: null, Lunch: null, Dinner: null },
    Tuesday: { Breakfast: null, Lunch: null, Dinner: null },
    Wednesday: { Breakfast: null, Lunch: null, Dinner: null },
    Thursday: { Breakfast: null, Lunch: null, Dinner: null },
    Friday: { Breakfast: null, Lunch: null, Dinner: null },
    Saturday: { Breakfast: null, Lunch: null, Dinner: null },
    Sunday: { Breakfast: null, Lunch: null, Dinner: null },
  };
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadMealPlan(): WeeklyMealPlan {
  try {
    const raw = localStorage.getItem(MEAL_PLAN_KEY);
    if (!raw) return createEmptyMealPlan();
    const parsed = JSON.parse(raw) as Partial<WeeklyMealPlan>;
    const empty = createEmptyMealPlan();
    for (const day of DAYS_OF_WEEK) {
      if (parsed[day]) {
        empty[day] = {
          Breakfast: typeof parsed[day]?.Breakfast === 'string' ? parsed[day]!.Breakfast : null,
          Lunch: typeof parsed[day]?.Lunch === 'string' ? parsed[day]!.Lunch : null,
          Dinner: typeof parsed[day]?.Dinner === 'string' ? parsed[day]!.Dinner : null,
        };
      }
    }
    return empty;
  } catch {
    return createEmptyMealPlan();
  }
}

export function saveMealPlan(plan: WeeklyMealPlan): void {
  try {
    localStorage.setItem(MEAL_PLAN_KEY, JSON.stringify(plan));
  } catch {
    // Ignore storage quota errors
  }
}
