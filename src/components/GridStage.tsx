import type { GridCellPos, GridDataState, HighlightRole } from '../core/types';
import { getRoleColor } from '../core/theme';

interface GridStageProps {
  data: GridDataState;
  highlights: Record<string, HighlightRole>;
  onToggleWall?: (cell: GridCellPos) => void;
}

export function GridStage({ data, highlights, onToggleWall }: GridStageProps) {
  const { rows, cols, start, goal, walls, costs = {}, pathLength } = data;
  const wallSet = new Set(walls);

  return (
    <div className="grid-stage">
      <div className="grid-meta-row">
        <span className="grid-hint mono">
          {onToggleWall
            ? 'Click any open cell to toggle an obstacle wall'
            : 'Manhattan heuristic f = g + h'}
        </span>
        {pathLength !== undefined && pathLength > 0 && (
          <span className="aux-chip mono sorted-chip">Path cost: {pathLength}</span>
        )}
      </div>

      <div
        className="astar-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(24px, 1fr))`,
        }}
        role="grid"
        aria-label="A* pathfinding grid"
      >
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => {
            const key = `${r},${c}`;
            const isStart = r === start.row && c === start.col;
            const isGoal = r === goal.row && c === goal.col;
            const isWall = wallSet.has(key);
            const role = highlights[key];
            const color = role ? getRoleColor(role) : undefined;
            const fVal = costs[key];

            return (
              <button
                key={key}
                type="button"
                className={`grid-cell mono ${isWall ? 'is-wall' : ''} ${isStart ? 'is-start' : ''} ${isGoal ? 'is-goal' : ''}`}
                disabled={!onToggleWall || isStart || isGoal}
                onClick={() => onToggleWall?.({ row: r, col: c })}
                style={
                  !isWall && color
                    ? {
                        borderColor: color,
                        backgroundColor: `${color}2C`,
                      }
                    : undefined
                }
                aria-label={`Row ${r} Col ${c}${isStart ? ' Start' : ''}${isGoal ? ' Goal' : ''}${isWall ? ' Wall' : ''}`}
              >
                {isStart ? 'S' : isGoal ? 'G' : isWall ? '' : fVal ?? ''}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
