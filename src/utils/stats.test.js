import { describe, expect, it } from 'vitest';
import { computeStats, computeWeeklyVolume } from './stats';

const NOW = new Date(2026, 11, 11, 15, 0, 0);

const workouts = [
  {
    date: '2026-12-07',
    duration_minutes: 60,
    rating: 5,
    workout_sets: [
      { exercises: { exercise_categories: { name: 'Force', color: '#e63946' } } },
    ],
  },
  {
    date: '2026-12-11',
    duration_minutes: 30,
    rating: 3,
    workout_sets: [
      { exercises: { exercise_categories: { name: 'Force', color: '#e63946' } } },
      { exercises: { exercise_categories: { name: 'Cardio', color: '#457b9d' } } },
    ],
  },
  {
    date: '2026-11-16',
    duration_minutes: 0,
    rating: null,
    workout_sets: [],
  },
  {
    date: '2026-12-06',
    duration_minutes: 45,
    rating: 4,
    workout_sets: [],
  },
];

describe('computeWeeklyVolume', () => {
  it('compte les séances sur les quatre dernières semaines, lundi à dimanche', () => {
    const volume = computeWeeklyVolume(workouts, NOW);

    expect(volume).toEqual([
      { week: '16/11', sessions: 1 },
      { week: '23/11', sessions: 0 },
      { week: '30/11', sessions: 1 },
      { week: '07/12', sessions: 2 },
    ]);
  });
});

describe('computeStats', () => {
  it('agrège les totaux, la satisfaction et les catégories', () => {
    const stats = computeStats(workouts, NOW);

    expect(stats.totalWorkouts).toBe(4);
    expect(stats.totalDuration).toBe(135);
    expect(stats.avgRating).toBe('4.0');
    expect(stats.byCategory).toEqual({ Force: 2, Cardio: 1 });
    expect(stats.categoryColors).toEqual({ Force: '#e63946', Cardio: '#457b9d' });
    expect(stats.weeklyVolume).toHaveLength(4);
  });

  it('gère une liste vide', () => {
    const stats = computeStats([], NOW);

    expect(stats.totalWorkouts).toBe(0);
    expect(stats.totalDuration).toBe(0);
    expect(stats.avgRating).toBe('—');
    expect(stats.byCategory).toEqual({});
  });
});
