import type { AlgorithmCategory, AlgorithmModule } from '../core/types';
import { bubbleSortModule } from './sorting/bubbleSort';

export interface CategoryMeta {
  id: AlgorithmCategory;
  label: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'sorting', label: 'Sorting' },
  { id: 'searching', label: 'Searching' },
  { id: 'linear', label: 'Linear Structures' },
  { id: 'trees-hashing', label: 'Trees & Hashing' },
  { id: 'graphs', label: 'Graphs' },
];

export const ALGORITHMS: AlgorithmModule[] = [
  bubbleSortModule,
];

export function getAlgorithmById(id: string): AlgorithmModule | undefined {
  return ALGORITHMS.find((algo) => algo.id === id);
}
