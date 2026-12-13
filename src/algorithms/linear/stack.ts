import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  HighlightRole,
  OperationSpec,
} from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure stackOp(S, op, val)',
  '  if op == PUSH then',
  '    top = top + 1; S[top] = val',
  '  else if op == POP then',
  '    if isEmpty(S) then return UNDERFLOW',
  '    val = S[top]; top = top - 1; return val',
  '  else if op == PEEK then',
  '    if isEmpty(S) then return EMPTY',
  '    return S[top]',
  '  end if',
  'end procedure',
];

export function generateStackSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const items = createArrayItems(values, 'stk');
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const pointers =
      items.length > 0
        ? [{ index: items.length - 1, label: 'TOP', role: 'pivot' as HighlightRole }]
        : undefined;
    steps.push({
      index: steps.length,
      data: {
        kind: 'linear',
        variant: 'stack',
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

  pushStep(1, `Stack initialized with ${items.length} element(s).`);

  if (operation.kind === 'push') {
    const newItem = { id: `stk-new-${Date.now()}-${operation.value}`, value: operation.value };
    pushStep(2, `Preparing to push ${operation.value} onto the top of the stack.`);
    items.push(newItem);
    swaps++;
    pushStep(3, `Pushed ${operation.value} at index ${items.length - 1} (new TOP).`, {
      [newItem.id]: 'sorted',
    }, 'insert');
  } else if (operation.kind === 'pop') {
    comparisons++;
    if (items.length === 0) {
      pushStep(5, 'Stack underflow: cannot pop from an empty stack.', {}, 'not-found');
      return steps;
    }
    const topItem = items[items.length - 1]!;
    pushStep(4, `Selected TOP element ${topItem.value} to pop.`, {
      [topItem.id]: 'swapping',
    }, 'delete');
    items.pop();
    swaps++;
    pushStep(
      6,
      `Popped ${topItem.value}. ${items.length > 0 ? `New TOP is ${items[items.length - 1]!.value}.` : 'Stack is now empty.'}`,
      {},
      'done',
    );
  } else {
    comparisons++;
    if (items.length === 0) {
      pushStep(8, 'Stack is empty: no TOP element to peek.', {}, 'not-found');
      return steps;
    }
    const topItem = items[items.length - 1]!;
    pushStep(9, `Peek TOP element: ${topItem.value}.`, {
      [topItem.id]: 'found',
    }, 'found');
  }

  return steps;
}

export const stackModule: AlgorithmModule = {
  id: 'stack',
  name: 'Stack (LIFO)',
  category: 'linear',
  description:
    'Last-In, First-Out (LIFO) linear container supporting O(1) push, pop, and peek at the top.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(n)',
  },
  inputKind: 'linear-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'linear-ops') {
      return generateStackSteps(input.values, input.operation);
    }
    return generateStackSteps([14, 28, 42, 65], { kind: 'push', value: 88 });
  },
  defaultInput: () => ({
    kind: 'linear-ops',
    values: [14, 28, 42, 65],
    operation: { kind: 'push', value: 88 },
  }),
  randomInput: () => ({
    kind: 'linear-ops',
    values: generateRandomIntArray(5, 10, 95),
    operation: { kind: 'push', value: Math.floor(Math.random() * 85) + 10 },
  }),
};
