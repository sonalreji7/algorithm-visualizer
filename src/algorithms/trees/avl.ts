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
  getBalanceFactor,
  serializeBinaryTree,
  updateHeight,
} from './treeHelpers';

const PSEUDOCODE = [
  'procedure avlOp(root, op, val)',
  '  perform BST insert/delete, then update height',
  '  bf = height(left) - height(right)',
  '  if bf > 1 and val < left.val: rotateRight(node) [LL]',
  '  if bf < -1 and val > right.val: rotateLeft(node) [RR]',
  '  if bf > 1 and val > left.val: LR double rotation',
  '  if bf < -1 and val < right.val: RL double rotation',
  'end procedure',
];

function rotateRight(y: BinaryTreeNode): BinaryTreeNode {
  const x = y.left!;
  const t2 = x.right;
  x.right = y;
  y.left = t2;
  updateHeight(y);
  updateHeight(x);
  return x;
}

function rotateLeft(x: BinaryTreeNode): BinaryTreeNode {
  const y = x.right!;
  const t2 = y.left;
  y.left = x;
  x.right = t2;
  updateHeight(x);
  updateHeight(y);
  return y;
}

function buildSilentAvl(values: readonly number[]): {
  root: BinaryTreeNode | null;
  nextId: number;
} {
  let root: BinaryTreeNode | null = null;
  let counter = 1;

  function insertSilent(node: BinaryTreeNode | null, val: number): BinaryTreeNode {
    if (!node) {
      return { id: `avl-${counter++}`, value: val, height: 1, left: null, right: null };
    }
    if (val < node.value) node.left = insertSilent(node.left, val);
    else if (val > node.value) node.right = insertSilent(node.right, val);
    else return node;

    updateHeight(node);
    const bf = getBalanceFactor(node);
    if (bf > 1 && node.left) {
      if (val < node.left.value) return rotateRight(node);
      node.left = rotateLeft(node.left);
      return rotateRight(node);
    }
    if (bf < -1 && node.right) {
      if (val > node.right.value) return rotateLeft(node);
      node.right = rotateRight(node.right);
      return rotateLeft(node);
    }
    return node;
  }

  for (const v of values) root = insertSilent(root, v);
  return { root, nextId: counter };
}

export function generateAvlSteps(
  values: readonly number[],
  operation: OperationSpec,
): AlgorithmStep[] {
  const built = buildSilentAvl(values);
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
    const serialized = serializeBinaryTree(root, true);
    steps.push({
      index: steps.length,
      data: {
        kind: 'tree',
        variant: 'avl',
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

  pushStep(1, `AVL Tree initialized with ${values.length} value(s).`);

  function rebalance(node: BinaryTreeNode): BinaryTreeNode {
    updateHeight(node);
    const bf = getBalanceFactor(node);
    if (bf > 1) {
      if (getBalanceFactor(node.left) >= 0) {
        swaps++;
        pushStep(4, `LL imbalance at ${node.value} (bf=${bf}): rotating right.`, { [node.id]: 'swapping' }, 'rotate');
        return rotateRight(node);
      }
      swaps += 2;
      pushStep(6, `LR imbalance at ${node.value} (bf=${bf}): rotate left then right.`, { [node.id]: 'swapping' }, 'rotate');
      node.left = rotateLeft(node.left!);
      return rotateRight(node);
    }
    if (bf < -1) {
      if (getBalanceFactor(node.right) <= 0) {
        swaps++;
        pushStep(5, `RR imbalance at ${node.value} (bf=${bf}): rotating left.`, { [node.id]: 'swapping' }, 'rotate');
        return rotateLeft(node);
      }
      swaps += 2;
      pushStep(7, `RL imbalance at ${node.value} (bf=${bf}): rotate right then left.`, { [node.id]: 'swapping' }, 'rotate');
      node.right = rotateRight(node.right!);
      return rotateLeft(node);
    }
    return node;
  }

  if (operation.kind === 'insert') {
    const val = operation.value;
    let insertedId = '';
    function insertRec(node: BinaryTreeNode | null): BinaryTreeNode {
      if (!node) {
        const created: BinaryTreeNode = {
          id: `avl-${nextId++}`,
          value: val,
          height: 1,
          left: null,
          right: null,
        };
        insertedId = created.id;
        swaps++;
        return created;
      }
      comparisons++;
      pushStep(2, `Compare ${val} with ${node.value}.`, { [node.id]: 'comparing' }, 'compare');
      if (val < node.value) node.left = insertRec(node.left);
      else if (val > node.value) node.right = insertRec(node.right);
      else return node;
      return rebalance(node);
    }

    root = insertRec(root);
    pushStep(3, `AVL insert ${val} complete and balanced.`, insertedId ? { [insertedId]: 'sorted' } : {}, 'insert');
  } else if (operation.kind === 'delete-value') {
    const val = operation.value;
    let deleted = false;
    function deleteRec(node: BinaryTreeNode | null, target: number): BinaryTreeNode | null {
      if (!node) return null;
      comparisons++;
      pushStep(2, `Visiting ${node.value} while deleting ${target}.`, { [node.id]: 'comparing' }, 'compare');
      if (target < node.value) node.left = deleteRec(node.left, target);
      else if (target > node.value) node.right = deleteRec(node.right, target);
      else {
        deleted = true;
        if (!node.left || !node.right) {
          swaps++;
          pushStep(2, `Removing node ${node.value}.`, { [node.id]: 'swapping' }, 'delete');
          return node.left ?? node.right;
        }
        let succ = node.right;
        while (succ.left) succ = succ.left;
        node.value = succ.value;
        swaps++;
        node.right = deleteRec(node.right, succ.value);
      }
      return rebalance(node);
    }
    root = deleteRec(root, val);
    pushStep(3, deleted ? `Deleted ${val} and rebalanced AVL tree.` : `${val} not found.`, {}, deleted ? 'done' : 'not-found');
  } else if (operation.kind === 'search') {
    const val = operation.value;
    let cur = root;
    while (cur) {
      comparisons++;
      pushStep(2, `Check ${cur.value} == ${val}.`, { [cur.id]: 'comparing' }, 'compare');
      if (cur.value === val) {
        pushStep(2, `Found ${val} in AVL tree.`, { [cur.id]: 'found' }, 'found');
        return steps;
      }
      cur = val < cur.value ? cur.left : cur.right;
    }
    pushStep(2, `${val} not found in AVL tree.`, {}, 'not-found');
  } else if (operation.kind === 'traverse') {
    if (!root) {
      pushStep(1, 'AVL tree is empty.', {}, 'done');
      return steps;
    }
    const visited: Record<string, HighlightRole> = {};
    const visit = (node: BinaryTreeNode) => {
      traversalOrder.push({ id: node.id, label: String(node.value) });
      visited[node.id] = 'sorted';
      pushStep(1, `${operation.order} visit ${node.value}.`, { ...visited, [node.id]: 'comparing' }, 'visit');
    };
    const walk = (n: BinaryTreeNode | null) => {
      if (!n) return;
      if (operation.order === 'preorder') visit(n);
      walk(n.left);
      if (operation.order === 'inorder') visit(n);
      walk(n.right);
      if (operation.order === 'postorder') visit(n);
    };
    if (operation.order === 'levelorder') {
      const q = [root];
      while (q.length > 0) {
        const cur = q.shift()!;
        visit(cur);
        if (cur.left) q.push(cur.left);
        if (cur.right) q.push(cur.right);
      }
    } else {
      walk(root);
    }
    pushStep(1, `${operation.order} traversal complete.`, visited, 'done');
  }

  return steps;
}

export const avlModule: AlgorithmModule = {
  id: 'avl-tree',
  name: 'AVL Tree',
  category: 'trees-hashing',
  description:
    'Self-balancing BST maintaining height difference (balance factor) within [-1, 1] using single and double rotations.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(log n)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(n)',
  },
  inputKind: 'tree-ops',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'tree-ops') {
      const nums = input.values.map(Number).filter((n) => Number.isFinite(n));
      return generateAvlSteps(nums, input.operation);
    }
    return generateAvlSteps([30, 20, 40, 10, 25], { kind: 'insert', value: 5 });
  },
  defaultInput: () => ({
    kind: 'tree-ops',
    values: [30, 20, 40, 10, 25],
    operation: { kind: 'insert', value: 5 },
  }),
  randomInput: () => ({
    kind: 'tree-ops',
    values: generateRandomIntArray(6, 10, 90),
    operation: { kind: 'insert', value: Math.floor(Math.random() * 85) + 10 },
  }),
};
