'use client';

import {
  MousePointer2,
  Pen,
  Eraser,
  Type,
  Triangle,
} from 'lucide-react';
import { useAppStore, type CanvasTool } from '@/hooks/useAppStore';

const TOOLS: { id: CanvasTool; icon: React.ElementType; label: string; comingSoon?: boolean }[] = [
  { id: 'select', icon: MousePointer2, label: 'Select' },
  { id: 'pen', icon: Pen, label: 'Pen' },
  { id: 'eraser', icon: Eraser, label: 'Eraser' },
  { id: 'text', icon: Type, label: 'Text (coming soon)', comingSoon: true },
  { id: 'shape', icon: Triangle, label: 'Shape (coming soon)', comingSoon: true },
];

export function CreativeToolbar() {
  const canvasTool = useAppStore((s) => s.canvasTool);
  const setCanvasTool = useAppStore((s) => s.setCanvasTool);

  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10">
      <div
        className="flex items-center gap-0.5 p-1"
        style={{
          background: 'var(--luna-toolbar-bg)',
          borderRadius: 16,
          border: '1px solid var(--luna-toolbar-border)',
          boxShadow: '0 4px 20px var(--luna-shadow), 0 0 0 1px var(--luna-border-subtle)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {TOOLS.map(({ id, icon: Icon, label, comingSoon }) => {
          const isActive = canvasTool === id;
          const isDisabled = comingSoon;
          return (
            <button
              key={id}
              onClick={() => !isDisabled && setCanvasTool(id)}
              className="relative flex items-center justify-center transition-all duration-200"
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                background: isActive ? 'var(--luna-accent)' : 'transparent',
                color: isActive ? '#ffffff' : isDisabled ? 'var(--luna-text-muted)' : 'var(--luna-text-secondary)',
                boxShadow: isActive ? '0 2px 10px rgba(99,102,241,0.35)' : 'none',
                transform: isActive ? 'scale(1.05)' : 'scale(1)',
                opacity: isDisabled ? 0.4 : 1,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={(e) => {
                if (!isActive && !isDisabled) {
                  e.currentTarget.style.background = 'var(--luna-accent-bg)';
                  e.currentTarget.style.color = 'var(--luna-accent-light)';
                  e.currentTarget.style.transform = 'scale(1.05)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive && !isDisabled) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--luna-text-secondary)';
                  e.currentTarget.style.transform = 'scale(1)';
                }
              }}
              title={label}
            >
              <Icon size={16} strokeWidth={isActive ? 2.5 : 1.8} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
