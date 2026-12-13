import { X } from 'lucide-react';

interface ShortcutsModalProps {
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Space', action: 'Replay current animation' },
  { key: 'Left Arrow', action: 'Step backward' },
  { key: 'Right Arrow', action: 'Step forward' },
  { key: 'Home', action: 'Reset to step 1' },
  { key: 'End', action: 'Jump to final step' },
  { key: 'R', action: 'Generate random input' },
  { key: '?', action: 'Toggle this shortcuts panel' },
];

export function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="shortcuts-title" className="panel-heading">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
          >
            <X size={16} />
          </button>
        </div>
        <dl className="shortcuts-list">
          {SHORTCUTS.map((item) => (
            <div key={item.key} className="shortcut-row">
              <dt>
                <kbd className="kbd mono">{item.key}</kbd>
              </dt>
              <dd>{item.action}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
