import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  HashEntry,
  HighlightRole,
  OperationSpec,
} from '../../core/types';
import { hashKey } from './hashTable';

const PSEUDOCODE = [
  'procedure linearProbeOp(T, cap, op, key)',
  '  idx = hash(key) % cap',
  '  for step = 0 to cap - 1 do',
  '    slot = (idx + step) % cap',
  '    if op == INSERT and (T[slot] is empty or TOMB): place key',
  '    if op == SEARCH: stop on match or untouched empty slot',
  '    if op == DELETE and T[slot] == key: mark T[slot] = TOMB',
  '  end for',
  'end procedure',
];

const TOMBSTONE = '∅ DEL';

export function generateHashProbingSteps(
  keys: readonly string[],
  capacity: number,
  operation: OperationSpec,
): AlgorithmStep[] {
  const cap = Math.max(5, Math.min(13, capacity));
  const table: Array<HashEntry | null> = Array.from({ length: cap }, () => null);

  let nextId = 1;
  for (const raw of keys) {
    const clean = raw.trim();
    if (!clean) continue;
    const base = hashKey(clean, cap);
    for (let offset = 0; offset < cap; offset++) {
      const slot = (base + offset) % cap;
      const cur = table[slot];
      if (!cur) {
        table[slot] = { id: `hp-${nextId++}-${clean}`, key: clean };
        break;
      }
      if (cur.key === clean) break;
    }
  }

  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const occupiedCount = () =>
    table.filter((slot) => slot !== null && slot.key !== TOMBSTONE).length;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    probeSequence: number[] = [],
    action: AlgorithmStep['action'] = 'init',
  ) => {
    steps.push({
      index: steps.length,
      data: {
        kind: 'hash-table',
        mode: 'probing',
        loadFactor: Number((occupiedCount() / cap).toFixed(2)),
        capacity: cap,
        buckets: table.map((entry, index) => ({
          index,
          entries: entry ? [{ ...entry }] : [],
        })),
        probeSequence: [...probeSequence],
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  pushStep(1, `Open-addressed hash table (${cap} slots, linear probing) initialized.`);

  const targetKey = 'key' in operation ? operation.key.trim() : '';
  if (!targetKey) {
    pushStep(1, 'Key is empty; enter a non-empty key.', {}, [], 'done');
    return steps;
  }

  const baseIdx = hashKey(targetKey, cap);
  const visitedSlots: number[] = [];

  pushStep(
    2,
    `hash("${targetKey}") % ${cap} = ${baseIdx}. Starting linear probe at slot [${baseIdx}].`,
    { [`bucket-${baseIdx}`]: 'pivot' },
    [baseIdx],
    'visit',
  );

  let firstTombstone = -1;

  for (let offset = 0; offset < cap; offset++) {
    const slot = (baseIdx + offset) % cap;
    visitedSlots.push(slot);
    const entry = table[slot];
    const bucketId = `bucket-${slot}`;

    comparisons++;
    if (!entry) {
      if (operation.kind === 'hash-insert') {
        const dest = firstTombstone !== -1 ? firstTombstone : slot;
        const created: HashEntry = { id: `hp-new-${Date.now()}-${targetKey}`, key: targetKey };
        table[dest] = created;
        swaps++;
        pushStep(
          5,
          `Slot [${dest}] is free: inserted "${targetKey}" (probe length ${offset + 1}).`,
          { [`bucket-${dest}`]: 'sorted', [created.id]: 'sorted' },
          visitedSlots,
          'insert',
        );
        return steps;
      }

      pushStep(
        6,
        `Reached empty slot [${slot}]; key "${targetKey}" is not in table.`,
        { [bucketId]: 'swapping' },
        visitedSlots,
        'not-found',
      );
      return steps;
    }

    if (entry.key === TOMBSTONE) {
      if (firstTombstone === -1) firstTombstone = slot;
      pushStep(
        4,
        `Slot [${slot}] holds tombstone; continue probing.`,
        { [bucketId]: 'comparing' },
        visitedSlots,
        'compare',
      );
      continue;
    }

    pushStep(
      4,
      `Probe slot [${slot}]: compare "${entry.key}" with "${targetKey}".`,
      { [bucketId]: 'comparing', [entry.id]: 'comparing' },
      visitedSlots,
      'compare',
    );

    if (entry.key === targetKey) {
      if (operation.kind === 'hash-insert') {
        pushStep(
          5,
          `Key "${targetKey}" already present at slot [${slot}].`,
          { [bucketId]: 'found', [entry.id]: 'found' },
          visitedSlots,
          'done',
        );
        return steps;
      }
      if (operation.kind === 'hash-search') {
        pushStep(
          6,
          `Found "${targetKey}" at slot [${slot}] after ${offset + 1} probe(s).`,
          { [bucketId]: 'found', [entry.id]: 'found' },
          visitedSlots,
          'found',
        );
        return steps;
      }
      if (operation.kind === 'hash-delete') {
        table[slot] = { id: `tomb-${slot}-${Date.now()}`, key: TOMBSTONE };
        swaps++;
        pushStep(
          7,
          `Deleted "${targetKey}" at slot [${slot}] (replaced with tombstone to preserve probe chain).`,
          { [bucketId]: 'swapping' },
          visitedSlots,
          'delete',
        );
        return steps;
      }
    }
  }

  if (operation.kind === 'hash-insert' && firstTombstone !== -1) {
    const created: HashEntry = { id: `hp-new-${Date.now()}-${targetKey}`, key: targetKey };
    table[firstTombstone] = created;
    swaps++;
    pushStep(
      5,
      `Inserted "${targetKey}" into reusable tombstone slot [${firstTombstone}].`,
      { [`bucket-${firstTombstone}`]: 'sorted', [created.id]: 'sorted' },
      visitedSlots,
      'insert',
    );
    return steps;
  }

  pushStep(8, `Completed full table scan for "${targetKey}".`, {}, visitedSlots, 'not-found');
  return steps;
}

export const hashLinearProbingModule: AlgorithmModule = {
  id: 'hash-linear-probing',
  name: 'Hash Table (Linear Probing)',
  category: 'trees-hashing',
  description:
    'Open-addressing hash table that stores every key inside the array itself and scans (idx + step) % cap on collisions.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(1)',
    average: 'O(1 / (1 - α))',
    worst: 'O(n)',
    space: 'O(n)',
  },
  inputKind: 'hash-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'hash-ops') {
      return generateHashProbingSteps(input.keys, input.capacity, input.operation);
    }
    return generateHashProbingSteps(['ada', 'bfs', 'dfs', 'heap', 'map'], 9, {
      kind: 'hash-insert',
      key: 'trie',
    });
  },
  defaultInput: () => ({
    kind: 'hash-ops',
    keys: ['ada', 'bfs', 'dfs', 'heap', 'map'],
    capacity: 9,
    operation: { kind: 'hash-insert', key: 'trie' },
  }),
  randomInput: () => {
    const pool = ['ada', 'bfs', 'bst', 'cpu', 'dag', 'dfs', 'heap', 'lru', 'map', 'ram', 'trie'];
    const picked = pool.filter(() => Math.random() > 0.45).slice(0, 6);
    return {
      kind: 'hash-ops',
      keys: picked.length >= 2 ? picked : ['ada', 'bfs', 'dfs'],
      capacity: 9,
      operation: { kind: 'hash-insert', key: 'k' + Math.floor(Math.random() * 90 + 10) },
    };
  },
};
