'use client';

import { useState, FormEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Habit } from '@/types/habit';
import { validateHabitName } from '@/lib/validators';
import { getHabits, saveHabits } from '@/lib/storage';

interface Props {
  habit: Habit | null;
  userId: string;
  onSaved: () => void;
  onCancel: () => void;
}

export default function HabitForm({ habit, userId, onSaved, onCancel }: Props) {
  const isEdit = Boolean(habit);
  const [name, setName] = useState(habit?.name ?? '');
  const [description, setDescription] = useState(habit?.description ?? '');
  const [frequency] = useState<'daily'>('daily');
  const [nameError, setNameError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateHabitName(name);
    if (!validation.valid) {
      setNameError(validation.error ?? 'Invalid name');
      return;
    }
    setNameError('');

    const all = getHabits();

    if (isEdit && habit) {
      const updated: Habit = {
        ...habit,
        name: validation.value,
        description: description.trim(),
      };
      saveHabits(all.map(h => h.id === habit.id ? updated : h));
    } else {
      const newHabit: Habit = {
        id: uuidv4(),
        userId,
        name: validation.value,
        description: description.trim(),
        frequency,
        createdAt: new Date().toISOString(),
        completions: [],
      };
      saveHabits([...all, newHabit]);
    }

    onSaved();
  };

  return (
    <form
      data-testid="habit-form"
      onSubmit={handleSubmit}
      className="bg-gray-800/80 border border-gray-700 rounded-xl p-5 mb-6"
      noValidate
    >
      <h3 className="text-base font-semibold text-gray-200 mb-4">
        {isEdit ? 'Edit Habit' : 'New Habit'}
      </h3>

      {/* Name */}
      <div className="flex flex-col gap-1 mb-4">
        <label htmlFor="habit-name" className="text-sm font-medium text-gray-300">
          Habit Name <span className="text-red-400">*</span>
        </label>
        <input
          id="habit-name"
          data-testid="habit-name-input"
          type="text"
          value={name}
          onChange={e => { setName(e.target.value); setNameError(''); }}
          maxLength={61}
          className={`bg-gray-900 border rounded-lg px-4 py-3 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 ${
            nameError ? 'border-red-500' : 'border-gray-600'
          }`}
          placeholder="e.g. Drink Water"
        />
        {nameError && (
          <p role="alert" className="text-red-400 text-xs mt-1">{nameError}</p>
        )}
      </div>

      {/* Description */}
      <div className="flex flex-col gap-1 mb-4">
        <label htmlFor="habit-description" className="text-sm font-medium text-gray-300">
          Description <span className="text-gray-500">(optional)</span>
        </label>
        <textarea
          id="habit-description"
          data-testid="habit-description-input"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={2}
          className="bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
          placeholder="Optional description…"
        />
      </div>

      {/* Frequency */}
      <div className="flex flex-col gap-1 mb-6">
        <label htmlFor="habit-frequency" className="text-sm font-medium text-gray-300">Frequency</label>
        <select
          id="habit-frequency"
          data-testid="habit-frequency-select"
          value={frequency}
          disabled
          className="bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-not-allowed opacity-70"
        >
          <option value="daily">Daily</option>
        </select>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2.5 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Cancel
        </button>
        <button
          data-testid="habit-save-button"
          type="submit"
          className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          {isEdit ? 'Save Changes' : 'Save Habit'}
        </button>
      </div>
    </form>
  );
}
