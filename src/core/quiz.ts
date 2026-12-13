import type { AlgorithmModule, AlgorithmStep } from './types';

export interface QuizQuestion {
  checkpointIndex: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const FALLBACK_DISTRACTORS = [
  'Mark the current partition or entire dataset as sorted and terminate.',
  'Swap the first and last elements without changing any pointers.',
  'No modification occurs; backtrack to the previous step.',
  'Reset comparison counter and restart from index 0.',
  'Skip the remaining elements and return not found.',
];

function formatActionLabel(action?: AlgorithmStep['action']): string {
  switch (action) {
    case 'compare':
      return 'Comparison';
    case 'swap':
      return 'Swap';
    case 'write':
      return 'Write / Update';
    case 'pivot':
      return 'Select Pivot / Focus';
    case 'sorted':
      return 'Settle Sorted';
    case 'found':
      return 'Target Found';
    case 'not-found':
      return 'Not Found / Empty';
    case 'visit':
      return 'Traverse / Visit';
    case 'insert':
      return 'Insert / Add';
    case 'delete':
      return 'Delete / Remove';
    case 'rotate':
      return 'Tree Rotation';
    case 'done':
      return 'Complete';
    default:
      return 'Step';
  }
}

export function buildQuizCheckpoints(
  algorithm: AlgorithmModule,
  steps: readonly AlgorithmStep[],
): QuizQuestion[] {
  if (steps.length < 2) return [];

  // Prefer interesting transition indices (before swaps, compares, writes, rotations, found, visits)
  const candidateIndices: number[] = [];
  for (let i = 0; i < steps.length - 1; i++) {
    const next = steps[i + 1]!;
    if (
      next.action === 'swap' ||
      next.action === 'compare' ||
      next.action === 'write' ||
      next.action === 'rotate' ||
      next.action === 'found' ||
      next.action === 'visit' ||
      next.action === 'insert' ||
      next.action === 'delete' ||
      next.action === 'sorted'
    ) {
      candidateIndices.push(i);
    }
  }

  const indices =
    candidateIndices.length > 0
      ? candidateIndices.slice(0, 8)
      : steps.slice(0, Math.min(5, steps.length - 1)).map((_, i) => i);

  const uniqueMessages = Array.from(
    new Set(steps.map((s) => `${formatActionLabel(s.action)}: ${s.message}`)),
  );

  return indices.map((checkpointIndex, qIdx) => {
    const nextStep = steps[checkpointIndex + 1]!;
    const correctOption = `${formatActionLabel(nextStep.action)}: ${nextStep.message}`;

    const distractors: string[] = [];
    for (const candidate of uniqueMessages) {
      if (candidate !== correctOption && !distractors.includes(candidate)) {
        distractors.push(candidate);
      }
      if (distractors.length === 3) break;
    }

    for (const fallback of FALLBACK_DISTRACTORS) {
      if (distractors.length === 3) break;
      if (fallback !== correctOption && !distractors.includes(fallback)) {
        distractors.push(fallback);
      }
    }

    // Deterministic rotation based on checkpointIndex + qIdx so tests are predictable yet varied
    const combined = [correctOption, ...distractors];
    const shift = (checkpointIndex + qIdx + algorithm.id.length) % combined.length;
    const rotated = combined.map((_, idx) => combined[(idx + shift) % combined.length]!);
    const correctIndex = rotated.indexOf(correctOption);

    return {
      checkpointIndex,
      prompt: `At step ${checkpointIndex + 1} of ${algorithm.name}, what happens next?`,
      options: rotated,
      correctIndex,
      explanation: `Line ${nextStep.pseudocodeLine}: ${nextStep.message}`,
    };
  });
}
