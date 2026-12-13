import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, GraphInput, HighlightRole } from '../../core/types';
import { layoutGraphNodes, randomConnectedGraph, serializeGraphEdges } from './graphHelpers';

const PSEUDOCODE = [
  'procedure kruskalMST(G)',
  '  sort all edges E by ascending weight',
  '  init Union-Find disjoint sets for V',
  '  for (u, v, w) in sorted E do',
  '    if find(u) != find(v) then',
  '      union(u, v); add (u, v) to MST',
  '    end if',
  '  end for',
  'end procedure',
];

export function generateKruskalSteps(graph: GraphInput): AlgorithmStep[] {
  const { nodes, edges } = graph;
  const edgeStates = serializeGraphEdges(edges, true);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const parent = new Map<string, string>();
  for (const n of nodes) parent.set(n, n);

  function find(x: string): string {
    let cur = x;
    while (parent.get(cur) !== cur) {
      cur = parent.get(cur)!;
    }
    return cur;
  }

  const mstEdges = new Set<string>();
  const mstNodes = new Set<string>();
  let totalWeight = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extra: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const id of mstNodes) highlights[id] = 'sorted';
    for (const eid of mstEdges) highlights[eid] = 'path';
    Object.assign(highlights, extra);

    steps.push({
      index: steps.length,
      data: {
        kind: 'graph',
        directed: false,
        weighted: true,
        nodes: layoutGraphNodes(nodes),
        edges: edgeStates,
        totalWeight,
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  if (nodes.length === 0) {
    pushStep(1, 'Graph is empty.', {}, 'done');
    return steps;
  }

  const sortedEdges = edgeStates
    .map((es, idx) => ({ es, raw: edges[idx]! }))
    .sort((a, b) => a.raw.weight - b.raw.weight);

  pushStep(2, `Sorted ${sortedEdges.length} edge(s) by ascending weight.`);

  for (const { es, raw } of sortedEdges) {
    comparisons++;
    pushStep(
      5,
      `Check edge ${raw.from}–${raw.to} (weight ${raw.weight}): cycle check.`,
      { [raw.from]: 'comparing', [raw.to]: 'comparing', [es.id]: 'comparing' },
      'compare',
    );

    const ru = find(raw.from);
    const rv = find(raw.to);
    if (ru !== rv) {
      parent.set(ru, rv);
      mstEdges.add(es.id);
      mstNodes.add(raw.from);
      mstNodes.add(raw.to);
      totalWeight += raw.weight;
      swaps++;
      pushStep(
        6,
        `Accepted ${raw.from}–${raw.to} (weight ${raw.weight}). MST weight = ${totalWeight}.`,
        { [es.id]: 'path' },
        'insert',
      );
      if (mstEdges.size === nodes.length - 1) break;
    } else {
      pushStep(
        5,
        `Rejected ${raw.from}–${raw.to} (would form a cycle).`,
        { [es.id]: 'swapping' },
        'compare',
      );
    }
  }

  pushStep(9, `Kruskal MST complete. Total weight = ${totalWeight}.`, {}, 'done');
  return steps;
}

export const kruskalModule: AlgorithmModule = {
  id: 'kruskal',
  name: "Kruskal's MST",
  category: 'graphs',
  description:
    'Sorts edges by weight and uses Union-Find to greedily add non-cyclic edges into a Minimum Spanning Tree.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(E log E)',
    average: 'O(E log E)',
    worst: 'O(E log E)',
    space: 'O(V)',
  },
  inputKind: 'graph',
  generate: (input: AlgorithmInput) =>
    generateKruskalSteps(input.kind === 'graph' ? input.graph : (kruskalModule.defaultInput() as { kind: 'graph'; graph: GraphInput }).graph),
  defaultInput: () => ({
    kind: 'graph',
    graph: {
      nodes: ['A', 'B', 'C', 'D', 'E'],
      edges: [
        { from: 'A', to: 'B', weight: 2 },
        { from: 'A', to: 'C', weight: 3 },
        { from: 'B', to: 'C', weight: 1 },
        { from: 'B', to: 'D', weight: 4 },
        { from: 'C', to: 'E', weight: 5 },
        { from: 'D', to: 'E', weight: 2 },
      ],
      startNode: 'A',
      directed: false,
      weighted: true,
    },
  }),
  randomInput: () => ({
    kind: 'graph',
    graph: randomConnectedGraph(false, true),
  }),
};
