export type HighlightRole =
  | 'comparing'
  | 'swapping'
  | 'sorted'
  | 'pivot'
  | 'active'
  | 'visited'
  | 'path'
  | 'found';

export interface ArrayItem {
  id: string;
  value: number;
  label?: string;
}

export interface PointerMarker {
  index: number;
  label: string;
  role?: HighlightRole;
}

export interface ArrayDataState {
  kind: 'array';
  items: ArrayItem[];
  pointers?: PointerMarker[];
  range?: [number, number];
  auxBuckets?: Array<{ label: string; items: ArrayItem[] }>;
  target?: number;
}

export interface LinearDataState {
  kind: 'linear';
  variant: 'stack' | 'queue' | 'circular-queue' | 'singly-list' | 'doubly-list';
  items: ArrayItem[];
  slots?: Array<ArrayItem | null>;
  capacity?: number;
  headIndex?: number;
  tailIndex?: number;
  pointers?: PointerMarker[];
}

export interface TreeNodeState {
  id: string;
  value: number | string;
  x: number; // normalized 0..1000 canvas coords
  y: number; // normalized 0..600 canvas coords
  meta?: string; // e.g. balance factor, height, or terminal flag
}

export interface TreeEdgeState {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface TreeDataState {
  kind: 'tree';
  variant: 'bst' | 'avl' | 'heap' | 'trie' | 'union-find';
  nodes: TreeNodeState[];
  edges: TreeEdgeState[];
  arrayMirror?: ArrayItem[];
  traversalOrder?: Array<{ id: string; label: string }>;
}

export interface HashEntry {
  id: string;
  key: string;
}

export interface HashTableDataState {
  kind: 'hash-table';
  mode?: 'chaining' | 'probing';
  loadFactor?: number;
  buckets: Array<{ index: number; entries: HashEntry[] }>;
  probeSequence?: number[];
  capacity: number;
}

export interface GraphNodeState {
  id: string;
  label: string;
  x: number;
  y: number;
  distance?: string;
  inDegree?: number;
}

export interface GraphEdgeState {
  id: string;
  from: string;
  to: string;
  weight?: number;
}

export interface GraphDataState {
  kind: 'graph';
  directed: boolean;
  weighted: boolean;
  nodes: GraphNodeState[];
  edges: GraphEdgeState[];
  frontier?: Array<{ id: string; label: string }>;
  order?: string[];
  totalWeight?: number;
}

export interface GridCellPos {
  row: number;
  col: number;
}

export interface GridDataState {
  kind: 'grid';
  rows: number;
  cols: number;
  start: GridCellPos;
  goal: GridCellPos;
  walls: string[];
  costs?: Record<string, string>;
  pathLength?: number;
}

export type DataState =
  | ArrayDataState
  | LinearDataState
  | TreeDataState
  | HashTableDataState
  | GraphDataState
  | GridDataState;

export type StepActionKind =
  | 'init'
  | 'compare'
  | 'swap'
  | 'write'
  | 'pivot'
  | 'sorted'
  | 'found'
  | 'not-found'
  | 'visit'
  | 'insert'
  | 'delete'
  | 'rotate'
  | 'done';

export interface AlgorithmStep {
  index: number;
  data: DataState;
  highlights: Record<string, HighlightRole>;
  pseudocodeLine: number;
  message: string;
  comparisons: number;
  swaps: number;
  action?: StepActionKind;
}

export type AlgorithmCategory =
  | 'sorting'
  | 'searching'
  | 'linear'
  | 'trees-hashing'
  | 'graphs';

export interface ComplexityInfo {
  best: string;
  average: string;
  worst: string;
  space: string;
}

export type OperationSpec =
  | { kind: 'push'; value: number }
  | { kind: 'pop' }
  | { kind: 'peek' }
  | { kind: 'enqueue'; value: number }
  | { kind: 'dequeue' }
  | { kind: 'insert-head'; value: number }
  | { kind: 'insert-tail'; value: number }
  | { kind: 'insert-at'; index: number; value: number }
  | { kind: 'delete-value'; value: number }
  | { kind: 'delete-at'; index: number }
  | { kind: 'search'; value: number }
  | { kind: 'insert'; value: number }
  | { kind: 'extract-min' }
  | { kind: 'traverse'; order: 'inorder' | 'preorder' | 'postorder' | 'levelorder' }
  | { kind: 'insert-word'; word: string }
  | { kind: 'search-word'; word: string }
  | { kind: 'prefix-word'; word: string }
  | { kind: 'delete-word'; word: string }
  | { kind: 'hash-insert'; key: string }
  | { kind: 'hash-search'; key: string }
  | { kind: 'hash-delete'; key: string }
  | { kind: 'union'; a: number; b: number }
  | { kind: 'find'; node: number };

export interface GraphEdgeInput {
  from: string;
  to: string;
  weight: number;
}

export interface GraphInput {
  nodes: string[];
  edges: GraphEdgeInput[];
  startNode: string;
  directed: boolean;
  weighted: boolean;
}

export type AlgorithmInput =
  | { kind: 'array'; values: number[] }
  | { kind: 'array-target'; values: number[]; target: number }
  | {
      kind: 'linear-ops';
      values: number[];
      operation: OperationSpec;
      capacity?: number;
      headIndex?: number;
      tailIndex?: number;
    }
  | { kind: 'tree-ops'; values: (number | string)[]; operation: OperationSpec }
  | { kind: 'hash-ops'; keys: string[]; capacity: number; operation: OperationSpec }
  | { kind: 'graph'; graph: GraphInput }
  | {
      kind: 'grid';
      rows: number;
      cols: number;
      start: GridCellPos;
      goal: GridCellPos;
      walls: string[];
    };

export interface AlgorithmModule {
  id: string;
  name: string;
  category: AlgorithmCategory;
  description: string;
  pseudocode: string[];
  complexity: ComplexityInfo;
  inputKind: AlgorithmInput['kind'];
  generate: (input: AlgorithmInput) => AlgorithmStep[];
  defaultInput: () => AlgorithmInput;
  randomInput: () => AlgorithmInput;
}
