import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  ArrayItem,
  HighlightRole,
  OperationSpec,
  TreeEdgeState,
  TreeNodeState,
} from '../../core/types';
import { cloneItems, generateRandomIntArray } from '../../core/utils';

const PSEUDOCODE = [
  'procedure minHeapOp(H, op, val)',
  '  INSERT: append val at end; siftUp while H[i] < H[parent(i)]',
  '  EXTRACT_MIN:',
  '    min = H[0]; H[0] = H.pop()',
  '    siftDown: swap root with smaller child until heap property holds',
  'end procedure',
];

function serializeHeap(heap: readonly ArrayItem[]): {
  nodes: TreeNodeState[];
  edges: TreeEdgeState[];
} {
  const nodes: TreeNodeState[] = [];
  const edges: TreeEdgeState[] = [];
  if (heap.length === 0) return { nodes, edges };

  const depth = Math.floor(Math.log2(heap.length)) + 1;
  const yStep = depth <= 4 ? 95 : Math.max(66, Math.floor(360 / depth));

  function walk(idx: number, lo: number, hi: number, level: number) {
    if (idx >= heap.length) return;
    const item = heap[idx]!;
    const x = Math.round((lo + hi) / 2);
    const y = 52 + level * yStep;
    nodes.push({
      id: item.id,
      value: item.value,
      x,
      y,
      meta: `[${idx}]`,
    });

    const left = 2 * idx + 1;
    const right = 2 * idx + 2;
    if (left < heap.length) {
      edges.push({
        id: `eh-${item.id}-${heap[left]!.id}`,
        from: item.id,
        to: heap[left]!.id,
      });
      walk(left, lo, x, level + 1);
    }
    if (right < heap.length) {
      edges.push({
        id: `eh-${item.id}-${heap[right]!.id}`,
        from: item.id,
        to: heap[right]!.id,
      });
      walk(right, x, hi, level + 1);
    }
  }

  walk(0, 40, 800, 0);
  return { nodes, edges };
}

function buildHeapItems(values: readonly number[]): ArrayItem[] {
  const heap: ArrayItem[] = values.map((v, i) => ({
    id: `hp-${i}-${v}`,
    value: v,
  }));

  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    let cur = i;
    while (true) {
      let smallest = cur;
      const l = 2 * cur + 1;
      const r = 2 * cur + 2;
      if (l < heap.length && heap[l]!.value < heap[smallest]!.value) smallest = l;
      if (r < heap.length && heap[r]!.value < heap[smallest]!.value) smallest = r;
      if (smallest === cur) break;
      const tmp = heap[cur]!;
      heap[cur] = heap[smallest]!;
      heap[smallest] = tmp;
      cur = smallest;
    }
  }
  return heap;
}

export function generateMinHeapSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const heap = buildHeapItems(values);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const serialized = serializeHeap(heap);
    steps.push({
      index: steps.length,
      data: {
        kind: 'tree',
        variant: 'heap',
        nodes: serialized.nodes,
        edges: serialized.edges,
        arrayMirror: cloneItems(heap),
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  pushStep(1, `Min-Heap initialized with ${heap.length} element(s).`);

  if (operation.kind === 'insert') {
    const newItem: ArrayItem = {
      id: `hp-new-${Date.now()}-${operation.value}`,
      value: operation.value,
    };
    heap.push(newItem);
    swaps++;
    let idx = heap.length - 1;
    pushStep(2, `Appended ${operation.value} at index ${idx}; starting sift-up.`, {
      [newItem.id]: 'pivot',
    }, 'insert');

    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      const cur = heap[idx]!;
      const parent = heap[parentIdx]!;
      comparisons++;
      pushStep(
        2,
        `Compare child ${cur.value} with parent ${parent.value}.`,
        { [cur.id]: 'comparing', [parent.id]: 'comparing' },
        'compare',
      );

      if (cur.value < parent.value) {
        heap[idx] = parent;
        heap[parentIdx] = cur;
        swaps++;
        pushStep(
          2,
          `Swap ${cur.value} and ${parent.value} to restore min-heap order.`,
          { [cur.id]: 'swapping', [parent.id]: 'swapping' },
          'swap',
        );
        idx = parentIdx;
      } else {
        break;
      }
    }
    pushStep(2, `Heap property satisfied after inserting ${operation.value}.`, {
      [newItem.id]: 'sorted',
    }, 'done');
  } else if (operation.kind === 'extract-min') {
    if (heap.length === 0) {
      pushStep(4, 'Heap is empty; nothing to extract.', {}, 'not-found');
      return steps;
    }
    const minItem = heap[0]!;
    pushStep(4, `Minimum element at root is ${minItem.value}.`, {
      [minItem.id]: 'swapping',
    }, 'delete');

    const last = heap.pop()!;
    swaps++;
    if (heap.length === 0) {
      pushStep(4, `Extracted ${minItem.value}. Heap is now empty.`, {}, 'done');
      return steps;
    }

    heap[0] = last;
    pushStep(5, `Moved last element ${last.value} to root; starting sift-down.`, {
      [last.id]: 'pivot',
    }, 'swap');

    let cur = 0;
    while (true) {
      let smallest = cur;
      const l = 2 * cur + 1;
      const r = 2 * cur + 2;

      if (l < heap.length) {
        comparisons++;
        if (heap[l]!.value < heap[smallest]!.value) smallest = l;
      }
      if (r < heap.length) {
        comparisons++;
        if (heap[r]!.value < heap[smallest]!.value) smallest = r;
      }

      if (smallest === cur) break;
      const curItem = heap[cur]!;
      const childItem = heap[smallest]!;
      pushStep(
        5,
        `Compare ${curItem.value} with smaller child ${childItem.value}.`,
        { [curItem.id]: 'comparing', [childItem.id]: 'comparing' },
        'compare',
      );
      heap[cur] = childItem;
      heap[smallest] = curItem;
      swaps++;
      pushStep(
        5,
        `Swap ${curItem.value} down with ${childItem.value}.`,
        { [curItem.id]: 'swapping', [childItem.id]: 'swapping' },
        'swap',
      );
      cur = smallest;
    }

    pushStep(5, `Extracted min ${minItem.value}; heap property restored.`, {
      [heap[0]!.id]: 'sorted',
    }, 'done');
  }

  return steps;
}

export const minHeapModule: AlgorithmModule = {
  id: 'min-heap',
  name: 'Min-Heap',
  category: 'trees-hashing',
  description:
    'Complete binary tree stored as an array where every parent is less than or equal to its children.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(n)',
  },
  inputKind: 'tree-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'tree-ops') {
      const nums = input.values.map(Number).filter((n) => Number.isFinite(n));
      return generateMinHeapSteps(nums, input.operation);
    }
    return generateMinHeapSteps([10, 22, 18, 35, 41, 29], { kind: 'insert', value: 12 });
  },
  defaultInput: () => ({
    kind: 'tree-ops',
    values: [10, 22, 18, 35, 41, 29],
    operation: { kind: 'insert', value: 12 },
  }),
  randomInput: () => ({
    kind: 'tree-ops',
    values: generateRandomIntArray(7, 10, 90),
    operation: { kind: 'insert', value: Math.floor(Math.random() * 50) + 5 },
  }),
};
