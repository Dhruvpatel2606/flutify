import { basicNotes } from './basicNotes';
import { sargams } from './sargams';
import { alankars } from './alankars';

export const EXERCISES = {
  basicNotes,
  sargams,
  alankars,
};

// Helper to find an exercise by ID
export const getExerciseById = (id) => {
  for (const category of Object.values(EXERCISES)) {
    const found = category.find((ex) => ex.id === id);
    if (found) return found;
  }
  return null;
};

// Build /practice/session URL with backend exerciseId when available
export const getPracticeSessionUrl = (backendExercises = [], matchTitle) => {
  if (!Array.isArray(backendExercises) || backendExercises.length === 0) {
    return '/practice/session';
  }
  const normalized = (matchTitle || '').toLowerCase();
  const match =
    backendExercises.find((ex) => ex.title?.toLowerCase() === normalized) ||
    backendExercises.find((ex) => ex.title?.toLowerCase().includes(normalized));
  return match?.id ? `/practice/session?exerciseId=${match.id}` : '/practice/session';
};
