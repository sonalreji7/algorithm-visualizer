import { describe, expect, it } from 'vitest';
import type { ArrayDataState, AlgorithmStep } from '../../core/types';
import { generateSelectionSortSteps } from './selectionSort';
import { generateMergeSortSteps } from './mergeSort';
import { generateQuickSortSteps } from './quickSort';

function verifySortSteps(
  generator: (values: readonly number[]) => AlgorithmStep[],
  input: number[],
) {
  const steps = generator(input);
  expect(steps.length).toBeGreaterThan(0);

  const firstItems = (steps[0]!.data as ArrayDataState).items;
  const lastItems = (steps[steps.length - 1]!.data as ArrayDataState).items;

  const expected = [...input].sort((a, b) => a - b);
  expect(lastItems.map((i) => i.value)).toEqual(expected);

  // Every item keeps its exact stable ID from start to finish
  const firstIds = new Set(firstItems.map((i) => i.id));
  const lastIds = new Set(lastItems.map((i) => i.id));
  expect(lastIds).toEqual(firstIds);
  expect(lastIds.size).toBe(input.length);
}

const SORT_GENERATORS = [
  { name: 'Selection Sort', fn: generateSelectionSortSteps },
  { name: 'Merge Sort', fn: generateMergeSortSteps },
  { name: 'Quick Sort', fn: generateQuickSortSteps },
];

describe('Phase 2 Sorting Algorithms', () => {
  for (const { name, fn } of SORT_GENERATORS) {
    describe(name, () => {
      it('handles empty array', () => verifySortSteps(fn, []));
      it('handles single element', () => verifySortSteps(fn, [42]));
      it('handles duplicates and all-equal elements', () => {
        verifySortSteps(fn, [5, 2, 5, 1, 2, 5, 1]);
        verifySortSteps(fn, [7, 7, 7, 7]);
      });
      it('handles sorted, reversed, and negative numbers', () => {
        verifySortSteps(fn, [1, 2, 3, 4, 5, 6]);
        verifySortSteps(fn, [9, 7, 5, 3, 1, -2, -10]);
      });
    });
  }
});
