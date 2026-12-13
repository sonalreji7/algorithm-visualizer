import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  HighlightRole,
  OperationSpec,
  TreeEdgeState,
  TreeNodeState,
} from '../../core/types';

const PSEUDOCODE = [
  'procedure trieOp(root, op, word)',
  '  cur = root',
  '  for ch in word do',
  '    if op == INSERT and !cur.children[ch]: create node(ch)',
  '    if !cur.children[ch]: return false',
  '    cur = cur.children[ch]',
  '  end for',
  '  if op == INSERT: cur.isEnd = true',
  '  if op == SEARCH: return cur.isEnd',
  '  if op == STARTS_WITH: return true',
  'end procedure',
];

interface TrieNode {
  id: string;
  char: string;
  isEnd: boolean;
  children: Map<string, TrieNode>;
}

function createTrieNode(id: string, char: string): TrieNode {
  return { id, char, isEnd: false, children: new Map() };
}

function buildInitialTrie(words: readonly string[]): { root: TrieNode; nextId: number } {
  const root = createTrieNode('trie-root', 'root');
  let counter = 1;
  for (const raw of words) {
    const word = raw.toLowerCase().replace(/[^a-z]/g, '');
    if (!word) continue;
    let cur = root;
    for (const ch of word) {
      let child = cur.children.get(ch);
      if (!child) {
        child = createTrieNode(`trie-${counter++}`, ch);
        cur.children.set(ch, child);
      }
      cur = child;
    }
    cur.isEnd = true;
  }
  return { root, nextId: counter };
}

function serializeTrie(root: TrieNode): { nodes: TreeNodeState[]; edges: TreeEdgeState[] } {
  const nodes: TreeNodeState[] = [];
  const edges: TreeEdgeState[] = [];

  function countLeaves(node: TrieNode): number {
    if (node.children.size === 0) return 1;
    let sum = 0;
    for (const child of node.children.values()) sum += countLeaves(child);
    return sum;
  }

  function maxDepth(node: TrieNode): number {
    if (node.children.size === 0) return 1;
    let best = 0;
    for (const child of node.children.values()) best = Math.max(best, maxDepth(child));
    return 1 + best;
  }

  const depth = Math.max(1, maxDepth(root));
  const yStep = depth <= 5 ? 78 : Math.max(54, Math.floor(360 / depth));

  function walk(node: TrieNode, lo: number, hi: number, level: number) {
    const x = Math.round((lo + hi) / 2);
    const y = 46 + level * yStep;
    nodes.push({
      id: node.id,
      value: node.char,
      x,
      y,
      meta: node.isEnd ? 'END' : undefined,
    });

    const sortedEntries = [...node.children.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    const totalLeaves = Math.max(1, countLeaves(node));
    let cursor = lo;
    for (const [ch, child] of sortedEntries) {
      const span = ((hi - lo) * countLeaves(child)) / totalLeaves;
      edges.push({
        id: `et-${node.id}-${child.id}`,
        from: node.id,
        to: child.id,
        label: ch,
      });
      walk(child, cursor, cursor + span, level + 1);
      cursor += span;
    }
  }

  walk(root, 40, 800, 0);
  return { nodes, edges };
}

export function generateTrieSteps(
  words: readonly string[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const built = buildInitialTrie(words);
  const root = built.root;
  let nextId = built.nextId;
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const serialized = serializeTrie(root);
    steps.push({
      index: steps.length,
      data: {
        kind: 'tree',
        variant: 'trie',
        nodes: serialized.nodes,
        edges: serialized.edges,
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  pushStep(1, `Trie loaded with ${words.length} word(s).`);

  const rawWord =
    'word' in operation ? operation.word.toLowerCase().replace(/[^a-z]/g, '') : '';
  if (!rawWord) {
    pushStep(1, 'Word is empty; nothing to process.', {}, 'done');
    return steps;
  }

  let cur = root;
  const pathHighlights: Record<string, HighlightRole> = { [root.id]: 'pivot' };

  if (operation.kind === 'insert-word') {
    for (const ch of rawWord) {
      comparisons++;
      let child = cur.children.get(ch);
      if (!child) {
        child = createTrieNode(`trie-${nextId++}`, ch);
        cur.children.set(ch, child);
        swaps++;
        pathHighlights[child.id] = 'swapping';
        pushStep(4, `Created node '${ch}' for "${rawWord}".`, { ...pathHighlights }, 'insert');
      } else {
        pathHighlights[child.id] = 'comparing';
        pushStep(6, `Matched existing child '${ch}'.`, { ...pathHighlights }, 'visit');
      }
      cur = child;
    }
    cur.isEnd = true;
    swaps++;
    pathHighlights[cur.id] = 'sorted';
    pushStep(8, `Marked '${cur.char}' as word terminal for "${rawWord}".`, pathHighlights, 'done');
  } else if (operation.kind === 'search-word' || operation.kind === 'prefix-word') {
    const isPrefix = operation.kind === 'prefix-word';
    for (const ch of rawWord) {
      comparisons++;
      const child = cur.children.get(ch);
      if (!child) {
        pushStep(
          5,
          `Missing edge '${ch}': "${rawWord}" not found.`,
          { ...pathHighlights, [cur.id]: 'swapping' },
          'not-found',
        );
        return steps;
      }
      pathHighlights[child.id] = 'comparing';
      pushStep(6, `Traversed '${ch}'.`, { ...pathHighlights }, 'visit');
      cur = child;
    }
    if (isPrefix || cur.isEnd) {
      pathHighlights[cur.id] = 'found';
      pushStep(
        isPrefix ? 10 : 9,
        isPrefix
          ? `Prefix "${rawWord}" exists in Trie.`
          : `Word "${rawWord}" found (terminal node).`,
        pathHighlights,
        'found',
      );
    } else {
      pathHighlights[cur.id] = 'swapping';
      pushStep(
        9,
        `Path "${rawWord}" exists, but final node is not marked END.`,
        pathHighlights,
        'not-found',
      );
    }
  } else if (operation.kind === 'delete-word') {
    const stack: Array<{ parent: TrieNode; ch: string; node: TrieNode }> = [];
    for (const ch of rawWord) {
      comparisons++;
      const child = cur.children.get(ch);
      if (!child) {
        pushStep(5, `Cannot delete "${rawWord}": not present in Trie.`, pathHighlights, 'not-found');
        return steps;
      }
      stack.push({ parent: cur, ch, node: child });
      pathHighlights[child.id] = 'comparing';
      pushStep(6, `Traversed '${ch}'.`, { ...pathHighlights }, 'visit');
      cur = child;
    }
    if (!cur.isEnd) {
      pushStep(9, `"${rawWord}" is only a prefix, not a stored word.`, pathHighlights, 'not-found');
      return steps;
    }
    cur.isEnd = false;
    swaps++;
    for (let i = stack.length - 1; i >= 0; i--) {
      const frame = stack[i]!;
      if (!frame.node.isEnd && frame.node.children.size === 0) {
        frame.parent.children.delete(frame.ch);
        swaps++;
      } else {
        break;
      }
    }
    pushStep(8, `Deleted "${rawWord}" from Trie.`, {}, 'done');
  }

  return steps;
}

export const trieModule: AlgorithmModule = {
  id: 'trie',
  name: 'Trie (Prefix Tree)',
  category: 'trees-hashing',
  description:
    'Prefix tree storing strings character-by-character so lookups and prefix queries run in O(word length) time.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(m)',
    average: 'O(m)',
    worst: 'O(m)',
    space: 'O(ALPHABET · N)',
  },
  inputKind: 'tree-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'tree-ops') {
      const words = input.values.map(String);
      return generateTrieSteps(words, input.operation);
    }
    return generateTrieSteps(['cat', 'car', 'cart', 'dog', 'dot'], {
      kind: 'insert-word',
      word: 'care',
    });
  },
  defaultInput: () => ({
    kind: 'tree-ops',
    values: ['cat', 'car', 'cart', 'dog', 'dot'],
    operation: { kind: 'insert-word', word: 'care' },
  }),
  randomInput: () => {
    const bank = ['app', 'apple', 'apt', 'bat', 'bath', 'code', 'core', 'data', 'node', 'tree'];
    const picked = bank.filter(() => Math.random() > 0.45);
    const words = picked.length >= 2 ? picked : ['cat', 'car', 'dog'];
    return {
      kind: 'tree-ops',
      values: words,
      operation: { kind: 'search-word', word: words[0]! },
    };
  },
};
