import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, GraphInput, HighlightRole } from '../../core/types';
import { findEdgeId, layoutGraphNodes, randomConnectedGraph, serializeGraphEdges } from './graphHelpers';

const PSEUDOCODE = [
  'procedure dijkstra(G, start)',
  '  dist[v] = inf for all v; dist[start] = 0',
  '  while unvisited nodes remain do',
  '    u = unvisited node with min dist[u]',
  '    mark u settled',
  '    for (u, v, w) in edges(u) do',
  '      if dist[u] + w < dist[v] then dist[v] = dist[u] + w',
  '    end for',
  '  end while',
  'end procedure',
];

export function generateDijkstraSteps(graph: GraphInput): AlgorithmStep[] {
  const { nodes, edges, startNode, directed } = graph;
  const edgeStates = serializeGraphEdges(edges, true);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const dist = new Map<string, number>();
  const parentEdge = new Map<string, string>();
  const settled = new Set<string>();
  const order: string[] = [];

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
    for (const id of settled) highlights[id] = 'sorted';
    for (const eid of parentEdge.values()) highlights[eid] = 'path';
    Object.assign(highlights, extra);

    const frontier = nodes
      .filter((n) => !settled.has(n) && Number.isFinite(dist.get(n)))
      .sort((a, b) => dist.get(a)! - dist.get(b)!)
      .map((n) => ({ id: n, label: `${n}:${dist.get(n)}` }));

    steps.push({
      index: steps.length,
      data: {
        kind: 'graph',
        directed,
        weighted: true,
        nodes: layoutGraphNodes(nodes, distStrings()),
        edges: edgeStates,
        frontier,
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

  if (edges.some((e) => e.weight < 0)) {
    pushStep(1, 'Dijkstra requires non-negative edge weights.', {}, 'not-found');
    return steps;
  }

  dist.set(startNode, 0);
  pushStep(2, `Initialized distances: ${startNode} = 0, others = ∞.`, { [startNode]: 'pivot' });

  const adj = new Map<string, Array<{ to: string; weight: number }>>();
  for (const n of nodes) adj.set(n, []);
  for (const e of edges) {
    adj.get(e.from)?.push({ to: e.to, weight: e.weight });
    if (!directed) adj.get(e.to)?.push({ to: e.from, weight: e.weight });
  }

  while (settled.size < nodes.length) {
    let u: string | null = null;
    let best = Infinity;
    for (const n of nodes) {
      if (!settled.has(n) && dist.get(n)! < best) {
        best = dist.get(n)!;
        u = n;
      }
    }
    if (!u) break;

    settled.add(u);
    order.push(u);
    pushStep(5, `Settled node ${u} with shortest distance ${best}.`, { [u]: 'pivot' }, 'visit');

    for (const edge of adj.get(u) ?? []) {
      if (settled.has(edge.to)) continue;
      comparisons++;
      const eid = findEdgeId(edgeStates, u, edge.to, directed);
      const alt = best + edge.weight;
      const curDist = dist.get(edge.to)!;
      pushStep(
        7,
        `Check edge ${u}→${edge.to} (${best} + ${edge.weight} = ${alt} vs ${Number.isFinite(curDist) ? curDist : '∞'}).`,
        { [u]: 'pivot', [edge.to]: 'comparing', ...(eid ? { [eid]: 'comparing' } : {}) },
        'compare',
      );

      if (alt < curDist) {
        dist.set(edge.to, alt);
        if (eid) parentEdge.set(edge.to, eid);
        swaps++;
        pushStep(
          7,
          `Relaxed ${edge.to}: updated distance to ${alt}.`,
          { [u]: 'pivot', [edge.to]: 'swapping', ...(eid ? { [eid]: 'path' } : {}) },
          'write',
        );
      }
    }
  }

  pushStep(10, `Dijkstra complete from ${startNode}.`, {}, 'done');
  return steps;
}

export const dijkstraModule: AlgorithmModule = {
  id: 'dijkstra',
  name: "Dijkstra's Shortest Path",
  category: 'graphs',
  description:
    'Greedily settles the closest unvisited vertex and relaxes outgoing edges to find shortest paths with non-negative weights.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O((V + E) log V)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V)',
    space: 'O(V)',
  },
  inputKind: 'graph',
  generate: (input: AlgorithmInput) =>
    generateDijkstraSteps(input.kind === 'graph' ? input.graph : (dijkstraModule.defaultInput() as { kind: 'graph'; graph: GraphInput }).graph),
  defaultInput: () => ({
    kind: 'graph',
    graph: {
      nodes: ['A', 'B', 'C', 'D', 'E'],
      edges: [
        { from: 'A', to: 'B', weight: 4 },
        { from: 'A', to: 'C', weight: 2 },
        { from: 'B', to: 'C', weight: 1 },
        { from: 'B', to: 'D', weight: 5 },
        { from: 'C', to: 'D', weight: 8 },
        { from: 'C', to: 'E', weight: 10 },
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
