import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { TodayMealsProvider, useTodayMeals } from '@/context/TodayMealsContext';
import type { PlannedMeal } from '@/types/planned-meal.types';

vi.mock('@/services/mealService');
vi.mock('@/context/UserContext');

import { fetchTodayMeals } from '@/services/mealService';
import { useUser } from '@/context/UserContext';

const mockFetchTodayMeals = vi.mocked(fetchTodayMeals);
const mockUseUser = vi.mocked(useUser);

const FAKE_USER = { id: 'user-123' } as ReturnType<typeof useUser>['user'];

const FAKE_MEALS: PlannedMeal[] = [
  {
    id: 'meal-1',
    created_at: '2026-05-27T08:00:00Z',
    meal_type: 'breakfast',
    planned_date: '2026-05-27',
    recipe_id: 'recipe-1',
    user_id: 'user-123',
    recipe: { id: 'recipe-1', name: 'Oats', calories: 350, protein: 12, fat: 6, carbs: 60, is_default: true },
  },
  {
    id: 'meal-2',
    created_at: '2026-05-27T12:00:00Z',
    meal_type: 'lunch',
    planned_date: '2026-05-27',
    recipe_id: 'recipe-2',
    user_id: 'user-123',
    recipe: { id: 'recipe-2', name: 'Chicken', calories: 500, protein: 45, fat: 12, carbs: 30, is_default: false },
  },
];

function TestConsumer() {
  const { meals, loading } = useTodayMeals();
  if (loading) return <div>loading</div>;
  return (
    <div>
      <div>count:{meals.length}</div>
      {meals.map((m) => (
        <div key={m.id}>{m.recipe.name}</div>
      ))}
    </div>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('TodayMealsProvider', () => {
  it('fetches and exposes meals when user is present', async () => {
    mockUseUser.mockReturnValue({ user: FAKE_USER, loading: false });
    mockFetchTodayMeals.mockResolvedValue(FAKE_MEALS);

    render(
      <TodayMealsProvider>
        <TestConsumer />
      </TodayMealsProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('count:2')).toBeInTheDocument();
    });
    expect(screen.getByText('Oats')).toBeInTheDocument();
    expect(screen.getByText('Chicken')).toBeInTheDocument();
    expect(mockFetchTodayMeals).toHaveBeenCalledWith('user-123');
  });

  it('does not fetch when user is null', async () => {
    mockUseUser.mockReturnValue({ user: null, loading: false });

    render(
      <TodayMealsProvider>
        <TestConsumer />
      </TodayMealsProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('count:0')).toBeInTheDocument();
    });
    expect(mockFetchTodayMeals).not.toHaveBeenCalled();
  });

  it('exposes empty array when no meals today', async () => {
    mockUseUser.mockReturnValue({ user: FAKE_USER, loading: false });
    mockFetchTodayMeals.mockResolvedValue([]);

    render(
      <TodayMealsProvider>
        <TestConsumer />
      </TodayMealsProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('count:0')).toBeInTheDocument();
    });
  });

  it('re-fetches when user changes', async () => {
    const newUser = { id: 'user-456' } as typeof FAKE_USER;
    mockUseUser.mockReturnValueOnce({ user: FAKE_USER, loading: false });
    mockFetchTodayMeals.mockResolvedValueOnce(FAKE_MEALS);

    const { rerender } = render(
      <TodayMealsProvider>
        <TestConsumer />
      </TodayMealsProvider>,
    );

    await waitFor(() => expect(screen.getByText('count:2')).toBeInTheDocument());

    const newMeals = [FAKE_MEALS[0]];
    mockUseUser.mockReturnValue({ user: newUser, loading: false });
    mockFetchTodayMeals.mockResolvedValue(newMeals);

    rerender(
      <TodayMealsProvider>
        <TestConsumer />
      </TodayMealsProvider>,
    );

    await waitFor(() => expect(screen.getByText('count:1')).toBeInTheDocument());
    expect(mockFetchTodayMeals).toHaveBeenCalledWith('user-456');
  });
});
