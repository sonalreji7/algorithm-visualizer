import type { TreeEdgeState, TreeNodeState } from '../../core/types';

export interface BinaryTreeNode {
  id: string;
  value: number;
  height: number;
  left: BinaryTreeNode | null;
  right: BinaryTreeNode | null;
}

export function cloneBinaryTree(node: BinaryTreeNode | null): BinaryTreeNode | null {
  if (!node) return null;
  return {
    id: node.id,
    value: node.value,
    height: node.height,
    left: cloneBinaryTree(node.left),
    right: cloneBinaryTree(node.right),
  };
}

export function getHeight(node: BinaryTreeNode | null): number {
  return node ? node.height : 0;
}

export function updateHeight(node: BinaryTreeNode): void {
  node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
}

export function getBalanceFactor(node: BinaryTreeNode | null): number {
  if (!node) return 0;
  return getHeight(node.left) - getHeight(node.right);
}

export function serializeBinaryTree(
  root: BinaryTreeNode | null,
  includeBalance = false,
): { nodes: TreeNodeState[]; edges: TreeEdgeState[] } {
  const nodes: TreeNodeState[] = [];
  const edges: TreeEdgeState[] = [];
  if (!root) return { nodes, edges };

  function maxDepth(n: BinaryTreeNode | null): number {
    if (!n) return 0;
    return 1 + Math.max(maxDepth(n.left), maxDepth(n.right));
  }

  const depth = Math.max(1, maxDepth(root));
  const yStep = depth <= 4 ? 95 : Math.max(66, Math.floor(380 / depth));

  function walk(node: BinaryTreeNode, lo: number, hi: number, level: number) {
    const x = Math.round((lo + hi) / 2);
    const y = 52 + level * yStep;
    nodes.push({
      id: node.id,
      value: node.value,
      x,
      y,
      meta: includeBalance ? `bf:${getBalanceFactor(node)}` : undefined,
    });

    if (node.left) {
      edges.push({
        id: `e-${node.id}-${node.left.id}`,
        from: node.id,
        to: node.left.id,
      });
      walk(node.left, lo, x, level + 1);
    }
    if (node.right) {
      edges.push({
        id: `e-${node.id}-${node.right.id}`,
        from: node.id,
        to: node.right.id,
      });
      walk(node.right, x, hi, level + 1);
    }
  }

  walk(root, 40, 800, 0);
  return { nodes, edges };
}

export function extractTreeValuesLevelOrder(root: BinaryTreeNode | null): number[] {
  if (!root) return [];
  const out: number[] = [];
  const queue: BinaryTreeNode[] = [root];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    out.push(cur.value);
    if (cur.left) queue.push(cur.left);
    if (cur.right) queue.push(cur.right);
  }
  return out;
}
