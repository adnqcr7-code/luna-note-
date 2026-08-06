'use client';

import { useReactFlow } from 'reactflow';
import { Plus, Minus, Maximize2, Globe, GitBranch } from 'lucide-react';

export function GraphControls({
  isGlobal,
  onToggleMode,
}: {
  isGlobal: boolean;
  onToggleMode: () => void;
}) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  const btnStyle = (isLast = false): React.CSSProperties => ({
    background: 'var(--luna-bg-elevated)',
    color: 'var(--luna-text-secondary)',
    borderRight: isLast ? 'none' : '1px solid var(--luna-border)',
    transition: 'all 150ms ease',
  });

  const handleHover = (e: React.MouseEvent<HTMLButtonElement>, entering: boolean) => {
    if (entering) {
      e.currentTarget.style.background = 'var(--luna-accent-bg)';
      e.currentTarget.style.color = 'var(--luna-accent-light)';
    } else {
      e.currentTarget.style.background = 'var(--luna-bg-elevated)';
      e.currentTarget.style.color = 'var(--luna-text-secondary)';
    }
  };

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
      <div
        className="flex items-center rounded-xl overflow-hidden"
        style={{
          border: '1px solid var(--luna-border)',
          boxShadow: '0 2px 12px var(--luna-shadow)',
        }}
      >
        <button
          onClick={() => zoomOut()}
          className="p-2.5"
          style={btnStyle(false)}
          onMouseEnter={(e) => handleHover(e, true)}
          onMouseLeave={(e) => handleHover(e, false)}
          title="Zoom out"
        >
          <Minus size={15} />
        </button>
        <button
          onClick={() => fitView({ duration: 300 })}
          className="p-2.5"
          style={btnStyle(false)}
          onMouseEnter={(e) => handleHover(e, true)}
          onMouseLeave={(e) => handleHover(e, false)}
          title="Fit view"
        >
          <Maximize2 size={14} />
        </button>
        <button
          onClick={() => zoomIn()}
          className="p-2.5"
          style={btnStyle(true)}
          onMouseEnter={(e) => handleHover(e, true)}
          onMouseLeave={(e) => handleHover(e, false)}
          title="Zoom in"
        >
          <Plus size={15} />
        </button>
      </div>

      <button
        onClick={onToggleMode}
        className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150"
        style={{
          background: 'var(--luna-bg-elevated)',
          color: 'var(--luna-text-secondary)',
          border: '1px solid var(--luna-border)',
          boxShadow: '0 2px 12px var(--luna-shadow)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--luna-accent-bg)';
          e.currentTarget.style.color = 'var(--luna-accent-light)';
          e.currentTarget.style.borderColor = 'var(--luna-accent-light)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'var(--luna-bg-elevated)';
          e.currentTarget.style.color = 'var(--luna-text-secondary)';
          e.currentTarget.style.borderColor = 'var(--luna-border)';
        }}
      >
        {isGlobal ? <Globe size={14} /> : <GitBranch size={14} />}
        {isGlobal ? 'Global' : 'Local'}
      </button>
    </div>
  );
}
