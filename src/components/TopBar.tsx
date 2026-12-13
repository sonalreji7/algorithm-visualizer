import { BarChart3, HelpCircle, Menu, PlaySquare, X } from 'lucide-react';

export type AppView = 'studio' | 'compare' | 'quiz';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  activeAlgorithmName: string;
  isRailOpen: boolean;
  onToggleRail: () => void;
  showShortcuts: boolean;
  onToggleShortcuts: () => void;
}

export function TopBar({
  activeView,
  onChangeView,
  activeAlgorithmName,
  isRailOpen,
  onToggleRail,
  showShortcuts,
  onToggleShortcuts,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-only"
          onClick={onToggleRail}
          aria-label={isRailOpen ? 'Close algorithm menu' : 'Open algorithm menu'}
          aria-expanded={isRailOpen}
        >
          {isRailOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <div className="brand">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2" y="10" width="3" height="8" rx="1" fill="#6C8CFF" />
            <rect x="7" y="5" width="3" height="13" rx="1" fill="#FFC043" />
            <rect x="12" y="8" width="3" height="10" rx="1" fill="#FF5C8A" />
            <rect x="17" y="2" width="2" height="16" rx="1" fill="#34D1A0" />
          </svg>
          <span className="brand-name">Algorithm Visualizer</span>
        </div>

        <span className="topbar-divider" aria-hidden="true">/</span>
        <span className="topbar-context">
          {activeView === 'studio'
            ? activeAlgorithmName
            : activeView === 'compare'
              ? 'Sorting Benchmark'
              : 'Predict Next Step'}
        </span>
      </div>

      <nav className="topbar-nav" aria-label="Workspace modes">
        <button
          type="button"
          className={`mode-tab ${activeView === 'studio' ? 'active' : ''}`}
          onClick={() => onChangeView('studio')}
          aria-current={activeView === 'studio' ? 'page' : undefined}
        >
          <PlaySquare size={15} />
          <span>Studio</span>
        </button>
        <button
          type="button"
          className={`mode-tab ${activeView === 'compare' ? 'active' : ''}`}
          onClick={() => onChangeView('compare')}
          aria-current={activeView === 'compare' ? 'page' : undefined}
        >
          <BarChart3 size={15} />
          <span>Compare</span>
        </button>
        <button
          type="button"
          className={`mode-tab ${activeView === 'quiz' ? 'active' : ''}`}
          onClick={() => onChangeView('quiz')}
          aria-current={activeView === 'quiz' ? 'page' : undefined}
        >
          <HelpCircle size={15} />
          <span>Quiz</span>
        </button>
      </nav>

      <div className="topbar-right">
        <button
          type="button"
          className={`shortcut-toggle ${showShortcuts ? 'active' : ''}`}
          onClick={onToggleShortcuts}
          aria-expanded={showShortcuts}
          title="Keyboard shortcuts (?)"
        >
          <span className="mono">?</span>
          <span className="hide-sm">Keys</span>
        </button>
      </div>
    </header>
  );
}
