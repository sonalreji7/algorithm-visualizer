import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  ArrayItem,
  HighlightRole,
  OperationSpec,
} from '../../core/types';
import { generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure circularQueueOp(Q, cap, op, val)',
  '  if op == ENQUEUE then',
  '    if size == cap then return OVERFLOW',
  '    rear = (rear + 1) % cap; Q[rear] = val; size++',
  '  else if op == DEQUEUE then',
  '    if size == 0 then return UNDERFLOW',
  '    val = Q[front]; front = (front + 1) % cap; size--',
  '  else if op == PEEK then',
  '    if size == 0 then return EMPTY',
  '    return Q[front]',
  '  end if',
  'end procedure',
];

export function generateCircularQueueSteps(
  values: readonly number[],
  operation: OperationSpec,
  capacity = 8,
  initialHead = 0,
): AlgorithmStep[] {
  const cap = Math.max(2, Math.min(12, capacity));
  const boundedValues = values.slice(0, cap);
  const slots: Array<ArrayItem | null> = Array.from({ length: cap }, () => null);

  let head = ((initialHead % cap) + cap) % cap;
  let size = boundedValues.length;
  for (let i = 0; i < size; i++) {
    const slotIdx = (head + i) % cap;
    slots[slotIdx] = {
      id: `cq-${slotIdx}-${boundedValues[i]!}-${i}`,
      value: boundedValues[i]!,
    };
  }
  let tail = size > 0 ? (head + size - 1) % cap : head;

  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const snapshotItems = (): ArrayItem[] => {
    const ordered: ArrayItem[] = [];
    for (let i = 0; i < size; i++) {
      const item = slots[(head + i) % cap];
      if (item) ordered.push({ ...item });
    }
    return ordered;
  };

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const pointers =
      size > 0
        ? head === tail
          ? [{ index: head, label: 'F/R', role: 'pivot' as HighlightRole }]
          : [
              { index: head, label: 'FRONT', role: 'comparing' as HighlightRole },
              { index: tail, label: 'REAR', role: 'pivot' as HighlightRole },
            ]
        : undefined;

    steps.push({
      index: steps.length,
      data: {
        kind: 'linear',
        variant: 'circular-queue',
        items: snapshotItems(),
        slots: slots.map((s) => (s ? { ...s } : null)),
        capacity: cap,
        headIndex: head,
        tailIndex: tail,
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

  pushStep(1, `Circular Queue (${size}/${cap} slots occupied, front=${head}).`);

  if (operation.kind === 'enqueue') {
    comparisons++;
    if (size >= cap) {
      pushStep(3, `Queue overflow: all ${cap} circular slots are full.`, {}, 'not-found');
      return steps;
    }
    const nextRear = size === 0 ? head : (tail + 1) % cap;
    pushStep(
      2,
      `Computing next rear slot: (${size === 0 ? head : tail} + 1) % ${cap} = ${nextRear}.`,
    );
    const newItem: ArrayItem = {
      id: `cq-new-${Date.now()}-${operation.value}`,
      value: operation.value,
    };
    slots[nextRear] = newItem;
    tail = nextRear;
    size++;
    swaps++;
    pushStep(4, `Enqueued ${operation.value} into slot ${nextRear}.`, {
      [newItem.id]: 'sorted',
    }, 'insert');
  } else if (operation.kind === 'dequeue') {
    comparisons++;
    if (size === 0) {
      pushStep(6, 'Queue underflow: circular queue is empty.', {}, 'not-found');
      return steps;
    }
    const removed = slots[head]!;
    pushStep(5, `Removing FRONT element ${removed.value} at slot ${head}.`, {
      [removed.id]: 'swapping',
    }, 'delete');
    slots[head] = null;
    size--;
    if (size === 0) {
      head = 0;
      tail = 0;
    } else {
      head = (head + 1) % cap;
    }
    swaps++;
    pushStep(7, `Dequeued ${removed.value}. Front advanced modulo ${cap} to ${head}.`, {}, 'done');
  } else {
    comparisons++;
    if (size === 0) {
      pushStep(9, 'Circular queue is empty: nothing to peek.', {}, 'not-found');
      return steps;
    }
    const frontItem = slots[head]!;
    pushStep(10, `Peek FRONT at slot ${head}: ${frontItem.value}.`, {
      [frontItem.id]: 'found',
    }, 'found');
  }

  return steps;
}

export const circularQueueModule: AlgorithmModule = {
  id: 'circular-queue',
  name: 'Circular Queue',
  category: 'linear',
  description:
    'Fixed-capacity ring buffer where front and rear pointers wrap around modulo capacity to reuse freed slots.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(k)',
  },
  inputKind: 'linear-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'linear-ops') {
      return generateCircularQueueSteps(
        input.values,
        input.operation,
        input.capacity ?? 8,
        input.headIndex ?? 2,
      );
    }
    return generateCircularQueueSteps([15, 29, 44, 61, 73, 85], { kind: 'enqueue', value: 99 }, 8, 5);
  },
  defaultInput: () => ({
    kind: 'linear-ops',
    values: [15, 29, 44, 61, 73, 85],
    operation: { kind: 'enqueue', value: 99 },
    capacity: 8,
    headIndex: 5,
  }),
  randomInput: () => ({
    kind: 'linear-ops',
    values: generateRandomIntArray(5, 10, 95),
    operation: { kind: 'enqueue', value: Math.floor(Math.random() * 85) + 10 },
    capacity: 8,
    headIndex: Math.floor(Math.random() * 8),
  }),
};
