import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  GridCellPos,
  HighlightRole,
} from '../../core/types';

const PSEUDOCODE = [
  'procedure aStarGrid(grid, start, goal)',
  '  g[start] = 0; f[start] = manhattan(start, goal)',
  '  open = {start}',
  '  while open is not empty do',
  '    cur = node in open with min f[cur]',
  '    if cur == goal then return reconstructPath(cur)',
  '    move cur from open to closed',
  '    for each walkable neighbor nbr of cur do',
  '      tentative = g[cur] + 1',
  '      if tentative < g[nbr]: update g, f = g + h(nbr, goal)',
  '  end while',
  'end procedure',
];

function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

export function generateAStarGridSteps(
  rows: number,
  cols: number,
  start: GridCellPos,
  goal: GridCellPos,
  walls: readonly string[],
): AlgorithmStep[] {
  const safeRows = Math.max(2, Math.min(12, rows));
  const safeCols = Math.max(2, Math.min(16, cols));
  const wallSet = new Set(walls);
  wallSet.delete(keyOf(start.row, start.col));
  wallSet.delete(keyOf(goal.row, goal.col));

  const steps: AlgorithmStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const h = (r: number, c: number) => Math.abs(r - goal.row) + Math.abs(c - goal.col);

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const cameFrom = new Map<string, string>();
  const openSet = new Set<string>();
  const closedSet = new Set<string>();

  const startKey = keyOf(start.row, start.col);
  const goalKey = keyOf(goal.row, goal.col);
  gScore.set(startKey, 0);
  fScore.set(startKey, h(start.row, start.col));
  openSet.add(startKey);

  const buildCosts = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const [k, f] of fScore.entries()) {
      out[k] = String(f);
    }
    return out;
  };

  const pushStep = (
    pseudocodeLine: number,
    message: string,
    extra: Record<string, HighlightRole> = {},
    pathLength?: number,
    action: AlgorithmStep['action'] = 'init',
  ) => {
    const highlights: Record<string, HighlightRole> = {};
    for (const k of closedSet) highlights[k] = 'visited';
    for (const k of openSet) highlights[k] = 'comparing';
    highlights[startKey] = 'pivot';
    highlights[goalKey] = 'found';
    Object.assign(highlights, extra);

    steps.push({
      index: steps.length,
      data: {
        kind: 'grid',
        rows: safeRows,
        cols: safeCols,
        start,
        goal,
        walls: Array.from(wallSet),
        costs: buildCosts(),
        pathLength,
      },
      highlights,
      pseudocodeLine,
      message,
      comparisons,
      swaps,
      action,
    });
  };

  pushStep(
    2,
    `A* initialized on ${safeRows}×${safeCols} grid from (${start.row},${start.col}) to (${goal.row},${goal.col}).`,
  );

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const;

  while (openSet.size > 0) {
    let curKey: string | null = null;
    let bestF = Infinity;
    for (const k of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        curKey = k;
      }
    }
    if (!curKey) break;

    if (curKey === goalKey) {
      const pathHighlights: Record<string, HighlightRole> = {};
      let walk: string | undefined = goalKey;
      let length = 0;
      while (walk) {
        pathHighlights[walk] = 'path';
        walk = cameFrom.get(walk);
        if (walk) length++;
      }
      pushStep(6, `Shortest path found with cost ${length}!`, pathHighlights, length, 'found');
      return steps;
    }

    openSet.delete(curKey);
    closedSet.add(curKey);
    const [crStr, ccStr] = curKey.split(',');
    const cr = Number(crStr);
    const cc = Number(ccStr);

    pushStep(7, `Expand (${cr},${cc}) with f=${bestF}.`, { [curKey]: 'pivot' }, undefined, 'visit');

    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr < 0 || nr >= safeRows || nc < 0 || nc >= safeCols) continue;
      const nbrKey = keyOf(nr, nc);
      if (wallSet.has(nbrKey) || closedSet.has(nbrKey)) continue;

      comparisons++;
      const tentativeG = (gScore.get(curKey) ?? 0) + 1;
      const prevG = gScore.get(nbrKey) ?? Infinity;

      if (!openSet.has(nbrKey) || tentativeG < prevG) {
        cameFrom.set(nbrKey, curKey);
        gScore.set(nbrKey, tentativeG);
        fScore.set(nbrKey, tentativeG + h(nr, nc));
        openSet.add(nbrKey);
        swaps++;
        pushStep(
          10,
          `Update (${nr},${nc}): g=${tentativeG}, h=${h(nr, nc)}, f=${tentativeG + h(nr, nc)}.`,
          { [curKey]: 'pivot', [nbrKey]: 'comparing' },
          undefined,
          'write',
        );
      }
    }
  }

  pushStep(12, 'No path exists between start and goal.', {}, 0, 'not-found');
  return steps;
}

export const aStarGridModule: AlgorithmModule = {
  id: 'astar-grid',
  name: 'A* Grid Pathfinding',
  category: 'graphs',
  description:
    'Heuristic shortest-path search minimizing f(n) = g(n) + h(n) across an interactive 2D obstacle grid.',
  pseudocode: PSEUDOCODE,
  complexity: {
    best: 'O(E)',
    average: 'O(E log V)',
    worst: 'O(b^d)',
    space: 'O(V)',
  },
  inputKind: 'grid',
  generate: (input: AlgorithmInput) => {
    if (input.kind === 'grid') {
      return generateAStarGridSteps(input.rows, input.cols, input.start, input.goal, input.walls);
    }
    return generateAStarGridSteps(8, 12, { row: 3, col: 1 }, { row: 4, col: 10 }, [
      '1,4',
      '2,4',
      '3,4',
      '4,4',
      '5,4',
      '2,8',
      '3,8',
      '4,8',
      '5,8',
      '6,8',
    ]);
  },
  defaultInput: () => ({
    kind: 'grid',
    rows: 8,
    cols: 12,
    start: { row: 3, col: 1 },
    goal: { row: 4, col: 10 },
    walls: ['1,4', '2,4', '3,4', '4,4', '5,4', '2,8', '3,8', '4,8', '5,8', '6,8'],
  }),
  randomInput: () => {
    const walls: string[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 12; c++) {
        if ((r === 3 && c === 1) || (r === 4 && c === 10)) continue;
        if (Math.random() < 0.25) walls.push(`${r},${c}`);
      }
    }
    return {
      kind: 'grid',
      rows: 8,
      cols: 12,
      start: { row: 3, col: 1 },
      goal: { row: 4, col: 10 },
      walls,
    };
  },
};
