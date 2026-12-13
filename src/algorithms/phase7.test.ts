import { describe, expect, it } from 'vitest';
import { ALGORITHMS } from './registry';
import { generateJumpSearchSteps } from './searching/jumpSearch';
import { generateHashProbingSteps } from './trees/hashLinearProbing';
import { generateUnionFindSteps } from './trees/unionFind';
import { generateBellmanFordSteps } from './graphs/bellmanFord';
import { generateAStarGridSteps } from './graphs/aStarGrid';
import { layoutDagNodes } from './graphs/graphHelpers';
import { resultsToCsv, runScalingBenchmark, runSortBenchmark } from '../core/benchmark';
import { decodeShareInput, encodeShareInput } from '../core/utils';

describe('New algorithms & core utilities', () => {
  it('registers 31 total algorithms cleanly', () => {
    expect(ALGORITHMS.length).toBe(31);
  });

  it('Jump Search handles empty, single, duplicate, and missing targets', () => {
    expect(generateJumpSearchSteps([], 5)[0]!.action).toBe('not-found');

    const single = generateJumpSearchSteps([9], 9);
    expect(single.some((s) => s.action === 'found')).toBe(true);

    const dups = generateJumpSearchSteps([10, 4, 10, 2, 10, 8], 10);
    expect(dups.some((s) => s.action === 'found')).toBe(true);

    const missing = generateJumpSearchSteps([2, 6, 11, 20, 35], 19);
    expect(missing[missing.length - 1]!.action).toBe('not-found');
  });

  it('Hash Table Linear Probing inserts, handles tombstones, and deletes', () => {
    const ins = generateHashProbingSteps(['ada', 'bfs', 'dfs'], 7, {
      kind: 'hash-insert',
      key: 'map',
    });
    expect(ins.some((s) => s.action === 'insert')).toBe(true);
    expect(ins[ins.length - 1]!.data.kind).toBe('hash-table');

    const del = generateHashProbingSteps(['ada', 'bfs'], 7, {
      kind: 'hash-delete',
      key: 'ada',
    });
    expect(del.some((s) => s.action === 'delete')).toBe(true);
    const delData = del[del.length - 1]!.data;
    if (delData.kind === 'hash-table') {
      expect(delData.buckets.some((b) => b.entries[0]?.key === '∅ DEL')).toBe(true);
    }

    const miss = generateHashProbingSteps([], 7, { kind: 'hash-search', key: 'nope' });
    expect(miss[miss.length - 1]!.action).toBe('not-found');
  });

  it('Union-Find handles empty, union, and path compression find', () => {
    expect(generateUnionFindSteps([], { kind: 'find', node: 0 }).length).toBe(1);

    const unionSteps = generateUnionFindSteps([0, 1, 2, 3, 4], {
      kind: 'union',
      a: 1,
      b: 3,
    });
    expect(unionSteps.some((s) => s.action === 'insert')).toBe(true);

    const findSteps = generateUnionFindSteps([0, 1, 2, 3], { kind: 'find', node: 1 });
    expect(findSteps[findSteps.length - 1]!.action).toBe('found');
  });

  it('Bellman-Ford supports negative weights and detects negative cycles', () => {
    const valid = generateBellmanFordSteps({
      nodes: ['A', 'B', 'C'],
      edges: [
        { from: 'A', to: 'B', weight: 5 },
        { from: 'B', to: 'C', weight: -3 },
      ],
      startNode: 'A',
      directed: true,
      weighted: true,
    });
    expect(valid[valid.length - 1]!.action).toBe('done');

    const negCycle = generateBellmanFordSteps({
      nodes: ['A', 'B', 'C'],
      edges: [
        { from: 'A', to: 'B', weight: 1 },
        { from: 'B', to: 'C', weight: -3 },
        { from: 'C', to: 'A', weight: 1 },
      ],
      startNode: 'A',
      directed: true,
      weighted: true,
    });
    expect(negCycle[negCycle.length - 1]!.action).toBe('not-found');
  });

  it('A* Grid Pathfinding finds shortest path and reports unreachable goals', () => {
    const ok = generateAStarGridSteps(4, 4, { row: 0, col: 0 }, { row: 3, col: 3 }, ['1,0', '1,1']);
    const lastOk = ok[ok.length - 1]!;
    expect(lastOk.action).toBe('found');
    if (lastOk.data.kind === 'grid') {
      expect(lastOk.data.pathLength).toBe(6);
    }

    const blocked = generateAStarGridSteps(
      3,
      3,
      { row: 0, col: 0 },
      { row: 2, col: 2 },
      ['0,1', '1,0', '1,1'],
    );
    expect(blocked[blocked.length - 1]!.action).toBe('not-found');
  });

  it('computes DAG layered positions, scaling curves, CSV, and URL state roundtrip', () => {
    const dagNodes = layoutDagNodes(['A', 'B', 'C'], [
      { from: 'A', to: 'B', weight: 1 },
      { from: 'B', to: 'C', weight: 1 },
    ]);
    expect(dagNodes[0]!.x).toBeLessThan(dagNodes[1]!.x);
    expect(dagNodes[1]!.x).toBeLessThan(dagNodes[2]!.x);

    const series = runScalingBenchmark(['merge-sort', 'quick-sort'], 'random', [10, 20]);
    expect(series.length).toBe(2);
    expect(series[0]!.points.length).toBe(2);

    const bench = runSortBenchmark(['bubble-sort'], ['sorted'], 10);
    const csv = resultsToCsv(bench);
    expect(csv).toContain('bubble-sort,"Bubble Sort",sorted,10');

    const payload = { kind: 'array', values: [9, 3, 7] };
    const encoded = encodeShareInput(payload);
    expect(decodeShareInput(encoded)).toEqual(payload);
  });
});
