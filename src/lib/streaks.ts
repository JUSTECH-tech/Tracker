/**
 * Calculates the current consecutive daily streak from a list of completion dates.
 * @param completions - array of YYYY-MM-DD strings
 * @param today - optional override for today's date (YYYY-MM-DD), defaults to current date
 */
export function calculateCurrentStreak(
  completions: string[],
  today?: string
): number {
  const todayStr = today ?? new Date().toISOString().slice(0, 10);

  // Deduplicate
  const unique = [...new Set(completions)];

  // Sort ascending
  unique.sort();

  // If today is not completed, streak is 0
  if (!unique.includes(todayStr)) return 0;

  // Count consecutive days backwards from today
  let streak = 0;
  let current = new Date(todayStr);

  while (true) {
    const dateStr = current.toISOString().slice(0, 10);
    if (!unique.includes(dateStr)) break;
    streak++;
    current.setDate(current.getDate() - 1);
  }

  return streak;
}
