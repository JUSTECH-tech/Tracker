'use client';

import { useState } from 'react';
import type { Habit } from '@/types/habit';

interface Props {
  habit: Habit;
  today: string;
  streak: number;
  slug: string;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function HabitCard({ habit, today, streak, slug, onToggle, onEdit, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isCompleted = habit.completions.includes(today);

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete();
    } else {
      setConfirmDelete(true);
    }
  };

  return (
    <li
      data-testid={`habit-card-${slug}`}
      className={`rounded-xl p-4 border transition-all ${
        isCompleted
          ? 'bg-purple-900/20 border-purple-700/50'
          : 'bg-gray-800/60 border-gray-700/50'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-base leading-tight ${isCompleted ? 'text-purple-300 line-through' : 'text-gray-100'}`}>
            {habit.name}
          </h3>
          {habit.description && (
            <p className="text-gray-400 text-sm mt-1 leading-snug">{habit.description}</p>
          )}
          <div className="flex items-center gap-3 mt-3">
            {/* Streak */}
            <span
              data-testid={`habit-streak-${slug}`}
              className="flex items-center gap-1 text-sm font-medium text-orange-400"
              aria-label={`Streak: ${streak} day${streak !== 1 ? 's' : ''}`}
            >
              🔥 {streak} day{streak !== 1 ? 's' : ''}
            </span>
            <span className="text-gray-600 text-xs">{habit.frequency}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Complete toggle */}
          <button
            data-testid={`habit-complete-${slug}`}
            onClick={onToggle}
            aria-label={isCompleted ? `Unmark ${habit.name} as complete` : `Mark ${habit.name} as complete`}
            className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 ${
              isCompleted
                ? 'bg-purple-600 border-purple-500 text-white'
                : 'border-gray-600 hover:border-purple-500 text-transparent hover:text-gray-400'
            }`}
          >
            {isCompleted ? '✓' : '○'}
          </button>

          {/* Edit */}
          <button
            data-testid={`habit-edit-${slug}`}
            onClick={onEdit}
            aria-label={`Edit ${habit.name}`}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-200 hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            ✏️
          </button>

          {/* Delete */}
          <button
            data-testid={`habit-delete-${slug}`}
            onClick={handleDelete}
            aria-label={confirmDelete ? `Confirm delete ${habit.name}` : `Delete ${habit.name}`}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 ${
              confirmDelete ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-red-400 hover:bg-gray-700'
            }`}
          >
            {confirmDelete ? '!' : '🗑️'}
          </button>
        </div>
      </div>

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="mt-3 flex items-center gap-2 p-3 bg-red-900/30 rounded-lg border border-red-700/50">
          <p className="text-red-300 text-sm flex-1">Delete &quot;{habit.name}&quot;? This cannot be undone.</p>
          <button
            data-testid="confirm-delete-button"
            onClick={onDelete}
            className="bg-red-600 hover:bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            Delete
          </button>
          <button
            onClick={() => setConfirmDelete(false)}
            className="bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-semibold px-3 py-1.5 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            Cancel
          </button>
        </div>
      )}
    </li>
  );
}
