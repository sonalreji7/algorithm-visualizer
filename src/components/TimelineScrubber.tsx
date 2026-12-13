import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  StepBack,
  StepForward,
} from 'lucide-react';
import type { AlgorithmStep } from '../core/types';
import { getRoleColor } from '../core/theme';
import { PLAYBACK_SPEEDS, type PlaybackSpeed, type PlayerControls } from '../player/usePlayer';

interface TimelineScrubberProps {
  player: PlayerControls;
  steps: readonly AlgorithmStep[];
  disabled?: boolean;
}

function getTickColor(step: AlgorithmStep): string {
  switch (step.action) {
    case 'swap':
    case 'write':
    case 'rotate':
    case 'delete':
      return getRoleColor('swapping');
    case 'compare':
      return getRoleColor('comparing');
    case 'sorted':
    case 'found':
    case 'done':
      return getRoleColor('sorted');
    case 'pivot':
    case 'visit':
    case 'insert':
      return getRoleColor('pivot');
    default:
      return '#394867';
  }
}

export function TimelineScrubber({ player, steps, disabled = false }: TimelineScrubberProps) {
  const {
    currentStepIndex,
    totalSteps,
    isPlaying,
    speed,
    togglePlay,
    stepBack,
    stepForward,
    seek,
    reset,
    jumpToEnd,
    setSpeed,
  } = player;

  const maxIndex = Math.max(0, totalSteps - 1);
  const progressPct = maxIndex > 0 ? (currentStepIndex / maxIndex) * 100 : 0;

  return (
    <footer className="timeline-bar" aria-label="Playback timeline">
      <div className="timeline-track-row">
        <span className="timecode mono" aria-live="off">
          {String(currentStepIndex + 1).padStart(3, '0')} / {String(totalSteps).padStart(3, '0')}
        </span>

        <div className="scrubber-wrap">
          <div className="scrubber-rail" aria-hidden="true">
            <div
              className="scrubber-fill"
              style={{ width: `${progressPct}%` }}
            />
            {steps.length > 1 && steps.length <= 160 && (
              <div className="scrubber-ticks">
                {steps.map((s, idx) => {
                  const left = (idx / maxIndex) * 100;
                  return (
                    <span
                      key={s.index}
                      className="scrubber-tick"
                      style={{
                        left: `${left}%`,
                        backgroundColor: getTickColor(s),
                        opacity: idx <= currentStepIndex ? 0.95 : 0.45,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <input
            type="range"
            min={0}
            max={maxIndex}
            value={currentStepIndex}
            disabled={disabled || maxIndex === 0}
            onChange={(e) => seek(Number(e.target.value))}
            className="scrubber-input"
            aria-label="Timeline scrubber"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={currentStepIndex + 1}
          />
        </div>
      </div>

      <div className="transport-row">
        <div className="transport-group">
          <button
            type="button"
            className="transport-btn"
            onClick={reset}
            disabled={disabled || currentStepIndex === 0}
            aria-label="Reset to first step"
            title="Reset (Home)"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            className="transport-btn"
            onClick={() => seek(0)}
            disabled={disabled || currentStepIndex === 0}
            aria-label="Jump to start"
            title="Jump to start"
          >
            <SkipBack size={15} />
          </button>

          <button
            type="button"
            className="transport-btn"
            onClick={stepBack}
            disabled={disabled || currentStepIndex === 0}
            aria-label="Step backward"
            title="Step backward (Left arrow)"
          >
            <StepBack size={16} />
          </button>

          <button
            type="button"
            className="transport-btn primary"
            onClick={togglePlay}
            disabled={disabled || totalSteps <= 1}
            aria-label={isPlaying ? 'Pause playback' : 'Play playback'}
            title="Play / Pause (Space)"
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="transport-btn"
            onClick={stepForward}
            disabled={disabled || currentStepIndex >= maxIndex}
            aria-label="Step forward"
            title="Step forward (Right arrow)"
          >
            <StepForward size={16} />
          </button>

          <button
            type="button"
            className="transport-btn"
            onClick={jumpToEnd}
            disabled={disabled || currentStepIndex >= maxIndex}
            aria-label="Jump to end"
            title="Jump to end (End)"
          >
            <SkipForward size={15} />
          </button>
        </div>

        <div className="speed-group" role="group" aria-label="Playback speed">
          <span className="speed-label">Speed</span>
          {PLAYBACK_SPEEDS.map((option: PlaybackSpeed) => (
            <button
              key={option}
              type="button"
              className={`speed-btn mono ${speed === option ? 'active' : ''}`}
              onClick={() => setSpeed(option)}
              aria-pressed={speed === option}
            >
              {option}x
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
