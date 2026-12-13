import type { AlgorithmCategory, AlgorithmModule } from '../core/types';
import { bubbleSortModule } from './sorting/bubbleSort';
import { selectionSortModule } from './sorting/selectionSort';
import { mergeSortModule } from './sorting/mergeSort';
import { quickSortModule } from './sorting/quickSort';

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
  selectionSortModule,
  mergeSortModule,
  quickSortModule,
];

export function getAlgorithmById(id: string): AlgorithmModule | undefined {
  return ALGORITHMS.find((algo) => algo.id === id);
}
