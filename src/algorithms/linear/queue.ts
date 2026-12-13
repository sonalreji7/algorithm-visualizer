import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  HighlightRole,
  OperationSpec,
} from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure queueOp(Q, op, val)',
  '  if op == ENQUEUE then',
  '    Q.append(val); rear = rear + 1',
  '  else if op == DEQUEUE then',
  '    if isEmpty(Q) then return UNDERFLOW',
  '    val = Q[front]; shift/advance front',
  '  else if op == PEEK then',
  '    if isEmpty(Q) then return EMPTY',
  '    return Q[front]',
  '  end if',
  'end procedure',
];

export function generateQueueSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const items = createArrayItems(values, 'que');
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
        ? items.length === 1
          ? [{ index: 0, label: 'FRONT / REAR', role: 'pivot' as HighlightRole }]
          : [
              { index: 0, label: 'FRONT', role: 'comparing' as HighlightRole },
              { index: items.length - 1, label: 'REAR', role: 'pivot' as HighlightRole },
            ]
        : undefined;

    steps.push({
      index: steps.length,
      data: {
        kind: 'linear',
        variant: 'queue',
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

  pushStep(1, `Queue initialized with ${items.length} element(s).`);

  if (operation.kind === 'enqueue') {
    const newItem = { id: `que-new-${Date.now()}-${operation.value}`, value: operation.value };
    pushStep(2, `Enqueuing ${operation.value} at the rear of the queue.`);
    items.push(newItem);
    swaps++;
    pushStep(3, `Enqueued ${operation.value} at rear index ${items.length - 1}.`, {
      [newItem.id]: 'sorted',
    }, 'insert');
  } else if (operation.kind === 'dequeue') {
    comparisons++;
    if (items.length === 0) {
      pushStep(5, 'Queue underflow: cannot dequeue from an empty queue.', {}, 'not-found');
      return steps;
    }
    const frontItem = items[0]!;
    pushStep(4, `Selected FRONT element ${frontItem.value} to dequeue.`, {
      [frontItem.id]: 'swapping',
    }, 'delete');
    items.shift();
    swaps++;
    pushStep(
      6,
      `Dequeued ${frontItem.value}. ${items.length > 0 ? `New FRONT is ${items[0]!.value}.` : 'Queue is now empty.'}`,
      {},
      'done',
    );
  } else {
    comparisons++;
    if (items.length === 0) {
      pushStep(8, 'Queue is empty: no FRONT element to peek.', {}, 'not-found');
      return steps;
    }
    const frontItem = items[0]!;
    pushStep(9, `Peek FRONT element: ${frontItem.value}.`, {
      [frontItem.id]: 'found',
    }, 'found');
  }

  return steps;
}

export const queueModule: AlgorithmModule = {
  id: 'queue',
  name: 'Queue (FIFO)',
  category: 'linear',
  description:
    'First-In, First-Out (FIFO) linear container where elements enter at the rear and exit from the front.',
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
      return generateQueueSteps(input.values, input.operation);
    }
    return generateQueueSteps([12, 34, 56, 78], { kind: 'enqueue', value: 91 });
  },
  defaultInput: () => ({
    kind: 'linear-ops',
    values: [12, 34, 56, 78],
    operation: { kind: 'enqueue', value: 91 },
  }),
  randomInput: () => ({
    kind: 'linear-ops',
    values: generateRandomIntArray(5, 10, 95),
    operation: { kind: 'enqueue', value: Math.floor(Math.random() * 85) + 10 },
  }),
};
