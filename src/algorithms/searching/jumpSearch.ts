import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure jumpSearch(A, target)',
  '  n = length(A); step = floor(sqrt(n)); prev = 0',
  '  while prev < n and A[min(step, n) - 1] < target do',
  '    prev = step; step = step + floor(sqrt(n))',
  '    if prev >= n then return -1',
  '  end while',
  '  for i = prev to min(step, n) - 1 do',
  '    if A[i] == target then return i',
  '  end for',
  '  return -1',
  'end procedure',
];

export function generateJumpSearchSteps(
  values: readonly number[],
  target: number,
): AlgorithmStep[] {
  const sortedValues = [...values].sort((a, b) => a - b);
  const items = createArrayItems(sortedValues, 'jmp');
  const n = items.length;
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

  if (n === 0) {
    pushStep(10, `Array is empty; target ${target} not found.`, {}, undefined, undefined, 'not-found');
    return steps;
  }

  const block = Math.max(1, Math.floor(Math.sqrt(n)));
  let step = block;
  let prev = 0;

  pushStep(
    2,
    `Jump Search on ${n} sorted elements with block size √${n} ≈ ${block}.`,
    {},
    [0, n - 1],
    [{ index: 0, label: 'prev', role: 'pivot' }],
  );

  while (prev < n) {
    const checkIdx = Math.min(step, n) - 1;
    const item = items[checkIdx]!;
    comparisons++;
    pushStep(
      3,
      `Jump check block end A[${checkIdx}] = ${item.value} vs target ${target}.`,
      { [item.id]: 'comparing' },
      [prev, checkIdx],
      [
        { index: prev, label: 'prev', role: 'pivot' },
        { index: checkIdx, label: 'blk', role: 'comparing' },
      ],
      'compare',
    );

    if (item.value >= target) {
      break;
    }

    prev = step;
    step += block;
    if (prev >= n) {
      pushStep(5, `Passed end of array; target ${target} not found.`, {}, [n - 1, n - 1], undefined, 'not-found');
      return steps;
    }

    pushStep(
      4,
      `Advance block start to index ${prev}.`,
      {},
      [prev, Math.min(step, n) - 1],
      [{ index: prev, label: 'prev', role: 'pivot' }],
      'visit',
    );
  }

  const end = Math.min(step, n) - 1;
  for (let i = prev; i <= end; i++) {
    const item = items[i]!;
    comparisons++;
    pushStep(
      8,
      `Linear scan within block [${prev}..${end}]: compare A[${i}] (${item.value}) == ${target}.`,
      { [item.id]: 'comparing' },
      [prev, end],
      [{ index: i, label: 'i', role: 'comparing' }],
      'compare',
    );

    if (item.value === target) {
      pushStep(
        8,
        `Found target ${target} at index ${i}.`,
        { [item.id]: 'found' },
        [prev, end],
        [{ index: i, label: 'FOUND', role: 'found' }],
        'found',
      );
      return steps;
    }
    if (item.value > target) {
      break;
    }
  }

  pushStep(10, `Target ${target} not found in block [${prev}..${end}].`, {}, [prev, end], undefined, 'not-found');
  return steps;
}

export const jumpSearchModule: AlgorithmModule = {
  id: 'jump-search',
  name: 'Jump Search',
  category: 'searching',
  description:
    'Jumps forward in fixed √n blocks over a sorted array, then performs a linear scan inside the candidate block.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(√n)',
    worst: 'O(√n)',
    space: 'O(1)',
  },
  inputKind: 'array-target',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'array-target') {
      return generateJumpSearchSteps(input.values, input.target);
    }
    return generateJumpSearchSteps([5, 12, 18, 24, 31, 39, 46, 54, 63, 72, 81, 90], 54);
  },
  defaultInput: () => ({
    kind: 'array-target',
    values: [5, 12, 18, 24, 31, 39, 46, 54, 63, 72, 81, 90],
    target: 54,
  }),
  randomInput: () => {
    const values = generateRandomIntArray(12, 5, 95).sort((a, b) => a - b);
    const pick = values[Math.floor(Math.random() * values.length)] ?? 42;
    return { kind: 'array-target', values, target: pick };
  },
};
