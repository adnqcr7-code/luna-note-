'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import { updateNote, removeAttachmentFromNote } from '@/hooks/useNotes';
import type { Note } from '@/types/note';
import {
  Bold, Italic, Strikethrough, Code,
  Heading1, Heading2, List, ListOrdered,
  Quote, Minus, CheckSquare, X, Paperclip,
} from 'lucide-react';

export function NoteEditor({ note }: { note: Note }) {
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Image.configure({ inline: false }),
      Placeholder.configure({ placeholder: 'Start writing something lovely...' }),
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: note.content,
    onUpdate: ({ editor: ed }) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        const html = ed.getHTML();
        const text = ed.getText();
        updateNote(note.id, { content: html, contentText: text });
      }, 400);
    },
    editorProps: {
      attributes: { class: 'luna-editor outline-none' },
    },
  });

  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      const currentContent = editor.getHTML();
      if (currentContent !== note.content) {
        editor.commands.setContent(note.content);
      }
    }
  }, [note.id, note.content, editor]);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(note.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setTitleDraft(note.title); }, [note.title]);

  const saveTitle = useCallback(() => {
    setEditingTitle(false);
    if (titleDraft !== note.title) updateNote(note.id, { title: titleDraft });
  }, [titleDraft, note.id, note.title]);

  const handleRemoveAttachment = useCallback(async (attachmentId: string) => {
    await removeAttachmentFromNote(note.id, attachmentId);
  }, [note.id]);

  return (
    <div className="h-full flex flex-col luna-pop" style={{ background: 'var(--luna-bg-panel)', backgroundImage: 'radial-gradient(var(--luna-border-subtle) 1px, transparent 1.2px)', backgroundSize: '24px 24px' }}>
      {/* Title */}
      <div className="px-5 sm:px-8 pt-7 pb-2 w-full max-w-3xl mx-auto">
        {editingTitle ? (
          <input
            ref={titleInputRef}
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => e.key === 'Enter' && saveTitle()}
            className="w-full text-3xl sm:text-4xl font-black bg-transparent border-none outline-none"
            style={{ color: 'var(--luna-text)' }}
            autoFocus
          />
        ) : (
          <h1
            onClick={() => { setEditingTitle(true); setTitleDraft(note.title); }}
            className="text-3xl sm:text-4xl font-black cursor-text leading-tight"
            style={{ color: 'var(--luna-text)' }}
          >
            {note.title || 'Untitled'}
          </h1>
        )}
      </div>

      {/* Toolbar */}
      {editor && (
        <div
          className="flex items-center gap-0.5 mx-5 sm:mx-8 my-2 px-3 py-1.5 rounded-full border flex-shrink-0 flex-nowrap overflow-x-auto w-fit max-w-[calc(100%-2.5rem)] shadow-sm"
          style={{ borderColor: 'var(--luna-border-subtle)', background: 'var(--luna-bg-elevated)' }}
        >
          <ToolbarBtn icon={Bold} onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} />
          <ToolbarBtn icon={Italic} onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} />
          <ToolbarBtn icon={Strikethrough} onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} />
          <ToolbarBtn icon={Code} onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} />
          <div className="w-px h-5 mx-1" style={{ background: 'var(--luna-border)' }} />
          <ToolbarBtn icon={Heading1} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} />
          <ToolbarBtn icon={Heading2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} />
          <div className="w-px h-5 mx-1" style={{ background: 'var(--luna-border)' }} />
          <ToolbarBtn icon={List} onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} />
          <ToolbarBtn icon={ListOrdered} onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} />
          <ToolbarBtn icon={CheckSquare} onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive('taskList')} />
          <div className="w-px h-5 mx-1" style={{ background: 'var(--luna-border)' }} />
          <ToolbarBtn icon={Quote} onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} />
          <ToolbarBtn icon={Minus} onClick={() => editor.chain().focus().setHorizontalRule().run()} active={false} />
        </div>
      )}

      {/* Editor content */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-8 pb-10 pt-3 w-full max-w-3xl mx-auto">
        <EditorContent editor={editor} />
      </div>

      {/* Attachments */}
      {note.attachments.length > 0 && (
        <div
          className="flex-shrink-0 px-8 py-3 border-t"
          style={{ borderColor: 'var(--luna-border)', background: 'var(--luna-bg-elevated)' }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <Paperclip size={13} style={{ color: 'var(--luna-text-muted)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--luna-text-muted)' }}>
              {note.attachments.length} attachment{note.attachments.length !== 1 ? 's' : ''}
            </span>
            {note.attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg group"
                style={{ background: 'var(--luna-bg-panel)', border: '1px solid var(--luna-border)' }}
              >
                {att.type === 'image' ? (
                  <img src={att.dataUrl} alt={att.name} className="w-6 h-6 rounded object-cover" />
                ) : (
                  <Paperclip size={12} style={{ color: 'var(--luna-text-muted)' }} />
                )}
                <span className="text-xs truncate max-w-[100px]" style={{ color: 'var(--luna-text-secondary)' }}>
                  {att.name}
                </span>
                <button
                  onClick={() => handleRemoveAttachment(att.id)}
                  className="ml-0.5 p-0.5 rounded transition-opacity"
                  style={{ color: 'var(--luna-text-muted)', opacity: 0.5 }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = '#ef4444'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = '0.5'; e.currentTarget.style.color = 'var(--luna-text-muted)'; }}
                  title="Remove attachment"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ToolbarBtn({ icon: Icon, onClick, active }: { icon: React.ElementType; onClick: () => void; active: boolean }) {
  return (
    <button
      onClick={onClick}
      className="p-2 rounded-full transition-all hover:scale-110 active:scale-95"
      style={{
        color: active ? 'var(--luna-accent-light)' : 'var(--luna-text-muted)',
        background: active ? 'var(--luna-accent-bg)' : 'transparent',
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'var(--luna-accent-bg)'; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      <Icon size={15} />
    </button>
  );
}
