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
  'procedure doublyListOp(head, tail, op, val, idx)',
  '  if op == INSERT_HEAD then link node.next = head; head.prev = node',
  '  if op == INSERT_TAIL then link tail.next = node; node.prev = tail',
  '  if op == INSERT_AT then',
  '    walk to idx (from head or tail); splice prev <-> node <-> next',
  '  if op == DELETE_VAL then',
  '    find node; node.prev.next = node.next; node.next.prev = node.prev',
  '  if op == SEARCH then',
  '    cur = head; while cur != null and cur.val != val: cur = cur.next',
  'end procedure',
];

export function generateDoublyListSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const items = createArrayItems(values, 'dll');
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
      if (items.length > 1) {
        pointers.push({ index: items.length - 1, label: 'TAIL', role: 'active' });
      }
    }
    steps.push({
      index: steps.length,
      data: {
        kind: 'linear',
        variant: 'doubly-list',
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

  pushStep(1, `Doubly Linked List with ${items.length} node(s).`);

  if (operation.kind === 'insert-head') {
    const node: ArrayItem = { id: `dll-new-${Date.now()}-${operation.value}`, value: operation.value };
    items.unshift(node);
    swaps++;
    pushStep(2, `Inserted ${operation.value} at HEAD and updated prev/next links.`, { [node.id]: 'sorted' }, [], 'insert');
  } else if (operation.kind === 'insert-tail') {
    const node: ArrayItem = { id: `dll-new-${Date.now()}-${operation.value}`, value: operation.value };
    items.push(node);
    swaps++;
    pushStep(3, `Appended ${operation.value} directly via TAIL pointer in O(1).`, { [node.id]: 'sorted' }, [], 'insert');
  } else if (operation.kind === 'insert-at') {
    const idx = Math.max(0, Math.min(operation.index, items.length));
    for (let i = 0; i < idx; i++) {
      comparisons++;
      pushStep(
        5,
        `Walk to index ${i} (${items[i]!.value}).`,
        { [items[i]!.id]: 'comparing' },
        [{ index: i, label: 'cur', role: 'comparing' }],
        'visit',
      );
    }
    const node: ArrayItem = { id: `dll-new-${Date.now()}-${operation.value}`, value: operation.value };
    items.splice(idx, 0, node);
    swaps++;
    pushStep(5, `Spliced ${operation.value} at index ${idx} with bidirectional links.`, { [node.id]: 'sorted' }, [], 'insert');
  } else if (operation.kind === 'delete-value') {
    let foundIdx = -1;
    for (let i = 0; i < items.length; i++) {
      comparisons++;
      pushStep(
        7,
        `Inspect node ${i} (${items[i]!.value}) == ${operation.value}.`,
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
      pushStep(7, `Value ${operation.value} not found.`, {}, [], 'not-found');
      return steps;
    }
    const target = items[foundIdx]!;
    pushStep(
      7,
      `Found ${target.value}; bypassing prev and next pointers.`,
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
    pushStep(9, `${targetVal} not found in list.`, {}, [], 'not-found');
  }

  return steps;
}

export const doublyLinkedListModule: AlgorithmModule = {
  id: 'doubly-linked-list',
  name: 'Doubly Linked List',
  category: 'linear',
  description:
    'Bidirectional chain of nodes storing both prev and next pointers for O(1) tail insertion and deletion.',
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
      return generateDoublyListSteps(input.values, input.operation);
    }
    return generateDoublyListSteps([18, 33, 49, 71], { kind: 'insert-tail', value: 84 });
  },
  defaultInput: () => ({
    kind: 'linear-ops',
    values: [18, 33, 49, 71],
    operation: { kind: 'insert-tail', value: 84 },
  }),
  randomInput: () => ({
    kind: 'linear-ops',
    values: generateRandomIntArray(5, 10, 95),
    operation: { kind: 'insert-head', value: Math.floor(Math.random() * 85) + 10 },
  }),
};
