'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/hooks/useAppStore';
import { useNote, useAllNotes, createNote } from '@/hooks/useNotes';
import { seedIfEmpty } from '@/lib/db';
import { Sidebar } from '../sidebar/Sidebar';
import { TopBar } from './TopBar';
import { NoteEditor } from '../editor/Editor';
import { GraphView } from '../graph/GraphView';
import { CommandPalette } from '../shared/CommandPalette';
import { Moon, Plus } from 'lucide-react';

export function AppShell() {
  const activeNoteId = useAppStore((s) => s.activeNoteId);
  const setActiveNoteId = useAppStore((s) => s.setActiveNoteId);
  const viewMode = useAppStore((s) => s.viewMode);
  const leftOpen = useAppStore((s) => s.leftSidebarOpen);
  const setLeftOpen = useAppStore((s) => s.setLeftSidebarOpen);
  const theme = useAppStore((s) => s.theme);
  const note = useNote(activeNoteId);
  const notes = useAllNotes();

  useEffect(() => { seedIfEmpty(); }, []);

  // On phones the sidebar is a drawer: start closed so the editor gets the screen.
  useEffect(() => {
    if (window.innerWidth < 768) setLeftOpen(false);
  }, [setLeftOpen]);

  // Picking a note on a phone closes the drawer again.
  useEffect(() => {
    if (activeNoteId && window.innerWidth < 768) setLeftOpen(false);
  }, [activeNoteId, setLeftOpen]);

  useEffect(() => {
    if (!activeNoteId && notes && notes.length > 0) {
      setActiveNoteId(notes[0].id);
    }
  }, [activeNoteId, notes, setActiveNoteId]);

  // Apply theme class to root element
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (theme === 'light') {
        root.classList.add('luna-light');
      } else {
        root.classList.remove('luna-light');
      }
    }
  }, [theme]);

  // In graph/mindmap mode, show full-screen mind map without sidebar
  const isMindMapMode = viewMode === 'graph';

  return (
    <div style={{ background: 'var(--luna-bg-base)' }}>
      <div className="flex h-screen w-full overflow-hidden">
        {/* Only show sidebar in editor mode. Drawer overlay on phones, column on desktop. */}
        {!isMindMapMode && leftOpen && (
          <>
            <div
              className="fixed inset-0 z-30 bg-black/60 md:hidden"
              onClick={() => setLeftOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 left-0 z-40 w-[280px] max-w-[85vw] flex-shrink-0 shadow-2xl md:static md:w-[260px] md:shadow-none">
              <Sidebar />
            </div>
          </>
        )}

        <div className="flex-1 flex flex-col min-w-0">
          {!isMindMapMode && <TopBar />}

          <div className="flex-1 min-h-0">
            {!note ? (
              <EmptyVaultState />
            ) : viewMode === 'editor' ? (
              <NoteEditor key={note.id} note={note} />
            ) : (
              <GraphView />
            )}
          </div>
        </div>
      </div>

      <CommandPalette />
    </div>
  );
}

function EmptyVaultState() {
  const setActiveNoteId = useAppStore((s) => s.setActiveNoteId);

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 text-center" style={{ background: 'var(--luna-bg-base)' }}>
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
        style={{
          background: 'linear-gradient(135deg, var(--luna-accent), var(--luna-accent-light))',
          boxShadow: '0 8px 30px rgba(99,102,241,0.3)',
        }}
      >
        <Moon size={26} style={{ color: '#ffffff' }} />
      </div>
      <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--luna-text)' }}>
        A quiet place to think
      </h2>
      <p className="text-sm mb-6 max-w-xs" style={{ color: 'var(--luna-text-muted)' }}>
        Your vault is empty. Create your first note to begin building your web of ideas.
      </p>
      <button
        onClick={async () => {
          const n = await createNote({ title: '', content: '<p></p>' });
          setActiveNoteId(n.id);
        }}
        className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium"
        style={{ background: 'var(--luna-accent)', color: '#ffffff' }}
      >
        <Plus size={15} />
        Create a note
      </button>
    </div>
  );
}
