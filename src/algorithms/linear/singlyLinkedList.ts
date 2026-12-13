import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  ArrayItem,
  HighlightRole,
  OperationSpec,
} from '../../core/types';
import { cloneItems, createArrayItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure singlyListOp(head, op, val, idx)',
  '  if op == INSERT_HEAD then node.next = head; head = node',
  '  if op == INSERT_TAIL then traverse to tail; tail.next = node',
  '  if op == INSERT_AT then',
  '    walk idx - 1 steps; node.next = cur.next; cur.next = node',
  '  if op == DELETE_VAL then',
  '    find node with node.val == val; prev.next = node.next',
  '  if op == SEARCH then',
  '    cur = head; while cur != null and cur.val != val: cur = cur.next',
  'end procedure',
];

export function generateSinglyListSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const items = createArrayItems(values, 'sll');
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    extraPointers: Array<{ index: number; label: string; role?: HighlightRole }> = [],
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const pointers = [...extraPointers];
    if (items.length > 0) {
      pointers.unshift({ index: 0, label: 'HEAD', role: 'pivot' });
    }
    steps.push({
      index: steps.length,
      data: {
        kind: 'linear',
        variant: 'singly-list',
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

  pushStep(1, `Singly Linked List with ${items.length} node(s).`);

  if (operation.kind === 'insert-head') {
    const node: ArrayItem = { id: `sll-new-${Date.now()}-${operation.value}`, value: operation.value };
    items.unshift(node);
    swaps++;
    pushStep(2, `Inserted ${operation.value} as new HEAD.`, { [node.id]: 'sorted' }, [], 'insert');
  } else if (operation.kind === 'insert-tail') {
    for (let i = 0; i < items.length; i++) {
      comparisons++;
      pushStep(
        3,
        `Traversing next pointer to node ${i} (${items[i]!.value}).`,
        { [items[i]!.id]: 'comparing' },
        [{ index: i, label: 'cur', role: 'comparing' }],
        'visit',
      );
    }
    const node: ArrayItem = { id: `sll-new-${Date.now()}-${operation.value}`, value: operation.value };
    items.push(node);
    swaps++;
    pushStep(3, `Linked new tail node ${operation.value}.`, { [node.id]: 'sorted' }, [], 'insert');
  } else if (operation.kind === 'insert-at') {
    const idx = Math.max(0, Math.min(operation.index, items.length));
    for (let i = 0; i < idx; i++) {
      comparisons++;
      pushStep(
        5,
        `Walk to predecessor at index ${i} (${items[i]!.value}).`,
        { [items[i]!.id]: 'comparing' },
        [{ index: i, label: 'cur', role: 'comparing' }],
        'visit',
      );
    }
    const node: ArrayItem = { id: `sll-new-${Date.now()}-${operation.value}`, value: operation.value };
    items.splice(idx, 0, node);
    swaps++;
    pushStep(5, `Inserted ${operation.value} at index ${idx}.`, { [node.id]: 'sorted' }, [], 'insert');
  } else if (operation.kind === 'delete-value') {
    let foundIdx = -1;
    for (let i = 0; i < items.length; i++) {
      comparisons++;
      pushStep(
        7,
        `Check node ${i} (${items[i]!.value}) == ${operation.value}.`,
        { [items[i]!.id]: 'comparing' },
        [{ index: i, label: 'cur', role: 'comparing' }],
        'compare',
      );
      if (items[i]!.value === operation.value) {
        foundIdx = i;
        break;
      }
    }
    if (foundIdx === -1) {
      pushStep(7, `Value ${operation.value} not found in list.`, {}, [], 'not-found');
      return steps;
    }
    const target = items[foundIdx]!;
    pushStep(
      7,
      `Found ${target.value} at index ${foundIdx}; relinking predecessor.`,
      { [target.id]: 'swapping' },
      [{ index: foundIdx, label: 'del', role: 'swapping' }],
      'delete',
    );
    items.splice(foundIdx, 1);
    swaps++;
    pushStep(7, `Deleted node ${target.value}.`, {}, [], 'done');
  } else {
    const targetVal = operation.kind === 'search' ? operation.value : (items[0]?.value ?? 0);
    for (let i = 0; i < items.length; i++) {
      comparisons++;
      const cur = items[i]!;
      pushStep(
        9,
        `Check node ${i}: ${cur.value} == ${targetVal}?`,
        { [cur.id]: 'comparing' },
        [{ index: i, label: 'cur', role: 'comparing' }],
        'compare',
      );
      if (cur.value === targetVal) {
        pushStep(
          9,
          `Found ${targetVal} at index ${i}.`,
          { [cur.id]: 'found' },
          [{ index: i, label: 'found', role: 'found' }],
          'found',
        );
        return steps;
      }
    }
    pushStep(9, `Reached null: ${targetVal} not in list.`, {}, [], 'not-found');
  }

  return steps;
}

export const singlyLinkedListModule: AlgorithmModule = {
  id: 'singly-linked-list',
  name: 'Singly Linked List',
  category: 'linear',
  description:
    'Chain of nodes where each node stores a value and a next pointer toward the tail.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
  },
  inputKind: 'linear-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'linear-ops') {
      return generateSinglyListSteps(input.values, input.operation);
    }
    return generateSinglyListSteps([11, 24, 37, 52], { kind: 'insert-at', index: 2, value: 45 });
  },
  defaultInput: () => ({
    kind: 'linear-ops',
    values: [11, 24, 37, 52],
    operation: { kind: 'insert-at', index: 2, value: 45 },
  }),
  randomInput: () => ({
    kind: 'linear-ops',
    values: generateRandomIntArray(5, 10, 95),
    operation: { kind: 'insert-tail', value: Math.floor(Math.random() * 85) + 10 },
  }),
};
