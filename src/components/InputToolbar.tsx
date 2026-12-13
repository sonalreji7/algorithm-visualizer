import { Shuffle, Check } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { AlgorithmInput, AlgorithmModule } from '../core/types';
import { parseNumberList } from '../core/utils';

interface InputToolbarProps {
  algorithm: AlgorithmModule;
  currentInput: AlgorithmInput;
  onApplyInput: (input: AlgorithmInput) => void;
  onRandomize: () => void;
}

export function InputToolbar({
  algorithm,
  currentInput,
  onApplyInput,
  onRandomize,
}: InputToolbarProps) {
  const [textValue, setTextValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentInput.kind === 'array') {
      setTextValue(currentInput.values.join(', '));
      setError(null);
    }
  }, [currentInput]);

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

  return null;
}
