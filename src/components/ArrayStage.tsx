import { motion } from 'motion/react';
import type { ArrayDataState, HighlightRole } from '../core/types';
import { getRoleColor } from '../core/theme';

interface ArrayStageProps {
  data: ArrayDataState;
  highlights: Record<string, HighlightRole>;
}

export function ArrayStage({ data, highlights }: ArrayStageProps) {
  const { items, pointers = [], range, auxBuckets, target } = data;

  if (items.length === 0) {
    return (
      <div className="empty-stage">
        <p>Array is empty. Enter values above or click Random to generate data.</p>
      </div>
    );
  }

  const maxAbs = Math.max(
    1,
    ...items.map((item) => Math.abs(item.value)),
  );
  const compact = items.length > 18;

  return (
    <div className="array-stage">
      {target !== undefined && (
        <div className="target-banner mono">
          Target: <strong>{target}</strong>
        </div>
      )}

      <div className="bars-container" role="list" aria-label="Array elements">
        {items.map((item, idx) => {
          const role = highlights[item.id];
          const fill = getRoleColor(role);
          const heightPct = Math.max(10, Math.round((Math.abs(item.value) / maxAbs) * 86));
          const isInRange =
            range === undefined || (idx >= range[0] && idx <= range[1]);
          const itemPointers = pointers.filter((p) => p.index === idx);

          return (
            <motion.div
              key={item.id}
              layout
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={`bar-column ${!isInRange ? 'dimmed' : ''}`}
              role="listitem"
              aria-label={`Index ${idx}, value ${item.value}${role ? `, ${role}` : ''}`}
            >
              <div className="bar-track">
                <span className={`bar-value mono ${compact ? 'compact' : ''}`}>
                  {item.value}
                </span>
                <motion.div
                  layout
                  className="bar-rect"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: fill,
                  }}
                />
              </div>

              <span className="bar-index mono">{idx}</span>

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
            </motion.div>
          );
        })}
      </div>

      {auxBuckets && auxBuckets.length > 0 && (
        <div className="aux-buckets" aria-label="Auxiliary buckets">
          {auxBuckets.map((bucket) => (
            <div key={bucket.label} className="aux-bucket">
              <div className="aux-bucket-label mono">{bucket.label}</div>
              <div className="aux-bucket-items">
                {bucket.items.map((item) => {
                  const role = highlights[item.id];
                  return (
                    <motion.span
                      key={item.id}
                      layout
                      className="aux-chip mono"
                      style={{
                        borderColor: role ? getRoleColor(role) : '#394867',
                        color: role ? getRoleColor(role) : '#EEF2F8',
                      }}
                    >
                      {item.value}
                    </motion.span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
