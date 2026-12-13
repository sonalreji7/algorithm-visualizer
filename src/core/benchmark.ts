import { ALGORITHMS } from '../algorithms/registry';

export type InputDistribution = 'random' | 'sorted' | 'reversed';

export interface BenchmarkResult {
  algorithmId: string;
  algorithmName: string;
  distribution: InputDistribution;
  size: number;
  comparisons: number;
  writes: number;
  runtimeMs: number;
}

export function generateDistributionArray(
  distribution: InputDistribution,
  size: number,
): number[] {
  if (distribution === 'sorted') {
    return Array.from({ length: size }, (_, i) => i + 1);
  }
  if (distribution === 'reversed') {
    return Array.from({ length: size }, (_, i) => size - i);
  }
  return Array.from({ length: size }, () => Math.floor(Math.random() * (size * 3)) + 1);
}

interface SortMetrics {
  comparisons: number;
  writes: number;
  sorted: number[];
}

function runBubble(arr: number[]): SortMetrics {
  const a = [...arr];
  const n = a.length;
  let comparisons = 0;
  let writes = 0;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      if (a[j]! > a[j + 1]!) {
        const tmp = a[j]!;
        a[j] = a[j + 1]!;
        a[j + 1] = tmp;
        writes++;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return { comparisons, writes, sorted: a };
}

function runSelection(arr: number[]): SortMetrics {
  const a = [...arr];
  const n = a.length;
  let comparisons = 0;
  let writes = 0;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      if (a[j]! < a[minIdx]!) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      const tmp = a[i]!;
      a[i] = a[minIdx]!;
      a[minIdx] = tmp;
      writes++;
    }
  }
  return { comparisons, writes, sorted: a };
}

function runMerge(arr: number[]): SortMetrics {
  const a = [...arr];
  let comparisons = 0;
  let writes = 0;

  function merge(left: number, mid: number, right: number) {
    const L = a.slice(left, mid + 1);
    const R = a.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;
    while (i < L.length && j < R.length) {
      comparisons++;
      if (L[i]! <= R[j]!) {
        a[k++] = L[i++]!;
      } else {
        a[k++] = R[j++]!;
      }
      writes++;
    }
    while (i < L.length) {
      a[k++] = L[i++]!;
      writes++;
    }
    while (j < R.length) {
      a[k++] = R[j++]!;
      writes++;
    }
  }

  function sort(left: number, right: number) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  }

  sort(0, a.length - 1);
  return { comparisons, writes, sorted: a };
}

function runQuick(arr: number[]): SortMetrics {
  const a = [...arr];
  let comparisons = 0;
  let writes = 0;
  if (a.length <= 1) return { comparisons, writes, sorted: a };

  const stack: Array<[number, number]> = [[0, a.length - 1]];
  while (stack.length > 0) {
    const [low, high] = stack.pop()!;
    if (low >= high) continue;
    const pivot = a[high]!;
    let i = low;
    for (let j = low; j < high; j++) {
      comparisons++;
      if (a[j]! <= pivot) {
        if (i !== j) {
          const tmp = a[i]!;
          a[i] = a[j]!;
          a[j] = tmp;
          writes++;
        }
        i++;
      }
    }
    if (i !== high) {
      const tmp = a[i]!;
      a[i] = a[high]!;
      a[high] = tmp;
      writes++;
    }
    if (i - 1 > low) stack.push([low, i - 1]);
    if (i + 1 < high) stack.push([i + 1, high]);
  }

  return { comparisons, writes, sorted: a };
}

function runInsertion(arr: number[]): SortMetrics {
  const a = [...arr];
  let comparisons = 0;
  let writes = 0;
  for (let i = 1; i < a.length; i++) {
    const key = a[i]!;
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      if (a[j]! > key) {
        a[j + 1] = a[j]!;
        writes++;
        j--;
      } else {
        break;
      }
    }
    a[j + 1] = key;
    writes++;
  }
  return { comparisons, writes, sorted: a };
}

function runHeap(arr: number[]): SortMetrics {
  const a = [...arr];
  const n = a.length;
  let comparisons = 0;
  let writes = 0;

  function heapify(size: number, root: number) {
    let cur = root;
    while (true) {
      let largest = cur;
      const left = 2 * cur + 1;
      const right = 2 * cur + 2;
      if (left < size) {
        comparisons++;
        if (a[left]! > a[largest]!) largest = left;
      }
      if (right < size) {
        comparisons++;
        if (a[right]! > a[largest]!) largest = right;
      }
      if (largest === cur) break;
      const tmp = a[cur]!;
      a[cur] = a[largest]!;
      a[largest] = tmp;
      writes++;
      cur = largest;
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i);
  }
  for (let i = n - 1; i > 0; i--) {
    const tmp = a[0]!;
    a[0] = a[i]!;
    a[i] = tmp;
    writes++;
    heapify(i, 0);
  }
  return { comparisons, writes, sorted: a };
}

function runCounting(arr: number[]): SortMetrics {
  if (arr.length === 0) return { comparisons: 0, writes: 0, sorted: [] };
  const minVal = Math.min(...arr);
  const maxVal = Math.max(...arr);
  const offset = -minVal;
  const counts = new Array<number>(maxVal - minVal + 1).fill(0);
  let writes = 0;
  for (const v of arr) {
    counts[v + offset] = (counts[v + offset] ?? 0) + 1;
    writes++;
  }
  const out = new Array<number>(arr.length);
  let idx = 0;
  for (let c = 0; c < counts.length; c++) {
    let freq = counts[c] ?? 0;
    while (freq > 0) {
      out[idx++] = c - offset;
      writes++;
      freq--;
    }
  }
  return { comparisons: 0, writes, sorted: out };
}

function runRadix(arr: number[]): SortMetrics {
  if (arr.length <= 1) return { comparisons: 0, writes: 0, sorted: [...arr] };
  const minVal = Math.min(...arr);
  const shift = minVal < 0 ? -minVal : 0;
  let a = arr.map((v) => v + shift);
  const maxVal = Math.max(...a);
  let writes = 0;

  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    const buckets: number[][] = Array.from({ length: 10 }, () => []);
    for (const val of a) {
      const digit = Math.floor(val / exp) % 10;
      buckets[digit]!.push(val);
      writes++;
    }
    const next: number[] = [];
    for (const bucket of buckets) {
      for (const val of bucket) {
        next.push(val);
        writes++;
      }
    }
    a = next;
  }
  return { comparisons: 0, writes, sorted: a.map((v) => v - shift) };
}

const RUNNERS: Record<string, (arr: number[]) => SortMetrics> = {
  'bubble-sort': runBubble,
  'selection-sort': runSelection,
  'merge-sort': runMerge,
  'quick-sort': runQuick,
  'insertion-sort': runInsertion,
  'heap-sort': runHeap,
  'counting-sort': runCounting,
  'radix-sort': runRadix,
};

export function getAvailableSortAlgorithms() {
  return ALGORITHMS.filter((algo) => algo.category === 'sorting' && RUNNERS[algo.id]);
}

export function runSortBenchmark(
  algorithmIds: readonly string[],
  distributions: readonly InputDistribution[],
  size: number,
): BenchmarkResult[] {
  const results: BenchmarkResult[] = [];
  const available = getAvailableSortAlgorithms();

  for (const dist of distributions) {
    const baseInput = generateDistributionArray(dist, size);

    for (const algoId of algorithmIds) {
      const algo = available.find((a) => a.id === algoId);
      const runner = RUNNERS[algoId];
      if (!algo || !runner) continue;

      const iterations = size <= 250 ? 25 : size <= 600 ? 8 : 3;
      let metrics = runner(baseInput);
      const t0 = performance.now();
      for (let it = 0; it < iterations; it++) {
        metrics = runner(baseInput);
      }
      const t1 = performance.now();

      results.push({
        algorithmId: algo.id,
        algorithmName: algo.name,
        distribution: dist,
        size,
        comparisons: metrics.comparisons,
        writes: metrics.writes,
        runtimeMs: Number(((t1 - t0) / iterations).toFixed(4)),
      });
    }
  }

  return results;
}

export interface ScalingPoint {
  size: number;
  comparisons: number;
  writes: number;
  runtimeMs: number;
}

export interface ScalingSeries {
  algorithmId: string;
  algorithmName: string;
  points: ScalingPoint[];
}

export const SCALING_SIZES = [20, 50, 100, 200, 400] as const;

export function runScalingBenchmark(
  algorithmIds: readonly string[],
  distribution: InputDistribution,
  sizes: readonly number[] = SCALING_SIZES,
): ScalingSeries[] {
  const available = getAvailableSortAlgorithms();
  const seriesMap = new Map<string, ScalingSeries>();

  for (const algoId of algorithmIds) {
    const algo = available.find((a) => a.id === algoId);
    if (!algo) continue;
    seriesMap.set(algoId, {
      algorithmId: algo.id,
      algorithmName: algo.name,
      points: [],
    });
  }

  for (const size of sizes) {
    const baseInput = generateDistributionArray(distribution, size);
    for (const algoId of algorithmIds) {
      const series = seriesMap.get(algoId);
      const runner = RUNNERS[algoId];
      if (!series || !runner) continue;

      const iterations = size <= 100 ? 15 : 5;
      let metrics = runner(baseInput);
      const t0 = performance.now();
      for (let it = 0; it < iterations; it++) {
        metrics = runner(baseInput);
      }
      const t1 = performance.now();

      series.points.push({
        size,
        comparisons: metrics.comparisons,
        writes: metrics.writes,
        runtimeMs: Number(((t1 - t0) / iterations).toFixed(4)),
      });
    }
  }

  return Array.from(seriesMap.values());
}

export function resultsToCsv(results: readonly BenchmarkResult[]): string {
  const header = 'algorithm_id,algorithm_name,distribution,size,comparisons,writes,runtime_ms';
  const rows = results.map(
    (r) =>
      `${r.algorithmId},"${r.algorithmName}",${r.distribution},${r.size},${r.comparisons},${r.writes},${r.runtimeMs}`,
  );
  return [header, ...rows].join('\n');
}

export const BENCHMARK_RUNNERS = RUNNERS;
