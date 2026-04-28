import { describe, it, expect } from 'vitest';
import { getHabitSlug } from '@/lib/slug';

describe('getHabitSlug', () => {
  it('returns lowercase hyphenated slug for a basic habit name', () => {
    expect(getHabitSlug('Drink Water')).toBe('drink-water');
    expect(getHabitSlug('Read Books')).toBe('read-books');
    expect(getHabitSlug('Exercise Daily')).toBe('exercise-daily');
  });

  it('trims outer spaces and collapses repeated internal spaces', () => {
    expect(getHabitSlug('  Drink   Water  ')).toBe('drink-water');
    expect(getHabitSlug('  Morning   Run  ')).toBe('morning-run');
  });

  it('removes non alphanumeric characters except hyphens', () => {
    expect(getHabitSlug('Drink! Water@2024')).toBe('drink-water2024');
    expect(getHabitSlug('Read (Books) & Journal')).toBe('read-books-journal');
    expect(getHabitSlug('Sleep 8hrs!')).toBe('sleep-8hrs');
  });
});
