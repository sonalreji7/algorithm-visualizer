import {
  Download,
  Play,
  RefreshCw,
  RotateCcw,
  Swords,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  SCALING_SIZES,
  generateDistributionArray,
  getAvailableSortAlgorithms,
  resultsToCsv,
  runScalingBenchmark,
  runSortBenchmark,
  type BenchmarkResult,
  type InputDistribution,
  type ScalingSeries,
} from '../core/benchmark';
import type { ArrayDataState } from '../core/types';
import { ArrayStage } from './ArrayStage';

const SIZE_PRESETS = [25, 50, 100, 250, 500, 1000];
const DISTRIBUTIONS: Array<{ id: InputDistribution; label: string }> = [
  { id: 'random', label: 'Random' },
  { id: 'sorted', label: 'Sorted' },
  { id: 'reversed', label: 'Reversed' },
];

const SERIES_COLORS = [
  '#6C8CFF',
  '#FFC043',
  '#34D1A0',
  '#FF5C8A',
  '#38BDF8',
  '#C084FC',
  '#FB923C',
  '#94A3B8',
];

type SortColumn = 'algorithmName' | 'distribution' | 'comparisons' | 'writes' | 'runtimeMs';
type CompareTab = 'bars' | 'scaling' | 'duel';

export function ComparePage() {
  const availableAlgos = useMemo(() => getAvailableSortAlgorithms(), []);
  const [compareTab, setCompareTab] = useState<CompareTab>('bars');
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
  const [isComputing, setIsComputing] = useState(false);

  const [results, setResults] = useState<BenchmarkResult[]>(() =>
    runSortBenchmark(
      availableAlgos.map((a) => a.id),
      ['random', 'sorted', 'reversed'],
      100,
    ),
  );
  const [scalingSeries, setScalingSeries] = useState<ScalingSeries[]>(() =>
    runScalingBenchmark(
      availableAlgos.map((a) => a.id),
      'random',
      [...SCALING_SIZES],
    ),
  );
  const [scalingMetric, setScalingMetric] = useState<'comparisons' | 'runtimeMs'>('comparisons');

  // Duel state
  const [leftAlgoId, setLeftAlgoId] = useState('quick-sort');
  const [rightAlgoId, setRightAlgoId] = useState('bubble-sort');
  const [duelDist, setDuelDist] = useState<InputDistribution>('random');
  const [duelInput, setDuelInput] = useState<number[]>(() =>
    generateDistributionArray('random', 14),
  );
  const [duelStepIdx, setDuelStepIdx] = useState(0);
  const [duelPlaying, setDuelPlaying] = useState(true);

  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (typeof Worker === 'undefined') return;
    try {
      const worker = new Worker(
        new URL('../core/benchmarkWorker.ts', import.meta.url),
        { type: 'module' },
      );
      workerRef.current = worker;
      worker.onmessage = (event: MessageEvent<{
        id: number;
        type: 'single' | 'scaling';
        results?: BenchmarkResult[];
        series?: ScalingSeries[];
      }>) => {
        if (event.data.id !== requestIdRef.current) return;
        setIsComputing(false);
        if (event.data.type === 'single' && event.data.results) {
          setResults(event.data.results);
        } else if (event.data.type === 'scaling' && event.data.series) {
          setScalingSeries(event.data.series);
        }
      };
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      workerRef.current = null;
      return;
    }
  }, []);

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

    if (workerRef.current) {
      requestIdRef.current += 1;
      setIsComputing(true);
      workerRef.current.postMessage({
        id: requestIdRef.current,
        type: 'single',
        algorithmIds: idsToRun,
        distributions: selectedDists,
        size: nextSize,
      });
    } else {
      setResults(runSortBenchmark(idsToRun, selectedDists, nextSize));
    }

    if (!selectedDists.includes(chartDist) && selectedDists[0]) {
      setChartDist(selectedDists[0]);
    }
  };

  const executeScaling = (dist: InputDistribution) => {
    const validIds = selectedIds.filter((id) =>
      availableAlgos.some((a) => a.id === id),
    );
    const idsToRun = validIds.length > 0 ? validIds : availableAlgos.map((a) => a.id);

    if (workerRef.current) {
      requestIdRef.current += 1;
      setIsComputing(true);
      workerRef.current.postMessage({
        id: requestIdRef.current,
        type: 'scaling',
        algorithmIds: idsToRun,
        distribution: dist,
        sizes: [...SCALING_SIZES],
      });
    } else {
      setScalingSeries(runScalingBenchmark(idsToRun, dist, [...SCALING_SIZES]));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(sizeInput.trim());
    if (!Number.isInteger(parsed) || parsed < 5 || parsed > 3000) {
      setSizeError('Enter an integer size between 5 and 3000.');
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

  const handleExportCsv = () => {
    const csv = resultsToCsv(results);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `benchmark-n${activeSize}.csv`;
    link.click();
    URL.revokeObjectURL(url);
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

  // Live Duel computations
  const leftAlgo = availableAlgos.find((a) => a.id === leftAlgoId) ?? availableAlgos[0]!;
  const rightAlgo = availableAlgos.find((a) => a.id === rightAlgoId) ?? availableAlgos[1] ?? availableAlgos[0]!;
  const leftSteps = useMemo(
    () => leftAlgo.generate({ kind: 'array', values: duelInput }),
    [leftAlgo, duelInput],
  );
  const rightSteps = useMemo(
    () => rightAlgo.generate({ kind: 'array', values: duelInput }),
    [rightAlgo, duelInput],
  );
  const maxDuelSteps = Math.max(leftSteps.length, rightSteps.length, 1);

  useEffect(() => {
    if (compareTab !== 'duel' || !duelPlaying) return;
    if (duelStepIdx >= maxDuelSteps - 1) {
      setDuelPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setDuelStepIdx((prev) => Math.min(maxDuelSteps - 1, prev + 1));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [compareTab, duelPlaying, duelStepIdx, maxDuelSteps]);

  const startDuel = (dist: InputDistribution = duelDist) => {
    setDuelDist(dist);
    setDuelInput(generateDistributionArray(dist, 14));
    setDuelStepIdx(0);
    setDuelPlaying(true);
  };

  const leftCurrentStep =
    leftSteps[Math.min(duelStepIdx, Math.max(0, leftSteps.length - 1))];
  const rightCurrentStep =
    rightSteps[Math.min(duelStepIdx, Math.max(0, rightSteps.length - 1))];

  const maxComparisons = Math.max(1, ...chartRows.map((r) => r.comparisons));
  const maxWrites = Math.max(1, ...chartRows.map((r) => r.writes));
  const maxRuntime = Math.max(0.001, ...chartRows.map((r) => r.runtimeMs));

  const maxScalingVal = useMemo(() => {
    let m = scalingMetric === 'comparisons' ? 1 : 0.01;
    for (const s of scalingSeries) {
      for (const pt of s.points) {
        m = Math.max(m, pt[scalingMetric]);
      }
    }
    return m;
  }, [scalingSeries, scalingMetric]);

  return (
    <main className="compare-page" aria-label="Sorting benchmark comparison">
      <section className="compare-toolbar">
        <div className="compare-mode-bar">
          <div className="dist-tabs" role="tablist" aria-label="Comparison view mode">
            <button
              type="button"
              role="tab"
              aria-selected={compareTab === 'bars'}
              className={`speed-btn ${compareTab === 'bars' ? 'active' : ''}`}
              onClick={() => setCompareTab('bars')}
            >
              Metric Bars
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={compareTab === 'scaling'}
              className={`speed-btn ${compareTab === 'scaling' ? 'active' : ''}`}
              onClick={() => {
                setCompareTab('scaling');
                executeScaling(chartDist);
              }}
            >
              <TrendingUp size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              Scaling Curves
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={compareTab === 'duel'}
              className={`speed-btn ${compareTab === 'duel' ? 'active' : ''}`}
              onClick={() => {
                setCompareTab('duel');
                setDuelStepIdx(0);
                setDuelPlaying(true);
              }}
            >
              <Swords size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              Live Duel
            </button>
          </div>

          {compareTab === 'bars' && (
            <button
              type="button"
              className="studio-btn secondary"
              onClick={handleExportCsv}
              title="Export benchmark results to CSV"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {compareTab !== 'duel' && (
          <>
            <div className="compare-toolbar-row">
              {compareTab === 'bars' ? (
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
                  <button type="submit" className="studio-btn" disabled={isComputing}>
                    <Play size={14} />
                    <span>{isComputing ? 'Running...' : 'Run Benchmark'}</span>
                  </button>
                  <button
                    type="button"
                    className="studio-btn secondary"
                    onClick={() => executeBenchmark(activeSize)}
                    disabled={isComputing}
                    title="Re-run benchmark"
                  >
                    <RefreshCw size={14} />
                    <span>Re-run</span>
                  </button>
                </form>
              ) : (
                <div className="compare-size-form">
                  <span className="input-label">Sizes: 20, 50, 100, 200, 400</span>
                  <button
                    type="button"
                    className="studio-btn"
                    disabled={isComputing}
                    onClick={() => executeScaling(chartDist)}
                  >
                    <Play size={14} />
                    <span>{isComputing ? 'Running...' : 'Run Scaling'}</span>
                  </button>
                </div>
              )}

              <div className="dist-group" role="group" aria-label="Input distributions">
                <span className="speed-label">Inputs</span>
                {DISTRIBUTIONS.map((dist) => {
                  const active =
                    compareTab === 'scaling'
                      ? chartDist === dist.id
                      : selectedDists.includes(dist.id);
                  return (
                    <button
                      key={dist.id}
                      type="button"
                      className={`filter-pill ${active ? 'active' : ''}`}
                      onClick={() => {
                        if (compareTab === 'scaling') {
                          setChartDist(dist.id);
                          executeScaling(dist.id);
                        } else {
                          toggleDist(dist.id);
                        }
                      }}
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
          </>
        )}
      </section>

      {compareTab === 'bars' && (
        <div className="compare-content">
          <section className="compare-charts-panel" aria-label="Benchmark charts">
            <div className="panel-section-header">
              <h1 className="panel-heading">Metric Charts (n = {activeSize})</h1>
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
                    const pct =
                      row.comparisons === 0
                        ? 0
                        : Math.max(2, (row.comparisons / maxComparisons) * 100);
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
                    const pct =
                      row.writes === 0 ? 0 : Math.max(2, (row.writes / maxWrites) * 100);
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
                    const pct =
                      row.runtimeMs === 0
                        ? 0
                        : Math.max(2, (row.runtimeMs / maxRuntime) * 100);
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
      )}

      {compareTab === 'scaling' && (
        <div className="scaling-wrap">
          <section className="compare-charts-panel" aria-label="Multi-size scaling curves">
            <div className="panel-section-header">
              <h1 className="panel-heading">
                Growth Scaling ({chartDist} input, n = 20..400)
              </h1>
              <div className="dist-tabs" role="group" aria-label="Scaling metric">
                <button
                  type="button"
                  className={`speed-btn ${scalingMetric === 'comparisons' ? 'active' : ''}`}
                  onClick={() => setScalingMetric('comparisons')}
                >
                  Comparisons
                </button>
                <button
                  type="button"
                  className={`speed-btn ${scalingMetric === 'runtimeMs' ? 'active' : ''}`}
                  onClick={() => setScalingMetric('runtimeMs')}
                >
                  Runtime (ms)
                </button>
              </div>
            </div>

            <div className="scaling-chart-box">
              <svg
                viewBox="0 0 720 320"
                className="scaling-svg"
                role="img"
                aria-label="Algorithm scaling line chart"
              >
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = 270 - frac * 230;
                  return (
                    <g key={frac}>
                      <line
                        x1={64}
                        y1={y}
                        x2={690}
                        y2={y}
                        stroke="#2A354D"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={56}
                        y={y + 4}
                        textAnchor="end"
                        fill="#70809C"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {scalingMetric === 'comparisons'
                          ? Math.round(maxScalingVal * frac).toLocaleString()
                          : (maxScalingVal * frac).toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                <line x1={64} y1={270} x2={690} y2={270} stroke="#394867" />
                <line x1={64} y1={40} x2={64} y2={270} stroke="#394867" />

                {SCALING_SIZES.map((sz, idx) => {
                  const x = 64 + (idx / (SCALING_SIZES.length - 1)) * (690 - 64);
                  return (
                    <text
                      key={sz}
                      x={x}
                      y={292}
                      textAnchor="middle"
                      fill="#A6B3C9"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      n={sz}
                    </text>
                  );
                })}

                {scalingSeries.map((series, sIdx) => {
                  const color = SERIES_COLORS[sIdx % SERIES_COLORS.length]!;
                  const coords = series.points.map((pt, idx) => {
                    const x = 64 + (idx / Math.max(1, SCALING_SIZES.length - 1)) * (690 - 64);
                    const y = 270 - (pt[scalingMetric] / maxScalingVal) * 230;
                    return { x, y, val: pt[scalingMetric] };
                  });
                  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

                  return (
                    <g key={series.algorithmId}>
                      <polyline
                        fill="none"
                        stroke={color}
                        strokeWidth={2.5}
                        points={polyline}
                      />
                      {coords.map((c, cIdx) => (
                        <circle key={cIdx} cx={c.x} cy={c.y} r={3.5} fill={color} />
                      ))}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="scaling-legend">
              {scalingSeries.map((series, sIdx) => (
                <span key={series.algorithmId} className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ backgroundColor: SERIES_COLORS[sIdx % SERIES_COLORS.length] }}
                  />
                  {series.algorithmName}
                </span>
              ))}
            </div>
          </section>
        </div>
      )}

      {compareTab === 'duel' && (
        <div className="duel-wrap">
          <div className="compare-charts-panel">
            <div className="duel-controls-row">
              <div className="duel-pickers">
                <label className="input-label">
                  Left
                  <select
                    className="studio-select"
                    value={leftAlgoId}
                    onChange={(e) => {
                      setLeftAlgoId(e.target.value);
                      setDuelStepIdx(0);
                      setDuelPlaying(true);
                    }}
                    aria-label="Left duel algorithm"
                  >
                    {availableAlgos.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="input-label">
                  Right
                  <select
                    className="studio-select"
                    value={rightAlgoId}
                    onChange={(e) => {
                      setRightAlgoId(e.target.value);
                      setDuelStepIdx(0);
                      setDuelPlaying(true);
                    }}
                    aria-label="Right duel algorithm"
                  >
                    {availableAlgos.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="duel-actions">
                {DISTRIBUTIONS.map((dist) => (
                  <button
                    key={dist.id}
                    type="button"
                    className={`filter-pill ${duelDist === dist.id ? 'active' : ''}`}
                    onClick={() => startDuel(dist.id)}
                  >
                    {dist.label}
                  </button>
                ))}
                <button
                  type="button"
                  className="studio-btn"
                  onClick={() => {
                    setDuelStepIdx(0);
                    setDuelPlaying(true);
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Replay Duel</span>
                </button>
              </div>
            </div>

            <div className="duel-grid">
              <div className="duel-card">
                <div className="duel-card-head">
                  <h2 className="panel-heading">{leftAlgo.name}</h2>
                  <span className="panel-meta mono">
                    Comp: {leftCurrentStep?.comparisons ?? 0} · Writes:{' '}
                    {leftCurrentStep?.swaps ?? 0} · Steps: {leftSteps.length}
                  </span>
                </div>
                <div className="duel-stage-box">
                  {leftCurrentStep?.data.kind === 'array' && (
                    <ArrayStage
                      data={leftCurrentStep.data as ArrayDataState}
                      highlights={leftCurrentStep.highlights}
                    />
                  )}
                </div>
              </div>

              <div className="duel-card">
                <div className="duel-card-head">
                  <h2 className="panel-heading">{rightAlgo.name}</h2>
                  <span className="panel-meta mono">
                    Comp: {rightCurrentStep?.comparisons ?? 0} · Writes:{' '}
                    {rightCurrentStep?.swaps ?? 0} · Steps: {rightSteps.length}
                  </span>
                </div>
                <div className="duel-stage-box">
                  {rightCurrentStep?.data.kind === 'array' && (
                    <ArrayStage
                      data={rightCurrentStep.data as ArrayDataState}
                      highlights={rightCurrentStep.highlights}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
