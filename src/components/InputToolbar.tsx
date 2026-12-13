import { Check, Play, Shuffle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  OperationSpec,
} from '../core/types';
import { parseNumberList } from '../core/utils';

interface InputToolbarProps {
  algorithm: AlgorithmModule;
  currentInput: AlgorithmInput;
  lastStep?: AlgorithmStep;
  onApplyInput: (input: AlgorithmInput) => void;
  onRandomize: () => void;
}

type LinearOpChoice =
  | 'push'
  | 'pop'
  | 'peek'
  | 'enqueue'
  | 'dequeue'
  | 'insert-head'
  | 'insert-tail'
  | 'insert-at'
  | 'delete-value'
  | 'search';

function getLinearOpsForAlgo(id: string): Array<{ id: LinearOpChoice; label: string; needsVal: boolean; needsIdx?: boolean }> {
  if (id === 'stack') {
    return [
      { id: 'push', label: 'Push', needsVal: true },
      { id: 'pop', label: 'Pop', needsVal: false },
      { id: 'peek', label: 'Peek', needsVal: false },
    ];
  }
  if (id === 'queue' || id === 'circular-queue') {
    return [
      { id: 'enqueue', label: 'Enqueue', needsVal: true },
      { id: 'dequeue', label: 'Dequeue', needsVal: false },
      { id: 'peek', label: 'Peek', needsVal: false },
    ];
  }
  return [
    { id: 'insert-head', label: 'Insert Head', needsVal: true },
    { id: 'insert-tail', label: 'Insert Tail', needsVal: true },
    { id: 'insert-at', label: 'Insert At', needsVal: true, needsIdx: true },
    { id: 'delete-value', label: 'Delete Val', needsVal: true },
    { id: 'search', label: 'Search', needsVal: true },
  ];
}

export function InputToolbar({
  algorithm,
  currentInput,
  lastStep,
  onApplyInput,
  onRandomize,
}: InputToolbarProps) {
  const [textValue, setTextValue] = useState('');
  const [opChoice, setOpChoice] = useState<LinearOpChoice>('push');
  const [opVal, setOpVal] = useState('42');
  const [opIdx, setOpIdx] = useState('1');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (currentInput.kind === 'array') {
      setTextValue(currentInput.values.join(', '));
    } else if (currentInput.kind === 'linear-ops') {
      setTextValue(currentInput.values.join(', '));
      const ops = getLinearOpsForAlgo(algorithm.id);
      const currentOpKind = currentInput.operation.kind as LinearOpChoice;
      const validOp = ops.some((o) => o.id === currentOpKind)
        ? currentOpKind
        : (ops[0]?.id ?? 'push');
      setOpChoice(validOp);
      if ('value' in currentInput.operation) {
        setOpVal(String(currentInput.operation.value));
      }
      if ('index' in currentInput.operation) {
        setOpIdx(String(currentInput.operation.index));
      }
    }
  }, [algorithm.id, currentInput]);

  const handleArraySubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseNumberList(textValue, {
      minLen: 0,
      maxLen: 28,
      minVal: -999,
      maxVal: 999,
    });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError(null);
    onApplyInput({ kind: 'array', values: parsed.values });
  };

  if (algorithm.inputKind === 'array') {
    return (
      <div className="input-toolbar">
        <form className="input-form" onSubmit={handleArraySubmit} noValidate>
          <label htmlFor="array-input" className="input-label">
            Input Array
          </label>
          <input
            id="array-input"
            type="text"
            className={`studio-input mono ${error ? 'has-error' : ''}`}
            value={textValue}
            onChange={(e) => {
              setTextValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. 48, 19, 73, 12, 64"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'input-error-msg' : undefined}
          />
          <button type="submit" className="studio-btn">
            <Check size={14} />
            <span>Apply</span>
          </button>
          <button
            type="button"
            className="studio-btn secondary"
            onClick={() => {
              setError(null);
              onRandomize();
            }}
            title="Generate random data (R)"
          >
            <Shuffle size={14} />
            <span>Random</span>
          </button>
        </form>
        {error && (
          <p id="input-error-msg" className="input-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (algorithm.inputKind === 'linear-ops' && currentInput.kind === 'linear-ops') {
    const ops = getLinearOpsForAlgo(algorithm.id);
    const activeOpMeta = ops.find((o) => o.id === opChoice) ?? ops[0]!;

    const buildOpSpec = (): OperationSpec | null => {
      if (!activeOpMeta.needsVal) {
        return { kind: activeOpMeta.id } as OperationSpec;
      }
      const valTrim = opVal.trim();
      if (!/^-?\d+$/.test(valTrim)) {
        setError('Operation value must be an integer.');
        return null;
      }
      const numVal = Number(valTrim);
      if (numVal < -999 || numVal > 999) {
        setError('Operation value must be between -999 and 999.');
        return null;
      }
      if (activeOpMeta.needsIdx) {
        const idxTrim = opIdx.trim();
        if (!/^\d+$/.test(idxTrim)) {
          setError('Index must be a non-negative integer.');
          return null;
        }
        return { kind: 'insert-at', index: Number(idxTrim), value: numVal };
      }
      return { kind: activeOpMeta.id, value: numVal } as OperationSpec;
    };

    const handleResetValues = (e: FormEvent) => {
      e.preventDefault();
      const maxLen = algorithm.id === 'circular-queue' ? 8 : 12;
      const parsed = parseNumberList(textValue, {
        minLen: 0,
        maxLen,
        minVal: -999,
        maxVal: 999,
      });
      if (!parsed.ok) {
        setError(parsed.error);
        return;
      }
      const op = buildOpSpec();
      if (!op) return;
      setError(null);
      onApplyInput({
        kind: 'linear-ops',
        values: parsed.values,
        operation: op,
        capacity: currentInput.capacity,
        headIndex: currentInput.headIndex,
      });
    };

    const handleRunOp = () => {
      const op = buildOpSpec();
      if (!op) return;
      setError(null);

      // Carry forward the resulting items from the current operation's final step
      const baseValues =
        lastStep?.data.kind === 'linear'
          ? lastStep.data.items.map((item) => item.value)
          : currentInput.values;
      const nextHead =
        lastStep?.data.kind === 'linear' && lastStep.data.headIndex !== undefined
          ? lastStep.data.headIndex
          : currentInput.headIndex;

      onApplyInput({
        kind: 'linear-ops',
        values: baseValues,
        operation: op,
        capacity: currentInput.capacity,
        headIndex: nextHead,
      });
    };

    return (
      <div className="input-toolbar">
        <div className="multi-form-row">
          <form className="input-form" onSubmit={handleResetValues} noValidate>
            <label htmlFor="linear-values-input" className="input-label">
              Items
            </label>
            <input
              id="linear-values-input"
              type="text"
              className={`studio-input mono ${error ? 'has-error' : ''}`}
              value={textValue}
              onChange={(e) => {
                setTextValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. 14, 28, 42"
            />
            <button type="submit" className="studio-btn secondary">
              <Check size={14} />
              <span>Set</span>
            </button>
            <button
              type="button"
              className="studio-btn secondary"
              onClick={() => {
                setError(null);
                onRandomize();
              }}
              title="Generate random data (R)"
            >
              <Shuffle size={14} />
              <span>Random</span>
            </button>
          </form>

          <div className="op-controls">
            <label htmlFor="linear-op-select" className="input-label">
              Op
            </label>
            <select
              id="linear-op-select"
              className="studio-select"
              value={opChoice}
              onChange={(e) => {
                setOpChoice(e.target.value as LinearOpChoice);
                setError(null);
              }}
            >
              {ops.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>

            {activeOpMeta.needsVal && (
              <input
                type="text"
                aria-label="Operation value"
                className="studio-input mono tiny-input"
                value={opVal}
                onChange={(e) => {
                  setOpVal(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="val"
              />
            )}

            {activeOpMeta.needsIdx && (
              <input
                type="text"
                aria-label="Operation index"
                className="studio-input mono tiny-input"
                value={opIdx}
                onChange={(e) => {
                  setOpIdx(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="idx"
              />
            )}

            <button type="button" className="studio-btn" onClick={handleRunOp}>
              <Play size={14} />
              <span>Run Op</span>
            </button>
          </div>
        </div>

        {error && (
          <p className="input-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  return null;
}
