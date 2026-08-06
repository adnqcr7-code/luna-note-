'use client';

import { useRef, useEffect, useCallback } from 'react';
import { useAppStore, type CanvasTool } from '@/hooks/useAppStore';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  id: number;
  points: Point[];
  color: string;
  width: number;
}

const PEN_COLOR = '#818cf8';
const PEN_WIDTH = 2.5;
const ERASER_RADIUS = 12;

let strokeIdCounter = 0;

export function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const eraserCursorRef = useRef<HTMLDivElement>(null);
  const canvasTool = useAppStore((s) => s.canvasTool);

  // Use refs for drawing state to avoid closure/stale-state issues
  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<Point | null>(null);

  const isActive = canvasTool === 'pen' || canvasTool === 'eraser';

  const drawStrokePath = useCallback((ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (stroke.points.length < 2) return;
    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.globalCompositeOperation = 'source-over';

    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let i = 1; i < stroke.points.length; i++) {
      const prev = stroke.points[i - 1];
      const curr = stroke.points[i];
      const mx = (prev.x + curr.x) / 2;
      const my = (prev.y + curr.y) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
    }
    const last = stroke.points[stroke.points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }, []);

  // Imperative redraw - clears canvas and redraws all strokes
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';

    const allStrokes = strokesRef.current;
    for (const stroke of allStrokes) {
      drawStrokePath(ctx, stroke);
    }

    const current = currentStrokeRef.current;
    if (current) {
      drawStrokePath(ctx, current);
    }
  }, [drawStrokePath]);

  // Resize canvas to match container (with DPR support)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = container.clientWidth;
      const h = container.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(dpr, dpr);
      redrawCanvas();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [redrawCanvas]);

  // Redraw when tool changes (to ensure canvas is in sync)
  useEffect(() => {
    redrawCanvas();
  }, [canvasTool, redrawCanvas]);

  const getPoint = useCallback((e: React.MouseEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  // Hit test: check if a point is within ERASER_RADIUS of any point on a stroke
  const isStrokeHit = useCallback((stroke: Stroke, px: number, py: number): boolean => {
    for (const pt of stroke.points) {
      const dx = pt.x - px;
      const dy = pt.y - py;
      if (dx * dx + dy * dy <= ERASER_RADIUS * ERASER_RADIUS) {
        return true;
      }
    }
    // Also check midpoints between consecutive points for smoother hit detection
    for (let i = 0; i < stroke.points.length - 1; i++) {
      const a = stroke.points[i];
      const b = stroke.points[i + 1];
      // Sample 3 points along the segment
      for (let t = 0.25; t <= 0.75; t += 0.25) {
        const mx = a.x + (b.x - a.x) * t;
        const my = a.y + (b.y - a.y) * t;
        const dx = mx - px;
        const dy = my - py;
        if (dx * dx + dy * dy <= ERASER_RADIUS * ERASER_RADIUS) {
          return true;
        }
      }
    }
    return false;
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!isActive) return;
    e.stopPropagation();
    e.preventDefault();

    const pt = getPoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    if (canvasTool === 'pen') {
      const stroke: Stroke = {
        id: ++strokeIdCounter,
        points: [pt],
        color: PEN_COLOR,
        width: PEN_WIDTH,
      };
      currentStrokeRef.current = stroke;
      // Draw a dot at the starting point
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, PEN_WIDTH / 2, 0, Math.PI * 2);
          ctx.fillStyle = PEN_COLOR;
          ctx.fill();
        }
      }
    } else if (canvasTool === 'eraser') {
      // Erase any stroke that the eraser touches
      const before = strokesRef.current.length;
      strokesRef.current = strokesRef.current.filter(
        (s) => !isStrokeHit(s, pt.x, pt.y)
      );
      if (strokesRef.current.length !== before) {
        redrawCanvas();
      }
    }
  }, [isActive, canvasTool, getPoint, isStrokeHit, redrawCanvas]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    // Update eraser cursor position
    if (canvasTool === 'eraser' && eraserCursorRef.current) {
      const container = containerRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        eraserCursorRef.current.style.left = `${e.clientX - rect.left}px`;
        eraserCursorRef.current.style.top = `${e.clientY - rect.top}px`;
        eraserCursorRef.current.style.display = 'block';
      }
    }

    if (!isDrawingRef.current) return;
    e.stopPropagation();

    const pt = getPoint(e);

    if (canvasTool === 'pen') {
      const current = currentStrokeRef.current;
      if (!current) return;
      current.points.push(pt);
      currentStrokeRef.current = current;

      // Draw incrementally (just the new segment) for performance
      const canvas = canvasRef.current;
      if (canvas && lastPointRef.current) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const prev = lastPointRef.current;
          ctx.beginPath();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = current.color;
          ctx.lineWidth = current.width;
          ctx.globalCompositeOperation = 'source-over';
          const mx = (prev.x + pt.x) / 2;
          const my = (prev.y + pt.y) / 2;
          ctx.moveTo(prev.x, prev.y);
          ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }
      }
      lastPointRef.current = pt;
    } else if (canvasTool === 'eraser') {
      // Erase any stroke that the eraser touches as it moves
      const before = strokesRef.current.length;
      strokesRef.current = strokesRef.current.filter(
        (s) => !isStrokeHit(s, pt.x, pt.y)
      );
      if (strokesRef.current.length !== before) {
        redrawCanvas();
      }
    }
  }, [canvasTool, getPoint, isStrokeHit, redrawCanvas]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    if (canvasTool === 'pen') {
      const current = currentStrokeRef.current;
      if (current && current.points.length > 1) {
        strokesRef.current = [...strokesRef.current, current];
      }
      currentStrokeRef.current = null;
      // Full redraw to clean up any artifacts
      redrawCanvas();
    }

    lastPointRef.current = null;
  }, [canvasTool, redrawCanvas]);

  const handleMouseLeave = useCallback(() => {
    // Hide eraser cursor when mouse leaves
    if (eraserCursorRef.current) {
      eraserCursorRef.current.style.display = 'none';
    }
    // End drawing if mouse leaves canvas
    if (isDrawingRef.current) {
      handleMouseUp();
    }
  }, [handleMouseUp]);

  const handleMouseEnter = useCallback(() => {
    // Show eraser cursor when mouse enters
    if (canvasTool === 'eraser' && eraserCursorRef.current) {
      eraserCursorRef.current.style.display = 'block';
    }
  }, [canvasTool]);

  return (
    <div
      ref={containerRef}
      className={`drawing-canvas ${isActive ? 'active' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{
        cursor: isActive
          ? canvasTool === 'eraser'
            ? 'none'
            : 'crosshair'
          : 'default',
      }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
      />

      {/* Eraser cursor indicator - visible circle that follows the mouse */}
      {isActive && canvasTool === 'eraser' && (
        <div
          ref={eraserCursorRef}
          className="eraser-cursor-indicator"
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            display: 'none',
            width: ERASER_RADIUS * 2,
            height: ERASER_RADIUS * 2,
            borderRadius: '50%',
            border: '2px solid var(--luna-accent-light)',
            background: 'rgba(99, 102, 241, 0.1)',
            transform: 'translate(-50%, -50%)',
            zIndex: 100,
          }}
        />
      )}
    </div>
  );
}
