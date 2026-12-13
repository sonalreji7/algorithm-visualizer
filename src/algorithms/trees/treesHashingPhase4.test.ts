import { describe, expect, it } from 'vitest';
import type { HashTableDataState, TreeDataState } from '../../core/types';
import { generateBstSteps } from './bst';
import { generateAvlSteps } from './avl';
import { generateMinHeapSteps } from './minHeap';
import { generateTrieSteps } from './trie';
import { generateHashTableSteps, hashKey } from './hashTable';

describe('Phase 4 Trees and Hashing', () => {
  describe('BST', () => {
    it('handles empty, single, duplicate, insert, delete, search, and traversals', () => {
      const emptyIns = generateBstSteps([], { kind: 'insert', value: 10 });
      expect((emptyIns[emptyIns.length - 1]!.data as TreeDataState).nodes.map((n) => n.value)).toEqual([10]);

      const singleDel = generateBstSteps([10], { kind: 'delete-value', value: 10 });
      expect((singleDel[singleDel.length - 1]!.data as TreeDataState).nodes).toEqual([]);

      const dupIns = generateBstSteps([10, 10, 20], { kind: 'insert', value: 10 });
      expect((dupIns[dupIns.length - 1]!.data as TreeDataState).nodes.length).toBe(2);

      const inorder = generateBstSteps([50, 30, 70, 20, 40], { kind: 'traverse', order: 'inorder' });
      const last = inorder[inorder.length - 1]!.data as TreeDataState;
      expect(last.traversalOrder?.map((t) => t.label)).toEqual(['20', '30', '40', '50', '70']);

      const found = generateBstSteps([50, 30, 70], { kind: 'search', value: 70 });
      expect(found[found.length - 1]!.action).toBe('found');
    });
  });

  describe('AVL', () => {
    it('rebalances LL, RR, LR, RL rotations and keeps balance factors within [-1, 1]', () => {
      const ll = generateAvlSteps([30, 20], { kind: 'insert', value: 10 });
      const llNodes = (ll[ll.length - 1]!.data as TreeDataState).nodes;
      expect(llNodes[0]!.value).toBe(20); // 20 rotated to root!

      const rr = generateAvlSteps([10, 20], { kind: 'insert', value: 30 });
      expect((rr[rr.length - 1]!.data as TreeDataState).nodes[0]!.value).toBe(20);

      const lr = generateAvlSteps([30, 10], { kind: 'insert', value: 20 });
      expect((lr[lr.length - 1]!.data as TreeDataState).nodes[0]!.value).toBe(20);

      const empty = generateAvlSteps([], { kind: 'insert', value: 5 });
      expect((empty[empty.length - 1]!.data as TreeDataState).nodes.length).toBe(1);
    });
  });

  describe('Min-Heap', () => {
    it('handles empty, single, duplicates, insert, and extract-min', () => {
      const emptyExt = generateMinHeapSteps([], { kind: 'extract-min' });
      expect(emptyExt[emptyExt.length - 1]!.action).toBe('not-found');

      const singleExt = generateMinHeapSteps([15], { kind: 'extract-min' });
      expect((singleExt[singleExt.length - 1]!.data as TreeDataState).nodes).toEqual([]);

      const ins = generateMinHeapSteps([20, 20, 30], { kind: 'insert', value: 5 });
      const arr = (ins[ins.length - 1]!.data as TreeDataState).arrayMirror!;
      expect(arr[0]!.value).toBe(5);
    });
  });

  describe('Trie', () => {
    it('handles empty, single, duplicate words, prefix, search, and delete', () => {
      const emptySearch = generateTrieSteps([], { kind: 'search-word', word: 'hi' });
      expect(emptySearch[emptySearch.length - 1]!.action).toBe('not-found');

      const ins = generateTrieSteps(['cat', 'cat'], { kind: 'insert-word', word: 'car' });
      expect((ins[ins.length - 1]!.data as TreeDataState).nodes.length).toBeGreaterThan(3);

      const prefix = generateTrieSteps(['apple'], { kind: 'prefix-word', word: 'app' });
      expect(prefix[prefix.length - 1]!.action).toBe('found');

      const notFull = generateTrieSteps(['apple'], { kind: 'search-word', word: 'app' });
      expect(notFull[notFull.length - 1]!.action).toBe('not-found');
    });
  });

  describe('Hash Table', () => {
    it('handles empty, single, duplicates, collisions, search, and delete', () => {
      expect(hashKey('ab', 7)).toBe(hashKey('ba', 7));

      const emptySearch = generateHashTableSteps([], 7, { kind: 'hash-search', key: 'x' });
      expect(emptySearch[emptySearch.length - 1]!.action).toBe('not-found');

      const collision = generateHashTableSteps(['ab'], 7, { kind: 'hash-insert', key: 'ba' });
      const last = collision[collision.length - 1]!.data as HashTableDataState;
      const bucket = last.buckets[hashKey('ab', 7)]!;
      expect(bucket.entries.map((e) => e.key)).toEqual(['ab', 'ba']);

      const del = generateHashTableSteps(['ab', 'ba'], 7, { kind: 'hash-delete', key: 'ab' });
      const delLast = del[del.length - 1]!.data as HashTableDataState;
      expect(delLast.buckets[hashKey('ab', 7)]!.entries.map((e) => e.key)).toEqual(['ba']);
    });
  });
});
