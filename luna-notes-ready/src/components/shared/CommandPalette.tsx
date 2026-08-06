'use client';

import { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { useAllNotes } from '@/hooks/useNotes';
import { useAppStore } from '@/hooks/useAppStore';

export function CommandPalette() {
  const open = useAppStore((s) => s.commandPaletteOpen);
  const setOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setActiveNoteId = useAppStore((s) => s.setActiveNoteId);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const notes = useAllNotes();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  const filtered = (notes ?? [])
    .filter((n) => n.title.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
      style={{ background: 'rgba(0,0,0,0.5)' }}
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-xl overflow-hidden"
        style={{ background: 'var(--luna-bg-panel)', border: '1px solid var(--luna-border)', boxShadow: '0 20px 60px var(--luna-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--luna-border)' }}>
          <Search size={16} style={{ color: 'var(--luna-text-muted)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            className="flex-1 bg-transparent border-none outline-none text-sm"
            style={{ color: 'var(--luna-text)' }}
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--luna-bg-elevated)', color: 'var(--luna-text-muted)' }}>
            Esc
          </kbd>
        </div>
        <div className="max-h-64 overflow-y-auto">
          {filtered.map((n) => (
            <button
              key={n.id}
              onClick={() => { setActiveNoteId(n.id); setViewMode('editor'); setOpen(false); }}
              className="w-full text-left px-4 py-2.5 text-sm truncate transition-colors"
              style={{ color: 'var(--luna-text-secondary)' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              {n.title || 'Untitled'}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-4 py-3 text-sm" style={{ color: 'var(--luna-text-muted)' }}>
              No notes found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
