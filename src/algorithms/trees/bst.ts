import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  HighlightRole,
  OperationSpec,
} from '../../core/types';
import { generateRandomIntArray } from '../../core/utils';
import {
  type BinaryTreeNode,
  serializeBinaryTree,
  updateHeight,
} from './treeHelpers';

const PSEUDOCODE = [
  'procedure bstOp(root, op, val)',
  '  INSERT: walk left if val < node else right; attach leaf',
  '  SEARCH: if val == node return found; recurse left/right',
  '  DELETE:',
  '    0-1 child: replace node with child',
  '    2 children: replace with inorder successor, delete it',
  '  TRAVERSE: inorder(L,N,R) | preorder(N,L,R) | postorder(L,R,N)',
  'end procedure',
];

function buildInitialBst(values: readonly number[]): {
  root: BinaryTreeNode | null;
  nextId: number;
} {
  let root: BinaryTreeNode | null = null;
  let counter = 1;

  function insertSilent(node: BinaryTreeNode | null, val: number): BinaryTreeNode {
    if (!node) {
      return { id: `bst-${counter++}`, value: val, height: 1, left: null, right: null };
    }
    if (val < node.value) {
      node.left = insertSilent(node.left, val);
    } else if (val > node.value) {
      node.right = insertSilent(node.right, val);
    }
    updateHeight(node);
    return node;
  }

  for (const v of values) {
    root = insertSilent(root, v);
  }
  return { root, nextId: counter };
}

export function generateBstSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const built = buildInitialBst(values);
  let root = built.root;
  let nextId = built.nextId;
  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;
  const traversalOrder: Array<{ id: string; label: string }> = [];

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    highlights: Record<string, HighlightRole> = {},
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const serialized = serializeBinaryTree(root, false);
    steps.push({
      index: steps.length,
      data: {
        kind: 'tree',
        variant: 'bst',
        nodes: serialized.nodes,
        edges: serialized.edges,
        traversalOrder: traversalOrder.length > 0 ? [...traversalOrder] : undefined,
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  pushStep(1, `BST initialized with ${values.length} initial value(s).`);

  if (operation.kind === 'insert') {
    const val = operation.value;
    if (!root) {
      root = { id: `bst-${nextId++}`, value: val, height: 1, left: null, right: null };
      swaps++;
      pushStep(2, `Inserted ${val} as root node.`, { [root.id]: 'sorted' }, 'insert');
      return steps;
    }

    let cur: BinaryTreeNode | null = root;
    while (cur) {
      comparisons++;
      pushStep(2, `Compare ${val} with node ${cur.value}.`, { [cur.id]: 'comparing' }, 'compare');
      if (val === cur.value) {
        pushStep(2, `${val} already exists in BST (duplicates ignored).`, { [cur.id]: 'found' }, 'done');
        return steps;
      }
      if (val < cur.value) {
        if (!cur.left) {
          const newNode: BinaryTreeNode = {
            id: `bst-${nextId++}`,
            value: val,
            height: 1,
            left: null,
            right: null,
          };
          cur.left = newNode;
          swaps++;
          pushStep(2, `Inserted ${val} as left child of ${cur.value}.`, { [newNode.id]: 'sorted' }, 'insert');
          return steps;
        }
        cur = cur.left;
      } else {
        if (!cur.right) {
          const newNode: BinaryTreeNode = {
            id: `bst-${nextId++}`,
            value: val,
            height: 1,
            left: null,
            right: null,
          };
          cur.right = newNode;
          swaps++;
          pushStep(2, `Inserted ${val} as right child of ${cur.value}.`, { [newNode.id]: 'sorted' }, 'insert');
          return steps;
        }
        cur = cur.right;
      }
    }
  } else if (operation.kind === 'search') {
    const val = operation.value;
    let cur = root;
    while (cur) {
      comparisons++;
      pushStep(3, `Check node ${cur.value} == ${val}?`, { [cur.id]: 'comparing' }, 'compare');
      if (cur.value === val) {
        pushStep(3, `Found ${val} in BST.`, { [cur.id]: 'found' }, 'found');
        return steps;
      }
      cur = val < cur.value ? cur.left : cur.right;
    }
    pushStep(3, `${val} not found in BST.`, {}, 'not-found');
  } else if (operation.kind === 'delete-value') {
    const val = operation.value;
    let found = false;

    function deleteRec(node: BinaryTreeNode | null, target: number): BinaryTreeNode | null {
      if (!node) return null;
      comparisons++;
      pushStep(4, `Visiting ${node.value} while searching for ${target}.`, { [node.id]: 'comparing' }, 'compare');

      if (target < node.value) {
        node.left = deleteRec(node.left, target);
        return node;
      }
      if (target > node.value) {
        node.right = deleteRec(node.right, target);
        return node;
      }

      found = true;
      if (!node.left && !node.right) {
        swaps++;
        pushStep(5, `Removing leaf node ${node.value}.`, { [node.id]: 'swapping' }, 'delete');
        return null;
      }
      if (!node.left || !node.right) {
        swaps++;
        pushStep(5, `Replacing ${node.value} with its single child.`, { [node.id]: 'swapping' }, 'delete');
        return node.left ?? node.right;
      }

      let succ = node.right;
      while (succ.left) {
        comparisons++;
        pushStep(6, `Finding inorder successor: visiting ${succ.value}.`, { [succ.id]: 'pivot' }, 'visit');
        succ = succ.left;
      }
      pushStep(
        6,
        `Replacing ${node.value} with inorder successor ${succ.value}.`,
        { [node.id]: 'swapping', [succ.id]: 'pivot' },
        'swap',
      );
      node.value = succ.value;
      swaps++;
      node.right = deleteRec(node.right, succ.value);
      return node;
    }

    root = deleteRec(root, val);
    pushStep(
      found ? 4 : 4,
      found ? `Deleted ${val} from BST.` : `${val} not found in BST.`,
      {},
      found ? 'done' : 'not-found',
    );
  } else if (operation.kind === 'traverse') {
    if (!root) {
      pushStep(7, 'Tree is empty; nothing to traverse.', {}, 'done');
      return steps;
    }
    const visitedHighlights: Record<string, HighlightRole> = {};
    const visit = (node: BinaryTreeNode) => {
      traversalOrder.push({ id: node.id, label: String(node.value) });
      visitedHighlights[node.id] = 'sorted';
      pushStep(
        7,
        `${operation.order.toUpperCase()} visit ${node.value}.`,
        { ...visitedHighlights, [node.id]: 'comparing' },
        'visit',
      );
    };

    const walk = (node: BinaryTreeNode | null) => {
      if (!node) return;
      if (operation.order === 'preorder') visit(node);
      walk(node.left);
      if (operation.order === 'inorder') visit(node);
      walk(node.right);
      if (operation.order === 'postorder') visit(node);
    };

    if (operation.order === 'levelorder') {
      const q: BinaryTreeNode[] = [root];
      while (q.length > 0) {
        const cur = q.shift()!;
        visit(cur);
        if (cur.left) q.push(cur.left);
        if (cur.right) q.push(cur.right);
      }
    } else {
      walk(root);
    }

    pushStep(
      7,
      `${operation.order} traversal complete: [${traversalOrder.map((t) => t.label).join(', ')}].`,
      visitedHighlights,
      'done',
    );
  }

  return steps;
}

export const bstModule: AlgorithmModule = {
  id: 'bst',
  name: 'Binary Search Tree',
  category: 'trees-hashing',
  description:
    'Ordered binary tree where left descendants are strictly smaller and right descendants are strictly larger.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(log n)',
    average: 'O(log n)',
    worst: 'O(n)',
    space: 'O(n)',
  },
  inputKind: 'tree-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'tree-ops') {
      const nums = input.values.map(Number).filter((n) => Number.isFinite(n));
      return generateBstSteps(nums, input.operation);
    }
    return generateBstSteps([50, 30, 70, 20, 40, 60, 80], { kind: 'insert', value: 65 });
  },
  defaultInput: () => ({
    kind: 'tree-ops',
    values: [50, 30, 70, 20, 40, 60, 80],
    operation: { kind: 'insert', value: 65 },
  }),
  randomInput: () => ({
    kind: 'tree-ops',
    values: generateRandomIntArray(7, 10, 95),
    operation: { kind: 'insert', value: Math.floor(Math.random() * 85) + 10 },
  }),
};
