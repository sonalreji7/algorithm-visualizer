import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, ArrayItem, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure mergeSort(A, left, right)',
  '  if left >= right then return',
  '  mid = floor((left + right) / 2)',
  '  mergeSort(A, left, mid)',
  '  mergeSort(A, mid + 1, right)',
  '  merge(A, left, mid, right)',
  'end procedure',
  'procedure merge(A, left, mid, right)',
  '  L = A[left..mid], R = A[mid+1..right]',
  '  while L and R have elements do',
  '    if L[i] <= R[j] then write L[i] else write R[j]',
  '  end while',
  '  copy remaining elements of L and R',
  'end procedure',
];

export function generateMergeSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'mrg');
  const n = items.length;
  const steps: AlgorithmStep[] = [];
  const sortedIds = new Set<string>();
  let comparisons = 0;
  let swaps = 0; // tracks array writes during merge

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
      2,
      `Single element ${items[0]!.value} is already sorted.`,
      {},
      [0, 0],
      [{ index: 0, label: 'sorted', role: 'sorted' }],
      'done',
    );
    return steps;
  }

  pushStep(1, `Starting Merge Sort on ${n} elements.`, {}, [0, n - 1], undefined, 'init');

  function merge(left: number, mid: number, right: number) {
    const leftSlice: ArrayItem[] = items.slice(left, mid + 1);
    const rightSlice: ArrayItem[] = items.slice(mid + 1, right + 1);
    const isFinalMerge = left === 0 && right === n - 1;

    pushStep(
      9,
      `Merge subarrays [${left}..${mid}] and [${mid + 1}..${right}].`,
      {},
      [left, right],
      [
        { index: left, label: 'L', role: 'pivot' },
        { index: mid + 1, label: 'R', role: 'comparing' },
      ],
      'init',
    );

    // Build merged sequence step by step while keeping every item present (unique IDs!)
    const merged: ArrayItem[] = [];
    let i = 0;
    let j = 0;

    const syncBuffer = (writtenItem: ArrayItem, writeIdx: number) => {
      const remainingLeft = leftSlice.slice(i);
      const remainingRight = rightSlice.slice(j);
      const combined = [...merged, ...remainingLeft, ...remainingRight];
      for (let t = 0; t < combined.length; t++) {
        items[left + t] = combined[t]!;
      }
      if (isFinalMerge) {
        sortedIds.add(writtenItem.id);
      }
      swaps++;
      pushStep(
        11,
        `Write ${writtenItem.value} to index ${writeIdx}.`,
        { [writtenItem.id]: isFinalMerge ? 'sorted' : 'swapping' },
        [left, right],
        [{ index: writeIdx, label: 'write', role: isFinalMerge ? 'sorted' : 'swapping' }],
        'write',
      );
    };

    while (i < leftSlice.length && j < rightSlice.length) {
      const lItem = leftSlice[i]!;
      const rItem = rightSlice[j]!;
      comparisons++;

      pushStep(
        10,
        `Compare ${lItem.value} (left) and ${rItem.value} (right).`,
        {
          [lItem.id]: 'comparing',
          [rItem.id]: 'comparing',
        },
        [left, right],
        undefined,
        'compare',
      );

      const writeIdx = left + merged.length;
      if (lItem.value <= rItem.value) {
        merged.push(lItem);
        i++;
        syncBuffer(lItem, writeIdx);
      } else {
        merged.push(rItem);
        j++;
        syncBuffer(rItem, writeIdx);
      }
    }

    while (i < leftSlice.length) {
      const lItem = leftSlice[i]!;
      const writeIdx = left + merged.length;
      merged.push(lItem);
      i++;
      syncBuffer(lItem, writeIdx);
    }

    while (j < rightSlice.length) {
      const rItem = rightSlice[j]!;
      const writeIdx = left + merged.length;
      merged.push(rItem);
      j++;
      syncBuffer(rItem, writeIdx);
    }
  }

  function sort(left: number, right: number) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    pushStep(
      3,
      `Split [${left}..${right}] at midpoint ${mid}.`,
      {},
      [left, right],
      [{ index: mid, label: 'mid', role: 'pivot' }],
      'init',
    );
    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  }

  sort(0, n - 1);

  for (const item of items) {
    sortedIds.add(item.id);
  }
  pushStep(7, 'Merge Sort complete. All elements are sorted.', {}, [0, n - 1], undefined, 'done');
  return steps;
}

export const mergeSortModule: AlgorithmModule = {
  id: 'merge-sort',
  name: 'Merge Sort',
  category: 'sorting',
  description:
    'Divide-and-conquer algorithm that splits the array in half recursively and merges sorted subarrays back together.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) => {
    const values = input.kind === 'array' ? input.values : [38, 27, 43, 3, 9, 82, 10];
    return generateMergeSortSteps(values);
  },
  defaultInput: () => ({
    kind: 'array',
    values: [38, 27, 43, 12, 82, 19, 64, 9, 51, 30],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(12, 8, 96),
  }),
};
