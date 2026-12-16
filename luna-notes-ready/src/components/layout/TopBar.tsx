'use client';

import { PanelLeft, PanelRight, FileEdit, GitBranch, Pin, Trash2, Sun, Moon } from 'lucide-react';
import { useAppStore, type ViewMode } from '@/hooks/useAppStore';
import { useNote, useAllNotes, updateNote, deleteNote } from '@/hooks/useNotes';

const VIEW_OPTIONS: { mode: ViewMode; label: string; icon: React.ElementType }[] = [
  { mode: 'editor', label: 'Editor', icon: FileEdit },
  { mode: 'graph', label: 'Mind Map', icon: GitBranch },
];

export function TopBar() {
  const activeNoteId = useAppStore((s) => s.activeNoteId);
  const setActiveNoteId = useAppStore((s) => s.setActiveNoteId);
  const viewMode = useAppStore((s) => s.viewMode);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const leftOpen = useAppStore((s) => s.leftSidebarOpen);
  const toggleLeft = useAppStore((s) => s.toggleLeftSidebar);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const note = useNote(activeNoteId);
  const notes = useAllNotes();

  return (
    <div
      className="h-14 flex items-center gap-3 px-4 border-b flex-shrink-0"
      style={{ borderColor: 'var(--luna-border)', background: 'var(--luna-bg-panel)' }}
    >
      <button
        onClick={toggleLeft}
        className="p-1.5 rounded-md transition-colors"
        style={{ color: leftOpen ? 'var(--luna-accent-light)' : 'var(--luna-text-muted)' }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      >
        <PanelLeft size={16} />
      </button>

      <div className="hidden sm:flex items-center gap-1.5 text-sm truncate" style={{ color: 'var(--luna-text-muted)' }}>
        <span>Vault</span>
        {note && (
          <>
            <span>/</span>
            <span style={{ color: 'var(--luna-text)' }} className="truncate max-w-xs">
              {note.title || 'Untitled'}
            </span>
          </>
        )}
      </div>

      <div className="flex-1" />

      <div
        className="flex items-center rounded-full overflow-hidden p-1 gap-1"
        style={{ border: '1px solid var(--luna-border)' }}
      >
        {VIEW_OPTIONS.map(({ mode, label, icon: Icon }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition-all active:scale-95"
            style={{
              background: viewMode === mode ? 'linear-gradient(120deg, var(--luna-accent), var(--luna-coral))' : 'transparent',
              color: viewMode === mode ? '#ffffff' : 'var(--luna-text-muted)',
            }}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {note && (
        <div className="hidden sm:flex items-center gap-1">
          <button
            onClick={() => updateNote(note.id, { pinned: !note.pinned })}
            className="p-1.5 rounded-md transition-colors"
            style={{ color: note.pinned ? 'var(--luna-accent-light)' : 'var(--luna-text-muted)' }}
            title={note.pinned ? 'Unpin' : 'Pin'}
          >
            <Pin size={15} fill={note.pinned ? 'var(--luna-accent-light)' : 'none'} />
          </button>
          <button
            onClick={async () => {
              await deleteNote(note.id);
              // Select the next available note, or null
              const remaining = (notes ?? []).filter((n) => n.id !== note.id);
              setActiveNoteId(remaining.length > 0 ? remaining[0].id : null);
            }}
            className="p-1.5 rounded-md transition-colors"
            style={{ color: 'var(--luna-text-muted)' }}
            title="Delete note"
          >
            <Trash2 size={15} />
          </button>
        </div>
      )}

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="p-1.5 rounded-md transition-colors"
        style={{ color: 'var(--luna-text-muted)' }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <button
        className="hidden sm:block p-1.5 rounded-md transition-colors"
        style={{ color: 'var(--luna-text-muted)' }}
      >
        <PanelRight size={16} />
      </button>
    </div>
  );
}
