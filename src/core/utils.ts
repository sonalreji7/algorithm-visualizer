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

export function encodeShareInput(input: unknown): string {
  try {
    const json = JSON.stringify(input);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeShareInput<T = unknown>(encoded: string): T | null {
  try {
    if (!encoded || encoded.length > 4096) return null;
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const bin = atob(base64 + pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as { kind?: unknown };
    if (!parsed || typeof parsed !== 'object' || typeof parsed.kind !== 'string') {
      return null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}
