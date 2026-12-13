import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, ArrayItem, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure countingSort(A)',
  '  min = min(A), max = max(A)',
  '  count = array of size (max - min + 1) filled with 0',
  '  for x in A do bucket[x - min].push(x)',
  '  idx = 0',
  '  for b = 0 to length(count) - 1 do',
  '    for item in bucket[b] do A[idx++] = item',
  '  end for',
  'end procedure',
];

export function generateCountingSortSteps(values: readonly number[]): AlgorithmStep[] {
  const items = createArrayItems(values, 'cnt');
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

  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal + 1;

  // Guard huge spans for visual bucket clarity; still sort accurately
  const showBuckets = span <= 24;
  const bucketMap = new Map<number, ArrayItem[]>();
  if (showBuckets) {
    for (let v = minVal; v <= maxVal; v++) bucketMap.set(v, []);
  }

  const buildBuckets = () =>
    showBuckets
      ? [...bucketMap.entries()].map(([val, list]) => ({
          label: `${val} (${list.length})`,
          items: cloneItems(list),
        }))
      : undefined;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    pointers?: Array<{ index: number; label: string; role?: HighlightRole }>,
    action: AlgorithmStep['action'] = 'init',
  ) => {
    steps.push({
      index: steps.length,
      data: {
        kind: 'array',
        items: cloneItems(items),
        pointers,
        auxBuckets: buildBuckets(),
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  if (n === 1) {
    pushStep(9, `Single element ${items[0]!.value} is already sorted.`, { [items[0]!.id]: 'sorted' }, undefined, 'done');
    return steps;
  }

  pushStep(2, `Range is [${minVal}..${maxVal}] (k = ${span}). Counting occurrences.`);

  const allBuckets = new Map<number, ArrayItem[]>();
  for (let i = 0; i < n; i++) {
    const item = items[i]!;
    const list = allBuckets.get(item.value) ?? [];
    list.push(item);
    allBuckets.set(item.value, list);
    if (showBuckets) {
      bucketMap.get(item.value)!.push(item);
    }
    swaps++;
    pushStep(
      4,
      `Count value ${item.value} into bucket ${item.value}.`,
      { [item.id]: 'comparing' },
      [{ index: i, label: 'in', role: 'comparing' }],
      'write',
    );
  }

  const sortedKeys = [...allBuckets.keys()].sort((a, b) => a - b);
  const sortedIds = new Set<string>();
  const output: ArrayItem[] = [];
  for (const key of sortedKeys) {
    for (const item of allBuckets.get(key)!) {
      output.push(item);
    }
  }

  for (let idx = 0; idx < output.length; idx++) {
    const nextItem = output[idx]!;
    const existingPos = items.findIndex((x) => x.id === nextItem.id);
    if (existingPos !== idx && existingPos !== -1) {
      const displaced = items[idx]!;
      items[idx] = nextItem;
      items[existingPos] = displaced;
    }
    sortedIds.add(nextItem.id);
    swaps++;

    const highlights: Record<string, HighlightRole> = {};
    for (const id of sortedIds) highlights[id] = 'sorted';
    highlights[nextItem.id] = 'swapping';

    pushStep(
      7,
      `Write ${nextItem.value} to sorted index ${idx}.`,
      highlights,
      [{ index: idx, label: 'out', role: 'sorted' }],
      'write',
    );
  }

  const finalHighlights: Record<string, HighlightRole> = {};
  for (const item of items) finalHighlights[item.id] = 'sorted';
  pushStep(9, 'Counting Sort complete without element comparisons.', finalHighlights, undefined, 'done');
  return steps;
}

export const countingSortModule: AlgorithmModule = {
  id: 'counting-sort',
  name: 'Counting Sort',
  category: 'sorting',
  description:
    'Non-comparison integer sort that counts element frequencies in key-indexed buckets and reconstructs sorted output.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(n + k)',
    average: 'O(n + k)',
    worst: 'O(n + k)',
    space: 'O(n + k)',
  },
  inputKind: 'array',
  generate: (input: AlgorithmInput) =>
    generateCountingSortSteps(input.kind === 'array' ? input.values : [4, 2, 7, 2, 5, 1, 4, 8, 3, 1]),
  defaultInput: () => ({
    kind: 'array',
    values: [4, 2, 7, 2, 5, 1, 4, 8, 3, 1, 6, 3],
  }),
  randomInput: () => ({
    kind: 'array',
    values: generateRandomIntArray(12, 1, 12),
  }),
};
