import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure binarySearch(A, target)',
  '  low = 0, high = length(A) - 1',
  '  while low <= high do',
  '    mid = floor((low + high) / 2)',
  '    if A[mid] == target then return mid',
  '    if A[mid] < target then low = mid + 1',
  '    else high = mid - 1',
  '  end while',
  '  return -1',
  'end procedure',
];

export function generateBinarySearchSteps(
  values: readonly number[],
  target: number,
): AlgorithmStep[] {
  const sortedValues = [...values].sort((a, b) => a - b);
  const items = createArrayItems(sortedValues, 'bin');
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    range?: [number, number],
    pointers?: Array<{ index: number; label: string; role?: HighlightRole }>,
    action: AlgorithmStep['action'] = 'init',
  ) => {
    steps.push({
      index: steps.length,
      data: { kind: 'array', items: cloneItems(items), range, pointers, target },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps: 0,
      action,
    });
  };

  if (items.length === 0) {
    pushStep(9, `Array is empty; target ${target} not found.`, {}, undefined, undefined, 'not-found');
    return steps;
  }

  let low = 0;
  let high = items.length - 1;
  pushStep(2, `Searching sorted array for ${target} in [${low}..${high}].`, {}, [low, high], [
    { index: low, label: 'low', role: 'comparing' },
    { index: high, label: 'high', role: 'comparing' },
  ]);

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midItem = items[mid]!;
    comparisons++;

    pushStep(
      4,
      `Check midpoint A[${mid}] = ${midItem.value} against target ${target}.`,
      { [midItem.id]: 'pivot' },
      [low, high],
      [
        { index: low, label: 'low', role: 'comparing' },
        { index: mid, label: 'mid', role: 'pivot' },
        { index: high, label: 'high', role: 'comparing' },
      ],
      'compare',
    );

    if (midItem.value === target) {
      pushStep(
        5,
        `Found target ${target} at sorted index ${mid}.`,
        { [midItem.id]: 'found' },
        [low, high],
        [{ index: mid, label: 'FOUND', role: 'found' }],
        'found',
      );
      return steps;
    }

    if (midItem.value < target) {
      low = mid + 1;
      pushStep(
        6,
        `${midItem.value} < ${target}: discard left half, search [${low}..${high}].`,
        {},
        low <= high ? [low, high] : [mid, mid],
        undefined,
        'visit',
      );
    } else {
      high = mid - 1;
      pushStep(
        7,
        `${midItem.value} > ${target}: discard right half, search [${low}..${high}].`,
        {},
        low <= high ? [low, high] : [mid, mid],
        undefined,
        'visit',
      );
    }
  }

  pushStep(9, `Search space exhausted; target ${target} not found.`, {}, [0, -1], undefined, 'not-found');
  return steps;
}

export const binarySearchModule: AlgorithmModule = {
  id: 'binary-search',
  name: 'Binary Search',
  category: 'searching',
  description:
    'Halves the sorted search interval on every comparison, achieving logarithmic lookup time.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
  },
  inputKind: 'array-target',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'array-target') {
      return generateBinarySearchSteps(input.values, input.target);
    }
    return generateBinarySearchSteps([7, 14, 21, 35, 48, 56, 63, 78, 89], 63);
  },
  defaultInput: () => ({
    kind: 'array-target',
    values: [7, 14, 21, 35, 48, 56, 63, 78, 89, 95],
    target: 63,
  }),
  randomInput: () => {
    const values = generateRandomIntArray(11, 5, 98).sort((a, b) => a - b);
    const pick = values[Math.floor(Math.random() * values.length)] ?? 42;
    return { kind: 'array-target', values, target: pick };
  },
};
