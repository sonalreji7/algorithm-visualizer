import type { ArrayItem } from './types';

export function createArrayItems(values: readonly number[], prefix = 'el'): ArrayItem[] {
  return values.map((value, idx) => ({
    id: `${prefix}-${idx}-${value}-${Math.abs(idx * 31 + value)}`,
    value,
  }));
}

export function cloneItems(items: readonly ArrayItem[]): ArrayItem[] {
  return items.map((item) => ({ ...item }));
}

export interface ArrayParseResult {
  ok: true;
  values: number[];
}

export interface ArrayParseError {
  ok: false;
  error: string;
}

export function parseNumberList(
  raw: string,
  options: { minLen?: number; maxLen?: number; minVal?: number; maxVal?: number } = {},
): ArrayParseResult | ArrayParseError {
  const { minLen = 0, maxLen = 40, minVal = -999, maxVal = 999 } = options;
  const trimmed = raw.trim();
  if (!trimmed) {
    if (minLen === 0) {
      return { ok: true, values: [] };
    }
    return { ok: false, error: `Enter at least ${minLen} number(s) separated by commas or spaces.` };
  }

  const tokens = trimmed.split(/[\s,]+/).filter(Boolean);
  if (tokens.length > maxLen) {
    return { ok: false, error: `Maximum ${maxLen} elements allowed for clear visualization.` };
  }
  if (tokens.length < minLen) {
    return { ok: false, error: `Enter at least ${minLen} number(s).` };
  }

  const values: number[] = [];
  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      return { ok: false, error: `"${token}" is not a valid integer.` };
    }
    const num = Number(token);
    if (!Number.isSafeInteger(num) || num < minVal || num > maxVal) {
      return { ok: false, error: `Values must be integers between ${minVal} and ${maxVal}.` };
    }
    values.push(num);
  }

  return { ok: true, values };
}

export function generateRandomIntArray(
  length = 12,
  min = 8,
  max = 98,
): number[] {
  const result: number[] = [];
  for (let i = 0; i < length; i++) {
    result.push(Math.floor(Math.random() * (max - min + 1)) + min);
  }
  return result;
}
