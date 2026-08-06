# Luna Notes

A local-first note-taking app that combines Obsidian-style wiki linking, Notion-style block editing, and MindMup-style mind maps in one workspace. Everything lives in your browser — no backend, no account, no sync server.

## Features

- **Rich block editor** — headings, lists, code blocks, and more, powered by Tiptap
- **Wiki-style linking** — link notes to each other and see the connections
- **Mind map / graph view** — visualize linked notes as an interactive, draggable graph built on React Flow
- **Freehand drawing** — sketch directly on the canvas with a pen and eraser tool
- **Attachments** — attach images and files to any note
- **Folders, tags, pinning, daily notes, templates**
- **Local-first storage** — notes are stored in IndexedDB via Dexie, entirely on-device

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- [Dexie](https://dexie.org/) (IndexedDB wrapper) for local persistence
- [Tiptap](https://tiptap.dev/) for the block editor
- [React Flow](https://reactflow.dev/) for the mind map / graph view

## Getting started

Requires Node.js 20+.

```bash
# install dependencies
npm install
# or: bun install / yarn / pnpm install

# run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). That's it — no environment variables or database setup required. All data is stored locally in your browser's IndexedDB.

### Build

```bash
npm run build
npm run start
```

## Project structure

```
src/
  app/            Next.js app router entry
  components/
    editor/       Block editor (Tiptap)
    graph/        Mind map / graph view, nodes, edges, drawing canvas
    layout/       App shell, top bar
    sidebar/      Note tree, folders, navigation
    shared/       Command palette and other shared UI
    ui/           shadcn/ui primitives
  hooks/          App state (Zustand-style store) and note operations
  lib/            IndexedDB schema (db.ts), graph layout, wiki-link parsing
  types/          Shared TypeScript types
```

## Known lint notes

`npm run lint` reports a handful of `react-hooks/set-state-in-effect` warnings from the newer React Compiler–oriented ESLint rules. These flag intentional, standard patterns (syncing local draft state from props, focusing an input on open, tracking `matchMedia` changes) rather than bugs, and have been left as-is.

## License

Personal project — no license specified yet.
