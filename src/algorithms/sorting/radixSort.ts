import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, ArrayItem, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure radixSort(A)',
  '  maxVal = max(A); exp = 1',
  '  while floor(maxVal / exp) > 0 do',
  '    buckets = 10 empty queues (digits 0..9)',
  '    for x in A do buckets[digit(x, exp)].enqueue(x)',
  '    A = concatenate(buckets[0..9])',
  '    exp = exp * 10',
  '  end while',
  'end procedure',
];

export function generateRadixSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'rdx');
  const n = items.length;
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  if (n === 0) {
    steps.push({
      index: 0,
      data: { kind: 'array', items: [] },
      highlights: {},
      pseudocodeLine: 1,
      message: 'Array is empty. Nothing to sort.',
      comparisons: 0,
      swaps: 0,
      action: 'done',
    });
    return steps;
  }

  if (n === 1) {
    steps.push({
      index: 0,
      data: { kind: 'array', items: cloneItems(items) },
      highlights: { [items[0]!.id]: 'sorted' },
      pseudocodeLine: 9,
      message: `Single element ${items[0]!.value} is already sorted.`,
      comparisons: 0,
      swaps: 0,
      action: 'done',
    });
    return steps;
  }

  const minVal = Math.min(...values);
  const shift = minVal < 0 ? -minVal : 0;
  const maxShifted = Math.max(...values.map((v) => v + shift));

  let buckets: ArrayItem[][] = Array.from({ length: 10 }, () => []);

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    pointers?: Array<{ index: number; label: string; role?: HighlightRole }>,
    action: AlgorithmStep['action'] = 'init',
    showBuckets = false,
  ) => {
    steps.push({
      index: steps.length,
      data: {
        kind: 'array',
        items: cloneItems(items),
        pointers,
        auxBuckets: showBuckets
          ? buckets.map((list, d) => ({
              label: `d=${d}`,
              items: cloneItems(list),
            }))
          : undefined,
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  pushStep(2, `Starting LSD Radix Sort${shift > 0 ? ` (offset +${shift} for negatives)` : ''}.`);

  for (let exp = 1; Math.floor(maxShifted / exp) > 0 || exp === 1; exp *= 10) {
    buckets = Array.from({ length: 10 }, () => []);
    pushStep(4, `Pass exp=${exp}: distributing by digit at place ${exp}.`, {}, undefined, 'init', true);

    for (let i = 0; i < n; i++) {
      const item = items[i]!;
      const digit = Math.floor((item.value + shift) / exp) % 10;
      buckets[digit]!.push(item);
      swaps++;
      pushStep(
        5,
        `Place ${item.value} into digit bucket [${digit}].`,
        { [item.id]: 'comparing' },
        [{ index: i, label: `d:${digit}`, role: 'comparing' }],
        'write',
        true,
      );
    }

    const collected: ArrayItem[] = [];
    for (let d = 0; d < 10; d++) {
      for (const item of buckets[d]!) collected.push(item);
    }
    for (let i = 0; i < n; i++) {
      items[i] = collected[i]!;
      swaps++;
    }
    pushStep(
      6,
      `Collected buckets 0..9 back into array after exp=${exp} pass.`,
      {},
      undefined,
      'write',
      true,
    );

    if (Math.floor(maxShifted / (exp * 10)) === 0) break;
  }

  const allSorted: Record<string, HighlightRole> = {};
  for (const item of items) allSorted[item.id] = 'sorted';
  pushStep(9, 'Radix Sort complete. All elements are sorted.', allSorted, undefined, 'done', false);
  return steps;
}

export const radixSortModule: AlgorithmModule = {
  id: 'radix-sort',
  name: 'Radix Sort',
  category: 'sorting',
  description:
    'Non-comparison LSD sort processing digits from least significant to most significant into 10 stable buckets.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(d · (n + k))',
    average: 'O(d · (n + k))',
    worst: 'O(d · (n + k))',
    space: 'O(n + k)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) =>
    generateRadixSortSteps(input.kind === 'array' ? input.values : [170, 45, 75, 90, 802, 24, 2, 66]),
  defaultInput: () => ({
    kind: 'array',
    values: [170, 45, 75, 90, 802, 24, 2, 66, 314, 19],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(10, 5, 950),
  }),
};
