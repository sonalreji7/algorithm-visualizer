import { Check, CornerDownRight, Eraser, Shuffle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type {
  AlgorithmInput,
  AlgorithmModule,
  AlgorithmStep,
  OperationSpec,
} from '../core/types';
import { parseNumberList } from '../core/utils';
import { formatEdgesText, parseCustomGraph } from '../algorithms/graphs/graphHelpers';

interface InputToolbarProps {
  algorithm: AlgorithmModule;
  currentInput: AlgorithmInput;
  lastStep?: AlgorithmStep;
  onApplyInput: (input: AlgorithmInput) => void;
  onRandomize: () => void;
}

type OpChoice =
  | 'push'
  | 'pop'
  | 'peek'
  | 'enqueue'
  | 'dequeue'
  | 'insert-head'
  | 'insert-tail'
  | 'insert-at'
  | 'delete-value'
  | 'search'
  | 'insert'
  | 'extract-min'
  | 'traverse-inorder'
  | 'traverse-preorder'
  | 'traverse-postorder'
  | 'traverse-levelorder'
  | 'insert-word'
  | 'search-word'
  | 'prefix-word'
  | 'delete-word'
  | 'hash-insert'
  | 'hash-search'
  | 'hash-delete'
  | 'union'
  | 'find';

interface OpMeta {
  id: OpChoice;
  label: string;
  inputType: 'none' | 'number' | 'number-idx' | 'word' | 'pair';
}

function getOpsForAlgo(id: string): OpMeta[] {
  if (id === 'stack') {
    return [
      { id: 'push', label: 'Push', inputType: 'number' },
      { id: 'pop', label: 'Pop', inputType: 'none' },
      { id: 'peek', label: 'Peek', inputType: 'none' },
    ];
  }
  if (id === 'queue' || id === 'circular-queue') {
    return [
      { id: 'enqueue', label: 'Enqueue', inputType: 'number' },
      { id: 'dequeue', label: 'Dequeue', inputType: 'none' },
      { id: 'peek', label: 'Peek', inputType: 'none' },
    ];
  }
  if (id === 'singly-linked-list' || id === 'doubly-linked-list') {
    return [
      { id: 'insert-head', label: 'Insert Head', inputType: 'number' },
      { id: 'insert-tail', label: 'Insert Tail', inputType: 'number' },
      { id: 'insert-at', label: 'Insert At', inputType: 'number-idx' },
      { id: 'delete-value', label: 'Delete Val', inputType: 'number' },
      { id: 'search', label: 'Search', inputType: 'number' },
    ];
  }
  if (id === 'bst' || id === 'avl-tree') {
    return [
      { id: 'insert', label: 'Insert', inputType: 'number' },
      { id: 'delete-value', label: 'Delete', inputType: 'number' },
      { id: 'search', label: 'Search', inputType: 'number' },
      { id: 'traverse-inorder', label: 'Inorder', inputType: 'none' },
      { id: 'traverse-preorder', label: 'Preorder', inputType: 'none' },
      { id: 'traverse-postorder', label: 'Postorder', inputType: 'none' },
      { id: 'traverse-levelorder', label: 'Levelorder', inputType: 'none' },
    ];
  }
  if (id === 'min-heap') {
    return [
      { id: 'insert', label: 'Insert', inputType: 'number' },
      { id: 'extract-min', label: 'Extract Min', inputType: 'none' },
    ];
  }
  if (id === 'union-find') {
    return [
      { id: 'union', label: 'Union', inputType: 'pair' },
      { id: 'find', label: 'Find', inputType: 'number' },
    ];
  }
  if (id === 'trie') {
    return [
      { id: 'insert-word', label: 'Insert Word', inputType: 'word' },
      { id: 'search-word', label: 'Search Word', inputType: 'word' },
      { id: 'prefix-word', label: 'Starts With', inputType: 'word' },
      { id: 'delete-word', label: 'Delete Word', inputType: 'word' },
    ];
  }
  return [
    { id: 'hash-insert', label: 'Insert Key', inputType: 'word' },
    { id: 'hash-search', label: 'Search Key', inputType: 'word' },
    { id: 'hash-delete', label: 'Delete Key', inputType: 'word' },
  ];
}

function mapOperationToChoice(op: OperationSpec): OpChoice {
  if (op.kind === 'traverse') {
    return `traverse-${op.order}` as OpChoice;
  }
  return op.kind as OpChoice;
}

export function InputToolbar({
  algorithm,
  currentInput,
  lastStep,
  onApplyInput,
  onRandomize,
}: InputToolbarProps) {
  const [textValue, setTextValue] = useState('');
  const [targetValue, setTargetValue] = useState('47');
  const [startNodeValue, setStartNodeValue] = useState('A');
  const [opChoice, setOpChoice] = useState<OpChoice>('push');
  const [opVal, setOpVal] = useState('42');
  const [opIdx, setOpIdx] = useState('1');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (currentInput.kind === 'array') {
      setTextValue(currentInput.values.join(', '));
    } else if (currentInput.kind === 'array-target') {
      setTextValue(currentInput.values.join(', '));
      setTargetValue(String(currentInput.target));
    } else if (currentInput.kind === 'graph') {
      setTextValue(formatEdgesText(currentInput.graph.edges, currentInput.graph.weighted));
      setStartNodeValue(currentInput.graph.startNode);
    } else if (currentInput.kind === 'linear-ops' || currentInput.kind === 'tree-ops') {
      setTextValue(currentInput.values.join(', '));
      const ops = getOpsForAlgo(algorithm.id);
      const mapped = mapOperationToChoice(currentInput.operation);
      setOpChoice(ops.some((o) => o.id === mapped) ? mapped : ops[0]!.id);
      if ('value' in currentInput.operation) setOpVal(String(currentInput.operation.value));
      else if ('word' in currentInput.operation) setOpVal(currentInput.operation.word);
      else if (currentInput.operation.kind === 'union') {
        setOpVal(String(currentInput.operation.a));
        setOpIdx(String(currentInput.operation.b));
      } else if (currentInput.operation.kind === 'find') {
        setOpVal(String(currentInput.operation.node));
      }
      if ('index' in currentInput.operation) setOpIdx(String(currentInput.operation.index));
    } else if (currentInput.kind === 'hash-ops') {
      setTextValue(currentInput.keys.join(', '));
      const mapped = mapOperationToChoice(currentInput.operation);
      setOpChoice(mapped);
      if ('key' in currentInput.operation) setOpVal(currentInput.operation.key);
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

  if (algorithm.inputKind === 'array-target' && currentInput.kind === 'array-target') {
    const handleSearchSubmit = (e: FormEvent) => {
      e.preventDefault();
      const parsed = parseNumberList(textValue, {
        minLen: 0,
        maxLen: 24,
        minVal: -999,
        maxVal: 999,
      });
      if (!parsed.ok) {
        setError(parsed.error);
        return;
      }
      const tTrim = targetValue.trim();
      if (!/^-?\d+$/.test(tTrim)) {
        setError('Target must be an integer.');
        return;
      }
      const targetNum = Number(tTrim);
      if (targetNum < -999 || targetNum > 999) {
        setError('Target must be between -999 and 999.');
        return;
      }
      setError(null);
      onApplyInput({ kind: 'array-target', values: parsed.values, target: targetNum });
    };

    return (
      <div className="input-toolbar">
        <form className="input-form" onSubmit={handleSearchSubmit} noValidate>
          <label htmlFor="search-array-input" className="input-label">
            Array
          </label>
          <input
            id="search-array-input"
            type="text"
            className={`studio-input mono ${error ? 'has-error' : ''}`}
            value={textValue}
            onChange={(e) => {
              setTextValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. 7, 14, 21, 35, 48"
          />
          <label htmlFor="search-target-input" className="input-label">
            Target
          </label>
          <input
            id="search-target-input"
            type="text"
            className="studio-input mono tiny-input"
            value={targetValue}
            onChange={(e) => {
              setTargetValue(e.target.value);
              if (error) setError(null);
            }}
          />
          <button type="submit" className="studio-btn">
            <Check size={14} />
            <span>Search</span>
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
          <p className="input-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (algorithm.inputKind === 'grid' && currentInput.kind === 'grid') {
    return (
      <div className="input-toolbar">
        <div className="input-form">
          <span className="input-label">
            Grid {currentInput.rows}×{currentInput.cols} ({currentInput.walls.length} walls)
          </span>
          <button
            type="button"
            className="studio-btn secondary"
            onClick={() =>
              onApplyInput({
                ...currentInput,
                walls: [],
              })
            }
          >
            <Eraser size={14} />
            <span>Clear Walls</span>
          </button>
          <button
            type="button"
            className="studio-btn"
            onClick={() => {
              setError(null);
              onRandomize();
            }}
            title="Generate random obstacles (R)"
          >
            <Shuffle size={14} />
            <span>Random Maze</span>
          </button>
        </div>
      </div>
    );
  }

  if (algorithm.inputKind === 'graph' && currentInput.kind === 'graph') {
    const needsStart = algorithm.id !== 'kruskal' && algorithm.id !== 'topological-sort';
    const allowNegative = algorithm.id === 'bellman-ford';
    const handleGraphSubmit = (e: FormEvent) => {
      e.preventDefault();
      const parsed = parseCustomGraph(textValue, needsStart ? startNodeValue : '', {
        directed: currentInput.graph.directed,
        weighted: currentInput.graph.weighted,
        allowNegative,
      });
      if (!parsed.ok) {
        setError(parsed.error);
        return;
      }
      setError(null);
      onApplyInput({ kind: 'graph', graph: parsed.graph });
    };

    return (
      <div className="input-toolbar">
        <form className="input-form" onSubmit={handleGraphSubmit} noValidate>
          <label htmlFor="graph-edges-input" className="input-label">
            Edges
          </label>
          <input
            id="graph-edges-input"
            type="text"
            className={`studio-input mono ${error ? 'has-error' : ''}`}
            value={textValue}
            onChange={(e) => {
              setTextValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder={
              allowNegative
                ? 'e.g. A-B:4, B-E:-4, E-D:2'
                : currentInput.graph.weighted
                  ? 'e.g. A-B:4, A-C:2, B-C:1'
                  : 'e.g. A-B, A-C, B-D'
            }
          />
          {needsStart && (
            <>
              <label htmlFor="graph-start-input" className="input-label">
                Start
              </label>
              <input
                id="graph-start-input"
                type="text"
                className="studio-input mono tiny-input"
                value={startNodeValue}
                onChange={(e) => {
                  setStartNodeValue(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="A"
              />
            </>
          )}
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
            title="Generate random graph (R)"
          >
            <Shuffle size={14} />
            <span>Random</span>
          </button>
        </form>
        {error && (
          <p className="input-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (
    (algorithm.inputKind === 'linear-ops' ||
      algorithm.inputKind === 'tree-ops' ||
      algorithm.inputKind === 'hash-ops') &&
    (currentInput.kind === 'linear-ops' ||
      currentInput.kind === 'tree-ops' ||
      currentInput.kind === 'hash-ops')
  ) {
    const ops = getOpsForAlgo(algorithm.id);
    const activeOpMeta = ops.find((o) => o.id === opChoice) ?? ops[0]!;
    const isTextCollection =
      algorithm.id === 'trie' ||
      algorithm.id === 'hash-table' ||
      algorithm.id === 'hash-linear-probing';

    const buildOpSpec = (targetMeta: OpMeta = activeOpMeta): OperationSpec | null => {
      if (targetMeta.id.startsWith('traverse-')) {
        const order = targetMeta.id.replace('traverse-', '') as
          | 'inorder'
          | 'preorder'
          | 'postorder'
          | 'levelorder';
        return { kind: 'traverse', order };
      }
      if (targetMeta.inputType === 'none') {
        return { kind: targetMeta.id } as OperationSpec;
      }
      if (targetMeta.inputType === 'word') {
        const clean = opVal.trim();
        if (!clean) {
          setError('Enter a non-empty word/key.');
          return null;
        }
        if (algorithm.id === 'trie') {
          const letters = clean.toLowerCase().replace(/[^a-z]/g, '');
          if (!letters) {
            setError('Trie words must contain letters a-z.');
            return null;
          }
          if (letters.length > 10) {
            setError('Trie word length must be at most 10 characters.');
            return null;
          }
          return { kind: targetMeta.id, word: letters } as OperationSpec;
        }
        return { kind: targetMeta.id, key: clean.slice(0, 12) } as OperationSpec;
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
      if (targetMeta.inputType === 'pair') {
        const idxTrim = opIdx.trim();
        if (!/^\d+$/.test(idxTrim)) {
          setError('Second node must be a non-negative integer.');
          return null;
        }
        return { kind: 'union', a: numVal, b: Number(idxTrim) };
      }
      if (targetMeta.id === 'find') {
        return { kind: 'find', node: numVal };
      }
      if (targetMeta.inputType === 'number-idx') {
        const idxTrim = opIdx.trim();
        if (!/^\d+$/.test(idxTrim)) {
          setError('Index must be a non-negative integer.');
          return null;
        }
        return { kind: 'insert-at', index: Number(idxTrim), value: numVal };
      }
      return { kind: targetMeta.id, value: numVal } as OperationSpec;
    };

    const parseTextTokens = (): string[] | null => {
      const tokens = textValue
        .split(/[\s,]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (tokens.length > 14) {
        setError('Maximum 14 entries allowed.');
        return null;
      }
      if (algorithm.id === 'trie') {
        for (const t of tokens) {
          if (!/^[a-zA-Z]{1,10}$/.test(t)) {
            setError(`"${t}" must be 1-10 letters (a-z) for Trie.`);
            return null;
          }
        }
        return tokens.map((t) => t.toLowerCase());
      }
      return tokens;
    };

    const handleSetBase = (e: FormEvent) => {
      e.preventDefault();
      const op = buildOpSpec();
      if (!op) return;

      if (isTextCollection) {
        const tokens = parseTextTokens();
        if (!tokens) return;
        setError(null);
        if (currentInput.kind === 'hash-ops') {
          onApplyInput({
            kind: 'hash-ops',
            keys: tokens,
            capacity: currentInput.capacity,
            operation: op,
          });
        } else {
          onApplyInput({
            kind: 'tree-ops',
            values: tokens,
            operation: op,
          });
        }
        return;
      }

      const maxLen = algorithm.id === 'circular-queue' ? 8 : 15;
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
      setError(null);
      if (currentInput.kind === 'linear-ops') {
        onApplyInput({
          kind: 'linear-ops',
          values: parsed.values,
          operation: op,
          capacity: currentInput.capacity,
          headIndex: currentInput.headIndex,
        });
      } else {
        onApplyInput({
          kind: 'tree-ops',
          values: parsed.values,
          operation: op,
        });
      }
    };

    const executeOperation = (targetMeta: OpMeta = activeOpMeta) => {
      const op = buildOpSpec(targetMeta);
      if (!op) return;
      setError(null);

      if (currentInput.kind === 'linear-ops') {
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
      } else if (currentInput.kind === 'hash-ops') {
        const nextKeys =
          lastStep?.data.kind === 'hash-table'
            ? lastStep.data.buckets
                .flatMap((b) => b.entries.map((e) => e.key))
                .filter((k) => k !== '∅ DEL')
            : currentInput.keys;
        onApplyInput({
          kind: 'hash-ops',
          keys: nextKeys,
          capacity: currentInput.capacity,
          operation: op,
        });
      } else if (currentInput.kind === 'tree-ops') {
        if (algorithm.id === 'trie') {
          let nextWords = currentInput.values.map(String);
          if (currentInput.operation.kind === 'insert-word') {
            const w = currentInput.operation.word.toLowerCase();
            if (!nextWords.includes(w)) nextWords = [...nextWords, w];
          } else if (currentInput.operation.kind === 'delete-word') {
            const w = currentInput.operation.word.toLowerCase();
            nextWords = nextWords.filter((item) => item !== w);
          }
          onApplyInput({ kind: 'tree-ops', values: nextWords, operation: op });
        } else if (algorithm.id === 'union-find') {
          onApplyInput({ kind: 'tree-ops', values: currentInput.values, operation: op });
        } else if (algorithm.id === 'min-heap') {
          const nextNums =
            lastStep?.data.kind === 'tree' && lastStep.data.arrayMirror
              ? lastStep.data.arrayMirror.map((i) => i.value)
              : currentInput.values;
          onApplyInput({ kind: 'tree-ops', values: nextNums, operation: op });
        } else {
          const nextNums =
            lastStep?.data.kind === 'tree'
              ? lastStep.data.nodes.map((n) => Number(n.value))
              : currentInput.values;
          onApplyInput({ kind: 'tree-ops', values: nextNums, operation: op });
        }
      }
    };

    const handleRunOpSubmit = (e: FormEvent) => {
      e.preventDefault();
      executeOperation(activeOpMeta);
    };

    return (
      <div className="input-toolbar">
        <div className="multi-form-row">
          <form className="input-form" onSubmit={handleSetBase} noValidate>
            <label htmlFor="ds-values-input" className="input-label">
              {isTextCollection ? 'Keys' : 'Items'}
            </label>
            <input
              id="ds-values-input"
              type="text"
              className={`studio-input mono ${error ? 'has-error' : ''}`}
              value={textValue}
              onChange={(e) => {
                setTextValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder={isTextCollection ? 'e.g. cat, car, dog' : 'e.g. 50, 30, 70'}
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

          <form className="op-controls" onSubmit={handleRunOpSubmit} noValidate>
            <div className="op-pills" role="group" aria-label="Operations">
              {ops.map((o) => {
                const isActive = opChoice === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    className={`filter-pill op-pill ${isActive ? 'active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      setOpChoice(o.id);
                      setError(null);
                      if (o.inputType === 'none') {
                        executeOperation(o);
                      }
                    }}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>

            {activeOpMeta.inputType !== 'none' && (
              <div className="op-args-row">
                <input
                  type="text"
                  aria-label="Operation value"
                  className="studio-input mono tiny-input"
                  value={opVal}
                  onChange={(e) => {
                    setOpVal(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={
                    activeOpMeta.inputType === 'word'
                      ? 'word'
                      : activeOpMeta.inputType === 'pair'
                        ? 'a'
                        : 'val'
                  }
                />

                {(activeOpMeta.inputType === 'number-idx' ||
                  activeOpMeta.inputType === 'pair') && (
                  <input
                    type="text"
                    aria-label={
                      activeOpMeta.inputType === 'pair'
                        ? 'Second node'
                        : 'Operation index'
                    }
                    className="studio-input mono tiny-input"
                    value={opIdx}
                    onChange={(e) => {
                      setOpIdx(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={activeOpMeta.inputType === 'pair' ? 'b' : 'idx'}
                  />
                )}

                <button type="submit" className="studio-btn">
                  <CornerDownRight size={14} />
                  <span>{activeOpMeta.label}</span>
                </button>
              </div>
            )}
          </form>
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
