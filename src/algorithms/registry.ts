import type { AlgorithmCategory, AlgorithmModule } from '../core/types';
import { bubbleSortModule } from './sorting/bubbleSort';
import { selectionSortModule } from './sorting/selectionSort';
import { mergeSortModule } from './sorting/mergeSort';
import { quickSortModule } from './sorting/quickSort';
import { insertionSortModule } from './sorting/insertionSort';
import { heapSortModule } from './sorting/heapSort';
import { countingSortModule } from './sorting/countingSort';
import { radixSortModule } from './sorting/radixSort';
import { linearSearchModule } from './searching/linearSearch';
import { binarySearchModule } from './searching/binarySearch';
import { jumpSearchModule } from './searching/jumpSearch';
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
import { hashLinearProbingModule } from './trees/hashLinearProbing';
import { unionFindModule } from './trees/unionFind';
import { bfsModule } from './graphs/bfs';
import { dfsModule } from './graphs/dfs';
import { dijkstraModule } from './graphs/dijkstra';
import { bellmanFordModule } from './graphs/bellmanFord';
import { primModule } from './graphs/prim';
import { kruskalModule } from './graphs/kruskal';
import { topologicalSortModule } from './graphs/topologicalSort';
import { aStarGridModule } from './graphs/aStarGrid';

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
  insertionSortModule,
  heapSortModule,
  countingSortModule,
  radixSortModule,
  linearSearchModule,
  binarySearchModule,
  jumpSearchModule,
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
  hashLinearProbingModule,
  unionFindModule,
  bfsModule,
  dfsModule,
  dijkstraModule,
  bellmanFordModule,
  primModule,
  kruskalModule,
  topologicalSortModule,
  aStarGridModule,
];

export function getAlgorithmById(id: string): AlgorithmModule | undefined {
  return ALGORITHMS.find((algo) => algo.id === id);
}
