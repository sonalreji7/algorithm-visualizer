import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALGORITHMS } from '../algorithms/registry';
import { buildQuizCheckpoints } from '../core/quiz';
import type { AlgorithmCategory, AlgorithmInput, AlgorithmModule } from '../core/types';
import { LeftRail } from './LeftRail';
import { RightPanel } from './RightPanel';
import { StageCanvas } from './StageCanvas';

interface QuizPageProps {
  activeAlgo: AlgorithmModule;
  onSelectAlgo: (algo: AlgorithmModule) => void;
  isRailOpen: boolean;
  onCloseRail: () => void;
}

type QuizScope = 'current' | AlgorithmCategory | 'all';

const SCOPE_OPTIONS: Array<{ id: QuizScope; label: string }> = [
  { id: 'current', label: 'Current' },
  { id: 'sorting', label: 'Sorting' },
  { id: 'trees-hashing', label: 'Trees & Hash' },
  { id: 'graphs', label: 'Graphs' },
  { id: 'all', label: 'All Mixed' },
];

const STREAK_KEY = 'av_quiz_best_streak';

function readBestStreak(): number {
  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    return raw ? Math.max(0, Number(raw) || 0) : 0;
  } catch {
    return 0;
  }
}

function saveBestStreak(streak: number): void {
  try {
    window.localStorage.setItem(STREAK_KEY, String(streak));
  } catch {
    // ignore storage limits in private mode
  }
}

export function QuizPage({
  activeAlgo,
  onSelectAlgo,
  isRailOpen,
  onCloseRail,
}: QuizPageProps) {
  const [scope, setScope] = useState<QuizScope>('current');
  const [input, setInput] = useState<AlgorithmInput>(() => activeAlgo.defaultInput());
  const [algoRefId, setAlgoRefId] = useState(activeAlgo.id);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(() => readBestStreak());

  if (algoRefId !== activeAlgo.id) {
    setAlgoRefId(activeAlgo.id);
    setInput(activeAlgo.defaultInput());
    setQuestionIdx(0);
    setSelectedOption(null);
    setShowHint(false);
  }

  const steps = useMemo(() => activeAlgo.generate(input), [activeAlgo, input]);
  const questions = useMemo(
    () => buildQuizCheckpoints(activeAlgo, steps),
    [activeAlgo, steps],
  );

  const safeQuestion = questions[questionIdx % Math.max(1, questions.length)];
  const isRevealed = selectedOption !== null;
  const displayStepIndex = safeQuestion
    ? isRevealed
      ? safeQuestion.checkpointIndex + 1
      : safeQuestion.checkpointIndex
    : 0;
  const currentStep = steps[displayStepIndex] ?? steps[0];
  const revealedNextLine = safeQuestion
    ? steps[safeQuestion.checkpointIndex + 1]?.pseudocodeLine
    : undefined;

  const pickScopedAlgo = (nextScope: QuizScope) => {
    const pool =
      nextScope === 'all'
        ? ALGORITHMS
        : nextScope === 'current'
          ? [activeAlgo]
          : ALGORITHMS.filter((a) => a.category === nextScope);
    if (pool.length === 0) return;
    const candidate = pool[Math.floor(Math.random() * pool.length)]!;
    if (candidate.id !== activeAlgo.id) {
      onSelectAlgo(candidate);
    } else {
      setInput(candidate.randomInput());
      setQuestionIdx(0);
      setSelectedOption(null);
      setShowHint(false);
    }
  };

  const handleChoose = (optIndex: number) => {
    if (isRevealed || !safeQuestion) return;
    setSelectedOption(optIndex);
    setAnswered((prev) => prev + 1);
    if (optIndex === safeQuestion.correctIndex) {
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const nextStreak = prev + 1;
        if (nextStreak > bestStreak) {
          setBestStreak(nextStreak);
          saveBestStreak(nextStreak);
        }
        return nextStreak;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (scope !== 'current') {
      pickScopedAlgo(scope);
      return;
    }
    if (questions.length === 0) return;
    setSelectedOption(null);
    setShowHint(false);
    setQuestionIdx((prev) => (prev + 1) % questions.length);
  };

  const handleNewChallenge = () => {
    if (scope !== 'current') {
      pickScopedAlgo(scope);
      return;
    }
    setInput(activeAlgo.randomInput());
    setQuestionIdx(0);
    setSelectedOption(null);
    setShowHint(false);
  };

  return (
    <div className="studio-workspace quiz-workspace">
      <LeftRail
        activeId={activeAlgo.id}
        onSelect={(algo) => {
          setScope('current');
          onSelectAlgo(algo);
          setQuestionIdx(0);
          setSelectedOption(null);
          setShowHint(false);
        }}
        isOpen={isRailOpen}
        onClose={onCloseRail}
      />

      <main className="center-stage" aria-label="Quiz mode stage">
        <div className="stage-controls-bar">
          <div className="quiz-header-group">
            <span className="quiz-badge mono">QUIZ MODE</span>
            <h1 className="quiz-title">Predict the Next Step — {activeAlgo.name}</h1>
          </div>

          <div className="quiz-meta-right">
            <div className="dist-tabs" role="group" aria-label="Quiz algorithm scope">
              {SCOPE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`filter-pill ${scope === opt.id ? 'active' : ''}`}
                  onClick={() => {
                    setScope(opt.id);
                    if (opt.id !== 'current') pickScopedAlgo(opt.id);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="counters-strip">
              <div className="counter-item">
                <span className="counter-label">Score</span>
                <span className="counter-value mono">
                  {score}/{answered}
                </span>
              </div>
              <div className="counter-item">
                <span className="counter-label">Streak</span>
                <span className="counter-value mono">
                  {streak} (Best {bestStreak})
                </span>
              </div>
              <div className="counter-item">
                <span className="counter-label">Step</span>
                <span className="counter-value mono">
                  {questions.length > 0 ? `${(questionIdx % questions.length) + 1}/${questions.length}` : '0/0'}
                </span>
              </div>
              <button
                type="button"
                className="studio-btn secondary"
                onClick={handleNewChallenge}
              >
                <Shuffle size={14} />
                <span>New Data</span>
              </button>
            </div>
          </div>
        </div>

        <div className="stage-viewport">
          <div className="stage-caption-bar">
            <span className="stage-caption">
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
            <StageCanvas step={currentStep} />
          </div>

          {safeQuestion ? (
            <section className="quiz-prompt-panel" aria-label="Prediction question">
              <div className="quiz-prompt-head">
                <h2 className="quiz-prompt-text">{safeQuestion.prompt}</h2>
                <div className="quiz-head-actions">
                  {!isRevealed && revealedNextLine && (
                    <button
                      type="button"
                      className="studio-btn secondary"
                      onClick={() => setShowHint((h) => !h)}
                    >
                      <Lightbulb size={14} />
                      <span>{showHint ? `Line ${revealedNextLine}` : 'Hint'}</span>
                    </button>
                  )}
                  {isRevealed && (
                    <button type="button" className="studio-btn" onClick={handleNext}>
                      <span>Next Checkpoint</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="quiz-options-list" role="radiogroup" aria-label="Next step options">
                {safeQuestion.options.map((opt, idx) => {
                  const isCorrect = idx === safeQuestion.correctIndex;
                  const isPicked = idx === selectedOption;
                  let stateClass = '';
                  if (isRevealed) {
                    if (isCorrect) stateClass = 'correct';
                    else if (isPicked) stateClass = 'wrong';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isRevealed}
                      className={`quiz-option ${stateClass}`}
                      onClick={() => handleChoose(idx)}
                    >
                      <span className="quiz-opt-letter mono">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="quiz-opt-label">{opt}</span>
                      {isRevealed && isCorrect && (
                        <CheckCircle2 size={16} className="quiz-opt-icon ok" />
                      )}
                      {isRevealed && isPicked && !isCorrect && (
                        <XCircle size={16} className="quiz-opt-icon bad" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isRevealed && (
                <p className="quiz-explanation mono" aria-live="polite">
                  {selectedOption === safeQuestion.correctIndex ? 'Correct! ' : 'Not quite. '}
                  {safeQuestion.explanation}
                </p>
              )}
            </section>
          ) : (
            <section className="quiz-prompt-panel">
              <p className="algo-description">
                Not enough steps to generate a checkpoint for this input. Try another algorithm or click New Data.
              </p>
              <button
                type="button"
                className="studio-btn secondary"
                onClick={() => onSelectAlgo(ALGORITHMS[0]!)}
              >
                <RotateCcw size={14} />
                <span>Try Bubble Sort</span>
              </button>
            </section>
          )}
        </div>
      </main>

      <RightPanel
        algorithm={activeAlgo}
        activeLine={
          showHint && !isRevealed && revealedNextLine
            ? revealedNextLine
            : (currentStep?.pseudocodeLine ?? 0)
        }
      />
    </div>
  );
}
