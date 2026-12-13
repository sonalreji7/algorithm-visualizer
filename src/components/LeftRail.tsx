import { ChevronRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALGORITHMS, CATEGORIES } from '../algorithms/registry';
import type { AlgorithmModule } from '../core/types';

interface LeftRailProps {
  activeId: string;
  onSelect: (algo: AlgorithmModule) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function LeftRail({ activeId, onSelect, isOpen, onClose }: LeftRailProps) {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();

  const filteredAlgorithms = useMemo(() => {
    if (!normalizedQuery) return ALGORITHMS;
    return ALGORITHMS.filter(
      (a) =>
        a.name.toLowerCase().includes(normalizedQuery) ||
        a.category.toLowerCase().includes(normalizedQuery) ||
        a.description.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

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
          <span className="rail-count mono">{filteredAlgorithms.length}</span>
        </div>

        <div className="rail-search-wrap">
          <Search size={13} className="rail-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="rail-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter algorithms..."
            aria-label="Filter algorithms"
          />
          {query && (
            <button
              type="button"
              className="rail-search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
            >
              <X size={12} />
            </button>
          )}
        </div>

        <div className="rail-scroll">
          {filteredAlgorithms.length === 0 ? (
            <p className="rail-empty">No matching algorithms.</p>
          ) : (
            CATEGORIES.map((cat) => {
              const items = filteredAlgorithms.filter((a) => a.category === cat.id);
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
            })
          )}
        </div>
      </aside>
    </>
  );
}
