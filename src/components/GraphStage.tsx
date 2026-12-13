import type { GraphDataState, HighlightRole } from '../core/types';
import { getRoleColor } from '../core/theme';

interface GraphStageProps {
  data: GraphDataState;
  highlights: Record<string, HighlightRole>;
}

export function GraphStage({ data, highlights }: GraphStageProps) {
  const { directed, weighted, nodes, edges, frontier, order, totalWeight } = data;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  if (nodes.length === 0) {
    return (
      <div className="empty-stage">
        <p>Graph is empty. Enter edges and a start node above or click Random.</p>
      </div>
    );
  }

  return (
    <div className="graph-stage">
      <div className="graph-svg-wrap">
        <svg
          viewBox="0 0 840 400"
          className="graph-svg"
          role="img"
          aria-label="Graph visualization"
        >
          <defs>
            <marker
              id="arrow-default"
              viewBox="0 0 10 10"
              refX="26"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#4B5E82" />
            </marker>
            <marker
              id="arrow-comparing"
              viewBox="0 0 10 10"
              refX="26"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#FFC043" />
            </marker>
            <marker
              id="arrow-path"
              viewBox="0 0 10 10"
              refX="26"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D1A0" />
            </marker>
          </defs>

          {edges.map((edge) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;

            const role = highlights[edge.id];
            const stroke = role ? getRoleColor(role) : '#394867';
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;
            const markerId =
              role === 'path' || role === 'sorted'
                ? 'url(#arrow-path)'
                : role === 'comparing'
                  ? 'url(#arrow-comparing)'
                  : 'url(#arrow-default)';

            return (
              <g key={edge.id}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={stroke}
                  strokeWidth={role ? 3 : 2}
                  markerEnd={directed ? markerId : undefined}
                />
                {weighted && edge.weight !== undefined && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x="-12"
                      y="-10"
                      width="24"
                      height="20"
                      rx="4"
                      fill="#101828"
                      stroke={role ? stroke : '#2A354D'}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#EEF2F8"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {edge.weight}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {nodes.map((node) => {
            const role = highlights[node.id];
            const color = role ? getRoleColor(role) : '#4B5E82';

            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                <circle
                  r={22}
                  fill={role ? `${color}2E` : '#101828'}
                  stroke={color}
                  strokeWidth={role ? 2.5 : 2}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#EEF2F8"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
                {node.distance !== undefined && (
                  <text
                    y={34}
                    textAnchor="middle"
                    fill="#FFC043"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.distance}
                  </text>
                )}
                {node.inDegree !== undefined && (
                  <text
                    y={34}
                    textAnchor="middle"
                    fill="#A6B3C9"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    in:{node.inDegree}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {(frontier || order || totalWeight !== undefined) && (
        <div className="graph-footer">
          {frontier && (
            <div className="tree-footer-strip">
              <span className="strip-title mono">Frontier</span>
              <div className="strip-chips">
                {frontier.length === 0 ? (
                  <span className="hash-empty mono">empty</span>
                ) : (
                  frontier.map((item, idx) => (
                    <span key={`${item.id}-${idx}`} className="aux-chip mono">
                      {item.label}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {order && order.length > 0 && (
            <div className="tree-footer-strip">
              <span className="strip-title mono">Order</span>
              <div className="strip-chips">
                {order.map((label, idx) => (
                  <span key={`${label}-${idx}`} className="aux-chip mono sorted-chip">
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {totalWeight !== undefined && (
            <div className="tree-footer-strip">
              <span className="strip-title mono">MST Weight</span>
              <span className="aux-chip mono sorted-chip">{totalWeight}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
