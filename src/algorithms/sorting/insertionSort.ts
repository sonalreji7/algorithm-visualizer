import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure insertionSort(A)',
  '  for i = 1 to length(A) - 1 do',
  '    key = A[i]; j = i - 1',
  '    while j >= 0 and A[j] > key do',
  '      A[j + 1] = A[j]; j = j - 1',
  '    end while',
  '    A[j + 1] = key',
  '  end for',
  'end procedure',
];

export function generateInsertionSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'ins');
  const n = items.length;
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    pointers?: Array<{ index: number; label: string; role?: HighlightRole }>,
    action: AlgorithmStep['action'] = 'init',
  ) => {
    steps.push({
      index: steps.length,
      data: { kind: 'array', items: cloneItems(items), pointers },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  if (n === 0) {
    pushStep(1, 'Array is empty. Nothing to sort.', {}, undefined, 'done');
    return steps;
  }
  if (n === 1) {
    pushStep(9, `Single element ${items[0]!.value} is already sorted.`, { [items[0]!.id]: 'sorted' }, undefined, 'done');
    return steps;
  }

  pushStep(1, `Starting Insertion Sort on ${n} elements.`, { [items[0]!.id]: 'sorted' });

  for (let i = 1; i < n; i++) {
    let j = i;
    const keyItem = items[i]!;
    const prefixHighlights = (): Record<string, HighlightRole> => {
      const h: Record<string, HighlightRole> = {};
      for (let k = 0; k <= i; k++) {
        h[items[k]!.id] = 'sorted';
      }
      return h;
    };

    pushStep(
      3,
      `Select key ${keyItem.value} at index ${i} to insert into sorted prefix [0..${i - 1}].`,
      { ...prefixHighlights(), [keyItem.id]: 'pivot' },
      [{ index: i, label: 'key', role: 'pivot' }],
      'pivot',
    );

    while (j > 0) {
      const left = items[j - 1]!;
      const cur = items[j]!;
      comparisons++;
      pushStep(
        4,
        `Compare ${left.value} > ${cur.value}?`,
        { ...prefixHighlights(), [left.id]: 'comparing', [cur.id]: 'pivot' },
        [
          { index: j - 1, label: 'j', role: 'comparing' },
          { index: j, label: 'key', role: 'pivot' },
        ],
        'compare',
      );

      if (left.value > cur.value) {
        items[j - 1] = cur;
        items[j] = left;
        swaps++;
        pushStep(
          5,
          `Shift ${left.value} right to index ${j}.`,
          { ...prefixHighlights(), [left.id]: 'swapping', [cur.id]: 'pivot' },
          [
            { index: j - 1, label: 'key', role: 'pivot' },
            { index: j, label: 'shift', role: 'swapping' },
          ],
          'swap',
        );
        j--;
      } else {
        break;
      }
    }

    pushStep(
      7,
      `Placed key ${keyItem.value} at index ${j}.`,
      prefixHighlights(),
      [{ index: j, label: 'placed', role: 'sorted' }],
      'sorted',
    );
  }

  const allSorted: Record<string, HighlightRole> = {};
  for (const item of items) allSorted[item.id] = 'sorted';
  pushStep(9, 'Insertion Sort complete. All elements are sorted.', allSorted, undefined, 'done');
  return steps;
}

export const insertionSortModule: AlgorithmModule = {
  id: 'insertion-sort',
  name: 'Insertion Sort',
  category: 'sorting',
  description:
    'Builds the sorted array one item at a time by shifting larger elements right and inserting each key into place.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) =>
    generateInsertionSortSteps(input.kind === 'array' ? input.values : [29, 10, 14, 37, 13]),
  defaultInput: () => ({
    kind: 'array',
    values: [44, 16, 62, 11, 53, 27, 81, 19, 35, 9],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(12, 8, 96),
  }),
};
