import type { Note, Link } from '@/types/note';
import type { GraphData, GraphNodeData, GraphEdgeData } from '@/types/graph';

/**
 * Horizontal tree layout — root on the left, children expand to the right.
 * Matches the reference mind map design.
 */
const HORIZONTAL_SPACING = 180; // Horizontal gap between depth levels
const VERTICAL_SPACING = 64; // Vertical gap between sibling nodes

function horizontalTreeLayout(
  rootId: string,
  adjacency: Map<string, Set<string>>,
  savedPositions: Record<string, { x: number; y: number }>
): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();
  const visited = new Set<string>([rootId]);

  // Place root at center-left
  positions.set(rootId, savedPositions[rootId] ?? { x: 0, y: 0 });

  function placeSubtree(
    nodeId: string,
    depth: number,
    yCenter: number,
    parentId: string | null
  ) {
    if (visited.has(nodeId) && depth > 0) return;
    visited.add(nodeId);

    const x = depth * HORIZONTAL_SPACING;
    if (savedPositions[nodeId]) {
      positions.set(nodeId, savedPositions[nodeId]);
    } else {
      positions.set(nodeId, { x, y: yCenter });
    }

    // Get children (excluding parent to avoid going back up the tree)
    const children = Array.from(adjacency.get(nodeId) ?? [])
      .filter((n) => n !== parentId && !visited.has(n));

    if (children.length === 0) return;

    // Calculate subtree heights
    const subtreeHeights = children.map((child) => {
      const childChildren = Array.from(adjacency.get(child) ?? [])
        .filter((n) => n !== nodeId);
      if (childChildren.length === 0) return VERTICAL_SPACING;
      let h = 0;
      for (const cc of childChildren) {
        const ccChildren = Array.from(adjacency.get(cc) ?? []).filter((n) => n !== child);
        h += ccChildren.length === 0 ? VERTICAL_SPACING : ccChildren.length * VERTICAL_SPACING;
      }
      return Math.max(h, VERTICAL_SPACING);
    });

    const totalHeight = subtreeHeights.reduce((a, b) => a + b, 0);
    let currentY = yCenter - totalHeight / 2;

    for (let i = 0; i < children.length; i++) {
      const childY = currentY + subtreeHeights[i] / 2;
      placeSubtree(children[i], depth + 1, childY, nodeId);
      currentY += subtreeHeights[i];
    }
  }

  // Start the layout from root
  placeSubtree(rootId, 0, 0, null);

  return positions;
}

function buildAdjacency(links: Link[]): Map<string, Set<string>> {
  const adjacency = new Map<string, Set<string>>();
  const add = (a: string, b: string) => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    adjacency.get(a)!.add(b);
  };
  for (const link of links) {
    add(link.sourceNoteId, link.targetNoteId);
    add(link.targetNoteId, link.sourceNoteId);
  }
  return adjacency;
}

export function buildLocalGraph(
  currentNote: Note,
  allNotes: Note[],
  links: Link[]
): GraphData {
  const adjacency = buildAdjacency(links);
  const neighborIds = adjacency.get(currentNote.id) ?? new Set<string>();
  const relevantIds = new Set<string>([currentNote.id, ...neighborIds]);

  for (const id of neighborIds) {
    const secondHop = adjacency.get(id) ?? new Set();
    for (const s of secondHop) relevantIds.add(s);
  }

  const notesById = new Map(allNotes.map((n) => [n.id, n]));
  const positions = horizontalTreeLayout(currentNote.id, adjacency, currentNote.graphPositions);

  const nodes: GraphNodeData[] = Array.from(relevantIds)
    .map((id) => notesById.get(id))
    .filter((n): n is Note => Boolean(n))
    .map((n) => ({
      id: n.id,
      title: n.title || 'Untitled',
      isRoot: n.id === currentNote.id,
      pinned: n.pinned,
      x: positions.get(n.id)?.x ?? 0,
      y: positions.get(n.id)?.y ?? 0,
      hasImage: n.attachments.some((a) => a.type === 'image'),
      imageUrl: n.attachments.find((a) => a.type === 'image')?.dataUrl ?? null,
      fileCount: n.attachments.filter((a) => a.type === 'file').length,
    }));

  // Deduplicate edges
  const seenPairs = new Set<string>();
  const edges: GraphEdgeData[] = [];
  for (const l of links) {
    if (!relevantIds.has(l.sourceNoteId) || !relevantIds.has(l.targetNoteId)) continue;
    const pair = [l.sourceNoteId, l.targetNoteId].sort().join('|');
    if (seenPairs.has(pair)) continue;
    seenPairs.add(pair);
    edges.push({ id: l.id, source: l.sourceNoteId, target: l.targetNoteId });
  }

  return { nodes, edges };
}

export function buildGlobalGraph(allNotes: Note[], links: Link[]): GraphData {
  const adjacency = buildAdjacency(links);

  let rootId = allNotes[0]?.id ?? '';
  let maxDegree = -1;
  for (const note of allNotes) {
    const degree = adjacency.get(note.id)?.size ?? 0;
    if (degree > maxDegree) {
      maxDegree = degree;
      rootId = note.id;
    }
  }

  const positions = rootId ? horizontalTreeLayout(rootId, adjacency, {}) : new Map();

  // Place orphans in a column on the far right
  let orphanY = 0;
  const orphans = allNotes.filter((n) => !positions.has(n.id));
  const maxDepth = allNotes.length > 0
    ? Math.max(...Array.from(positions.values()).map((p) => p.x / HORIZONTAL_SPACING))
    : 0;

  for (const orphan of orphans) {
    positions.set(orphan.id, { x: (maxDepth + 1) * HORIZONTAL_SPACING, y: orphanY });
    orphanY += VERTICAL_SPACING;
  }

  const nodes: GraphNodeData[] = allNotes.map((n) => ({
    id: n.id,
    title: n.title || 'Untitled',
    isRoot: n.id === rootId,
    pinned: n.pinned,
    x: positions.get(n.id)?.x ?? 0,
    y: positions.get(n.id)?.y ?? 0,
    hasImage: n.attachments.some((a) => a.type === 'image'),
    imageUrl: n.attachments.find((a) => a.type === 'image')?.dataUrl ?? null,
    fileCount: n.attachments.filter((a) => a.type === 'file').length,
  }));

  // Deduplicate edges
  const seenPairs = new Set<string>();
  const edges: GraphEdgeData[] = [];
  for (const l of links) {
    const pair = [l.sourceNoteId, l.targetNoteId].sort().join('|');
    if (seenPairs.has(pair)) continue;
    seenPairs.add(pair);
    edges.push({ id: l.id, source: l.sourceNoteId, target: l.targetNoteId });
  }

  return { nodes, edges };
}
