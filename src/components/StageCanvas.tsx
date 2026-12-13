import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import type { AlgorithmStep, GridCellPos } from '../core/types';
import { ArrayStage } from './ArrayStage';
import { LinearStage } from './LinearStage';
import { TreeStage } from './TreeStage';
import { HashTableStage } from './HashTableStage';
import { GraphStage } from './GraphStage';
import { GridStage } from './GridStage';

interface StageCanvasProps {
  step: AlgorithmStep | undefined;
  onToggleGridWall?: (cell: GridCellPos) => void;
}

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;

export function StageCanvas({ step, onToggleGridWall }: StageCanvasProps) {
  const [zoomIdx, setZoomIdx] = useState(2); // 1.0x default
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panOrigin = useRef<{
    clientX: number;
    clientY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.floor(entry.contentRect.width);
      const h = Math.floor(entry.contentRect.height);
      setViewportSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!step) {
    return (
      <div className="empty-stage">
        <p>No visualization step available.</p>
      </div>
    );
  }

  const zoom = ZOOM_STEPS[zoomIdx] ?? 1;
  const zoomPct = Math.round(zoom * 100);

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      if (e.deltaY < 0) {
        setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1));
      } else if (e.deltaY > 0) {
        setZoomIdx((i) => Math.max(0, i - 1));
      }
    }
  };

  const handlePanStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest('button, input, select, .graph-node-draggable')
    ) {
      return;
    }
    const el = scrollRef.current;
    if (!el) return;
    const canScroll = el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2;
    if (!canScroll && zoom <= 1) return;

    panOrigin.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
    };
    setIsPanning(true);
  };

  const handlePanMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPanning || !panOrigin.current || !scrollRef.current) return;
    const dx = e.clientX - panOrigin.current.clientX;
    const dy = e.clientY - panOrigin.current.clientY;
    scrollRef.current.scrollLeft = panOrigin.current.scrollLeft - dx;
    scrollRef.current.scrollTop = panOrigin.current.scrollTop - dy;
  };

  const handlePanEnd = () => {
    panOrigin.current = null;
    if (isPanning) setIsPanning(false);
  };

  const renderStage = () => {
    switch (step.data.kind) {
      case 'array':
        return <ArrayStage data={step.data} highlights={step.highlights} />;
      case 'linear':
        return <LinearStage data={step.data} highlights={step.highlights} />;
      case 'tree':
        return <TreeStage data={step.data} highlights={step.highlights} />;
      case 'hash-table':
        return <HashTableStage data={step.data} highlights={step.highlights} />;
      case 'graph':
        return <GraphStage data={step.data} highlights={step.highlights} />;
      case 'grid':
        return (
          <GridStage
            data={step.data}
            highlights={step.highlights}
            onToggleWall={onToggleGridWall}
          />
        );
    }
  };

  const scaledReady = viewportSize.w > 0 && viewportSize.h > 0 && zoom !== 1;

  return (
    <div className="canvas-stage-shell">
      <div className="canvas-zoom-controls" role="group" aria-label="Canvas zoom controls">
        <button
          type="button"
          className="zoom-btn"
          onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
          disabled={zoomIdx === 0}
          aria-label="Zoom out canvas"
          title="Zoom out"
        >
          <ZoomOut size={14} />
        </button>
        <button
          type="button"
          className="zoom-btn zoom-reset mono"
          onClick={() => setZoomIdx(2)}
          disabled={zoomIdx === 2}
          aria-label={`Reset canvas zoom (currently ${zoomPct}%)`}
          title="Reset zoom to 100%"
        >
          {zoomPct}%
          {zoom !== 1 && <RotateCcw size={11} />}
        </button>
        <button
          type="button"
          className="zoom-btn"
          onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
          disabled={zoomIdx === ZOOM_STEPS.length - 1}
          aria-label="Zoom in canvas"
          title="Zoom in"
        >
          <ZoomIn size={14} />
        </button>
      </div>

      <div
        ref={scrollRef}
        className={`canvas-scroll-area ${isPanning ? 'is-panning' : zoom > 1 ? 'can-pan' : ''}`}
        onWheel={handleWheel}
        onPointerDown={handlePanStart}
        onPointerMove={handlePanMove}
        onPointerUp={handlePanEnd}
        onPointerCancel={handlePanEnd}
      >
        {scaledReady ? (
          <div
            className="canvas-zoom-sizer"
            style={{
              width: Math.max(1, Math.round(viewportSize.w * zoom)),
              height: Math.max(1, Math.round(viewportSize.h * zoom)),
            }}
          >
            <div
              className="canvas-zoom-layer"
              style={{
                width: viewportSize.w,
                height: viewportSize.h,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
              }}
            >
              {renderStage()}
            </div>
          </div>
        ) : (
          <div className="canvas-unscaled">{renderStage()}</div>
        )}
      </div>
    </div>
  );
}
