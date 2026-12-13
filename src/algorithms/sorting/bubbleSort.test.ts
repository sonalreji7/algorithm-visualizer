import { describe, expect, it } from 'vitest';
import { generateBubbleSortSteps } from './bubbleSort';
import type { ArrayDataState } from '../../core/types';

function finalValues(steps: ReturnType<typeof generateBubbleSortSteps>): number[] {
  const last = steps[steps.length - 1]!;
  return (last.data as ArrayDataState).items.map((item) => item.value);
}

describe('Bubble Sort', () => {
  it('handles empty input', () => {
    const steps = generateBubbleSortSteps([]);
    expect(steps.length).toBe(1);
    expect(finalValues(steps)).toEqual([]);
    expect(steps[0]!.comparisons).toBe(0);
    expect(steps[0]!.swaps).toBe(0);
  });

  it('handles single element input', () => {
    const steps = generateBubbleSortSteps([42]);
    expect(steps.length).toBe(1);
    expect(finalValues(steps)).toEqual([42]);
    expect(steps[0]!.highlights[(steps[0]!.data as ArrayDataState).items[0]!.id]).toBe('sorted');
  });

  it('sorts duplicate elements and preserves multiset', () => {
    const input = [5, 2, 5, 1, 2, 5];
    const steps = generateBubbleSortSteps(input);
    expect(finalValues(steps)).toEqual([1, 2, 2, 5, 5, 5]);
  });

  it('terminates early on already sorted input with zero swaps', () => {
    const steps = generateBubbleSortSteps([1, 2, 3, 4, 5]);
    const last = steps[steps.length - 1]!;
    expect(finalValues(steps)).toEqual([1, 2, 3, 4, 5]);
    expect(last.swaps).toBe(0);
    expect(last.comparisons).toBe(4);
  });

  it('sorts reverse-ordered and negative inputs while keeping stable element IDs', () => {
    const steps = generateBubbleSortSteps([30, -5, 12, 0, -20]);
    const firstIds = new Set((steps[0]!.data as ArrayDataState).items.map((i) => i.id));
    const lastItems = (steps[steps.length - 1]!.data as ArrayDataState).items;
    const lastIds = new Set(lastItems.map((i) => i.id));

    expect(lastItems.map((i) => i.value)).toEqual([-20, -5, 0, 12, 30]);
    expect(lastIds).toEqual(firstIds);
  });
});
