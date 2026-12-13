import { describe, expect, it } from 'vitest';
import { ALGORITHMS } from '../algorithms/registry';
import { buildQuizCheckpoints } from './quiz';

describe('Quiz Mode checkpoint generator', () => {
  it('builds valid 4-option checkpoints for every registered algorithm', () => {
    for (const algo of ALGORITHMS) {
      const steps = algo.generate(algo.defaultInput());
      const questions = buildQuizCheckpoints(algo, steps);
      expect(questions.length).toBeGreaterThan(0);

      for (const q of questions) {
        expect(q.options.length).toBe(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.checkpointIndex).toBeLessThan(steps.length - 1);
      }
    }
  });
});
