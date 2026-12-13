import { describe, expect, it } from 'vitest';
import { parseNumberList } from './utils';

describe('parseNumberList', () => {
  it('parses comma and space separated integers', () => {
    expect(parseNumberList('10, 20 30, -5')).toEqual({
      ok: true,
      values: [10, 20, 30, -5],
    });
  });

  it('rejects non-integer tokens and out of range values', () => {
    expect(parseNumberList('10, abc').ok).toBe(false);
    expect(parseNumberList('10, 3.14').ok).toBe(false);
    expect(parseNumberList('10000').ok).toBe(false);
  });

  it('allows empty input when minLen is 0', () => {
    expect(parseNumberList('   ', { minLen: 0 })).toEqual({ ok: true, values: [] });
  });
});
