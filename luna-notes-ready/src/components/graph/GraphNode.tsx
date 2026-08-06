'use client';

import { memo, useState, useRef, useCallback, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { Plus, ImagePlus, Paperclip, FileText, X } from 'lucide-react';
import { addAttachmentToNote, updateNote } from '@/hooks/useNotes';
import type { NoteAttachment } from '@/types/note';
import { nanoid } from 'nanoid';

export interface GraphNodeProps {
  data: {
    title: string;
    isRoot: boolean;
    hasImage: boolean;
    imageUrl: string | null;
    fileCount: number;
    onSelect: () => void;
    onAddChild: () => void;
    noteId: string;
    isMindMapView: boolean;
  };
  selected: boolean;
}

function GraphNodeComponent({ data, selected }: GraphNodeProps) {
  const [hovered, setHovered] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(data.imageUrl);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(data.title);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const { title, isRoot, onSelect, onAddChild, noteId, fileCount, isMindMapView } = data;

  useEffect(() => { setTitleDraft(data.title); }, [data.title]);

  useEffect(() => {
    if (editingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [editingTitle]);

  useEffect(() => {
    if (!showAttachMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowAttachMenu(false);
      }
    };
    const id = requestAnimationFrame(() => document.addEventListener('mousedown', handler));
    return () => { cancelAnimationFrame(id); document.removeEventListener('mousedown', handler); };
  }, [showAttachMenu]);

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      const attachment: NoteAttachment = {
        id: nanoid(), name: file.name, type: 'image',
        mimeType: file.type, dataUrl, size: file.size, createdAt: Date.now(),
      };
      await addAttachmentToNote(noteId, attachment);
      setPreviewImage(dataUrl);
    };
    reader.readAsDataURL(file);
    setShowAttachMenu(false);
    e.target.value = '';
  }, [noteId]);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      const attachment: NoteAttachment = {
        id: nanoid(), name: file.name, type: 'file',
        mimeType: file.type, dataUrl, size: file.size, createdAt: Date.now(),
      };
      await addAttachmentToNote(noteId, attachment);
    };
    reader.readAsDataURL(file);
    setShowAttachMenu(false);
    e.target.value = '';
  }, [noteId]);

  const saveTitle = useCallback(() => {
    setEditingTitle(false);
    if (titleDraft.trim() && titleDraft !== title) {
      updateNote(noteId, { title: titleDraft.trim() });
    }
  }, [titleDraft, title, noteId]);

  // ---- Reference-matching styles ----

  if (isRoot) {
    // ROOT: full pill shape, dark, white centered text, strong shadow
    return (
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
        onDoubleClick={(e) => {
          if (isMindMapView) { e.stopPropagation(); setEditingTitle(true); setTitleDraft(title); }
        }}
        className="relative cursor-pointer select-none"
      >
        <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
        <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />

        <div
          className="flex items-center justify-center overflow-hidden"
          style={{
            minWidth: 180,
            maxWidth: 320,
            height: 48,
            paddingLeft: 28,
            paddingRight: 28,
            borderRadius: 9999,
            background: '#1e1e2e',
            border: selected ? '2px solid #6366f1' : '2px solid transparent',
            boxShadow: selected
              ? '0 0 0 4px rgba(99,102,241,0.15), 0 8px 24px rgba(0,0,0,0.5)'
              : '0 4px 20px rgba(0,0,0,0.4)',
            transition: 'all 150ms ease',
          }}
        >
          {editingTitle ? (
            <input
              ref={titleInputRef}
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveTitle();
                if (e.key === 'Escape') { setEditingTitle(false); setTitleDraft(title); }
              }}
              className="bg-transparent border-none outline-none text-center"
              style={{
                color: '#ffffff',
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: 15,
                fontWeight: 500,
                width: '100%',
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span
              className="truncate"
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: 15,
                fontWeight: 500,
                color: '#ffffff',
                textAlign: 'center',
                lineHeight: 1.4,
              }}
            >
              {title || 'Untitled'}
            </span>
          )}
        </div>

        {/* Add child button for root */}
        {(hovered || selected) && (
          <button
            onClick={(e) => { e.stopPropagation(); onAddChild(); }}
            className="absolute flex items-center justify-center"
            style={{
              right: -13, top: '50%', marginTop: -13,
              width: 26, height: 26, borderRadius: '50%',
              background: '#6366f1', color: '#fff',
              boxShadow: '0 2px 6px rgba(99,102,241,0.4)',
              border: '2px solid #1e1e2e',
            }}
            title="Add linked note"
          >
            <Plus size={13} strokeWidth={2.5} />
          </button>
        )}

        {/* Attach button for root */}
        {hovered && !showAttachMenu && (
          <button
            onClick={(e) => { e.stopPropagation(); setShowAttachMenu(true); }}
            className="absolute flex items-center justify-center"
            style={{
              left: -13, top: '50%', marginTop: -13,
              width: 26, height: 26, borderRadius: '50%',
              background: '#6366f1', color: '#fff',
              boxShadow: '0 2px 6px rgba(99,102,241,0.4)',
              border: '2px solid #1e1e2e',
            }}
            title="Attach"
          >
            <Paperclip size={12} strokeWidth={2.5} />
          </button>
        )}
        {showAttachMenu && (
          <button
            onClick={(e) => { e.stopPropagation(); setShowAttachMenu(false); }}
            className="absolute flex items-center justify-center"
            style={{ left: -13, top: '50%', marginTop: -13, width: 26, height: 26, borderRadius: '50%', background: '#ef4444', color: '#fff', boxShadow: '0 2px 6px rgba(239,68,68,0.4)', border: '2px solid #1e1e2e' }}
            title="Close"
          >
            <X size={12} strokeWidth={2.5} />
          </button>
        )}

        {showAttachMenu && (
          <div ref={menuRef} className="absolute z-50" style={{ left: '50%', marginLeft: -70, top: '100%', marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col gap-1 p-1.5" style={{ background: 'var(--luna-toolbar-bg)', borderRadius: 10, boxShadow: '0 8px 24px var(--luna-shadow)', border: '1px solid var(--luna-border)', minWidth: 130 }}>
              <button onClick={(e) => { e.stopPropagation(); imageInputRef.current?.click(); }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm" style={{ color: 'var(--luna-text)' }} onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')} onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                <ImagePlus size={14} style={{ color: 'var(--luna-accent-light)' }} /> Add image
              </button>
              <button onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm" style={{ color: 'var(--luna-text)' }} onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')} onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                <FileText size={14} style={{ color: 'var(--luna-accent-light)' }} /> Add file
              </button>
            </div>
            <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
          </div>
        )}
      </div>
    );
  }

  // ---- CHILD NODE: white rounded rect, compact, subtle shadow ----
  const hasImage = previewImage || data.hasImage;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      onDoubleClick={(e) => {
        if (isMindMapView) { e.stopPropagation(); setEditingTitle(true); setTitleDraft(title); }
      }}
      className="relative cursor-pointer select-none"
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />

      <div
        className="flex flex-col items-stretch overflow-hidden"
        style={{
          minWidth: 56,
          maxWidth: 180,
          borderRadius: 10,
          background: 'var(--luna-node-bg)',
          border: `1px solid ${selected ? '#6366f1' : hovered ? 'rgba(99,102,241,0.35)' : 'var(--luna-node-border)'}`,
          boxShadow: selected
            ? '0 0 0 3px rgba(99,102,241,0.12), 0 2px 8px var(--luna-shadow)'
            : '0 1px 3px var(--luna-shadow)',
          transition: 'all 150ms ease',
        }}
      >
        {/* Title row */}
        <div className="flex items-center gap-1.5 px-3 py-1.5">
          {fileCount > 0 && (
            <div className="flex items-center gap-0.5 px-1 py-0.5 rounded" style={{ background: 'var(--luna-accent-bg)' }}>
              <Paperclip size={8} style={{ color: 'var(--luna-accent-light)' }} />
              <span className="text-[8px] font-medium" style={{ color: 'var(--luna-accent-light)' }}>{fileCount}</span>
            </div>
          )}
          {editingTitle ? (
            <input
              ref={titleInputRef}
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveTitle();
                if (e.key === 'Escape') { setEditingTitle(false); setTitleDraft(title); }
              }}
              className="flex-1 min-w-0 bg-transparent border-none outline-none"
              style={{
                color: 'var(--luna-text)',
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: 13,
                fontWeight: 400,
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span
              className="truncate"
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: 13,
                fontWeight: 500,
                color: 'var(--luna-text-secondary)',
                lineHeight: 1.2,
              }}
            >
              {title || 'Untitled'}
            </span>
          )}
          {hasImage && !previewImage && (
            <ImagePlus size={11} style={{ color: 'var(--luna-accent-light)', flexShrink: 0 }} />
          )}
        </div>

        {/* Image below title — natural ratio */}
        {previewImage && (
          <div className="w-full px-2 pb-2">
            <img
              src={previewImage}
              alt=""
              className="w-full block"
              style={{ objectFit: 'contain', maxHeight: 140, borderRadius: 6 }}
            />
          </div>
        )}
      </div>

      {/* "+" add child button — right side, subtle */}
      {(hovered || selected) && !showAttachMenu && (
        <button
          onClick={(e) => { e.stopPropagation(); onAddChild(); }}
          className="absolute flex items-center justify-center"
          style={{
            right: -12, top: '50%', marginTop: -12,
            width: 24, height: 24, borderRadius: '50%',
            background: '#6366f1', color: '#fff',
            boxShadow: '0 2px 6px rgba(99,102,241,0.3)',
            border: '2px solid var(--luna-bg-base)',
          }}
          title="Add linked note"
        >
          <Plus size={12} strokeWidth={2.5} />
        </button>
      )}

      {/* Attach button — left side */}
      {hovered && !showAttachMenu && (
        <button
          onClick={(e) => { e.stopPropagation(); setShowAttachMenu(true); }}
          className="absolute flex items-center justify-center"
          style={{
            left: -12, top: '50%', marginTop: -12,
            width: 24, height: 24, borderRadius: '50%',
            background: '#6366f1', color: '#fff',
            boxShadow: '0 2px 6px rgba(99,102,241,0.3)',
            border: '2px solid var(--luna-bg-base)',
          }}
          title="Attach"
        >
          <Paperclip size={11} strokeWidth={2.5} />
        </button>
      )}

      {showAttachMenu && (
        <button
          onClick={(e) => { e.stopPropagation(); setShowAttachMenu(false); }}
          className="absolute flex items-center justify-center"
          style={{ left: -12, top: '50%', marginTop: -12, width: 24, height: 24, borderRadius: '50%', background: '#ef4444', color: '#fff', boxShadow: '0 2px 6px rgba(239,68,68,0.3)', border: '2px solid var(--luna-bg-base)' }}
          title="Close"
        >
          <X size={11} strokeWidth={2.5} />
        </button>
      )}

      {showAttachMenu && (
        <div ref={menuRef} className="absolute z-50" style={{ left: '50%', marginLeft: -70, top: '100%', marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
          <div className="flex flex-col gap-1 p-1.5" style={{ background: 'var(--luna-toolbar-bg)', borderRadius: 10, boxShadow: '0 8px 24px var(--luna-shadow)', border: '1px solid var(--luna-border)', minWidth: 130 }}>
            <button onClick={(e) => { e.stopPropagation(); imageInputRef.current?.click(); }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm" style={{ color: 'var(--luna-text)' }} onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')} onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
              <ImagePlus size={14} style={{ color: 'var(--luna-accent-light)' }} /> Add image
            </button>
            <button onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm" style={{ color: 'var(--luna-text)' }} onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--luna-accent-bg)')} onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
              <FileText size={14} style={{ color: 'var(--luna-accent-light)' }} /> Add file
            </button>
          </div>
          <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
        </div>
      )}
    </div>
  );
}

export default memo(GraphNodeComponent);
