import { useState, useEffect, useCallback } from 'react';

export function usePracticeEngine(initialExercise = null) {
  const [currentExercise, setCurrentExercise] = useState(initialExercise);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const notes = currentExercise?.notes || [];
  const totalNotes = notes.length;

  // Timer starts only after the user begins playing
  useEffect(() => {
    if (!hasStarted || isPaused || isFinished || !currentExercise) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [hasStarted, isPaused, isFinished, currentExercise]);

  const startTimer = useCallback(() => setHasStarted(true), []);

  const play = useCallback(() => setIsPaused(false), []);
  const pause = useCallback(() => setIsPaused(true), []);
  const togglePause = useCallback(() => setIsPaused((p) => !p), []);

  const nextNote = useCallback(() => {
    setCurrentNoteIndex((prevIndex) => {
      const nextIndex = prevIndex + 1;
      if (nextIndex >= totalNotes) {
        setIsFinished(true);
        return prevIndex;
      }
      return nextIndex;
    });
  }, [totalNotes]);

  const restart = useCallback(() => {
    setCurrentNoteIndex(0);
    setIsFinished(false);
    setIsPaused(false);
    setHasStarted(false);
    setElapsedSeconds(0);
  }, []);

  const finish = useCallback(() => {
    setIsFinished(true);
    setIsPaused(true);
  }, []);

  const setExercise = useCallback((exercise) => {
    setCurrentExercise(exercise);
    setCurrentNoteIndex(0);
    setIsFinished(false);
    setIsPaused(false);
    setHasStarted(false);
    setElapsedSeconds(0);
  }, []);

  const formattedTime = (() => {
    const m = Math.floor(elapsedSeconds / 60);
    const s = String(elapsedSeconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  })();

  return {
    currentExercise,
    currentNote: notes[currentNoteIndex],
    currentNoteIndex,
    totalNotes,
    notes,
    isPaused,
    isFinished,
    hasStarted,
    elapsedSeconds,
    formattedTime,
    startTimer,
    play,
    pause,
    togglePause,
    nextNote,
    restart,
    finish,
    setExercise
  };
}
