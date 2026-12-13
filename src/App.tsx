import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, Share2, StepBack, StepForward } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { ALGORITHMS, getAlgorithmById } from './algorithms/registry';
import type { AlgorithmInput, AlgorithmModule, GridCellPos } from './core/types';
import { decodeShareInput, encodeShareInput } from './core/utils';
import { PLAYBACK_SPEEDS, usePlayer } from './player/usePlayer';
import { TopBar, type AppView } from './components/TopBar';
import { LeftRail } from './components/LeftRail';
import { RightPanel } from './components/RightPanel';
import { StageCanvas } from './components/StageCanvas';
import { InputToolbar } from './components/InputToolbar';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ComparePage } from './components/ComparePage';
import { QuizPage } from './components/QuizPage';
import './App.css';

function parseRoute(pathname: string): { view: AppView; algoId: string } {
  const defaultId = ALGORITHMS[0]?.id ?? 'bubble-sort';
  if (pathname === '/compare') {
    return { view: 'compare', algoId: defaultId };
  }
  if (pathname === '/quiz') {
    return { view: 'quiz', algoId: defaultId };
  }
  const match = pathname.match(/^\/algo\/([^/]+)$/);
  if (match && match[1] && getAlgorithmById(match[1])) {
    return { view: 'studio', algoId: match[1] };
  }
  return { view: 'studio', algoId: defaultId };
}

export function App() {
  const initialRoute = parseRoute(window.location.pathname);
  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [activeAlgoId, setActiveAlgoId] = useState<string>(initialRoute.algoId);
  const [isRailOpen, setIsRailOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const activeAlgorithm = useMemo<AlgorithmModule>(
    () => getAlgorithmById(activeAlgoId) ?? ALGORITHMS[0]!,
    [activeAlgoId],
  );

  const [input, setInput] = useState<AlgorithmInput>(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('input');
    if (shared) {
      const decoded = decodeShareInput<AlgorithmInput>(shared);
      if (decoded && decoded.kind === activeAlgorithm.inputKind) {
        return decoded;
      }
    }
    return activeAlgorithm.defaultInput();
  });

  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute(window.location.pathname);
      setActiveView(next.view);
      if (next.algoId !== activeAlgoId) {
        const algo = getAlgorithmById(next.algoId);
        if (algo) {
          setActiveAlgoId(algo.id);
          setInput(algo.defaultInput());
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activeAlgoId]);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
  }, []);

  const handleSelectAlgorithm = useCallback(
    (algo: AlgorithmModule) => {
      setActiveAlgoId(algo.id);
      setInput(algo.defaultInput());
      setActiveView('studio');
      navigate(`/algo/${algo.id}`);
    },
    [navigate],
  );

  const handleChangeView = useCallback(
    (view: AppView) => {
      setActiveView(view);
      if (view === 'compare') navigate('/compare');
      else if (view === 'quiz') navigate('/quiz');
      else navigate(`/algo/${activeAlgoId}`);
    },
    [activeAlgoId, navigate],
  );

  const steps = useMemo(
    () => activeAlgorithm.generate(input),
    [activeAlgorithm, input],
  );

  const player = usePlayer(steps);
  const currentStep = player.currentStep ?? steps[0];

  const handleRandomize = useCallback(() => {
    setInput(activeAlgorithm.randomInput());
  }, [activeAlgorithm]);

  const handleToggleGridWall = useCallback((cell: GridCellPos) => {
    setInput((prev) => {
      if (prev.kind !== 'grid') return prev;
      const k = `${cell.row},${cell.col}`;
      if (
        (cell.row === prev.start.row && cell.col === prev.start.col) ||
        (cell.row === prev.goal.row && cell.col === prev.goal.col)
      ) {
        return prev;
      }
      const nextWalls = prev.walls.includes(k)
        ? prev.walls.filter((w) => w !== k)
        : [...prev.walls, k];
      return { ...prev, walls: nextWalls };
    });
  }, []);

  const handleShareLink = useCallback(() => {
    const encoded = encodeShareInput(input);
    const url = `${window.location.origin}/algo/${activeAlgoId}${encoded ? `?input=${encoded}` : ''}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url);
    }
    window.history.replaceState(null, '', `/algo/${activeAlgoId}${encoded ? `?input=${encoded}` : ''}`);
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1800);
  }, [activeAlgoId, input]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape' && showShortcuts) {
        setShowShortcuts(false);
        return;
      }

      if (isTyping) return;

      if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        setShowShortcuts((prev) => !prev);
        return;
      }

      if (activeView !== 'studio') return;

      if (e.code === 'Space') {
        e.preventDefault();
        player.replay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        player.stepForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        player.stepBack();
      } else if (e.key === 'Home') {
        e.preventDefault();
        player.reset();
      } else if (e.key === 'End') {
        e.preventDefault();
        player.jumpToEnd();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRandomize();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, player, handleRandomize, showShortcuts]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio-shell">
        <TopBar
          activeView={activeView}
          onChangeView={handleChangeView}
          activeAlgorithmName={activeAlgorithm.name}
          isRailOpen={isRailOpen}
          onToggleRail={() => setIsRailOpen((prev) => !prev)}
          showShortcuts={showShortcuts}
          onToggleShortcuts={() => setShowShortcuts((prev) => !prev)}
        />

        {activeView === 'studio' && (
          <>
            <div className="studio-workspace">
              <LeftRail
                activeId={activeAlgorithm.id}
                onSelect={handleSelectAlgorithm}
                isOpen={isRailOpen}
                onClose={() => setIsRailOpen(false)}
              />

              <main className="center-stage" aria-label="Algorithm visualization stage">
                <div className="stage-controls-bar">
                  <InputToolbar
                    algorithm={activeAlgorithm}
                    currentInput={input}
                    lastStep={steps[steps.length - 1]}
                    onApplyInput={setInput}
                    onRandomize={handleRandomize}
                  />

                  <div className="stage-meta-row">
                    <div className="counters-strip" aria-label="Live step counters">
                      <div className="counter-item">
                        <span className="counter-label">Comp</span>
                        <span className="counter-value mono">
                          {currentStep?.comparisons ?? 0}
                        </span>
                      </div>
                      <div className="counter-item">
                        <span className="counter-label">Writes</span>
                        <span className="counter-value mono">
                          {currentStep?.swaps ?? 0}
                        </span>
                      </div>
                      <div className="counter-item">
                        <span className="counter-label">Step</span>
                        <span className="counter-value mono">
                          {player.currentStepIndex + 1}/{player.totalSteps}
                        </span>
                      </div>
                    </div>

                    <div className="replay-controls" role="group" aria-label="Replay and speed controls">
                      <button
                        type="button"
                        className="studio-btn replay-btn"
                        onClick={player.replay}
                        disabled={player.totalSteps <= 1}
                        title="Replay animation (Space)"
                      >
                        <RotateCcw size={14} />
                        <span>Replay</span>
                      </button>

                      <div className="step-nudges">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={player.stepBack}
                          disabled={player.currentStepIndex === 0}
                          aria-label="Step backward"
                          title="Step backward (Left Arrow)"
                        >
                          <StepBack size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={player.stepForward}
                          disabled={player.currentStepIndex >= Math.max(0, player.totalSteps - 1)}
                          aria-label="Step forward"
                          title="Step forward (Right Arrow)"
                        >
                          <StepForward size={14} />
                        </button>
                      </div>

                      <div className="speed-group" role="group" aria-label="Playback speed">
                        {PLAYBACK_SPEEDS.map((option) => (
                          <button
                            key={option}
                            type="button"
                            className={`speed-btn mono ${player.speed === option ? 'active' : ''}`}
                            onClick={() => player.setSpeed(option)}
                            aria-pressed={player.speed === option}
                          >
                            {option}x
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="icon-btn share-btn"
                        onClick={handleShareLink}
                        aria-label="Copy shareable URL"
                        title="Copy shareable link with current input"
                      >
                        {copiedShare ? <Check size={13} /> : <Share2 size={13} />}
                        <span className="hide-sm">{copiedShare ? 'Copied' : 'Share'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="stage-viewport">
                  <div className="stage-caption-bar">
                    <span className="stage-caption" aria-live="polite">
                      {currentStep?.message ?? 'Ready'}
                    </span>

                    <div className="color-legend" aria-label="State legend">
                      <span className="legend-item">
                        <span className="legend-swatch comparing" />
                        Comparing
                      </span>
                      <span className="legend-item">
                        <span className="legend-swatch swapping" />
                        Swapping
                      </span>
                      <span className="legend-item">
                        <span className="legend-swatch sorted" />
                        Sorted
                      </span>
                      <span className="legend-item">
                        <span className="legend-swatch pivot" />
                        Pivot
                      </span>
                    </div>
                  </div>

                  <div className="stage-canvas-frame">
                    <StageCanvas step={currentStep} onToggleGridWall={handleToggleGridWall} />
                  </div>
                </div>
              </main>

              <RightPanel
                algorithm={activeAlgorithm}
                activeLine={currentStep?.pseudocodeLine ?? 0}
              />
            </div>
          </>
        )}

        {activeView === 'compare' && <ComparePage />}

        {activeView === 'quiz' && (
          <QuizPage
            activeAlgo={activeAlgorithm}
            onSelectAlgo={(algo) => {
              setActiveAlgoId(algo.id);
              setInput(algo.defaultInput());
            }}
            isRailOpen={isRailOpen}
            onCloseRail={() => setIsRailOpen(false)}
          />
        )}

        {showShortcuts && (
          <ShortcutsModal onClose={() => setShowShortcuts(false)} />
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
