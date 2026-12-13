import { ChevronRight } from 'lucide-react';
import { ALGORITHMS, CATEGORIES } from '../algorithms/registry';
import type { AlgorithmModule } from '../core/types';

interface LeftRailProps {
  activeId: string;
  onSelect: (algo: AlgorithmModule) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function LeftRail({ activeId, onSelect, isOpen, onClose }: LeftRailProps) {
  return (
    <>
      {isOpen && (
        <div
          className="rail-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`left-rail ${isOpen ? 'open' : ''}`}
        aria-label="Algorithm selector"
      >
        <div className="rail-header">
          <span className="rail-title">Algorithms</span>
          <span className="rail-count mono">{ALGORITHMS.length}</span>
        </div>

        <div className="rail-scroll">
          {CATEGORIES.map((cat) => {
            const items = ALGORITHMS.filter((a) => a.category === cat.id);
            if (items.length === 0) return null;

            return (
              <section key={cat.id} className="rail-group" aria-label={cat.label}>
                <h2 className="rail-group-title">{cat.label}</h2>
                <ul className="rail-list">
                  {items.map((algo) => {
                    const isActive = algo.id === activeId;
                    return (
                      <li key={algo.id}>
                        <button
                          type="button"
                          className={`rail-item ${isActive ? 'active' : ''}`}
                          onClick={() => {
                            onSelect(algo);
                            onClose();
                          }}
                          aria-current={isActive ? 'true' : undefined}
                        >
                          <span className="rail-item-name">{algo.name}</span>
                          {isActive && <ChevronRight size={14} className="rail-item-arrow" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </aside>
    </>
  );
}
