import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, GraphInput, HighlightRole } from '../../core/types';
import { findEdgeId, layoutGraphNodes, randomConnectedGraph, serializeGraphEdges } from './graphHelpers';

const PSEUDOCODE = [
  'procedure DFS(G, start)',
  '  S = [start]',
  '  while S is not empty do',
  '    u = S.pop()',
  '    if u not visited then',
  '      mark u visited',
  '      push unvisited neighbors onto S',
  '    end if',
  '  end while',
  'end procedure',
];

export function generateDfsSteps(graph: GraphInput): AlgorithmStep[] {
  const { nodes, edges, startNode, directed, weighted } = graph;
  const edgeStates = serializeGraphEdges(edges, weighted);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const visited = new Set<string>();
  const treeEdges = new Set<string>();
  const order: string[] = [];
  const stack: Array<{ node: string; viaEdge?: string }> = [];

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extra: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const id of visited) highlights[id] = 'sorted';
    for (const eid of treeEdges) highlights[eid] = 'path';
    Object.assign(highlights, extra);

    steps.push({
      index: steps.length,
      data: {
        kind: 'graph',
        directed,
        weighted,
        nodes: layoutGraphNodes(nodes),
        edges: edgeStates,
        frontier: stack.map((item) => ({ id: item.node, label: item.node })),
        order: [...order],
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  if (nodes.length === 0 || !nodes.includes(startNode)) {
    pushStep(1, 'Graph has no valid start node.', {}, 'done');
    return steps;
  }

  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n, []);
  for (const e of edges) {
    adj.get(e.from)?.push(e.to);
    if (!directed) adj.get(e.to)?.push(e.from);
  }
  for (const list of adj.values()) list.sort();

  stack.push({ node: startNode });
  pushStep(2, `Pushed start node ${startNode} onto DFS stack.`, { [startNode]: 'pivot' }, 'init');

  while (stack.length > 0) {
    const { node: u, viaEdge } = stack.pop()!;
    comparisons++;
    if (visited.has(u)) {
      pushStep(5, `Popped ${u} (already visited); skipping.`, { [u]: 'comparing' }, 'compare');
      continue;
    }

    visited.add(u);
    if (viaEdge) treeEdges.add(viaEdge);
    order.push(u);
    swaps++;
    pushStep(6, `Visited ${u} from stack.`, { [u]: 'pivot' }, 'visit');

    const neighbors = [...(adj.get(u) ?? [])].reverse();
    for (const v of neighbors) {
      if (!visited.has(v)) {
        const eid = findEdgeId(edgeStates, u, v, directed);
        stack.push({ node: v, viaEdge: eid });
      }
    }
    pushStep(7, `Pushed unvisited neighbors of ${u} onto stack.`, { [u]: 'pivot' }, 'insert');
  }

  pushStep(10, `DFS complete. Order: ${order.join(' → ')}.`, {}, 'done');
  return steps;
}

export const dfsModule: AlgorithmModule = {
  id: 'dfs',
  name: 'Depth-First Search',
  category: 'graphs',
  description:
    'Explores as far as possible along each branch using a LIFO stack before backtracking.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
  },
  inputKind: 'graph',
  generate: (input: AlgorithmInput) =>
    generateDfsSteps(input.kind === 'graph' ? input.graph : (dfsModule.defaultInput() as { kind: 'graph'; graph: GraphInput }).graph),
  defaultInput: () => ({
    kind: 'graph',
    graph: {
      nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
      edges: [
        { from: 'A', to: 'B', weight: 1 },
        { from: 'A', to: 'C', weight: 1 },
        { from: 'B', to: 'D', weight: 1 },
        { from: 'B', to: 'E', weight: 1 },
        { from: 'C', to: 'F', weight: 1 },
        { from: 'E', to: 'F', weight: 1 },
      ],
      startNode: 'A',
      directed: false,
      weighted: false,
    },
  }),
  randomInput: () => ({
    kind: 'graph',
    graph: randomConnectedGraph(false, false),
  }),
};
