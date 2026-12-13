import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, GraphInput, HighlightRole } from '../../core/types';
import { findEdgeId, layoutGraphNodes, randomConnectedGraph, serializeGraphEdges } from './graphHelpers';

const PSEUDOCODE = [
  'procedure topologicalSort(DAG)',
  '  compute inDegree[v] for every vertex v',
  '  Q = all vertices with inDegree == 0',
  '  while Q is not empty do',
  '    u = Q.dequeue(); output u',
  '    for v in adj[u] do',
  '      inDegree[v] = inDegree[v] - 1',
  '      if inDegree[v] == 0 then Q.enqueue(v)',
  '    end for',
  '  end while',
  'end procedure',
];

export function generateTopologicalSortSteps(graph: GraphInput): AlgorithmStep[] {
  const { nodes, edges } = graph;
  const edgeStates = serializeGraphEdges(edges, false);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const n of nodes) {
    inDegree.set(n, 0);
    adj.set(n, []);
  }
  for (const e of edges) {
    adj.get(e.from)?.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  }
  for (const list of adj.values()) list.sort();

  const order: string[] = [];
  const processed = new Set<string>();
  const queue = nodes.filter((n) => (inDegree.get(n) ?? 0) === 0).sort();

  const inDegRecord = (): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const [k, v] of inDegree.entries()) out[k] = v;
    return out;
  };

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extra: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const id of processed) highlights[id] = 'sorted';
    Object.assign(highlights, extra);

    steps.push({
      index: steps.length,
      data: {
        kind: 'graph',
        directed: true,
        weighted: false,
        nodes: layoutGraphNodes(nodes, undefined, inDegRecord()),
        edges: edgeStates,
        frontier: queue.map((id) => ({ id, label: id })),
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

  if (nodes.length === 0) {
    pushStep(1, 'Graph is empty.', {}, 'done');
    return steps;
  }

  pushStep(3, `Initialized queue with 0-indegree nodes: [${queue.join(', ')}].`);

  while (queue.length > 0) {
    const u = queue.shift()!;
    processed.add(u);
    order.push(u);
    swaps++;
    pushStep(5, `Popped ${u} (in-degree 0) and appended to topological order.`, { [u]: 'pivot' }, 'visit');

    for (const v of adj.get(u) ?? []) {
      comparisons++;
      const eid = findEdgeId(edgeStates, u, v, true);
      const nextDeg = (inDegree.get(v) ?? 0) - 1;
      inDegree.set(v, nextDeg);
      pushStep(
        7,
        `Decrement in-degree of ${v} to ${nextDeg}.`,
        { [u]: 'pivot', [v]: 'comparing', ...(eid ? { [eid]: 'comparing' } : {}) },
        'compare',
      );
      if (nextDeg === 0) {
        queue.push(v);
        pushStep(8, `${v} reached in-degree 0; enqueued.`, { [u]: 'pivot', [v]: 'sorted' }, 'insert');
      }
    }
  }

  if (order.length < nodes.length) {
    pushStep(
      11,
      `Cycle detected! Only ${order.length}/${nodes.length} nodes ordered.`,
      {},
      'not-found',
    );
  } else {
    pushStep(11, `Topological order: ${order.join(' → ')}.`, {}, 'done');
  }
  return steps;
}

export const topologicalSortModule: AlgorithmModule = {
  id: 'topological-sort',
  name: 'Topological Sort',
  category: 'graphs',
  description:
    "Kahn's algorithm orders vertices of a Directed Acyclic Graph (DAG) so every edge u→v places u before v.",
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
  },
  inputKind: 'graph',
  generate: (input: AlgorithmInput) =>
    generateTopologicalSortSteps(
      input.kind === 'graph'
        ? input.graph
        : (topologicalSortModule.defaultInput() as { kind: 'graph'; graph: GraphInput }).graph,
    ),
  defaultInput: () => ({
    kind: 'graph',
    graph: {
      nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
      edges: [
        { from: 'A', to: 'C', weight: 1 },
        { from: 'B', to: 'C', weight: 1 },
        { from: 'B', to: 'D', weight: 1 },
        { from: 'C', to: 'E', weight: 1 },
        { from: 'D', to: 'F', weight: 1 },
        { from: 'E', to: 'F', weight: 1 },
      ],
      startNode: 'A',
      directed: true,
      weighted: false,
    },
  }),
  randomInput: () => ({
    kind: 'graph',
    graph: randomConnectedGraph(true, false),
  }),
};
