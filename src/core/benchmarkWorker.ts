import {
  runScalingBenchmark,
  runSortBenchmark,
  type InputDistribution,
} from './benchmark';

export type BenchmarkWorkerRequest =
  | {
      id: number;
      type: 'single';
      algorithmIds: string[];
      distributions: InputDistribution[];
      size: number;
    }
  | {
      id: number;
      type: 'scaling';
      algorithmIds: string[];
      distribution: InputDistribution;
      sizes: number[];
    };

self.onmessage = (event: MessageEvent<BenchmarkWorkerRequest>) => {
  const msg = event.data;
  if (msg.type === 'single') {
    const results = runSortBenchmark(msg.algorithmIds, msg.distributions, msg.size);
    self.postMessage({ id: msg.id, type: 'single', results });
  } else if (msg.type === 'scaling') {
    const series = runScalingBenchmark(msg.algorithmIds, msg.distribution, msg.sizes);
    self.postMessage({ id: msg.id, type: 'scaling', series });
  }
};
