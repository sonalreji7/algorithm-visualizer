import type { GraphEdgeInput, GraphEdgeState, GraphInput, GraphNodeState } from '../../core/types';

export function layoutGraphNodes(
  nodeLabels: readonly string[],
  distances?: Record<string, string>,
  inDegrees?: Record<string, number>,
): GraphNodeState[] {
  const n = nodeLabels.length;
  if (n === 0) return [];
  if (n === 1) {
    const id = nodeLabels[0]!;
    return [
      {
        id,
        label: id,
        x: 420,
        y: 200,
        distance: distances?.[id],
        inDegree: inDegrees?.[id],
      },
    ];
  }

  const cx = 420;
  const cy = 200;
  const rx = n <= 4 ? 190 : 250;
  const ry = n <= 4 ? 120 : 145;

  return nodeLabels.map((id, idx) => {
    const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
    return {
      id,
      label: id,
      x: Math.round(cx + rx * Math.cos(angle)),
      y: Math.round(cy + ry * Math.sin(angle)),
      distance: distances?.[id],
      inDegree: inDegrees?.[id],
    };
  });
}

export function serializeGraphEdges(
  edges: readonly GraphEdgeInput[],
  weighted: boolean,
): GraphEdgeState[] {
  return edges.map((e, idx) => ({
    id: `ge-${e.from}-${e.to}-${idx}`,
    from: e.from,
    to: e.to,
    weight: weighted ? e.weight : undefined,
  }));
}

export function edgeKey(from: string, to: string, directed: boolean): string {
  if (directed) return `${from}->${to}`;
  return from < to ? `${from}--${to}` : `${to}--${from}`;
}

export function findEdgeId(
  edgeStates: readonly GraphEdgeState[],
  from: string,
  to: string,
  directed: boolean,
): string | undefined {
  const match = edgeStates.find((e) =>
    directed
      ? e.from === from && e.to === to
      : (e.from === from && e.to === to) || (e.from === to && e.to === from),
  );
  return match?.id;
}

export interface GraphParseOk {
  ok: true;
  graph: GraphInput;
}

export interface GraphParseErr {
  ok: false;
  error: string;
}

export function parseCustomGraph(
  edgesRaw: string,
  startRaw: string,
  options: { directed: boolean; weighted: boolean; allowNegative?: boolean },
): GraphParseOk | GraphParseErr {
  const trimmedEdges = edgesRaw.trim();
  const nodeSet = new Set<string>();
  const edges: GraphEdgeInput[] = [];

  if (trimmedEdges) {
    const tokens = trimmedEdges.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
    if (tokens.length > 18) {
      return { ok: false, error: 'Maximum 18 edges allowed for clear visualization.' };
    }
    for (const token of tokens) {
      const m = token.match(/^([A-Za-z0-9]+)\s*(?:->|-)\s*([A-Za-z0-9]+)(?:\s*:\s*(-?\d+))?$/);
      if (!m) {
        return {
          ok: false,
          error: `Invalid edge "${token}". Use format A-B or A-B:4.`,
        };
      }
      const from = m[1]!.toUpperCase();
      const to = m[2]!.toUpperCase();
      if (from === to) {
        return { ok: false, error: `Self-loop "${from}-${to}" is not allowed.` };
      }
      const weight = m[3] !== undefined ? Number(m[3]) : 1;
      if (!Number.isInteger(weight) || weight < -99 || weight > 99) {
        return { ok: false, error: `Weight in "${token}" must be between -99 and 99.` };
      }
      if (!options.allowNegative && options.weighted && weight < 0) {
        return { ok: false, error: `Negative weight (${weight}) is not supported for this algorithm.` };
      }
      nodeSet.add(from);
      nodeSet.add(to);
      edges.push({ from, to, weight });
    }
  }

  const startClean = startRaw.trim().toUpperCase();
  if (startClean) {
    nodeSet.add(startClean);
  }

  const nodes = [...nodeSet].sort();
  if (nodes.length > 10) {
    return { ok: false, error: 'Maximum 10 nodes allowed.' };
  }

  const startNode = startClean || nodes[0] || '';
  if (nodes.length > 0 && startClean && !nodeSet.has(startClean)) {
    return { ok: false, error: `Start node "${startClean}" is not in the graph.` };
  }

  return {
    ok: true,
    graph: {
      nodes,
      edges,
      startNode,
      directed: options.directed,
      weighted: options.weighted,
    },
  };
}

export function formatEdgesText(edges: readonly GraphEdgeInput[], weighted: boolean): string {
  return edges
    .map((e) => (weighted ? `${e.from}-${e.to}:${e.weight}` : `${e.from}-${e.to}`))
    .join(', ');
}

export function randomConnectedGraph(directed: boolean, weighted: boolean): GraphInput {
  const count = 6;
  const nodes = Array.from({ length: count }, (_, i) => String.fromCharCode(65 + i));
  const edges: GraphEdgeInput[] = [];
  const used = new Set<string>();

  for (let i = 1; i < count; i++) {
    const parent = Math.floor(Math.random() * i);
    const from = nodes[parent]!;
    const to = nodes[i]!;
    const weight = weighted ? Math.floor(Math.random() * 9) + 1 : 1;
    used.add(`${from}-${to}`);
    edges.push({ from, to, weight });
  }

  // Add 2-3 extra cross edges (preserving DAG direction if directed!)
  for (let k = 0; k < 3; k++) {
    const a = Math.floor(Math.random() * count);
    const b = Math.floor(Math.random() * count);
    if (a === b) continue;
    const u = directed ? Math.min(a, b) : a;
    const v = directed ? Math.max(a, b) : b;
    const from = nodes[u]!;
    const to = nodes[v]!;
    const key = directed ? `${from}-${to}` : [from, to].sort().join('-');
    if (used.has(key)) continue;
    used.add(key);
    edges.push({ from, to, weight: weighted ? Math.floor(Math.random() * 9) + 1 : 1 });
  }

  return {
    nodes,
    edges,
    startNode: nodes[0]!,
    directed,
    weighted,
  };
}
