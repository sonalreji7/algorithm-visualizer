import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { HashTableDataState, HighlightRole } from '../core/types';
import { getRoleColor } from '../core/theme';

interface HashTableStageProps {
  data: HashTableDataState;
  highlights: Record<string, HighlightRole>;
}

export function HashTableStage({ data, highlights }: HashTableStageProps) {
  return (
    <div className="hash-stage" role="list" aria-label="Hash table buckets">
      {data.buckets.map((bucket) => {
        const bucketRole = highlights[`bucket-${bucket.index}`];
        const bucketColor = bucketRole ? getRoleColor(bucketRole) : '#394867';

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
                  const color = role ? getRoleColor(role) : '#4B5E82';
                  return (
                    <motion.div
                      key={entry.id}
                      layout
                      className="hash-entry-wrap"
                    >
                      {idx > 0 && <ArrowRight size={14} className="hash-arrow" />}
                      <div
                        className="hash-entry mono"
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
  );
}
