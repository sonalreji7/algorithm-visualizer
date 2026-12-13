import { Play, RefreshCw } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  getAvailableSortAlgorithms,
  runSortBenchmark,
  type BenchmarkResult,
  type InputDistribution,
} from '../core/benchmark';

const SIZE_PRESETS = [25, 50, 100, 250, 500];
const DISTRIBUTIONS: Array<{ id: InputDistribution; label: string }> = [
  { id: 'random', label: 'Random' },
  { id: 'sorted', label: 'Sorted' },
  { id: 'reversed', label: 'Reversed' },
];

type SortColumn = 'algorithmName' | 'distribution' | 'comparisons' | 'writes' | 'runtimeMs';

export function ComparePage() {
  const availableAlgos = useMemo(() => getAvailableSortAlgorithms(), []);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    availableAlgos.map((a) => a.id),
  );
  const [selectedDists, setSelectedDists] = useState<InputDistribution[]>([
    'random',
    'sorted',
    'reversed',
  ]);
  const [sizeInput, setSizeInput] = useState('100');
  const [activeSize, setActiveSize] = useState(100);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [chartDist, setChartDist] = useState<InputDistribution>('random');
  const [sortCol, setSortCol] = useState<SortColumn>('comparisons');
  const [sortAsc, setSortAsc] = useState(true);

  const [results, setResults] = useState<BenchmarkResult[]>(() =>
    runSortBenchmark(
      availableAlgos.map((a) => a.id),
      ['random', 'sorted', 'reversed'],
      100,
    ),
  );

  const toggleAlgo = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const toggleDist = (dist: InputDistribution) => {
    setSelectedDists((prev) => {
      if (prev.includes(dist)) {
        if (prev.length === 1) return prev;
        const next = prev.filter((d) => d !== dist);
        if (!next.includes(chartDist) && next[0]) setChartDist(next[0]);
        return next;
      }
      return [...prev, dist];
    });
  };

  const executeBenchmark = (nextSize: number) => {
    const validIds = selectedIds.filter((id) =>
      availableAlgos.some((a) => a.id === id),
    );
    const idsToRun = validIds.length > 0 ? validIds : availableAlgos.map((a) => a.id);
    const nextResults = runSortBenchmark(idsToRun, selectedDists, nextSize);
    setResults(nextResults);
    if (!selectedDists.includes(chartDist) && selectedDists[0]) {
      setChartDist(selectedDists[0]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(sizeInput.trim());
    if (!Number.isInteger(parsed) || parsed < 5 || parsed > 1500) {
      setSizeError('Enter an integer size between 5 and 1500.');
      return;
    }
    setSizeError(null);
    setActiveSize(parsed);
    executeBenchmark(parsed);
  };

  const handlePresetSize = (preset: number) => {
    setSizeInput(String(preset));
    setSizeError(null);
    setActiveSize(preset);
    executeBenchmark(preset);
  };

  const chartRows = useMemo(
    () => results.filter((r) => r.distribution === chartDist),
    [results, chartDist],
  );

  const sortedTableRows = useMemo(() => {
    const copy = [...results];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortCol === 'algorithmName' || sortCol === 'distribution') {
        cmp = a[sortCol].localeCompare(b[sortCol]);
      } else {
        cmp = a[sortCol] - b[sortCol];
      }
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [results, sortCol, sortAsc]);

  const handleSortHeader = (col: SortColumn) => {
    if (sortCol === col) {
      setSortAsc((prev) => !prev);
    } else {
      setSortCol(col);
      setSortAsc(true);
    }
  };

  const maxComparisons = Math.max(1, ...chartRows.map((r) => r.comparisons));
  const maxWrites = Math.max(1, ...chartRows.map((r) => r.writes));
  const maxRuntime = Math.max(0.001, ...chartRows.map((r) => r.runtimeMs));

  return (
    <main className="compare-page" aria-label="Sorting benchmark comparison">
      <section className="compare-toolbar">
        <div className="compare-toolbar-row">
          <form className="compare-size-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="compare-size-input" className="input-label">
              Array Size
            </label>
            <input
              id="compare-size-input"
              type="text"
              className={`studio-input mono compact-input ${sizeError ? 'has-error' : ''}`}
              value={sizeInput}
              onChange={(e) => {
                setSizeInput(e.target.value);
                if (sizeError) setSizeError(null);
              }}
              aria-invalid={sizeError ? 'true' : 'false'}
            />
            <div className="preset-group" role="group" aria-label="Size presets">
              {SIZE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`speed-btn mono ${activeSize === preset ? 'active' : ''}`}
                  onClick={() => handlePresetSize(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
            <button type="submit" className="studio-btn">
              <Play size={14} />
              <span>Run Benchmark</span>
            </button>
            <button
              type="button"
              className="studio-btn secondary"
              onClick={() => executeBenchmark(activeSize)}
              title="Re-run benchmark"
            >
              <RefreshCw size={14} />
              <span>Re-run</span>
            </button>
          </form>

          <div className="dist-group" role="group" aria-label="Input distributions">
            <span className="speed-label">Inputs</span>
            {DISTRIBUTIONS.map((dist) => {
              const active = selectedDists.includes(dist.id);
              return (
                <button
                  key={dist.id}
                  type="button"
                  className={`filter-pill ${active ? 'active' : ''}`}
                  onClick={() => toggleDist(dist.id)}
                  aria-pressed={active}
                >
                  {dist.label}
                </button>
              );
            })}
          </div>
        </div>

        {sizeError && (
          <p className="input-error" role="alert">
            {sizeError}
          </p>
        )}

        <div className="algo-filter-row" role="group" aria-label="Sorting algorithms to compare">
          <span className="speed-label">Algorithms</span>
          {availableAlgos.map((algo) => {
            const active = selectedIds.includes(algo.id);
            return (
              <button
                key={algo.id}
                type="button"
                className={`filter-pill ${active ? 'active' : ''}`}
                onClick={() => toggleAlgo(algo.id)}
                aria-pressed={active}
              >
                {algo.name}
              </button>
            );
          })}
        </div>
      </section>

      <div className="compare-content">
        <section className="compare-charts-panel" aria-label="Benchmark charts">
          <div className="panel-section-header">
            <h1 className="panel-heading">
              Metric Charts (n = {activeSize})
            </h1>
            <div className="dist-tabs" role="tablist" aria-label="Chart distribution view">
              {selectedDists.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  role="tab"
                  aria-selected={chartDist === dist}
                  className={`speed-btn ${chartDist === dist ? 'active' : ''}`}
                  onClick={() => setChartDist(dist)}
                >
                  {dist}
                </button>
              ))}
            </div>
          </div>

          <div className="charts-stack">
            <div className="metric-chart-block">
              <div className="metric-chart-title">
                <span className="legend-swatch comparing" />
                <span>Comparisons</span>
              </div>
              <div className="hbar-list">
                {chartRows.map((row) => {
                  const pct = row.comparisons === 0 ? 0 : Math.max(2, (row.comparisons / maxComparisons) * 100);
                  return (
                    <div key={row.algorithmId} className="hbar-row">
                      <span className="hbar-label">{row.algorithmName}</span>
                      <div className="hbar-track">
                        <div
                          className="hbar-fill"
                          style={{ width: `${pct}%`, backgroundColor: '#FFC043' }}
                        />
                      </div>
                      <span className="hbar-val mono">
                        {row.comparisons.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="metric-chart-block">
              <div className="metric-chart-title">
                <span className="legend-swatch swapping" />
                <span>Writes / Swaps</span>
              </div>
              <div className="hbar-list">
                {chartRows.map((row) => {
                  const pct = row.writes === 0 ? 0 : Math.max(2, (row.writes / maxWrites) * 100);
                  return (
                    <div key={row.algorithmId} className="hbar-row">
                      <span className="hbar-label">{row.algorithmName}</span>
                      <div className="hbar-track">
                        <div
                          className="hbar-fill"
                          style={{ width: `${pct}%`, backgroundColor: '#FF5C8A' }}
                        />
                      </div>
                      <span className="hbar-val mono">
                        {row.writes.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="metric-chart-block">
              <div className="metric-chart-title">
                <span className="legend-swatch sorted" />
                <span>Runtime (ms)</span>
              </div>
              <div className="hbar-list">
                {chartRows.map((row) => {
                  const pct = row.runtimeMs === 0 ? 0 : Math.max(2, (row.runtimeMs / maxRuntime) * 100);
                  return (
                    <div key={row.algorithmId} className="hbar-row">
                      <span className="hbar-label">{row.algorithmName}</span>
                      <div className="hbar-track">
                        <div
                          className="hbar-fill"
                          style={{ width: `${pct}%`, backgroundColor: '#34D1A0' }}
                        />
                      </div>
                      <span className="hbar-val mono">{row.runtimeMs.toFixed(3)} ms</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="compare-table-panel" aria-label="Benchmark results table">
          <div className="panel-section-header">
            <h2 className="panel-heading">Results Table</h2>
            <span className="panel-meta mono">{sortedTableRows.length} runs</span>
          </div>

          <div className="table-scroll">
            <table className="results-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" onClick={() => handleSortHeader('algorithmName')}>
                      Algorithm {sortCol === 'algorithmName' ? (sortAsc ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>
                    <button type="button" onClick={() => handleSortHeader('distribution')}>
                      Input {sortCol === 'distribution' ? (sortAsc ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>Size</th>
                  <th>
                    <button type="button" onClick={() => handleSortHeader('comparisons')}>
                      Comparisons {sortCol === 'comparisons' ? (sortAsc ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>
                    <button type="button" onClick={() => handleSortHeader('writes')}>
                      Writes {sortCol === 'writes' ? (sortAsc ? '↑' : '↓') : ''}
                    </button>
                  </th>
                  <th>
                    <button type="button" onClick={() => handleSortHeader('runtimeMs')}>
                      Runtime {sortCol === 'runtimeMs' ? (sortAsc ? '↑' : '↓') : ''}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedTableRows.map((row) => (
                  <tr key={`${row.algorithmId}-${row.distribution}`}>
                    <td>{row.algorithmName}</td>
                    <td className="mono capitalize">{row.distribution}</td>
                    <td className="mono">{row.size}</td>
                    <td className="mono">{row.comparisons.toLocaleString()}</td>
                    <td className="mono">{row.writes.toLocaleString()}</td>
                    <td className="mono">{row.runtimeMs.toFixed(3)} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
