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

export function layoutDagNodes(
  nodeLabels: readonly string[],
  edges: readonly GraphEdgeInput[],
  inDegrees?: Record<string, number>,
): GraphNodeState[] {
  if (nodeLabels.length <= 1) {
    return layoutGraphNodes(nodeLabels, undefined, inDegrees);
  }

  const deg = new Map<string, number>();
  const adj = new Map<string, string[]>();
  const layer = new Map<string, number>();
  for (const n of nodeLabels) {
    deg.set(n, 0);
    adj.set(n, []);
    layer.set(n, 0);
  }
  for (const e of edges) {
    adj.get(e.from)?.push(e.to);
    deg.set(e.to, (deg.get(e.to) ?? 0) + 1);
  }

  const q = nodeLabels.filter((n) => (deg.get(n) ?? 0) === 0);
  const visited = new Set<string>();
  while (q.length > 0) {
    const u = q.shift()!;
    visited.add(u);
    const lu = layer.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      layer.set(v, Math.max(layer.get(v) ?? 0, lu + 1));
      const next = (deg.get(v) ?? 0) - 1;
      deg.set(v, next);
      if (next === 0) q.push(v);
    }
  }

  if (visited.size < nodeLabels.length) {
    return layoutGraphNodes(nodeLabels, undefined, inDegrees);
  }

  const groups = new Map<number, string[]>();
  let maxLayer = 0;
  for (const n of nodeLabels) {
    const l = layer.get(n) ?? 0;
    maxLayer = Math.max(maxLayer, l);
    const list = groups.get(l) ?? [];
    list.push(n);
    groups.set(l, list);
  }

  const xStart = maxLayer === 0 ? 420 : 120;
  const xSpan = maxLayer === 0 ? 0 : 600;

  return nodeLabels.map((id) => {
    const l = layer.get(id) ?? 0;
    const col = groups.get(l) ?? [id];
    const rowIdx = col.indexOf(id);
    const x = maxLayer === 0 ? 420 : Math.round(xStart + (l / maxLayer) * xSpan);
    const y =
      col.length === 1
        ? 200
        : Math.round(95 + (rowIdx / (col.length - 1)) * 210);
    return {
      id,
      label: id,
      x,
      y,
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
