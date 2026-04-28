import type { Habit } from '@/types/habit';

/**
 * Toggles a completion date on a habit.
 * Adds the date if absent, removes it if present.
 * Never mutates the original habit.
 */
export function toggleHabitCompletion(habit: Habit, date: string): Habit {
  const completions = [...habit.completions];
  const index = completions.indexOf(date);

  if (index === -1) {
    completions.push(date);
  } else {
    completions.splice(index, 1);
  }

  // Deduplicate just in case
  const unique = [...new Set(completions)];

  return { ...habit, completions: unique };
}
