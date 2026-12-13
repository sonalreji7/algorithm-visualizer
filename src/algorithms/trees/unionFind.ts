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

const PSEUDOCODE = [
  'procedure disjointSet(parent, rank, op)',
  '  function find(x):',
  '    if parent[x] != x: parent[x] = find(parent[x])  // path compression',
  '    return parent[x]',
  '  function union(a, b):',
  '    ra = find(a); rb = find(b)',
  '    if rank[ra] < rank[rb]: swap(ra, rb)',
  '    parent[rb] = ra; if rank[ra] == rank[rb]: rank[ra]++',
  'end procedure',
];

function serializeForest(
  parent: number[],
  rank: number[],
): { nodes: TreeNodeState[]; edges: TreeEdgeState[]; arrayMirror: ArrayItem[] } {
  const n = parent.length;
  const children: number[][] = Array.from({ length: n }, () => []);
  const roots: number[] = [];

  for (let i = 0; i < n; i++) {
    const p = parent[i]!;
    if (p === i) roots.push(i);
    else children[p]?.push(i);
  }

  const nodes: TreeNodeState[] = [];
  const edges: TreeEdgeState[] = [];
  if (n === 0) return { nodes, edges, arrayMirror: [] };

  const treeWeights = roots.map((r) => {
    const countNodes = (u: number): number =>
      1 + (children[u]?.reduce((sum, c) => sum + countNodes(c), 0) ?? 0);
    return Math.max(1, countNodes(r));
  });
  const totalWeight = Math.max(1, treeWeights.reduce((a, b) => a + b, 0));

  let cursorX = 50;
  const spanWidth = 740;

  function place(u: number, lo: number, hi: number, depth: number) {
    const x = Math.round((lo + hi) / 2);
    const y = 60 + depth * 88;
    nodes.push({
      id: `uf-${u}`,
      value: u,
      x,
      y,
      meta: parent[u] === u ? `r=${rank[u]}` : `p=${parent[u]}`,
    });

    const kids = children[u] ?? [];
    if (kids.length === 0) return;
    const step = (hi - lo) / kids.length;
    kids.forEach((child, idx) => {
      edges.push({
        id: `uf-e-${u}-${child}`,
        from: `uf-${u}`,
        to: `uf-${child}`,
      });
      place(child, lo + idx * step, lo + (idx + 1) * step, depth + 1);
    });
  }

  roots.forEach((root, rIdx) => {
    const width = (treeWeights[rIdx]! / totalWeight) * spanWidth;
    place(root, cursorX, cursorX + width, 0);
    cursorX += width;
  });

  const arrayMirror: ArrayItem[] = parent.map((p, idx) => ({
    id: `uf-${idx}`,
    value: p,
    label: String(idx),
  }));

  return { nodes, edges, arrayMirror };
}

export function generateUnionFindSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const count = Math.max(0, Math.min(10, values.length));
  const parent = Array.from({ length: count }, (_, i) => i);
  const rank = Array.from({ length: count }, () => 0);

  // Seed some existing unions deterministically from values[i] pairs if user provides custom numbers > 0
  if (count >= 4) {
    const pairs: Array<[number, number]> = [[0, 1], [2, 3]];
    for (const [a, b] of pairs) {
      if (a < count && b < count) {
        parent[b] = a;
        rank[a] = Math.max(rank[a]!, 1);
      }
    }
  }

  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const serialized = serializeForest(parent, rank);
    steps.push({
      index: steps.length,
      data: {
        kind: 'tree',
        variant: 'union-find',
        nodes: serialized.nodes,
        edges: serialized.edges,
        arrayMirror: serialized.arrayMirror,
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  if (count === 0) {
    pushStep(1, 'Disjoint Set is empty. Enter elements or click Random.', {}, 'done');
    return steps;
  }

  pushStep(1, `Disjoint Set forest with ${count} node(s) (0..${count - 1}) ready.`);

  const findWithSteps = (start: number): number => {
    const path: number[] = [];
    let cur = start;
    while (parent[cur] !== cur) {
      comparisons++;
      path.push(cur);
      pushStep(
        3,
        `find(${start}): follow parent[${cur}] = ${parent[cur]}.`,
        { [`uf-${cur}`]: 'comparing', [`uf-${parent[cur]}`]: 'pivot' },
        'visit',
      );
      cur = parent[cur]!;
    }
    const root = cur;
    for (const node of path) {
      if (parent[node] !== root) {
        parent[node] = root;
        swaps++;
        pushStep(
          3,
          `Path compression: set parent[${node}] directly to root ${root}.`,
          { [`uf-${node}`]: 'swapping', [`uf-${root}`]: 'sorted' },
          'write',
        );
      }
    }
    return root;
  };

  if (operation.kind === 'find') {
    const target = Math.max(0, Math.min(count - 1, Math.abs(Math.trunc(operation.node))));
    const root = findWithSteps(target);
    pushStep(4, `find(${target}) returned root ${root}.`, { [`uf-${root}`]: 'found', [`uf-${target}`]: 'found' }, 'found');
  } else {
    const rawA =
      operation.kind === 'union'
        ? operation.a
        : operation.kind === 'insert-at'
          ? operation.index
          : 1;
    const rawB =
      operation.kind === 'union'
        ? operation.b
        : 'value' in operation
          ? operation.value
          : 2;
    const a = Math.max(0, Math.min(count - 1, Math.abs(Math.trunc(rawA))));
    const b = Math.max(0, Math.min(count - 1, Math.abs(Math.trunc(rawB))));

    const ra = findWithSteps(a);
    const rb = findWithSteps(b);

    comparisons++;
    if (ra === rb) {
      pushStep(6, `${a} and ${b} already share root ${ra}; no union needed.`, { [`uf-${ra}`]: 'found' }, 'done');
      return steps;
    }

    let big = ra;
    let small = rb;
    if ((rank[big] ?? 0) < (rank[small] ?? 0)) {
      big = rb;
      small = ra;
    }

    parent[small] = big;
    if ((rank[big] ?? 0) === (rank[small] ?? 0)) {
      rank[big] = (rank[big] ?? 0) + 1;
    }
    swaps++;
    pushStep(
      8,
      `Union(${a}, ${b}): attached root ${small} under higher-rank root ${big}.`,
      { [`uf-${big}`]: 'sorted', [`uf-${small}`]: 'pivot' },
      'insert',
    );
  }

  return steps;
}

export const unionFindModule: AlgorithmModule = {
  id: 'union-find',
  name: 'Union-Find (Disjoint Set)',
  category: 'trees-hashing',
  description:
    'Maintains disjoint sets with near-constant amortized time via union-by-rank and path compression.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(α(n))',
    worst: 'O(α(n))',
    space: 'O(n)',
  },
  inputKind: 'tree-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'tree-ops') {
      const nums = input.values.map(Number).filter((n) => Number.isFinite(n));
      return generateUnionFindSteps(nums, input.operation);
    }
    return generateUnionFindSteps([0, 1, 2, 3, 4, 5, 6], { kind: 'union', a: 1, b: 3 });
  },
  defaultInput: () => ({
    kind: 'tree-ops',
    values: [0, 1, 2, 3, 4, 5, 6],
    operation: { kind: 'union', a: 1, b: 3 },
  }),
  randomInput: () => {
    const size = 7;
    const a = Math.floor(Math.random() * size);
    let b = Math.floor(Math.random() * size);
    if (b === a) b = (a + 1) % size;
    return {
      kind: 'tree-ops',
      values: Array.from({ length: size }, (_, i) => i),
      operation: { kind: 'union', a, b },
    };
  },
};
