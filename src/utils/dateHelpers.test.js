import { describe, expect, it } from 'vitest';
import { formatWorkoutDate, parseWorkoutDate, todayInputValue } from './dateHelpers';

describe('dateHelpers', () => {
  it('parse une date ISO en date locale', () => {
    const date = parseWorkoutDate('2026-12-11');

    expect(date).toBeInstanceOf(Date);
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(11);
    expect(date.getDate()).toBe(11);
  });

  it('retourne null pour une valeur absente ou invalide', () => {
    expect(parseWorkoutDate(null)).toBeNull();
    expect(parseWorkoutDate('date-invalide')).toBeNull();
  });

  it('formate une date en français', () => {
    expect(formatWorkoutDate('2026-12-11', 'dd/MM/yyyy')).toBe('11/12/2026');
    expect(formatWorkoutDate(null)).toBe('');
  });

  it("produit une valeur compatible avec un input date", () => {
    expect(todayInputValue()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
