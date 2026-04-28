import type { User, Session } from '@/types/auth';
import type { Habit } from '@/types/habit';

const KEYS = {
  users: 'habit-tracker-users',
  session: 'habit-tracker-session',
  habits: 'habit-tracker-habits',
} as const;

// ── Users ──────────────────────────────────────────────────────
export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEYS.users) ?? '[]');
  } catch { return []; }
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
}

// ── Session ────────────────────────────────────────────────────
export function getSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEYS.session);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveSession(session: Session | null): void {
  localStorage.setItem(KEYS.session, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.setItem(KEYS.session, JSON.stringify(null));
}

// ── Habits ─────────────────────────────────────────────────────
export function getHabits(): Habit[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEYS.habits) ?? '[]');
  } catch { return []; }
}

export function saveHabits(habits: Habit[]): void {
  localStorage.setItem(KEYS.habits, JSON.stringify(habits));
}

export function getUserHabits(userId: string): Habit[] {
  return getHabits().filter(h => h.userId === userId);
}
