import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure heapSort(A)',
  '  for i = floor(n / 2) - 1 downto 0 do heapify(A, n, i)',
  '  for end = n - 1 downto 1 do',
  '    swap(A[0], A[end])',
  '    heapify(A, end, 0)',
  '  end for',
  'end procedure',
];

export function generateHeapSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'hs');
  const n = items.length;
  const steps: AlgorithmStep[] = [];
  const sortedIds = new Set<string>();
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extra: Record<string, HighlightRole> = {},
    pointers?: Array<{ index: number; label: string; role?: HighlightRole }>,
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const id of sortedIds) highlights[id] = 'sorted';
    Object.assign(highlights, extra);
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
    sortedIds.add(items[0]!.id);
    pushStep(7, `Single element ${items[0]!.value} is already sorted.`, {}, undefined, 'done');
    return steps;
  }

  pushStep(1, `Building max-heap from ${n} elements.`);

  function heapify(size: number, root: number, line: number) {
    let cur = root;
    while (true) {
      let largest = cur;
      const left = 2 * cur + 1;
      const right = 2 * cur + 2;

      if (left < size) {
        comparisons++;
        pushStep(
          line,
          `Compare parent A[${cur}] (${items[cur]!.value}) with left child A[${left}] (${items[left]!.value}).`,
          { [items[cur]!.id]: 'pivot', [items[left]!.id]: 'comparing' },
          [
            { index: cur, label: 'root', role: 'pivot' },
            { index: left, label: 'L', role: 'comparing' },
          ],
          'compare',
        );
        if (items[left]!.value > items[largest]!.value) largest = left;
      }

      if (right < size) {
        comparisons++;
        pushStep(
          line,
          `Compare largest candidate A[${largest}] (${items[largest]!.value}) with right child A[${right}] (${items[right]!.value}).`,
          { [items[largest]!.id]: 'pivot', [items[right]!.id]: 'comparing' },
          [
            { index: largest, label: 'max', role: 'pivot' },
            { index: right, label: 'R', role: 'comparing' },
          ],
          'compare',
        );
        if (items[right]!.value > items[largest]!.value) largest = right;
      }

      if (largest === cur) break;

      const a = items[cur]!;
      const b = items[largest]!;
      items[cur] = b;
      items[largest] = a;
      swaps++;
      pushStep(
        line,
        `Swap ${a.value} and ${b.value} to restore max-heap.`,
        { [a.id]: 'swapping', [b.id]: 'swapping' },
        [
          { index: cur, label: 'swap', role: 'swapping' },
          { index: largest, label: 'swap', role: 'swapping' },
        ],
        'swap',
      );
      cur = largest;
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i, 2);
  }

  for (let end = n - 1; end > 0; end--) {
    const maxItem = items[0]!;
    const endItem = items[end]!;
    items[0] = endItem;
    items[end] = maxItem;
    swaps++;
    sortedIds.add(maxItem.id);
    pushStep(
      4,
      `Extract max ${maxItem.value} to sorted index ${end}.`,
      { [maxItem.id]: 'sorted', [endItem.id]: 'swapping' },
      [{ index: end, label: 'sorted', role: 'sorted' }],
      'swap',
    );
    heapify(end, 0, 5);
  }

  sortedIds.add(items[0]!.id);
  pushStep(7, 'Heap Sort complete. All elements are sorted.', {}, undefined, 'done');
  return steps;
}

export const heapSortModule: AlgorithmModule = {
  id: 'heap-sort',
  name: 'Heap Sort',
  category: 'sorting',
  description:
    'Builds a max-heap in place, then repeatedly extracts the maximum root element to the end of the array.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) =>
    generateHeapSortSteps(input.kind === 'array' ? input.values : [41, 19, 67, 12, 55, 28, 80]),
  defaultInput: () => ({
    kind: 'array',
    values: [41, 19, 67, 12, 55, 28, 80, 33, 74, 15],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(12, 8, 96),
  }),
};
