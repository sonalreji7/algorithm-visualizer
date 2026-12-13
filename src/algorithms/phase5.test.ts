import { describe, expect, it } from 'vitest';
import type { ArrayDataState, GraphDataState } from '../core/types';
import { generateInsertionSortSteps } from './sorting/insertionSort';
import { generateHeapSortSteps } from './sorting/heapSort';
import { generateCountingSortSteps } from './sorting/countingSort';
import { generateRadixSortSteps } from './sorting/radixSort';
import { generateLinearSearchSteps } from './searching/linearSearch';
import { generateBinarySearchSteps } from './searching/binarySearch';
import { generateBfsSteps } from './graphs/bfs';
import { generateDfsSteps } from './graphs/dfs';
import { generateDijkstraSteps } from './graphs/dijkstra';
import { generatePrimSteps } from './graphs/prim';
import { generateKruskalSteps } from './graphs/kruskal';
import { generateTopologicalSortSteps } from './graphs/topologicalSort';
import { parseCustomGraph } from './graphs/graphHelpers';

describe('Phase 5 Remaining Sorts', () => {
  const sorts = [
    ['Insertion Sort', generateInsertionSortSteps],
    ['Heap Sort', generateHeapSortSteps],
    ['Counting Sort', generateCountingSortSteps],
    ['Radix Sort', generateRadixSortSteps],
  ] as const;

  for (const [name, fn] of sorts) {
    it(`${name}: handles empty, single, duplicates, and negative inputs with stable IDs`, () => {
      expect((fn([])[0]!.data as ArrayDataState).items).toEqual([]);
      expect((fn([42])[fn([42]).length - 1]!.data as ArrayDataState).items.map((i) => i.value)).toEqual([42]);

      const input = [12, 4, 12, 0, -3, 4, 99];
      const steps = fn(input);
      const firstIds = new Set((steps[0]!.data as ArrayDataState).items.map((i) => i.id));
      const lastItems = (steps[steps.length - 1]!.data as ArrayDataState).items;
      expect(lastItems.map((i) => i.value)).toEqual([-3, 0, 4, 4, 12, 12, 99]);
      expect(new Set(lastItems.map((i) => i.id))).toEqual(firstIds);
    });
  }
});

describe('Phase 5 Searching', () => {
  for (const [name, fn] of [
    ['Linear Search', generateLinearSearchSteps],
    ['Binary Search', generateBinarySearchSteps],
  ] as const) {
    it(`${name}: handles empty, single, duplicates, found and missing targets`, () => {
      expect(fn([], 10)[0]!.action).toBe('not-found');
      const sFound = fn([15], 15);
      expect(sFound[sFound.length - 1]!.action).toBe('found');
      const sMiss = fn([15], 99);
      expect(sMiss[sMiss.length - 1]!.action).toBe('not-found');
      const dupFound = fn([5, 2, 5, 8, 5], 5);
      expect(dupFound[dupFound.length - 1]!.action).toBe('found');
    });
  }
});

describe('Phase 5 Graph Algorithms', () => {
  const sampleGraph = {
    nodes: ['A', 'B', 'C', 'D'],
    edges: [
      { from: 'A', to: 'B', weight: 1 },
      { from: 'A', to: 'C', weight: 4 },
      { from: 'B', to: 'C', weight: 2 },
      { from: 'B', to: 'D', weight: 6 },
      { from: 'C', to: 'D', weight: 3 },
    ],
    startNode: 'A',
    directed: false,
    weighted: true,
  };

  it('BFS & DFS handle empty, single, and connected graphs', () => {
    expect(generateBfsSteps({ nodes: [], edges: [], startNode: '', directed: false, weighted: false }).length).toBe(1);
    const singleBfs = generateBfsSteps({ nodes: ['A'], edges: [], startNode: 'A', directed: false, weighted: false });
    expect((singleBfs[singleBfs.length - 1]!.data as GraphDataState).order).toEqual(['A']);

    const bfs = generateBfsSteps(sampleGraph);
    expect((bfs[bfs.length - 1]!.data as GraphDataState).order).toEqual(['A', 'B', 'C', 'D']);

    const dfs = generateDfsSteps(sampleGraph);
    expect((dfs[dfs.length - 1]!.data as GraphDataState).order?.length).toBe(4);
  });

  it('Dijkstra computes shortest distances and rejects negative edges', () => {
    const steps = generateDijkstraSteps(sampleGraph);
    const last = steps[steps.length - 1]!.data as GraphDataState;
    const distD = last.nodes.find((n) => n.id === 'D')?.distance;
    expect(distD).toBe('d=6');

    const neg = generateDijkstraSteps({
      ...sampleGraph,
      edges: [{ from: 'A', to: 'B', weight: -2 }],
    });
    expect(neg[neg.length - 1]!.action).toBe('not-found');
  });

  it('Prim and Kruskal compute identical MST total weight', () => {
    const primLast = generatePrimSteps(sampleGraph).at(-1)!.data as GraphDataState;
    const kruskalLast = generateKruskalSteps(sampleGraph).at(-1)!.data as GraphDataState;
    expect(primLast.totalWeight).toBe(6);
    expect(kruskalLast.totalWeight).toBe(6);
  });

  it('Topological Sort orders DAGs and detects cycles', () => {
    const dag = {
      nodes: ['A', 'B', 'C'],
      edges: [
        { from: 'A', to: 'B', weight: 1 },
        { from: 'B', to: 'C', weight: 1 },
      ],
      startNode: 'A',
      directed: true,
      weighted: false,
    };
    const dagLast = generateTopologicalSortSteps(dag).at(-1)!.data as GraphDataState;
    expect(dagLast.order).toEqual(['A', 'B', 'C']);

    const cyclic = {
      ...dag,
      edges: [
        { from: 'A', to: 'B', weight: 1 },
        { from: 'B', to: 'A', weight: 1 },
      ],
    };
    const cycLast = generateTopologicalSortSteps(cyclic).at(-1)!;
    expect(cycLast.action).toBe('not-found');
  });

  it('parses and validates custom graph strings', () => {
    const ok = parseCustomGraph('A-B:4, B-C:2', 'A', { directed: false, weighted: true });
    expect(ok.ok).toBe(true);
    expect(parseCustomGraph('A-A:1', 'A', { directed: false, weighted: true }).ok).toBe(false);
    expect(parseCustomGraph('bad edge', 'A', { directed: false, weighted: true }).ok).toBe(false);
  });
});
