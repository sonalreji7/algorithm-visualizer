import { motion } from 'motion/react';
import type { HighlightRole, TreeDataState } from '../core/types';
import { getRoleColor } from '../core/theme';

interface TreeStageProps {
  data: TreeDataState;
  highlights: Record<string, HighlightRole>;
}

export function TreeStage({ data, highlights }: TreeStageProps) {
  const { variant, nodes, edges, arrayMirror, traversalOrder } = data;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="tree-stage">
      {nodes.length === 0 ? (
        <div className="empty-stage">
          <p>Tree is empty. Insert a value to build the tree.</p>
        </div>
      ) : (
        <div className="tree-svg-wrap">
          <svg
            viewBox="0 0 840 420"
            className="tree-svg"
            role="img"
            aria-label={`${variant.toUpperCase()} tree visualization`}
          >
            {edges.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const edgeRole = highlights[edge.id];
              const stroke = edgeRole ? getRoleColor(edgeRole) : '#394867';
              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2;

              return (
                <g key={edge.id}>
                  <motion.line
                    animate={{ x1: from.x, y1: from.y, x2: to.x, y2: to.y }}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    stroke={stroke}
                    strokeWidth={edgeRole ? 2.5 : 2}
                  />
                  {edge.label && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-10"
                        y="-9"
                        width="20"
                        height="18"
                        rx="4"
                        fill="#101828"
                        stroke="#2A354D"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#EEF2F8"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {nodes.map((node) => {
              const role = highlights[node.id];
              const color = role ? getRoleColor(role) : '#475569';
              const isEnd = node.meta === 'END';

              return (
                <motion.g
                  key={node.id}
                  initial={false}
                  animate={{ x: node.x, y: node.y }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                >
                  <circle
                    r={isEnd ? 24 : 22}
                    fill={role ? `${color}2E` : '#101828'}
                    stroke={role ? color : isEnd ? '#34D1A0' : '#4B5E82'}
                    strokeWidth={role || isEnd ? 2.5 : 2}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#EEF2F8"
                    fontSize={String(node.value).length > 3 ? '11' : '13'}
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.value}
                  </text>
                  {node.meta && (
                    <text
                      y={34}
                      textAnchor="middle"
                      fill={isEnd ? '#34D1A0' : '#A6B3C9'}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.meta}
                    </text>
                  )}
                </motion.g>
              );
            })}
          </svg>
        </div>
      )}

      {arrayMirror && arrayMirror.length > 0 && (
        <div className="tree-footer-strip" aria-label="Heap array representation">
          <span className="strip-title mono">Array</span>
          <div className="strip-chips">
            {arrayMirror.map((item, idx) => {
              const role = highlights[item.id];
              return (
                <motion.span
                  key={item.id}
                  layout
                  className="aux-chip mono"
                  style={{
                    borderColor: role ? getRoleColor(role) : '#394867',
                    backgroundColor: role ? `${getRoleColor(role)}22` : '#101828',
                  }}
                >
                  <small className="chip-idx">{idx}:</small> {item.value}
                </motion.span>
              );
            })}
          </div>
        </div>
      )}

      {traversalOrder && traversalOrder.length > 0 && (
        <div className="tree-footer-strip" aria-label="Traversal output">
          <span className="strip-title mono">Output</span>
          <div className="strip-chips">
            {traversalOrder.map((t, idx) => (
              <span key={`${t.id}-${idx}`} className="aux-chip mono sorted-chip">
                {t.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
