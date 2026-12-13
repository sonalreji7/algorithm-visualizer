import type { AlgorithmInput, AlgorithmModule, AlgorithmStep, GraphInput, HighlightRole } from '../../core/types';
import { findEdgeId, layoutGraphNodes, randomConnectedGraph, serializeGraphEdges } from './graphHelpers';

const PSEUDOCODE = [
  'procedure primMST(G, start)',
  '  visited = {start}; MST = []',
  '  while |visited| < |V| do',
  '    pick min-weight edge (u, v) with u in visited, v not in visited',
  '    if none exists then break',
  '    add (u, v) to MST; add v to visited',
  '  end while',
  'end procedure',
];

export function generatePrimSteps(graph: GraphInput): AlgorithmStep[] {
  const { nodes, edges, startNode } = graph;
  const edgeStates = serializeGraphEdges(edges, true);
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const visited = new Set<string>();
  const mstEdges = new Set<string>();
  const order: string[] = [];
  let totalWeight = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extra: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const id of visited) highlights[id] = 'sorted';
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
        order: [...order],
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

  if (nodes.length === 0 || !nodes.includes(startNode)) {
    pushStep(1, 'Graph has no valid start node.', {}, 'done');
    return steps;
  }

  visited.add(startNode);
  order.push(startNode);
  pushStep(2, `Prim MST started at node ${startNode}.`, { [startNode]: 'pivot' });

  while (visited.size < nodes.length) {
    let bestEdge: { u: string; v: string; w: number; eid?: string } | null = null;

    for (const e of edges) {
      const uIn = visited.has(e.from);
      const vIn = visited.has(e.to);
      if (uIn === vIn) continue;

      const u = uIn ? e.from : e.to;
      const v = uIn ? e.to : e.from;
      const eid = findEdgeId(edgeStates, e.from, e.to, false);
      comparisons++;

      if (!bestEdge || e.weight < bestEdge.w) {
        bestEdge = { u, v, w: e.weight, eid };
      }
    }

    if (!bestEdge) {
      pushStep(5, 'Graph is disconnected; spanning tree covers reachable component.', {}, 'done');
      return steps;
    }

    pushStep(
      4,
      `Selected minimum frontier edge ${bestEdge.u}–${bestEdge.v} (weight ${bestEdge.w}).`,
      {
        [bestEdge.u]: 'pivot',
        [bestEdge.v]: 'comparing',
        ...(bestEdge.eid ? { [bestEdge.eid]: 'comparing' } : {}),
      },
      'compare',
    );

    visited.add(bestEdge.v);
    order.push(bestEdge.v);
    if (bestEdge.eid) mstEdges.add(bestEdge.eid);
    totalWeight += bestEdge.w;
    swaps++;

    pushStep(
      6,
      `Added ${bestEdge.u}–${bestEdge.v} to MST (total weight = ${totalWeight}).`,
      { [bestEdge.v]: 'sorted' },
      'insert',
    );
  }

  pushStep(8, `Prim MST complete. Total weight = ${totalWeight}.`, {}, 'done');
  return steps;
}

export const primModule: AlgorithmModule = {
  id: 'prim',
  name: "Prim's MST",
  category: 'graphs',
  description:
    'Grows a Minimum Spanning Tree from a starting vertex by repeatedly adding the lightest edge crossing the cut.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(E log V)',
    average: 'O(E log V)',
    worst: 'O(E log V)',
    space: 'O(V)',
  },
  inputKind: 'graph',
  generate: (input: AlgorithmInput) =>
    generatePrimSteps(input.kind === 'graph' ? input.graph : (primModule.defaultInput() as { kind: 'graph'; graph: GraphInput }).graph),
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
