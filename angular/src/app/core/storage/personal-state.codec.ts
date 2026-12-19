import type { PersonalState } from './personal-state.model';

export const cleanState = (): PersonalState => ({
  favorites: [],
  notes: {},
  planner: {},
  shoppingChecked: {},
  completedLessons: [],
});
const strings = (x: unknown): string[] =>
  Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : [];

function record<T extends string | boolean>(
  x: unknown,
  type: 'string' | 'boolean',
): Record<string, T> {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return {};
  return Object.fromEntries(
    Object.entries(x).filter(
      ([k, v]) =>
        !['__proto__', 'constructor', 'prototype'].includes(k) &&
        typeof v === type,
    ),
  ) as Record<string, T>;
}

/** Preserve the v1 storage schema while rejecting malformed values. */
export function normalizeState(x: unknown): PersonalState {
  if (!x || typeof x !== 'object') return cleanState();
  const v = x as Partial<PersonalState>;
  return {
    favorites: strings(v.favorites),
    completedLessons: strings(v.completedLessons),
    notes: record<string>(v.notes, 'string'),
    planner: record<string>(v.planner, 'string'),
    shoppingChecked: record<boolean>(v.shoppingChecked, 'boolean'),
  };
}
