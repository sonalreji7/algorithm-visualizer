import { ArrowLeftRight, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { HighlightRole, LinearDataState } from '../core/types';
import { getRoleColor } from '../core/theme';

interface LinearStageProps {
  data: LinearDataState;
  highlights: Record<string, HighlightRole>;
}

export function LinearStage({ data, highlights }: LinearStageProps) {
  const { variant, items, slots, capacity = 8, headIndex = 0, tailIndex = 0, pointers = [] } = data;

  if (variant === 'stack') {
    const topDown = [...items].reverse();
    return (
      <div className="linear-stage stack-mode">
        <div className="stack-frame" role="list" aria-label="Stack elements">
          {topDown.length === 0 ? (
            <div className="linear-empty mono">EMPTY STACK</div>
          ) : (
            topDown.map((item, revIdx) => {
              const actualIdx = items.length - 1 - revIdx;
              const role = highlights[item.id];
              const isTop = actualIdx === items.length - 1;
              return (
                <motion.div
                  key={item.id}
                  layout
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="stack-cell"
                  style={{
                    borderColor: role ? getRoleColor(role) : '#394867',
                    backgroundColor: role ? `${getRoleColor(role)}22` : '#101828',
                  }}
                  role="listitem"
                >
                  <span className="cell-index mono">[{actualIdx}]</span>
                  <span className="cell-val mono">{item.value}</span>
                  <span className="cell-tag mono">
                    {isTop ? 'TOP' : ''}
                  </span>
                </motion.div>
              );
            })
          )}
        </div>
        <div className="stack-base mono">STACK BASE</div>
      </div>
    );
  }

  if (variant === 'circular-queue') {
    const ringSlots = slots ?? Array.from({ length: capacity }, (_, i) => items[i] ?? null);
    const radius = 128;
    const cx = 180;
    const cy = 165;

    return (
      <div className="linear-stage circular-mode">
        <div className="circular-ring-wrap">
          <svg
            viewBox="0 0 360 330"
            className="circular-svg"
            aria-label="Circular queue ring buffer"
          >
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke="#2A354D"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <text
              x={cx}
              y={cy - 6}
              textAnchor="middle"
              fill="#A6B3C9"
              fontSize="12"
              fontFamily="JetBrains Mono, monospace"
            >
              {items.length} / {capacity}
            </text>
            <text
              x={cx}
              y={cy + 14}
              textAnchor="middle"
              fill="#70809C"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              F={headIndex} R={tailIndex}
            </text>
          </svg>

          {ringSlots.map((slotItem, idx) => {
            const angle = (idx / capacity) * Math.PI * 2 - Math.PI / 2;
            const leftPct = ((cx + radius * Math.cos(angle)) / 360) * 100;
            const topPct = ((cy + radius * Math.sin(angle)) / 330) * 100;
            const role = slotItem ? highlights[slotItem.id] : undefined;
            const slotPointers = pointers.filter((p) => p.index === idx);

            return (
              <div
                key={`slot-${idx}`}
                className="ring-slot"
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  borderColor: role ? getRoleColor(role) : slotItem ? '#394867' : '#2A354D',
                  backgroundColor: role
                    ? `${getRoleColor(role)}28`
                    : slotItem
                      ? '#101828'
                      : '#0D1422',
                }}
              >
                <span className="ring-slot-idx mono">{idx}</span>
                <span className="ring-slot-val mono">
                  {slotItem ? slotItem.value : '—'}
                </span>
                {slotPointers.length > 0 && (
                  <span
                    className="ring-slot-ptr mono"
                    style={{ color: getRoleColor(slotPointers[0]?.role) }}
                  >
                    {slotPointers.map((p) => p.label).join('/')}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const isList = variant === 'singly-list' || variant === 'doubly-list';

  return (
    <div className="linear-stage horizontal-mode">
      <div className="linear-lane" role="list" aria-label="Linear structure nodes">
        {variant === 'doubly-list' && (
          <div className="null-cap mono">
            <span>NULL</span>
            <ArrowLeftRight size={14} />
          </div>
        )}

        {items.length === 0 ? (
          <div className="linear-empty mono">EMPTY</div>
        ) : (
          items.map((item, idx) => {
            const role = highlights[item.id];
            const itemPointers = pointers.filter((p) => p.index === idx);
            return (
              <motion.div
                key={item.id}
                layout
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="linear-node-group"
                role="listitem"
              >
                <div className="node-box-wrap">
                  <div
                    className={`linear-node-box ${isList ? 'linked-node' : ''}`}
                    style={{
                      borderColor: role ? getRoleColor(role) : '#394867',
                      backgroundColor: role ? `${getRoleColor(role)}24` : '#101828',
                    }}
                  >
                    {variant === 'doubly-list' && (
                      <span className="node-port mono">prev</span>
                    )}
                    <div className="node-main">
                      <span className="node-idx mono">#{idx}</span>
                      <span className="node-val mono">{item.value}</span>
                    </div>
                    {isList && <span className="node-port mono">next</span>}
                  </div>

                  <div className="pointer-slot">
                    {itemPointers.map((ptr, pIdx) => (
                      <span
                        key={`${ptr.label}-${pIdx}`}
                        className="pointer-badge mono"
                        style={{
                          borderColor: getRoleColor(ptr.role),
                          color: getRoleColor(ptr.role),
                        }}
                      >
                        {ptr.label}
                      </span>
                    ))}
                  </div>
                </div>

                {idx < items.length - 1 && (
                  <span className="node-connector" aria-hidden="true">
                    {variant === 'doubly-list' ? (
                      <ArrowLeftRight size={16} />
                    ) : (
                      <ArrowRight size={16} />
                    )}
                  </span>
                )}
              </motion.div>
            );
          })
        )}

        {isList && items.length > 0 && (
          <div className="null-cap mono">
            <ArrowRight size={14} />
            <span>NULL</span>
          </div>
        )}
      </div>
    </div>
  );
}
