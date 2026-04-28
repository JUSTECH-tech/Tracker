'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, getUserHabits, saveHabits, getHabits } from '@/lib/storage';
import { logOut } from '@/lib/auth';
import { toggleHabitCompletion } from '@/lib/habits';
import { getHabitSlug } from '@/lib/slug';
import { calculateCurrentStreak } from '@/lib/streaks';
import type { Session } from '@/types/auth';
import type { Habit } from '@/types/habit';
import HabitCard from '@/components/habits/HabitCard';
import HabitForm from '@/components/habits/HabitForm';

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const loadHabits = useCallback((userId: string) => {
    setHabits(getUserHabits(userId));
  }, []);

  useEffect(() => {
    const s = getSession();
    if (!s) { router.replace('/login'); return; }
    setSession(s);
    loadHabits(s.userId);
  }, [router, loadHabits]);

  if (!session) return null;

  const today = new Date().toISOString().slice(0, 10);

  const handleLogout = () => {
    logOut();
    router.replace('/login');
  };

  const handleToggle = (habit: Habit) => {
    const updated = toggleHabitCompletion(habit, today);
    const all = getHabits().map(h => h.id === updated.id ? updated : h);
    saveHabits(all);
    loadHabits(session.userId);
  };

  const handleDelete = (id: string) => {
    const all = getHabits().filter(h => h.id !== id);
    saveHabits(all);
    loadHabits(session.userId);
  };

  const handleSaved = () => {
    setShowForm(false);
    setEditingHabit(null);
    loadHabits(session.userId);
  };

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setShowForm(true);
  };

  return (
    <main className="min-h-screen bg-gray-950 p-4" data-testid="dashboard-page">
      {/* Header */}
      <header className="max-w-2xl mx-auto flex items-center justify-between mb-8 pt-4">
        <div>
          <h1 className="text-2xl font-bold text-purple-400">Habit Tracker</h1>
          <p className="text-gray-400 text-sm mt-1">{session.email}</p>
        </div>
        <button
          data-testid="auth-logout-button"
          onClick={handleLogout}
          className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          Log out
        </button>
      </header>

      <div className="max-w-2xl mx-auto">
        {/* Create button */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-200">
            My Habits
            <span className="ml-2 text-sm text-gray-500 font-normal">
              {today}
            </span>
          </h2>
          {!showForm && (
            <button
              data-testid="create-habit-button"
              onClick={() => { setEditingHabit(null); setShowForm(true); }}
              className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              + New Habit
            </button>
          )}
        </div>

        {/* Habit form */}
        {showForm && (
          <HabitForm
            habit={editingHabit}
            userId={session.userId}
            onSaved={handleSaved}
            onCancel={() => { setShowForm(false); setEditingHabit(null); }}
          />
        )}

        {/* Habits list */}
        {habits.length === 0 && !showForm ? (
          <div
            data-testid="empty-state"
            className="text-center py-20 text-gray-500"
          >
            <div className="text-5xl mb-4">🎯</div>
            <p className="text-lg font-medium">No habits yet</p>
            <p className="text-sm mt-1">Click &quot;New Habit&quot; to get started</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-4" aria-label="Habit list">
            {habits.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                today={today}
                streak={calculateCurrentStreak(habit.completions, today)}
                onToggle={() => handleToggle(habit)}
                onEdit={() => handleEdit(habit)}
                onDelete={() => handleDelete(habit.id)}
                slug={getHabitSlug(habit.name)}
              />
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
