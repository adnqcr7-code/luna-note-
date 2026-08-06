'use client';

import { useCallback, useMemo } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useAllNotes, useAllLinks, createNote, updateNote } from '@/hooks/useNotes';
import { buildLocalGraph, buildGlobalGraph } from '@/lib/graphBuilder';
import { useAppStore } from '@/hooks/useAppStore';
import GraphNode from './GraphNode';
import { GraphControls } from './GraphControls';
import { CreativeToolbar } from './CreativeToolbar';
import { DrawingCanvas } from './DrawingCanvas';
import { useEffect } from 'react';
import { FileEdit, Sun, Moon } from 'lucide-react';

const nodeTypes = { lunaNode: GraphNode };

function GraphInner() {
  const notes = useAllNotes();
  const links = useAllLinks();
  const activeNoteId = useAppStore((s) => s.activeNoteId);
  const setActiveNoteId = useAppStore((s) => s.setActiveNoteId);
  const graphGlobal = useAppStore((s) => s.graphGlobal);
  const setGraphGlobal = useAppStore((s) => s.setGraphGlobal);
  const canvasTool = useAppStore((s) => s.canvasTool);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  const currentNote = useMemo(
    () => notes?.find((n) => n.id === activeNoteId) ?? notes?.[0],
    [notes, activeNoteId]
  );

  const graphData = useMemo(() => {
    if (!notes || !links) return { nodes: [], edges: [] };
    if (graphGlobal || !currentNote) {
      return buildGlobalGraph(notes, links);
    }
    return buildLocalGraph(currentNote, notes, links);
  }, [notes, links, currentNote, graphGlobal]);

  const handleAddChild = useCallback(
    async (parentId: string, parentTitle: string) => {
      const child = await createNote({
        title: 'New note',
        content: `<h1>New note</h1><p></p>`,
      });
      const parent = notes?.find((n) => n.id === parentId);
      if (parent) {
        const linkHtml = `<p>Linked from <a data-type="wiki-link" data-note-id="${parentId}">${parentTitle}</a></p>`;
        await updateNote(child.id, { content: `<h1>New note</h1>${linkHtml}` });
        const parentContent = parent.content + `<p><a data-type="wiki-link" data-note-id="${child.id}">${child.title || 'New note'}</a></p>`;
        await updateNote(parentId, { content: parentContent });
      }
      setActiveNoteId(child.id);
    },
    [notes, setActiveNoteId]
  );

  const initialNodes: Node[] = useMemo(
    () =>
      graphData.nodes.map((n) => ({
        id: n.id,
        type: 'lunaNode',
        position: { x: n.x, y: n.y },
        data: {
          title: n.title,
          isRoot: n.isRoot,
          hasImage: n.hasImage,
          imageUrl: n.imageUrl,
          fileCount: n.fileCount,
          onSelect: () => setActiveNoteId(n.id),
          onAddChild: () => handleAddChild(n.id, n.title),
          noteId: n.id,
          isMindMapView: true,
        },
      })),
    [graphData.nodes, setActiveNoteId, handleAddChild]
  );

  // Use default bezier edges for organic curved connections like the reference
  const initialEdges: Edge[] = useMemo(
    () =>
      graphData.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'default',
        style: {
          stroke: 'var(--luna-edge)',
          strokeWidth: 1.25,
        },
        animated: false,
      })),
    [graphData.edges]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => setNodes(initialNodes), [initialNodes, setNodes]);
  useEffect(() => setEdges(initialEdges), [initialEdges, setEdges]);

  const onNodeDragStop = useCallback(
    async (_: unknown, node: Node) => {
      if (!currentNote) return;
      const positions = { ...currentNote.graphPositions, [node.id]: node.position };
      await updateNote(currentNote.id, { graphPositions: positions });
    },
    [currentNote]
  );

  const onPaneDoubleClick = useCallback(async () => {
    if (canvasTool !== 'select') return;
    const note = await createNote({ title: 'New note', content: '<h1>New note</h1><p></p>' });
    setActiveNoteId(note.id);
  }, [setActiveNoteId, canvasTool]);

  if (!notes || notes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full" style={{ background: 'var(--luna-canvas-bg)' }}>
        <p style={{ color: 'var(--luna-text-muted)' }}>Create a note to see your graph.</p>
      </div>
    );
  }

  const isDrawingMode = canvasTool === 'pen' || canvasTool === 'eraser';

  return (
    <div className="relative w-full h-full" style={{ background: 'var(--luna-canvas-bg)' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={isDrawingMode ? undefined : onNodesChange}
        onEdgesChange={isDrawingMode ? undefined : onEdgesChange}
        onNodeDragStop={onNodeDragStop}
        onDoubleClick={onPaneDoubleClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          type: 'default',
          style: { stroke: 'var(--luna-edge)', strokeWidth: 1.25 },
        }}
        connectionLineStyle={{ stroke: 'var(--luna-accent)', strokeWidth: 2 }}
        nodesDraggable={!isDrawingMode}
        elementsSelectable={!isDrawingMode}
        panOnDrag={canvasTool === 'select' ? true : false}
        panOnScroll={canvasTool === 'select'}
      >
        <Background
          variant={BackgroundVariant.Dots}
          color="var(--luna-canvas-dot)"
          gap={24}
          size={1.5}
        />
      </ReactFlow>

      {/* Drawing overlay */}
      <DrawingCanvas />

      {/* Toolbars */}
      <CreativeToolbar />
      <GraphControls isGlobal={graphGlobal} onToggleMode={() => setGraphGlobal(!graphGlobal)} />

      {/* Floating header for mind map mode */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <button
          onClick={() => setViewMode('editor')}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150"
          style={{
            background: 'var(--luna-bg-elevated)',
            color: 'var(--luna-text-secondary)',
            border: '1px solid var(--luna-border)',
            boxShadow: '0 2px 12px var(--luna-shadow)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--luna-accent-bg)';
            e.currentTarget.style.color = 'var(--luna-accent-light)';
            e.currentTarget.style.borderColor = 'var(--luna-accent-light)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--luna-bg-elevated)';
            e.currentTarget.style.color = 'var(--luna-text-secondary)';
            e.currentTarget.style.borderColor = 'var(--luna-border)';
          }}
          title="Switch to editor"
        >
          <FileEdit size={14} />
          Editor
        </button>
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center p-2 rounded-xl transition-all duration-150"
          style={{
            background: 'var(--luna-bg-elevated)',
            color: 'var(--luna-text-secondary)',
            border: '1px solid var(--luna-border)',
            boxShadow: '0 2px 12px var(--luna-shadow)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--luna-accent-bg)';
            e.currentTarget.style.color = 'var(--luna-accent-light)';
            e.currentTarget.style.borderColor = 'var(--luna-accent-light)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--luna-bg-elevated)';
            e.currentTarget.style.color = 'var(--luna-text-secondary)';
            e.currentTarget.style.borderColor = 'var(--luna-border)';
          }}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </div>
  );
}

export function GraphView() {
  return (
    <ReactFlowProvider>
      <GraphInner />
    </ReactFlowProvider>
  );
}
