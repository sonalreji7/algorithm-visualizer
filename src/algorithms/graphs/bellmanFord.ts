import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, GraphInput, HighlightRole } from '../../core/types';
import { findEdgeId, layoutGraphNodes, randomConnectedGraph, serializeGraphEdges } from './graphHelpers';

const PSEUDOCODE = [
  'procedure bellmanFord(G, start)',
  '  dist[v] = inf for all v; dist[start] = 0',
  '  repeat |V| - 1 times:',
  '    for each directed edge (u, v, w) in E:',
  '      if dist[u] + w < dist[v] then dist[v] = dist[u] + w',
  '  for each edge (u, v, w) in E:',
  '    if dist[u] + w < dist[v] then return NEGATIVE_CYCLE',
  'end procedure',
];

export function generateBellmanFordSteps(graph: GraphInput): AlgorithmStep[] {
  const { nodes, edges, startNode, directed } = graph;
  const edgeStates = serializeGraphEdges(edges, true);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const dist = new Map<string, number>();
  const parentEdge = new Map<string, string>();
  for (const n of nodes) dist.set(n, Infinity);

  const distStrings = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const [k, v] of dist.entries()) {
      out[k] = Number.isFinite(v) ? `d=${v}` : 'd=∞';
    }
    return out;
  };

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extra: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const [k, v] of dist.entries()) {
      if (Number.isFinite(v)) highlights[k] = 'sorted';
    }
    for (const eid of parentEdge.values()) highlights[eid] = 'path';
    Object.assign(highlights, extra);

    const frontier = nodes
      .filter((n) => Number.isFinite(dist.get(n)))
      .map((n) => ({ id: n, label: `${n}:${dist.get(n)}` }));

    steps.push({
      index: steps.length,
      data: {
        kind: 'graph',
        directed: true,
        weighted: true,
        nodes: layoutGraphNodes(nodes, distStrings()),
        edges: edgeStates,
        frontier,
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

  // Build directed edge list (treat undirected input as bidirectional edges if needed)
  const dirEdges = directed
    ? edges
    : edges.flatMap((e) => [
        e,
        { from: e.to, to: e.from, weight: e.weight },
      ]);

  dist.set(startNode, 0);
  pushStep(2, `Initialized Bellman-Ford distances: ${startNode} = 0, others = ∞.`, { [startNode]: 'pivot' });

  for (let pass = 1; pass < nodes.length; pass++) {
    let changed = false;
    pushStep(3, `Pass ${pass} of ${nodes.length - 1}: relaxing all ${dirEdges.length} edge(s).`);

    for (const edge of dirEdges) {
      const du = dist.get(edge.from)!;
      if (!Number.isFinite(du)) continue;

      comparisons++;
      const eid = findEdgeId(edgeStates, edge.from, edge.to, directed);
      const alt = du + edge.weight;
      const dv = dist.get(edge.to)!;

      pushStep(
        5,
        `Check ${edge.from}→${edge.to} (${du} + ${edge.weight} = ${alt} vs ${Number.isFinite(dv) ? dv : '∞'}).`,
        { [edge.from]: 'pivot', [edge.to]: 'comparing', ...(eid ? { [eid]: 'comparing' } : {}) },
        'compare',
      );

      if (alt < dv) {
        dist.set(edge.to, alt);
        if (eid) parentEdge.set(edge.to, eid);
        swaps++;
        changed = true;
        pushStep(
          5,
          `Relaxed ${edge.to}: updated distance to ${alt}.`,
          { [edge.from]: 'pivot', [edge.to]: 'swapping', ...(eid ? { [eid]: 'path' } : {}) },
          'write',
        );
      }
    }

    if (!changed) {
      pushStep(3, `No distance updates in pass ${pass}; converged early.`);
      break;
    }
  }

  for (const edge of dirEdges) {
    const du = dist.get(edge.from)!;
    const dv = dist.get(edge.to)!;
    if (Number.isFinite(du) && du + edge.weight < dv) {
      comparisons++;
      const eid = findEdgeId(edgeStates, edge.from, edge.to, directed);
      pushStep(
        7,
        `Negative-weight cycle detected on edge ${edge.from}→${edge.to}!`,
        { [edge.from]: 'swapping', [edge.to]: 'swapping', ...(eid ? { [eid]: 'swapping' } : {}) },
        'not-found',
      );
      return steps;
    }
  }

  pushStep(8, `Bellman-Ford complete from ${startNode}; no negative cycles found.`, {}, 'done');
  return steps;
}

export const bellmanFordModule: AlgorithmModule = {
  id: 'bellman-ford',
  name: 'Bellman-Ford Shortest Path',
  category: 'graphs',
  description:
    'Relaxes all edges |V|-1 times to find shortest paths even with negative edge weights and detects negative cycles.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(E)',
    average: 'O(V · E)',
    worst: 'O(V · E)',
    space: 'O(V)',
  },
  inputKind: 'graph',
  generate: (input: AlgorithmInput) =>
    generateBellmanFordSteps(
      input.kind === 'graph'
        ? input.graph
        : (bellmanFordModule.defaultInput() as { kind: 'graph'; graph: GraphInput }).graph,
    ),
  defaultInput: () => ({
    kind: 'graph',
    graph: {
      nodes: ['A', 'B', 'C', 'D', 'E'],
      edges: [
        { from: 'A', to: 'B', weight: 6 },
        { from: 'A', to: 'C', weight: 7 },
        { from: 'B', to: 'C', weight: 8 },
        { from: 'B', to: 'D', weight: 5 },
        { from: 'B', to: 'E', weight: -4 },
        { from: 'C', to: 'D', weight: -3 },
        { from: 'C', to: 'E', weight: 9 },
        { from: 'D', to: 'B', weight: -2 },
        { from: 'E', to: 'D', weight: 7 },
      ],
      startNode: 'A',
      directed: true,
      weighted: true,
    },
  }),
  randomInput: () => ({
    kind: 'graph',
    graph: randomConnectedGraph(true, true),
  }),
};
