import Dexie, { type Table } from 'dexie';
import type { Note, Folder, VaultImage, Link, NoteRevision } from '@/types/note';

class LunaDB extends Dexie {
  notes!: Table<Note, string>;
  folders!: Table<Folder, string>;
  links!: Table<Link, string>;
  images!: Table<VaultImage, string>;
  revisions!: Table<NoteRevision, string>;

  constructor() {
    super('luna-notes-db');
    this.version(1).stores({
      notes: 'id, folderId, isDaily, dailyDate, templateOf, updatedAt, title',
      folders: 'id, parentId, order',
      links: 'id, sourceNoteId, targetNoteId, targetTitle',
      images: 'id, noteId, createdAt',
      revisions: 'id, noteId, createdAt',
    });
  }
}

export const db = new LunaDB();

export async function seedIfEmpty() {
  const count = await db.notes.count();
  if (count > 0) return;

  const now = Date.now();
  const welcomeId = 'note-welcome';
  const gettingStartedId = 'note-getting-started';
  const mindMapsId = 'note-mind-maps';

  await db.notes.bulkAdd([
    {
      id: welcomeId,
      title: 'Welcome to Luna',
      content:
        '<h1>Welcome to Luna</h1>' +
        '<p>Hey, welcome in! Luna is your cozy little notebook — write notes, link them together, doodle, and watch your ideas turn into a mind map.</p>' +
        '<p>Start by exploring the <a data-type="wiki-link" data-note-id="' + mindMapsId + '">Mind Maps</a> view, or read the <a data-type="wiki-link" data-note-id="' + gettingStartedId + '">Getting Started</a> guide.</p>' +
        '<p>Fun stuff to try: hover over a node in the graph to add pictures, files, or child notes, and grab the pen tool to sketch right on the canvas. Everything saves in your browser automatically.</p>',
      contentText: 'Welcome to Luna. Luna is your quiet place to think. Start by exploring the Mind Maps view or read the Getting Started guide.',
      folderId: null,
      tags: ['guide'],
      pinned: true,
      isDaily: false,
      dailyDate: null,
      properties: [],
      templateOf: false,
      graphPositions: {},
      attachments: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: gettingStartedId,
      title: 'Getting Started',
      content:
        '<h1>Getting Started</h1>' +
        '<ul>' +
        '<li>Press <code>Cmd/Ctrl+K</code> to search your notes</li>' +
        '<li>Use <code>#tags</code> anywhere in a note to categorize it</li>' +
        '<li>Switch to the graph view to see how your notes connect</li>' +
        '<li>Hover a node to add <a data-type="wiki-link" data-note-id="' + mindMapsId + '">Mind Maps</a> or attach files</li>' +
        '<li>Use the pen and eraser tools to sketch on the canvas</li>' +
        '</ul>' +
        '<p>Check out the <a data-type="wiki-link" data-note-id="' + welcomeId + '">Welcome to Luna</a> note for an overview.</p>',
      contentText: 'Getting Started. Press Cmd K to search your notes. Use #tags to categorize. Switch to graph view.',
      folderId: null,
      tags: ['guide'],
      pinned: false,
      isDaily: false,
      dailyDate: null,
      properties: [],
      templateOf: false,
      graphPositions: {},
      attachments: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: mindMapsId,
      title: 'Mind Maps',
      content:
        '<h1>Mind Maps</h1>' +
        '<p>The graph view visualizes connections between your notes as an interactive mind map.</p>' +
        '<ul>' +
        '<li><strong>Add nodes</strong>: Double-click empty space to create a new note</li>' +
        '<li><strong>Link nodes</strong>: Hover a node and click the <strong>+</strong> button to add a linked child</li>' +
        '<li><strong>Attach files</strong>: Hover a node and click the <strong>paperclip</strong> button to add images or files</li>' +
        '<li><strong>Draw</strong>: Use the pen tool in the top toolbar to sketch directly on the canvas</li>' +
        '<li><strong>Erase</strong>: Switch to the eraser to remove entire strokes with one click</li>' +
        '</ul>' +
        '<p>See <a data-type="wiki-link" data-note-id="' + gettingStartedId + '">Getting Started</a> for more tips, or go back to <a data-type="wiki-link" data-note-id="' + welcomeId + '">Welcome to Luna</a>.</p>',
      contentText: 'Mind Maps. The graph view visualizes connections. Add nodes, link nodes, attach files, draw with pen, erase strokes.',
      folderId: null,
      tags: ['guide', 'mindmap'],
      pinned: false,
      isDaily: false,
      dailyDate: null,
      properties: [],
      templateOf: false,
      graphPositions: {},
      attachments: [],
      createdAt: now,
      updatedAt: now,
    },
  ]);

  // Create only one-directional links — buildAdjacency() makes them bidirectional for the graph.
  // This prevents duplicate edges.
  await db.links.bulkAdd([
    {
      id: 'link-welcome-getting',
      sourceNoteId: welcomeId,
      targetNoteId: gettingStartedId,
      targetTitle: 'Getting Started',
    },
    {
      id: 'link-welcome-mindmaps',
      sourceNoteId: welcomeId,
      targetNoteId: mindMapsId,
      targetTitle: 'Mind Maps',
    },
    {
      id: 'link-getting-mindmaps',
      sourceNoteId: gettingStartedId,
      targetNoteId: mindMapsId,
      targetTitle: 'Mind Maps',
    },
    {
      id: 'link-getting-welcome',
      sourceNoteId: gettingStartedId,
      targetNoteId: welcomeId,
      targetTitle: 'Welcome to Luna',
    },
    {
      id: 'link-mindmaps-getting',
      sourceNoteId: mindMapsId,
      targetNoteId: gettingStartedId,
      targetTitle: 'Getting Started',
    },
  ]);
}
