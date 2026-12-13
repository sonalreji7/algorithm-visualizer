import type { AlgorithmStep } from '../core/types';
import { ArrayStage } from './ArrayStage';
import { LinearStage } from './LinearStage';
import { TreeStage } from './TreeStage';
import { HashTableStage } from './HashTableStage';

interface StageCanvasProps {
  step: AlgorithmStep | undefined;
}

export function StageCanvas({ step }: StageCanvasProps) {
  if (!step) {
    return (
      <div className="empty-stage">
        <p>No visualization step available.</p>
      </div>
    );
  }

  switch (step.data.kind) {
    case 'array':
      return <ArrayStage data={step.data} highlights={step.highlights} />;
    case 'linear':
      return <LinearStage data={step.data} highlights={step.highlights} />;
    case 'tree':
      return <TreeStage data={step.data} highlights={step.highlights} />;
    case 'hash-table':
      return <HashTableStage data={step.data} highlights={step.highlights} />;
    default:
      return (
        <div className="empty-stage">
          <p>Renderer for {step.data.kind} coming in upcoming phase.</p>
        </div>
      );
  }
}
