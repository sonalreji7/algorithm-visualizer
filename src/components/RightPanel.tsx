import type { AlgorithmModule } from '../core/types';

interface RightPanelProps {
  algorithm: AlgorithmModule;
  activeLine: number;
}

export function RightPanel({ algorithm, activeLine }: RightPanelProps) {
  return (
    <aside className="right-panel" aria-label="Pseudocode and complexity inspector">
      <div className="panel-section pseudocode-section">
        <div className="panel-section-header">
          <h2 className="panel-heading">Pseudocode</h2>
          <span className="panel-meta mono">
            {activeLine > 0 ? `Line ${activeLine}` : 'Idle'}
          </span>
        </div>

        <ol className="pseudocode-list" aria-label="Algorithm pseudocode">
          {algorithm.pseudocode.map((line, idx) => {
            const lineNum = idx + 1;
            const isActive = lineNum === activeLine;
            return (
              <li
                key={lineNum}
                className={`pseudocode-line ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'step' : undefined}
              >
                <span className="line-num mono" aria-hidden="true">
                  {String(lineNum).padStart(2, '0')}
                </span>
                <code className="line-code mono">{line}</code>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="panel-section complexity-section">
        <div className="panel-section-header">
          <h2 className="panel-heading">Complexity</h2>
        </div>

        <dl className="complexity-table">
          <div className="complexity-row">
            <dt>Best Time</dt>
            <dd className="mono">{algorithm.complexity.best}</dd>
          </div>
          <div className="complexity-row">
            <dt>Average Time</dt>
            <dd className="mono">{algorithm.complexity.average}</dd>
          </div>
          <div className="complexity-row">
            <dt>Worst Time</dt>
            <dd className="mono">{algorithm.complexity.worst}</dd>
          </div>
          <div className="complexity-row">
            <dt>Space</dt>
            <dd className="mono">{algorithm.complexity.space}</dd>
          </div>
        </dl>

        <p className="algo-description">{algorithm.description}</p>
      </div>
    </aside>
  );
}
