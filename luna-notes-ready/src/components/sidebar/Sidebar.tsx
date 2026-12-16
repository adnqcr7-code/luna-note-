'use client';

import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pin,
  Tag,
  Clock,
  ChevronDown,
  ChevronRight,
  Moon,
  CalendarDays,
} from 'lucide-react';
import { useAllNotes, createNote, getOrCreateDailyNote } from '@/hooks/useNotes';
import { useAppStore } from '@/hooks/useAppStore';

function SectionHeader({
  icon: Icon,
  label,
  open,
  onToggle,
}: {
  icon: React.ElementType;
  label: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-semibold tracking-wide uppercase"
      style={{ color: 'var(--luna-text-muted)' }}
    >
      {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      <Icon size={12} />
      {label}
    </button>
  );
}

export function Sidebar() {
  const notes = useAllNotes();
  const activeNoteId = useAppStore((s) => s.activeNoteId);
  const setActiveNoteId = useAppStore((s) => s.setActiveNoteId);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);

  const openNoteInEditor = (id: string) => {
    setActiveNoteId(id);
    setViewMode('editor');
  };

  const [openSections, setOpenSections] = useState({
    pinned: true,
    tags: true,
    recent: true,
  });

  const toggle = (key: keyof typeof openSections) =>
    setOpenSections((s) => ({ ...s, [key]: !s[key] }));

  const pinned = useMemo(() => notes?.filter((n) => n.pinned) ?? [], [notes]);
  const recent = useMemo(() => (notes ?? []).slice(0, 8), [notes]);
  const allTags = useMemo(() => {
    const set = new Set<string>();
    notes?.forEach((n) => n.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [notes]);

  const handleNewNote = async () => {
    const note = await createNote({ title: '', content: '<p></p>' });
    openNoteInEditor(note.id);
  };

  const handleTodaysNote = async () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const note = await getOrCreateDailyNote(dateStr);
    openNoteInEditor(note.id);
  };

  return (
    <div
      className="w-full h-full flex flex-col rounded-3xl overflow-hidden"
      style={{ background: 'var(--luna-bg-panel)', boxShadow: '0 12px 40px var(--luna-shadow)' }}
    >
      <div className="px-5 pt-6 pb-3">
        <div className="flex items-center gap-2.5 mb-6 px-0.5">
          <span className="flex items-center justify-center w-9 h-9 rounded-full" style={{ background: 'var(--luna-ink)' }}>
            <Moon size={17} style={{ color: 'var(--luna-on-ink)' }} fill="var(--luna-on-ink)" />
          </span>
          <span className="text-[15px] font-semibold tracking-[0.18em]" style={{ color: 'var(--luna-text)' }}>LUNA</span>
        </div>

        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-full text-sm mb-2.5 transition-colors"
          style={{ color: 'var(--luna-text-muted)', background: 'var(--luna-bg-elevated)' }}
        >
          <Search size={14} />
          <span className="flex-1 text-left">Search</span>
          <kbd className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--luna-bg-elevated)', color: 'var(--luna-text-muted)' }}>
            ⌘K
          </kbd>
        </button>

        <button
          onClick={handleNewNote}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-sm font-semibold mb-1.5 transition-all hover:opacity-85 active:scale-[0.98]"
          style={{ background: 'var(--luna-ink)', color: 'var(--luna-on-ink)' }}
        >
          <Plus size={15} />
          New note
        </button>

        <button
          onClick={handleTodaysNote}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-full text-sm font-medium transition-colors"
          style={{ color: 'var(--luna-text-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <CalendarDays size={14} />
          Today&apos;s note
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {pinned.length > 0 && (
          <div className="mb-3">
            <SectionHeader icon={Pin} label="Pinned" open={openSections.pinned} onToggle={() => toggle('pinned')} />
            {openSections.pinned && (
              <div className="mt-0.5">
                {pinned.map((n) => (
                  <NoteRow key={n.id} title={n.title} active={n.id === activeNoteId} onClick={() => openNoteInEditor(n.id)} />
                ))}
              </div>
            )}
          </div>
        )}

        {allTags.length > 0 && (
          <div className="mb-3">
            <SectionHeader icon={Tag} label="Tags" open={openSections.tags} onToggle={() => toggle('tags')} />
            {openSections.tags && (
              <div className="mt-1 flex flex-wrap gap-1.5 px-2">
                {allTags.map((tag, i) => {
                  const pastels = ['#ffe9b8', '#ffd9e0', '#cdeedd', '#dbe7ff', '#e6dfff'];
                  const c = pastels[i % pastels.length];
                  return (
                    <span
                      key={tag}
                      className="text-xs font-medium px-2.5 py-1 rounded-full cursor-default"
                      style={{ background: c, color: '#2a2a33' }}
                    >
                      #{tag}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div>
          <SectionHeader icon={Clock} label="Recent" open={openSections.recent} onToggle={() => toggle('recent')} />
          {openSections.recent && (
            <div className="mt-0.5">
              {recent.map((n) => (
                <NoteRow key={n.id} title={n.title} active={n.id === activeNoteId} onClick={() => setActiveNoteId(n.id)} />
              ))}
              {recent.length === 0 && (
                <p className="px-3 py-2 text-xs" style={{ color: 'var(--luna-text-muted)' }}>
                  No notes yet
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-4 text-[11px]" style={{ color: 'var(--luna-text-muted)' }}>
        Saved locally in your browser
      </div>
    </div>
  );
}

const NOTE_PASTELS = ['#dbe7ff', '#ffd9e0', '#fff0c2', '#cdeedd', '#e6dfff'];
const NOTE_DOTS = ['#5b8def', '#ff6b81', '#f5a623', '#22b573', '#8b7cf0'];

function NoteRow({ title, active, onClick }: { title: string; active: boolean; onClick: () => void }) {
  const hash = [...(title || 'Untitled')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const i = hash % NOTE_PASTELS.length;
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-left text-sm transition-colors duration-150"
      style={{
        background: active ? NOTE_PASTELS[i] : 'transparent',
        color: active ? '#1c1c24' : 'var(--luna-text-secondary)',
        fontWeight: active ? 600 : 500,
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'var(--luna-bg-elevated)'; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: NOTE_DOTS[i] }} />
      <span className="truncate">{title || 'Untitled'}</span>
    </button>
  );
}
