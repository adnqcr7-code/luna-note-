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
  FileText,
  Sparkles,
  Heart,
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
      className="w-full h-full flex flex-col border-r"
      style={{ background: 'var(--luna-bg-panel)', borderColor: 'var(--luna-border)' }}
    >
      <div className="px-4 pt-5 pb-3 luna-stars">
        <div className="flex items-center gap-3 mb-5 px-1">
          <span className="luna-float flex items-center justify-center w-11 h-11 rounded-2xl shadow-lg" style={{ background: 'linear-gradient(135deg, var(--luna-amber), var(--luna-coral))' }}>
            <Moon size={22} style={{ color: '#2d2440' }} fill="#2d2440" />
          </span>
          <span>
            <span className="flex items-center gap-1.5 text-2xl font-black leading-none" style={{ color: 'var(--luna-text)' }}>
              Luna
              <Sparkles size={15} className="luna-twinkle" style={{ color: 'var(--luna-amber)' }} />
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--luna-text-muted)' }}>your cozy notebook</span>
          </span>
        </div>

        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-semibold mb-2.5 transition-all hover:scale-[1.01]"
          style={{ borderColor: 'var(--luna-border)', color: 'var(--luna-text-muted)', background: 'var(--luna-bg-base)' }}
        >
          <Search size={14} />
          <span className="flex-1 text-left">Search</span>
          <kbd className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--luna-bg-elevated)', color: 'var(--luna-text-muted)' }}>
            ⌘K
          </kbd>
        </button>

        <button
          onClick={handleNewNote}
          className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-sm font-extrabold mb-1.5 shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.97]"
          style={{ background: 'linear-gradient(120deg, var(--luna-accent), var(--luna-coral))', color: '#ffffff' }}
        >
          <Plus size={16} strokeWidth={3} />
          New note
        </button>

        <button
          onClick={handleTodaysNote}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-2xl text-sm font-bold transition-all hover:translate-x-0.5"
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
                  const colors = ['var(--luna-amber)', 'var(--luna-coral)', 'var(--luna-mint)', 'var(--luna-accent-light)'];
                  const c = colors[i % colors.length];
                  return (
                    <span
                      key={tag}
                      className="text-xs font-extrabold px-2.5 py-1 rounded-full transition-transform hover:scale-105 hover:-rotate-2 cursor-default"
                      style={{ background: 'var(--luna-bg-elevated)', color: c, border: `1.5px solid ${c}` }}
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
                  No notes yet — make your first one above!
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-3 flex items-center gap-1.5 text-[11px] font-bold" style={{ color: 'var(--luna-text-muted)' }}>
        <Heart size={12} style={{ color: 'var(--luna-coral)' }} fill="var(--luna-coral)" />
        Saved in your browser, just for you
      </div>
    </div>
  );
}

function NoteRow({ title, active, onClick }: { title: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-sm font-bold transition-all duration-150 hover:translate-x-0.5"
      style={{
        background: active ? 'var(--luna-accent-bg)' : 'transparent',
        color: active ? 'var(--luna-text)' : 'var(--luna-text-muted)',
        boxShadow: active ? 'inset 0 0 0 1.5px var(--luna-border)' : 'none',
      }}
    >
      {active
        ? <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--luna-amber)' }} />
        : <FileText size={13} className="flex-shrink-0" style={{ opacity: 0.7 }} />}
      <span className="truncate">{title || 'Untitled'}</span>
    </button>
  );
}
