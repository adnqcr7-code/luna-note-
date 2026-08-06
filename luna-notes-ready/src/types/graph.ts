export interface GraphNodeData {
  id: string;
  title: string;
  isRoot: boolean;
  pinned: boolean;
  x: number;
  y: number;
  hasImage: boolean;
  imageUrl: string | null;
  fileCount: number;
}

export interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
}

export type GraphMode = 'local' | 'global';
