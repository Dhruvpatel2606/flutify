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
