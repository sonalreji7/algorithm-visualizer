import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, GraphInput, HighlightRole } from '../../core/types';
import { findEdgeId, layoutGraphNodes, randomConnectedGraph, serializeGraphEdges } from './graphHelpers';

const PSEUDOCODE = [
  'procedure BFS(G, start)',
  '  Q = [start]; mark start visited',
  '  while Q is not empty do',
  '    u = Q.dequeue()',
  '    for v in neighbors(u) do',
  '      if v not visited then',
  '        mark v visited; Q.enqueue(v)',
  '      end if',
  '    end for',
  '  end while',
  'end procedure',
];

export function generateBfsSteps(graph: GraphInput): AlgorithmStep[] {
  const { nodes, edges, startNode, directed, weighted } = graph;
  const edgeStates = serializeGraphEdges(edges, weighted);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const visited = new Set<string>();
  const treeEdges = new Set<string>();
  const order: string[] = [];
  const queue: string[] = [];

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

  queue.push(startNode);
  visited.add(startNode);
  swaps++;
  pushStep(2, `Enqueued start node ${startNode} and marked visited.`, { [startNode]: 'pivot' }, 'visit');

  while (queue.length > 0) {
    const u = queue.shift()!;
    order.push(u);
    pushStep(4, `Dequeued ${u}; exploring neighbors.`, { [u]: 'pivot' }, 'visit');

    for (const v of adj.get(u) ?? []) {
      comparisons++;
      const eid = findEdgeId(edgeStates, u, v, directed);
      const edgeHighlight: Record<string, HighlightRole> = eid ? { [eid]: 'comparing' } : {};
      pushStep(6, `Inspect neighbor ${v} from ${u}.`, { [u]: 'pivot', [v]: 'comparing', ...edgeHighlight }, 'compare');

      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
        swaps++;
        if (eid) treeEdges.add(eid);
        pushStep(7, `Discovered ${v}; enqueued into BFS queue.`, { [u]: 'pivot', [v]: 'sorted' }, 'insert');
      }
    }
  }

  pushStep(11, `BFS complete. Order: ${order.join(' → ')}.`, {}, 'done');
  return steps;
}

export const bfsModule: AlgorithmModule = {
  id: 'bfs',
  name: 'Breadth-First Search',
  category: 'graphs',
  description:
    'Explores graph vertices level-by-level using a FIFO queue, finding shortest paths in unweighted graphs.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
  },
  inputKind: 'graph',
  generate: (input: AlgorithmInput) =>
    generateBfsSteps(input.kind === 'graph' ? input.graph : (bfsModule.defaultInput() as { kind: 'graph'; graph: GraphInput }).graph),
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
