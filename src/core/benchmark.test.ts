import { describe, expect, it } from 'vitest';
import { BENCHMARK_RUNNERS, generateDistributionArray, runSortBenchmark } from './benchmark';

describe('Sort Benchmark Runners', () => {
  const sample = [42, -5, 17, 17, 0, 99, 3, -12, 8];
  const expected = [...sample].sort((a, b) => a - b);

  for (const [id, runner] of Object.entries(BENCHMARK_RUNNERS)) {
    it(`${id} benchmark runner sorts accurately`, () => {
      expect(runner(sample).sorted).toEqual(expected);
      expect(runner([]).sorted).toEqual([]);
      expect(runner([5]).sorted).toEqual([5]);
    });
  }

  it('generates sorted and reversed distributions accurately', () => {
    expect(generateDistributionArray('sorted', 5)).toEqual([1, 2, 3, 4, 5]);
    expect(generateDistributionArray('reversed', 5)).toEqual([5, 4, 3, 2, 1]);
  });

  it('runs benchmarks across distributions', () => {
    const results = runSortBenchmark(
      ['bubble-sort', 'merge-sort', 'quick-sort'],
      ['random', 'sorted', 'reversed'],
      30,
    );
    expect(results.length).toBe(9);
    for (const row of results) {
      expect(row.size).toBe(30);
      expect(row.runtimeMs).toBeGreaterThanOrEqual(0);
    }
  });
});
