import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  HashEntry,
  HighlightRole,
  OperationSpec,
} from '../../core/types';

const PSEUDOCODE = [
  'procedure hashTableOp(T, cap, op, key)',
  '  idx = sum(charCode(ch) for ch in key) % cap',
  '  bucket = T[idx]',
  '  if op == INSERT:',
  '    if key not in bucket: bucket.append(key)',
  '  if op == SEARCH:',
  '    scan bucket for key; return found/not found',
  '  if op == DELETE:',
  '    scan bucket and remove key if present',
  'end procedure',
];

export function hashKey(key: string, capacity: number): number {
  let sum = 0;
  for (let i = 0; i < key.length; i++) {
    sum += key.charCodeAt(i);
  }
  return sum % capacity;
}

export function generateHashTableSteps(
  keys: readonly string[],
  capacity: number,
  operation: OperationSpec,
): AlgorithmStep[] {
  const cap = Math.max(3, Math.min(13, capacity));
  const buckets: Array<{ index: number; entries: HashEntry[] }> = Array.from(
    { length: cap },
    (_, index) => ({ index, entries: [] }),
  );

  let nextId = 1;
  for (const raw of keys) {
    const clean = raw.trim();
    if (!clean) continue;
    const idx = hashKey(clean, cap);
    const bucket = buckets[idx]!;
    if (!bucket.entries.some((e) => e.key === clean)) {
      bucket.entries.push({ id: `ht-${nextId++}-${clean}`, key: clean });
    }
  }

  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const totalEntries = () => buckets.reduce((sum, b) => sum + b.entries.length, 0);

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    probeSequence?: number[],
    action: AlgorithmStep['action'] = 'init',
  ) => {
    steps.push({
      index: steps.length,
      data: {
        kind: 'hash-table',
        mode: 'chaining',
        loadFactor: Number((totalEntries() / cap).toFixed(2)),
        capacity: cap,
        buckets: buckets.map((b) => ({
          index: b.index,
          entries: b.entries.map((e) => ({ ...e })),
        })),
        probeSequence,
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  pushStep(1, `Hash table (${cap} buckets, separate chaining) initialized.`);

  const targetKey = 'key' in operation ? operation.key.trim() : '';
  if (!targetKey) {
    pushStep(1, 'Key is empty; enter a non-empty key.', {}, undefined, 'done');
    return steps;
  }

  const idx = hashKey(targetKey, cap);
  const bucketId = `bucket-${idx}`;
  const bucket = buckets[idx]!;

  pushStep(
    2,
    `hash("${targetKey}") % ${cap} = ${idx}. Inspecting bucket [${idx}].`,
    { [bucketId]: 'pivot' },
    [idx],
    'visit',
  );

  if (operation.kind === 'hash-insert') {
    for (const entry of bucket.entries) {
      comparisons++;
      pushStep(
        5,
        `Check existing chain entry "${entry.key}" == "${targetKey}".`,
        { [bucketId]: 'pivot', [entry.id]: 'comparing' },
        [idx],
        'compare',
      );
      if (entry.key === targetKey) {
        pushStep(
          5,
          `Key "${targetKey}" already exists in bucket [${idx}].`,
          { [bucketId]: 'pivot', [entry.id]: 'found' },
          [idx],
          'done',
        );
        return steps;
      }
    }
    const created: HashEntry = { id: `ht-new-${Date.now()}-${targetKey}`, key: targetKey };
    bucket.entries.push(created);
    swaps++;
    pushStep(
      5,
      `Inserted "${targetKey}" into bucket [${idx}] chain.`,
      { [bucketId]: 'sorted', [created.id]: 'sorted' },
      [idx],
      'insert',
    );
  } else if (operation.kind === 'hash-search') {
    for (const entry of bucket.entries) {
      comparisons++;
      pushStep(
        7,
        `Compare "${entry.key}" with "${targetKey}".`,
        { [bucketId]: 'pivot', [entry.id]: 'comparing' },
        [idx],
        'compare',
      );
      if (entry.key === targetKey) {
        pushStep(
          7,
          `Found "${targetKey}" in bucket [${idx}].`,
          { [bucketId]: 'found', [entry.id]: 'found' },
          [idx],
          'found',
        );
        return steps;
      }
    }
    pushStep(
      7,
      `Key "${targetKey}" not found in bucket [${idx}].`,
      { [bucketId]: 'swapping' },
      [idx],
      'not-found',
    );
  } else if (operation.kind === 'hash-delete') {
    const pos = bucket.entries.findIndex((e) => {
      comparisons++;
      return e.key === targetKey;
    });
    if (pos === -1) {
      pushStep(9, `Key "${targetKey}" not found in bucket [${idx}].`, { [bucketId]: 'swapping' }, [idx], 'not-found');
      return steps;
    }
    const removed = bucket.entries[pos]!;
    pushStep(
      9,
      `Found "${targetKey}" in bucket [${idx}]; unlinking from chain.`,
      { [bucketId]: 'swapping', [removed.id]: 'swapping' },
      [idx],
      'delete',
    );
    bucket.entries.splice(pos, 1);
    swaps++;
    pushStep(9, `Deleted "${targetKey}" from bucket [${idx}].`, { [bucketId]: 'sorted' }, [idx], 'done');
  }

  return steps;
}

export const hashTableModule: AlgorithmModule = {
  id: 'hash-table',
  name: 'Hash Table',
  category: 'trees-hashing',
  description:
    'Key-value bucket array using modulo hashing and separate chaining to resolve collisions in O(1) expected time.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(n)',
    space: 'O(n)',
  },
  inputKind: 'hash-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'hash-ops') {
      return generateHashTableSteps(input.keys, input.capacity, input.operation);
    }
    return generateHashTableSteps(['alpha', 'beta', 'gamma', 'delta', 'hash'], 7, {
      kind: 'hash-insert',
      key: 'omega',
    });
  },
  defaultInput: () => ({
    kind: 'hash-ops',
    keys: ['alpha', 'beta', 'gamma', 'delta', 'hash'],
    capacity: 7,
    operation: { kind: 'hash-insert', key: 'omega' },
  }),
  randomInput: () => {
    const pool = ['ada', 'bfs', 'bst', 'cpu', 'dag', 'dfs', 'heap', 'lru', 'map', 'ram', 'trie'];
    const picked = pool.filter(() => Math.random() > 0.45);
    return {
      kind: 'hash-ops',
      keys: picked.length >= 2 ? picked : ['ada', 'bfs', 'heap'],
      capacity: 7,
      operation: { kind: 'hash-insert', key: 'key' + Math.floor(Math.random() * 90 + 10) },
    };
  },
};
