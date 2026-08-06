export type BlockStatus = 'idle' | 'saving' | 'saved';

export interface NoteProperty {
  key: string;
  value: string;
}

export interface NoteRevision {
  id: string;
  noteId: string;
  content: string;
  title: string;
  createdAt: number;
}

export interface NoteAttachment {
  id: string;
  name: string;
  type: 'image' | 'file';
  mimeType: string;
  dataUrl: string; // base64 data URL for images/files
  size: number; // bytes
  createdAt: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  contentText: string;
  folderId: string | null;
  tags: string[];
  pinned: boolean;
  isDaily: boolean;
  dailyDate: string | null;
  properties: NoteProperty[];
  templateOf: boolean;
  graphPositions: Record<string, { x: number; y: number }>;
  attachments: NoteAttachment[];
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  order: number;
}

export interface VaultImage {
  id: string;
  noteId: string;
  url: string;
  caption: string;
  source: 'unsplash' | 'pexels' | 'upload';
  createdAt: number;
}

export interface Link {
  id: string;
  sourceNoteId: string;
  targetNoteId: string;
  targetTitle: string;
}
