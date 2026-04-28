import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HabitForm from '@/components/habits/HabitForm';
import HabitCard from '@/components/habits/HabitCard';
import { getHabits, saveHabits } from '@/lib/storage';
import { getHabitSlug } from '@/lib/slug';
import type { Habit } from '@/types/habit';

const mockOnSaved = vi.fn();
const mockOnCancel = vi.fn();

const TODAY = '2026-04-27';

const sampleHabit: Habit = {
  id: 'habit-abc',
  userId: 'user-1',
  name: 'Drink Water',
  description: 'Stay hydrated',
  frequency: 'daily',
  createdAt: '2026-01-01T00:00:00.000Z',
  completions: [],
};

describe('habit form', () => {
  beforeEach(() => {
    localStorage.clear();
    mockOnSaved.mockClear();
    mockOnCancel.mockClear();
  });

  it('shows a validation error when habit name is empty', async () => {
    const user = userEvent.setup();
    render(
      <HabitForm habit={null} userId="user-1" onSaved={mockOnSaved} onCancel={mockOnCancel} />
    );

    // Leave name empty and submit
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Habit name is required');
    });
    expect(mockOnSaved).not.toHaveBeenCalled();
  });

  it('creates a new habit and renders it in the list', async () => {
    const user = userEvent.setup();
    render(
      <HabitForm habit={null} userId="user-1" onSaved={mockOnSaved} onCancel={mockOnCancel} />
    );

    await user.type(screen.getByTestId('habit-name-input'), 'Drink Water');
    await user.type(screen.getByTestId('habit-description-input'), 'Stay hydrated');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => expect(mockOnSaved).toHaveBeenCalled());

    const habits = getHabits();
    expect(habits).toHaveLength(1);
    expect(habits[0].name).toBe('Drink Water');
    expect(habits[0].userId).toBe('user-1');
    expect(habits[0].frequency).toBe('daily');
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    const user = userEvent.setup();
    saveHabits([sampleHabit]);

    render(
      <HabitForm habit={sampleHabit} userId="user-1" onSaved={mockOnSaved} onCancel={mockOnCancel} />
    );

    const nameInput = screen.getByTestId('habit-name-input');
    await user.clear(nameInput);
    await user.type(nameInput, 'Read Books');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => expect(mockOnSaved).toHaveBeenCalled());

    const habits = getHabits();
    expect(habits[0].name).toBe('Read Books');
    // Immutable fields preserved
    expect(habits[0].id).toBe(sampleHabit.id);
    expect(habits[0].userId).toBe(sampleHabit.userId);
    expect(habits[0].createdAt).toBe(sampleHabit.createdAt);
    expect(habits[0].completions).toEqual(sampleHabit.completions);
  });

  it('deletes a habit only after explicit confirmation', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const slug = getHabitSlug(sampleHabit.name);

    render(
      <HabitCard
        habit={sampleHabit}
        today={TODAY}
        streak={0}
        slug={slug}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />
    );

    // First click shows confirmation
    await user.click(screen.getByTestId(`habit-delete-${slug}`));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByTestId('confirm-delete-button')).toBeInTheDocument();

    // Second click on confirm actually deletes
    await user.click(screen.getByTestId('confirm-delete-button'));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('toggles completion and updates the streak display', async () => {
    const user = userEvent.setup();
    const slug = getHabitSlug(sampleHabit.name);
    const onToggle = vi.fn();

    const { rerender } = render(
      <HabitCard
        habit={sampleHabit}
        today={TODAY}
        streak={0}
        slug={slug}
        onToggle={onToggle}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByTestId(`habit-streak-${slug}`)).toHaveTextContent('0 days');

    // Toggle complete
    await user.click(screen.getByTestId(`habit-complete-${slug}`));
    expect(onToggle).toHaveBeenCalledTimes(1);

    // Rerender with updated streak
    const completedHabit = { ...sampleHabit, completions: [TODAY] };
    rerender(
      <HabitCard
        habit={completedHabit}
        today={TODAY}
        streak={1}
        slug={slug}
        onToggle={onToggle}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByTestId(`habit-streak-${slug}`)).toHaveTextContent('1 day');
  });
});
