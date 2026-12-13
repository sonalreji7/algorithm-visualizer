import { describe, expect, it } from 'vitest';
import type { LinearDataState } from '../../core/types';
import { generateStackSteps } from './stack';
import { generateQueueSteps } from './queue';
import { generateCircularQueueSteps } from './circularQueue';
import { generateSinglyListSteps } from './singlyLinkedList';
import { generateDoublyListSteps } from './doublyLinkedList';

function lastLinear(steps: ReturnType<typeof generateStackSteps>): LinearDataState {
  return steps[steps.length - 1]!.data as LinearDataState;
}

describe('Phase 3 Linear Data Structures', () => {
  describe('Stack', () => {
    it('handles empty pop and peek safely', () => {
      const popSteps = generateStackSteps([], { kind: 'pop' });
      expect(lastLinear(popSteps).items).toEqual([]);
      const peekSteps = generateStackSteps([], { kind: 'peek' });
      expect(lastLinear(peekSteps).items).toEqual([]);
    });

    it('handles single-element pop and push with duplicates', () => {
      const popSingle = generateStackSteps([7], { kind: 'pop' });
      expect(lastLinear(popSingle).items).toEqual([]);

      const pushDup = generateStackSteps([5, 5], { kind: 'push', value: 5 });
      expect(lastLinear(pushDup).items.map((i) => i.value)).toEqual([5, 5, 5]);
    });
  });

  describe('Queue', () => {
    it('handles empty, single, and duplicate values', () => {
      expect(lastLinear(generateQueueSteps([], { kind: 'dequeue' })).items).toEqual([]);
      expect(lastLinear(generateQueueSteps([9], { kind: 'dequeue' })).items).toEqual([]);
      const enq = generateQueueSteps([4, 4], { kind: 'enqueue', value: 4 });
      expect(lastLinear(enq).items.map((i) => i.value)).toEqual([4, 4, 4]);
    });
  });

  describe('Circular Queue', () => {
    it('wraps around modulo capacity and handles overflow/underflow', () => {
      const wrap = generateCircularQueueSteps([10, 20, 30], { kind: 'enqueue', value: 40 }, 4, 2);
      const data = lastLinear(wrap);
      expect(data.items.map((i) => i.value)).toEqual([10, 20, 30, 40]);
      expect(data.tailIndex).toBe(1);

      const overflow = generateCircularQueueSteps([1, 2, 3, 4], { kind: 'enqueue', value: 5 }, 4, 0);
      expect(overflow[overflow.length - 1]!.action).toBe('not-found');

      const emptyDeq = generateCircularQueueSteps([], { kind: 'dequeue' }, 4, 0);
      expect(emptyDeq[emptyDeq.length - 1]!.action).toBe('not-found');

      const singleDeq = generateCircularQueueSteps([42], { kind: 'dequeue' }, 4, 3);
      expect(lastLinear(singleDeq).items).toEqual([]);
    });
  });

  describe('Singly & Doubly Linked List', () => {
    for (const [label, fn] of [
      ['Singly', generateSinglyListSteps],
      ['Doubly', generateDoublyListSteps],
    ] as const) {
      it(`${label}: handles empty, single, duplicates, insert, delete, search`, () => {
        expect(lastLinear(fn([], { kind: 'insert-head', value: 10 })).items.map((i) => i.value)).toEqual([10]);
        expect(lastLinear(fn([10], { kind: 'delete-value', value: 10 })).items).toEqual([]);
        expect(
          lastLinear(fn([5, 5, 8], { kind: 'delete-value', value: 5 })).items.map((i) => i.value),
        ).toEqual([5, 8]);
        const ins = lastLinear(fn([1, 3], { kind: 'insert-at', index: 1, value: 2 }));
        expect(ins.items.map((i) => i.value)).toEqual([1, 2, 3]);
        const foundSteps = fn([4, 9, 4], { kind: 'search', value: 9 });
        expect(foundSteps[foundSteps.length - 1]!.action).toBe('found');
      });
    }
  });
});
