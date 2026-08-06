'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { syncLinksForNote, extractTags } from '@/lib/linkParser';
import type { Note, NoteAttachment } from '@/types/note';
import { nanoid } from 'nanoid';

export function useAllNotes() {
  return useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray(), [], []);
}

export function useNote(id: string | null) {
  return useLiveQuery(async () => {
    if (!id) return undefined;
    return db.notes.get(id);
  }, [id]);
}

export function useAllLinks() {
  return useLiveQuery(() => db.links.toArray(), [], []);
}

export function useBacklinks(noteId: string | null) {
  return useLiveQuery(async () => {
    if (!noteId) return [];
    const links = await db.links.where('targetNoteId').equals(noteId).toArray();
    const sources = await db.notes.bulkGet(links.map((l) => l.sourceNoteId));
    const result: { link: (typeof links)[number]; note: Note }[] = [];
    links.forEach((link, i) => {
      const note = sources[i];
      if (note) result.push({ link, note });
    });
    return result;
  }, [noteId]);
}

const emptyNote = (overrides: Partial<Note> = {}): Note => {
  const now = Date.now();
  return {
    id: nanoid(),
    title: '',
    content: '<p></p>',
    contentText: '',
    folderId: null,
    tags: [],
    pinned: false,
    isDaily: false,
    dailyDate: null,
    properties: [],
    templateOf: false,
    graphPositions: {},
    attachments: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
};

export async function createNote(overrides: Partial<Note> = {}): Promise<Note> {
  const note = emptyNote(overrides);
  await db.notes.add(note);
  return note;
}

export async function updateNote(
  id: string,
  patch: Partial<Pick<Note, 'title' | 'content' | 'contentText' | 'folderId' | 'pinned' | 'properties' | 'graphPositions' | 'attachments'>>
) {
  const tags = patch.contentText ? extractTags(patch.contentText) : undefined;
  await db.notes.update(id, {
    ...patch,
    ...(tags ? { tags } : {}),
    updatedAt: Date.now(),
  });

  if (patch.content !== undefined) {
    await syncLinksForNote(id, patch.content);
  }
}

export async function deleteNote(id: string) {
  await db.notes.delete(id);
  const outgoing = await db.links.where('sourceNoteId').equals(id).toArray();
  const incoming = await db.links.where('targetNoteId').equals(id).toArray();
  await db.links.bulkDelete([...outgoing, ...incoming].map((l) => l.id));
  await db.revisions.where('noteId').equals(id).delete();
}

export async function addAttachmentToNote(noteId: string, attachment: NoteAttachment) {
  const note = await db.notes.get(noteId);
  if (!note) return;
  const attachments = [...note.attachments, attachment];
  await db.notes.update(noteId, { attachments, updatedAt: Date.now() });
}

export async function removeAttachmentFromNote(noteId: string, attachmentId: string) {
  const note = await db.notes.get(noteId);
  if (!note) return;
  const attachments = note.attachments.filter((a) => a.id !== attachmentId);
  await db.notes.update(noteId, { attachments, updatedAt: Date.now() });
}

export async function getOrCreateDailyNote(dateStr: string): Promise<Note> {
  const existing = await db.notes.where('dailyDate').equals(dateStr).first();
  if (existing) return existing;

  const label = new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return createNote({
    title: `Daily — ${label}`,
    content: `<h1>Daily — ${label}</h1><p></p>`,
    isDaily: true,
    dailyDate: dateStr,
  });
}
