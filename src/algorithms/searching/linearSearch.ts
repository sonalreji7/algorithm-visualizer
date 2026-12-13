import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, HighlightRole } from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure linearSearch(A, target)',
  '  for i = 0 to length(A) - 1 do',
  '    if A[i] == target then',
  '      return i',
  '    end if',
  '  end for',
  '  return -1',
  'end procedure',
];

export function generateLinearSearchSteps(
  values: readonly number[],
  target: number,
): AlgorithmStep[] {
  const items = createArrayItems(values, 'lin');
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    pointers?: Array<{ index: number; label: string; role?: HighlightRole }>,
    action: AlgorithmStep['action'] = 'init',
  ) => {
    steps.push({
      index: steps.length,
      data: { kind: 'array', items: cloneItems(items), pointers, target },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps: 0,
      action,
    });
  };

  if (items.length === 0) {
    pushStep(7, `Array is empty; target ${target} not found.`, {}, undefined, 'not-found');
    return steps;
  }

  pushStep(1, `Searching linearly for target ${target} across ${items.length} elements.`);

  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    comparisons++;
    pushStep(
      3,
      `Compare A[${i}] (${item.value}) with target ${target}.`,
      { [item.id]: 'comparing' },
      [{ index: i, label: 'i', role: 'comparing' }],
      'compare',
    );
    if (item.value === target) {
      pushStep(
        4,
        `Found target ${target} at index ${i}.`,
        { [item.id]: 'found' },
        [{ index: i, label: 'FOUND', role: 'found' }],
        'found',
      );
      return steps;
    }
  }

  pushStep(7, `Target ${target} not found in array.`, {}, undefined, 'not-found');
  return steps;
}

export const linearSearchModule: AlgorithmModule = {
  id: 'linear-search',
  name: 'Linear Search',
  category: 'searching',
  description:
    'Sequentially checks each element from index 0 until the target value matches or the array ends.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
  },
  inputKind: 'array-target',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'array-target') {
      return generateLinearSearchSteps(input.values, input.target);
    }
    return generateLinearSearchSteps([24, 11, 65, 38, 92, 47, 19], 47);
  },
  defaultInput: () => ({
    kind: 'array-target',
    values: [24, 11, 65, 38, 92, 47, 19, 53, 8],
    target: 47,
  }),
  randomInput: () => {
    const values = generateRandomIntArray(10, 5, 95);
    const pick = values[Math.floor(Math.random() * values.length)] ?? 42;
    return { kind: 'array-target', values, target: pick };
  },
};
