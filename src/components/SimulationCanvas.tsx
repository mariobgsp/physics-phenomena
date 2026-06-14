import React, { useEffect, useRef, useState, useCallback } from 'react';
import type { Annotation } from '../simulations/utils/annotations';
import { findNearestAnnotation, drawAnnotationLabels } from '../simulations/utils/annotations';
import AnnotationOverlay from './AnnotationOverlay';

interface SimulationCanvasProps {
  id: string;
  onDraw: (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => void;
  onUpdate?: (deltaTime: number, width: number, height: number) => void;
  onMouseMove?: (x: number, y: number) => void;
  onMouseDown?: (x: number, y: number) => void;
  onMouseUp?: (x: number, y: number) => void;
  getAnnotations?: () => Annotation[];
}

const SimulationCanvas: React.FC<SimulationCanvasProps> = ({
  id,
  onDraw,
  onUpdate,
  onMouseMove,
  onMouseDown,
  onMouseUp,
  getAnnotations,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(undefined);
  const previousTimeRef = useRef<number>(undefined);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [containerRect, setContainerRect] = useState<DOMRect | null>(null);

  const onDrawRef = useRef(onDraw);
  const onUpdateRef = useRef(onUpdate);
  const onMouseMoveRef = useRef(onMouseMove);
  const onMouseDownRef = useRef(onMouseDown);
  const onMouseUpRef = useRef(onMouseUp);
  const getAnnotationsRef = useRef(getAnnotations);

  useEffect(() => { onDrawRef.current = onDraw; });
  useEffect(() => { onUpdateRef.current = onUpdate; });
  useEffect(() => { onMouseMoveRef.current = onMouseMove; });
  useEffect(() => { onMouseDownRef.current = onMouseDown; });
  useEffect(() => { onMouseUpRef.current = onMouseUp; });
  useEffect(() => { getAnnotationsRef.current = getAnnotations; });

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
      }
      if (containerRef.current) {
        setContainerRect(containerRef.current.getBoundingClientRect());
      }
    };

    const animate = (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      if (previousTimeRef.current !== undefined) {
        const deltaTime = (time - previousTimeRef.current) / 1000;
        const cappedDelta = Math.min(deltaTime, 0.1);

        if (onUpdateRef.current) {
          onUpdateRef.current(cappedDelta, canvas.width, canvas.height);
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          onDrawRef.current(ctx, canvas.width, canvas.height, time);

          const annotFn = getAnnotationsRef.current;
          if (annotFn) {
            const currentAnnotations = annotFn();
            setAnnotations(currentAnnotations);
            drawAnnotationLabels(ctx, currentAnnotations, null, mouseRef.current.x, mouseRef.current.y);
          }
        }
      }

      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', handleResize);
    setTimeout(handleResize, 50);

    previousTimeRef.current = undefined;
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [id]);

  const getCanvasCoords = useCallback((
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return {
        x: (touch.clientX - rect.left) * (canvas.width / rect.width),
        y: (touch.clientY - rect.top) * (canvas.height / rect.height),
      };
    }
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = getCanvasCoords(e);
    mouseRef.current = c;

    const annotFn = getAnnotationsRef.current;
    if (annotFn) {
      const currentAnnotations = annotFn();
      const nearest = findNearestAnnotation(currentAnnotations, c.x, c.y, 25);
      setHoveredId(nearest?.id ?? null);
    }

    const fn = onMouseMoveRef.current;
    if (fn) fn(c.x, c.y);
  }, [getCanvasCoords]);

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ display: 'block' }}
        onMouseMove={handleMouseMove}
        onMouseDown={e => {
          const fn = onMouseDownRef.current;
          if (fn) { const c = getCanvasCoords(e); fn(c.x, c.y); }
        }}
        onMouseUp={e => {
          const fn = onMouseUpRef.current;
          if (fn) { const c = getCanvasCoords(e); fn(c.x, c.y); }
        }}
        onTouchMove={e => {
          const fn = onMouseMoveRef.current;
          if (fn) { const c = getCanvasCoords(e); fn(c.x, c.y); }
        }}
        onTouchStart={e => {
          const fn = onMouseDownRef.current;
          if (fn) { const c = getCanvasCoords(e); fn(c.x, c.y); }
        }}
        onTouchEnd={e => {
          const fn = onMouseUpRef.current;
          if (fn) { const c = getCanvasCoords(e); fn(c.x, c.y); }
        }}
      />
      {annotations.length > 0 && (
        <AnnotationOverlay
          annotations={annotations}
          hoveredId={hoveredId}
          mouseX={mouseRef.current.x}
          mouseY={mouseRef.current.y}
          containerRect={containerRect}
        />
      )}
    </div>
  );
};

export default SimulationCanvas;
