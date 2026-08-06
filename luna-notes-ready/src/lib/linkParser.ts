import type { Note, Link } from '@/types/note';
import { db } from '@/lib/db';

/**
 * Extract [[wiki-links]] from HTML content and register them in the links table.
 */
export async function syncLinksForNote(noteId: string, html: string) {
  // Parse wiki-links from HTML
  const regex = /data-type="wiki-link"\s+data-note-id="([^"]+)"/g;
  const targetIds: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    targetIds.push(match[1]);
  }

  // Remove existing outgoing links
  const existing = await db.links.where('sourceNoteId').equals(noteId).toArray();
  const existingTargetIds = new Set(existing.map((l) => l.targetNoteId));

  // Add new links
  for (const targetId of targetIds) {
    if (!existingTargetIds.has(targetId)) {
      const targetNote = await db.notes.get(targetId);
      await db.links.add({
        id: `link-${noteId}-${targetId}-${Date.now()}`,
        sourceNoteId: noteId,
        targetNoteId: targetId,
        targetTitle: targetNote?.title || 'Untitled',
      });
    }
  }

  // Remove links to targets no longer in content
  const targetIdSet = new Set(targetIds);
  for (const link of existing) {
    if (!targetIdSet.has(link.targetNoteId)) {
      await db.links.delete(link.id);
    }
  }
}

export function extractTags(text: string): string[] {
  const regex = /#(\w+)/g;
  const tags: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tags.push(match[1]);
  }
  return [...new Set(tags)];
}
