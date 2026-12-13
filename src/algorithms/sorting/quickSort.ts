import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure quickSort(A, low, high)',
  '  if low < high then',
  '    p = partition(A, low, high)',
  '    quickSort(A, low, p - 1)',
  '    quickSort(A, p + 1, high)',
  '  end if',
  'end procedure',
  'procedure partition(A, low, high)',
  '  pivot = A[high], i = low',
  '  for j = low to high - 1 do',
  '    if A[j] <= pivot then',
  '      swap(A[i], A[j]); i = i + 1',
  '    end if',
  '  end for',
  '  swap(A[i], A[high]); return i',
  'end procedure',
];

export function generateQuickSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'qk');
  const n = items.length;
  const steps: AlgorithmStep[] = [];
  const sortedIds = new Set<string>();
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extraHighlights: Record<string, HighlightRole> = {},
    range?: [number, number],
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
        range,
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
    pushStep(1, 'Array is empty. Nothing to sort.', {}, undefined, undefined, 'done');
    return steps;
  }

  if (n === 1) {
    sortedIds.add(items[0]!.id);
    pushStep(
      7,
      `Single element ${items[0]!.value} is already sorted.`,
      {},
      [0, 0],
      [{ index: 0, label: 'sorted', role: 'sorted' }],
      'done',
    );
    return steps;
  }

  pushStep(1, `Starting Quick Sort on ${n} elements.`, {}, [0, n - 1], undefined, 'init');

  function partition(low: number, high: number): number {
    const pivotItem = items[high]!;
    let i = low;

    pushStep(
      9,
      `Choose pivot A[${high}] = ${pivotItem.value} for range [${low}..${high}].`,
      { [pivotItem.id]: 'pivot' },
      [low, high],
      [
        { index: i, label: 'i', role: 'active' },
        { index: high, label: 'pivot', role: 'pivot' },
      ],
      'pivot',
    );

    for (let j = low; j < high; j++) {
      const current = items[j]!;
      comparisons++;

      pushStep(
        11,
        `Compare A[${j}] (${current.value}) with pivot ${pivotItem.value}.`,
        {
          [pivotItem.id]: 'pivot',
          [current.id]: 'comparing',
        },
        [low, high],
        [
          { index: i, label: 'i', role: 'active' },
          { index: j, label: 'j', role: 'comparing' },
          { index: high, label: 'pivot', role: 'pivot' },
        ],
        'compare',
      );

      if (current.value <= pivotItem.value) {
        if (i !== j) {
          const target = items[i]!;
          items[i] = current;
          items[j] = target;
          swaps++;

          pushStep(
            12,
            `Swap A[${i}] (${target.value}) and A[${j}] (${current.value}) because ${current.value} <= ${pivotItem.value}.`,
            {
              [pivotItem.id]: 'pivot',
              [current.id]: 'swapping',
              [target.id]: 'swapping',
            },
            [low, high],
            [
              { index: i, label: 'i', role: 'swapping' },
              { index: j, label: 'j', role: 'swapping' },
              { index: high, label: 'pivot', role: 'pivot' },
            ],
            'swap',
          );
        }
        i++;
      }
    }

    if (i !== high) {
      const target = items[i]!;
      items[i] = pivotItem;
      items[high] = target;
      swaps++;

      pushStep(
        15,
        `Place pivot ${pivotItem.value} at its sorted index ${i} by swapping with ${target.value}.`,
        {
          [pivotItem.id]: 'swapping',
          [target.id]: 'swapping',
        },
        [low, high],
        [{ index: i, label: 'pivot', role: 'swapping' }],
        'swap',
      );
    }

    sortedIds.add(pivotItem.id);
    pushStep(
      15,
      `Pivot ${pivotItem.value} is locked at index ${i}.`,
      {},
      [low, high],
      [{ index: i, label: 'sorted', role: 'sorted' }],
      'sorted',
    );
    return i;
  }

  function sort(low: number, high: number) {
    if (low === high) {
      sortedIds.add(items[low]!.id);
      return;
    }
    if (low < high) {
      const p = partition(low, high);
      sort(low, p - 1);
      sort(p + 1, high);
    }
  }

  sort(0, n - 1);

  for (const item of items) {
    sortedIds.add(item.id);
  }
  pushStep(7, 'Quick Sort complete. All elements are sorted.', {}, [0, n - 1], undefined, 'done');
  return steps;
}

export const quickSortModule: AlgorithmModule = {
  id: 'quick-sort',
  name: 'Quick Sort',
  category: 'sorting',
  description:
    'Selects a pivot element, partitions smaller elements left and larger elements right, and recursively sorts each partition.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) => {
    const values = input.kind === 'array' ? input.values : [42, 17, 85, 29, 63, 11, 50];
    return generateQuickSortSteps(values);
  },
  defaultInput: () => ({
    kind: 'array',
    values: [42, 17, 85, 29, 63, 11, 50, 74, 21, 48],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(12, 8, 96),
  }),
};
