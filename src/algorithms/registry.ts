import type { AlgorithmCategory, AlgorithmModule } from '../core/types';
import { bubbleSortModule } from './sorting/bubbleSort';
import { selectionSortModule } from './sorting/selectionSort';
import { mergeSortModule } from './sorting/mergeSort';
import { quickSortModule } from './sorting/quickSort';
import { stackModule } from './linear/stack';
import { queueModule } from './linear/queue';
import { circularQueueModule } from './linear/circularQueue';
import { singlyLinkedListModule } from './linear/singlyLinkedList';
import { doublyLinkedListModule } from './linear/doublyLinkedList';
import { bstModule } from './trees/bst';
import { avlModule } from './trees/avl';
import { minHeapModule } from './trees/minHeap';
import { trieModule } from './trees/trie';
import { hashTableModule } from './trees/hashTable';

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
  stackModule,
  queueModule,
  circularQueueModule,
  singlyLinkedListModule,
  doublyLinkedListModule,
  bstModule,
  avlModule,
  minHeapModule,
  trieModule,
  hashTableModule,
];

export function getAlgorithmById(id: string): AlgorithmModule | undefined {
  return ALGORITHMS.find((algo) => algo.id === id);
}
