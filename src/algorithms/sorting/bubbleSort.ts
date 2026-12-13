import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure bubbleSort(A)',
  '  n = length(A)',
  '  for i = 0 to n - 2 do',
  '    swapped = false',
  '    for j = 0 to n - i - 2 do',
  '      if A[j] > A[j + 1] then',
  '        swap(A[j], A[j + 1])',
  '        swapped = true',
  '      end if',
  '    end for',
  '    if not swapped then break',
  '  end for',
  'end procedure',
];

export function generateBubbleSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'b');
  const n = items.length;
  const steps: AlgorithmStep[] = [];
  const sortedIds = new Set<string>();
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extraHighlights: Record<string, HighlightRole> = {},
    pointers?: Array<{ index: number; label: string; role?: HighlightRole }>,
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const id of sortedIds) {
      highlights[id] = 'sorted';
    }
    Object.assign(highlights, extraHighlights);

    steps.push({
      index: steps.length,
      data: {
        kind: 'array',
        items: cloneItems(items),
        pointers,
      },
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
    sortedIds.add(items[0]!.id);
    pushStep(
      13,
      `Single element ${items[0]!.value} is already sorted.`,
      {},
      [{ index: 0, label: 'sorted', role: 'sorted' }],
      'done',
    );
    return steps;
  }

  pushStep(2, `Starting Bubble Sort on ${n} elements.`, {}, undefined, 'init');

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    pushStep(4, `Pass ${i + 1}: scanning unsorted prefix [0..${n - i - 1}].`, {}, undefined, 'init');

    for (let j = 0; j < n - i - 1; j++) {
      const left = items[j]!;
      const right = items[j + 1]!;
      comparisons++;

      pushStep(
        6,
        `Compare A[${j}] (${left.value}) and A[${j + 1}] (${right.value}).`,
        {
          [left.id]: 'comparing',
          [right.id]: 'comparing',
        },
        [
          { index: j, label: 'j', role: 'comparing' },
          { index: j + 1, label: 'j+1', role: 'comparing' },
        ],
        'compare',
      );

      if (left.value > right.value) {
        items[j] = right;
        items[j + 1] = left;
        swaps++;
        swapped = true;

        pushStep(
          7,
          `Swap ${left.value} and ${right.value} because ${left.value} > ${right.value}.`,
          {
            [left.id]: 'swapping',
            [right.id]: 'swapping',
          },
          [
            { index: j, label: 'j', role: 'swapping' },
            { index: j + 1, label: 'j+1', role: 'swapping' },
          ],
          'swap',
        );
      }
    }

    const settled = items[n - 1 - i]!;
    sortedIds.add(settled.id);

    if (!swapped) {
      for (const item of items) {
        sortedIds.add(item.id);
      }
      pushStep(
        11,
        `No swaps in pass ${i + 1}. Remaining elements are already sorted; stopping early.`,
        {},
        undefined,
        'done',
      );
      return steps;
    }

    pushStep(
      10,
      `Pass ${i + 1} complete: ${settled.value} settled at index ${n - 1 - i}.`,
      {},
      [{ index: n - 1 - i, label: 'sorted', role: 'sorted' }],
      'sorted',
    );
  }

  for (const item of items) {
    sortedIds.add(item.id);
  }
  pushStep(13, 'Bubble Sort complete. All elements are sorted.', {}, undefined, 'done');
  return steps;
}

export const bubbleSortModule: AlgorithmModule = {
  id: 'bubble-sort',
  name: 'Bubble Sort',
  category: 'sorting',
  description:
    'Repeatedly steps through the list, compares adjacent elements, and swaps them when out of order until no swaps occur.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) => {
    const values = input.kind === 'array' ? input.values : [64, 34, 25, 12, 22, 11, 90];
    return generateBubbleSortSteps(values);
  },
  defaultInput: () => ({
    kind: 'array',
    values: [48, 19, 73, 12, 64, 31, 88, 25, 52, 14],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(12, 8, 96),
  }),
};
