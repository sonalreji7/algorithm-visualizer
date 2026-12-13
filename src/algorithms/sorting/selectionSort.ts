import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure selectionSort(A)',
  '  n = length(A)',
  '  for i = 0 to n - 2 do',
  '    minIdx = i',
  '    for j = i + 1 to n - 1 do',
  '      if A[j] < A[minIdx] then',
  '        minIdx = j',
  '      end if',
  '    end for',
  '    if minIdx != i then',
  '      swap(A[i], A[minIdx])',
  '    end if',
  '  end for',
  'end procedure',
];

export function generateSelectionSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'sel');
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
      14,
      `Single element ${items[0]!.value} is already sorted.`,
      {},
      [{ index: 0, label: 'sorted', role: 'sorted' }],
      'done',
    );
    return steps;
  }

  pushStep(2, `Starting Selection Sort on ${n} elements.`, {}, undefined, 'init');

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    pushStep(
      4,
      `Pass ${i + 1}: assume A[${i}] (${items[i]!.value}) is minimum.`,
      { [items[minIdx]!.id]: 'pivot' },
      [{ index: i, label: 'min', role: 'pivot' }],
      'pivot',
    );

    for (let j = i + 1; j < n; j++) {
      const candidate = items[j]!;
      const currentMin = items[minIdx]!;
      comparisons++;

      pushStep(
        6,
        `Compare candidate A[${j}] (${candidate.value}) with current min A[${minIdx}] (${currentMin.value}).`,
        {
          [currentMin.id]: 'pivot',
          [candidate.id]: 'comparing',
        },
        [
          { index: minIdx, label: 'min', role: 'pivot' },
          { index: j, label: 'j', role: 'comparing' },
        ],
        'compare',
      );

      if (candidate.value < currentMin.value) {
        minIdx = j;
        pushStep(
          7,
          `New minimum found: ${candidate.value} at index ${j}.`,
          { [candidate.id]: 'pivot' },
          [
            { index: i, label: 'i', role: 'active' },
            { index: minIdx, label: 'min', role: 'pivot' },
          ],
          'pivot',
        );
      }
    }

    if (minIdx !== i) {
      const a = items[i]!;
      const b = items[minIdx]!;
      items[i] = b;
      items[minIdx] = a;
      swaps++;

      pushStep(
        11,
        `Swap A[${i}] (${a.value}) with minimum A[${minIdx}] (${b.value}).`,
        {
          [a.id]: 'swapping',
          [b.id]: 'swapping',
        },
        [
          { index: i, label: 'i', role: 'swapping' },
          { index: minIdx, label: 'min', role: 'swapping' },
        ],
        'swap',
      );
    }

    const settled = items[i]!;
    sortedIds.add(settled.id);
    pushStep(
      3,
      `${settled.value} is now settled in sorted position ${i}.`,
      {},
      [{ index: i, label: 'sorted', role: 'sorted' }],
      'sorted',
    );
  }

  sortedIds.add(items[n - 1]!.id);
  pushStep(14, 'Selection Sort complete. All elements are sorted.', {}, undefined, 'done');
  return steps;
}

export const selectionSortModule: AlgorithmModule = {
  id: 'selection-sort',
  name: 'Selection Sort',
  category: 'sorting',
  description:
    'Divides the array into sorted and unsorted regions, repeatedly finding the minimum unsorted element and swapping it into place.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) => {
    const values = input.kind === 'array' ? input.values : [64, 25, 12, 22, 11];
    return generateSelectionSortSteps(values);
  },
  defaultInput: () => ({
    kind: 'array',
    values: [54, 18, 72, 9, 41, 63, 27, 84, 15, 36],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(12, 8, 96),
  }),
};
