import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { HashTableDataState, HighlightRole } from '../core/types';
import { getRoleColor } from '../core/theme';

interface HashTableStageProps {
  data: HashTableDataState;
  highlights: Record<string, HighlightRole>;
}

export function HashTableStage({ data, highlights }: HashTableStageProps) {
  const modeLabel = data.mode === 'probing' ? 'Open Addressing (Linear Probing)' : 'Separate Chaining';
  const loadLabel =
    data.loadFactor !== undefined ? `α = ${data.loadFactor.toFixed(2)}` : undefined;

  return (
    <div className="hash-stage">
      <div className="hash-meta-bar">
        <span className="hash-mode-badge mono">{modeLabel}</span>
        {loadLabel && <span className="hash-mode-badge mono">{loadLabel}</span>}
        {data.probeSequence && data.probeSequence.length > 0 && (
          <span className="hash-mode-badge mono">
            Probe: [{data.probeSequence.join(' → ')}]
          </span>
        )}
      </div>

      <div className="hash-buckets-list" role="list" aria-label="Hash table buckets">
        {data.buckets.map((bucket) => {
          const bucketRole = highlights[`bucket-${bucket.index}`];
          const inProbe = data.probeSequence?.includes(bucket.index);
          const bucketColor = bucketRole
            ? getRoleColor(bucketRole)
            : inProbe
              ? '#6C8CFF'
              : '#394867';

          return (
            <div key={bucket.index} className="hash-row" role="listitem">
              <div
                className="hash-bucket-idx mono"
                style={{
                  borderColor: bucketColor,
                  backgroundColor: bucketRole ? `${bucketColor}22` : '#101828',
                }}
              >
                [{bucket.index}]
              </div>

              <div className="hash-chain">
                {bucket.entries.length === 0 ? (
                  <span className="hash-empty mono">empty</span>
                ) : (
                  bucket.entries.map((entry, idx) => {
                    const role = highlights[entry.id];
                    const isTombstone = entry.key === '∅ DEL';
                    const color = role
                      ? getRoleColor(role)
                      : isTombstone
                        ? '#70809C'
                        : '#4B5E82';
                    return (
                      <motion.div
                        key={entry.id}
                        layout
                        className="hash-entry-wrap"
                      >
                        {idx > 0 && <ArrowRight size={14} className="hash-arrow" />}
                        <div
                          className={`hash-entry mono ${isTombstone ? 'is-tombstone' : ''}`}
                          style={{
                            borderColor: color,
                            backgroundColor: role ? `${color}24` : '#101828',
                          }}
                        >
                          {entry.key}
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
