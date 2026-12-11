import { describe, expect, it } from 'vitest';
import { getRpeClass, getWorkoutCategories } from './workoutHelpers';

describe('getRpeClass', () => {
  it('associe chaque plage RPE à sa classe', () => {
    expect(getRpeClass(null)).toBe('');
    expect(getRpeClass(3)).toBe('rpe-low');
    expect(getRpeClass(5)).toBe('rpe-mid');
    expect(getRpeClass(8)).toBe('rpe-high');
    expect(getRpeClass(10)).toBe('rpe-max');
  });
});

describe('getWorkoutCategories', () => {
  it('retourne les catégories uniques sans valeur vide', () => {
    const sets = [
      { exercises: { exercise_categories: { name: 'Force' } } },
      { exercises: { exercise_categories: { name: 'Force' } } },
      { exercises: { exercise_categories: { name: 'Cardio' } } },
      { exercises: {} },
      {},
    ];

    expect(getWorkoutCategories(sets)).toEqual(['Force', 'Cardio']);
    expect(getWorkoutCategories()).toEqual([]);
  });
});
