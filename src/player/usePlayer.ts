import { useCallback, useEffect, useRef, useState } from 'react';
import type { AlgorithmStep } from '../core/types';

export type PlaybackSpeed = 0.25 | 0.5 | 1 | 2 | 4;
export const PLAYBACK_SPEEDS: PlaybackSpeed[] = [0.25, 0.5, 1, 2, 4];

const BASE_INTERVAL_MS = 650;

export interface PlayerControls {
  currentStepIndex: number;
  currentStep: AlgorithmStep | undefined;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBack: () => void;
  seek: (index: number) => void;
  reset: () => void;
  jumpToEnd: () => void;
  replay: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
}

export function usePlayer(steps: readonly AlgorithmStep[]): PlayerControls {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => steps.length > 1);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const stepsRef = useRef(steps);

  useEffect(() => {
    stepsRef.current = steps;
    setCurrentStepIndex(0);
    setIsPlaying(steps.length > 1);
  }, [steps]);

  const totalSteps = steps.length;

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (stepsRef.current.length <= 1) return;
    setCurrentStepIndex((prev) => (prev >= stepsRef.current.length - 1 ? 0 : prev));
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (prev) return false;
      if (stepsRef.current.length <= 1) return false;
      setCurrentStepIndex((idx) => (idx >= stepsRef.current.length - 1 ? 0 : idx));
      return true;
    });
  }, []);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(prev + 1, Math.max(0, stepsRef.current.length - 1)));
  }, []);

  const stepBack = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const seek = useCallback((index: number) => {
    setIsPlaying(false);
    const clamped = Math.max(0, Math.min(index, Math.max(0, stepsRef.current.length - 1)));
    setCurrentStepIndex(clamped);
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }, []);

  const jumpToEnd = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(Math.max(0, stepsRef.current.length - 1));
  }, []);

  const replay = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(stepsRef.current.length > 1);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const delay = Math.max(60, Math.round(BASE_INTERVAL_MS / speed));
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= stepsRef.current.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIndex, totalSteps, speed]);

  return {
    currentStepIndex,
    currentStep: steps[currentStepIndex],
    totalSteps,
    isPlaying,
    speed,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBack,
    seek,
    reset,
    jumpToEnd,
    replay,
    setSpeed,
  };
}
