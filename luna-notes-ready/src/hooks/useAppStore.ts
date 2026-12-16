'use client';

import { create } from 'zustand';

export type ViewMode = 'editor' | 'graph';
export type CanvasTool = 'select' | 'pen' | 'eraser' | 'text' | 'shape';

interface AppState {
  activeNoteId: string | null;
  setActiveNoteId: (id: string | null) => void;

  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  leftSidebarOpen: boolean;
  toggleLeftSidebar: () => void;
  setLeftSidebarOpen: (open: boolean) => void;

  rightPanelOpen: boolean;
  toggleRightPanel: () => void;

  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  graphGlobal: boolean;
  setGraphGlobal: (global: boolean) => void;

  theme: 'dark' | 'light';
  toggleTheme: () => void;

  canvasTool: CanvasTool;
  setCanvasTool: (tool: CanvasTool) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeNoteId: null,
  setActiveNoteId: (id) => set({ activeNoteId: id }),

  viewMode: 'editor',
  setViewMode: (mode) => set({ viewMode: mode }),

  leftSidebarOpen: true,
  toggleLeftSidebar: () => set((s) => ({ leftSidebarOpen: !s.leftSidebarOpen })),
  setLeftSidebarOpen: (open) => set({ leftSidebarOpen: open }),

  rightPanelOpen: true,
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),

  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  graphGlobal: false,
  setGraphGlobal: (global) => set({ graphGlobal: global }),

  theme: 'light',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

  canvasTool: 'select',
  setCanvasTool: (tool) => set({ canvasTool: tool }),
}));
