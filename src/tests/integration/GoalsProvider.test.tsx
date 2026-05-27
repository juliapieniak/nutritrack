import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { GoalsProvider, useGoals } from '@/context/GoalsContext';
import type { Goals } from '@/types/goals.types';

vi.mock('@/services/goalService');
vi.mock('@/context/UserContext');

import { fetchGoals } from '@/services/goalService';
import { useUser } from '@/context/UserContext';

const mockFetchGoals = vi.mocked(fetchGoals);
const mockUseUser = vi.mocked(useUser);

const FAKE_USER = { id: 'user-123' } as ReturnType<typeof useUser>['user'];

const FAKE_GOALS: Goals = {
  id: 'goal-1',
  user_id: 'user-123',
  calories_target: 2000,
  protein_target: 150,
  fat_target: 70,
  carbs_target: 200,
  weight: 75,
  goal_type: 'maintain',
};

function TestConsumer() {
  const { goals, loading } = useGoals();
  if (loading) return <div>loading</div>;
  if (!goals) return <div>no goals</div>;
  return <div>calories:{goals.calories_target}</div>;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('GoalsProvider', () => {
  it('fetches and exposes goals when user is present', async () => {
    mockUseUser.mockReturnValue({ user: FAKE_USER, loading: false });
    mockFetchGoals.mockResolvedValue(FAKE_GOALS);

    render(
      <GoalsProvider>
        <TestConsumer />
      </GoalsProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('calories:2000')).toBeInTheDocument();
    });
    expect(mockFetchGoals).toHaveBeenCalledWith('user-123');
  });

  it('does not fetch when user is null', async () => {
    mockUseUser.mockReturnValue({ user: null, loading: false });

    render(
      <GoalsProvider>
        <TestConsumer />
      </GoalsProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('no goals')).toBeInTheDocument();
    });
    expect(mockFetchGoals).not.toHaveBeenCalled();
  });

  it('refetches goals when user changes', async () => {
    const newUser = { id: 'user-456' } as typeof FAKE_USER;
    mockUseUser.mockReturnValueOnce({ user: FAKE_USER, loading: false });
    mockFetchGoals.mockResolvedValueOnce(FAKE_GOALS);

    const { rerender } = render(
      <GoalsProvider>
        <TestConsumer />
      </GoalsProvider>,
    );

    await waitFor(() => expect(screen.getByText('calories:2000')).toBeInTheDocument());

    mockUseUser.mockReturnValue({ user: newUser, loading: false });
    const updatedGoals = { ...FAKE_GOALS, calories_target: 2500, user_id: 'user-456' };
    mockFetchGoals.mockResolvedValue(updatedGoals);

    rerender(
      <GoalsProvider>
        <TestConsumer />
      </GoalsProvider>,
    );

    await waitFor(() => expect(screen.getByText('calories:2500')).toBeInTheDocument());
    expect(mockFetchGoals).toHaveBeenCalledWith('user-456');
  });

  it('shows no goals when fetchGoals returns null', async () => {
    mockUseUser.mockReturnValue({ user: FAKE_USER, loading: false });
    mockFetchGoals.mockResolvedValue(null);

    render(
      <GoalsProvider>
        <TestConsumer />
      </GoalsProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('no goals')).toBeInTheDocument();
    });
  });
});
