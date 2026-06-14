import React from 'react';
import type { Annotation } from '../simulations/utils/annotations';

interface AnnotationOverlayProps {
  annotations: Annotation[];
  hoveredId: string | null;
  mouseX: number;
  mouseY: number;
  containerRect: DOMRect | null;
}

const AnnotationOverlay: React.FC<AnnotationOverlayProps> = ({
  annotations,
  hoveredId,
  mouseX,
  mouseY,
  containerRect,
}) => {
  const hovered = annotations.find(a => a.id === hoveredId);

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 10 }}>
      {annotations.map(ann => (
        <div
          key={ann.id}
          className="absolute px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap"
          style={{
            left: ann.x,
            top: ann.y,
            color: ann.color,
            backgroundColor: ann.color + '22',
            border: `1px solid ${ann.color}44`,
            transform: 'translate(-50%, -100%) translateY(-4px)',
          }}
        >
          {ann.label}
        </div>
      ))}

      {hovered && containerRect && (
        <div
          className="absolute z-20 px-3 py-2 rounded-lg shadow-xl pointer-events-none"
          style={{
            left: mouseX - containerRect.left + 14,
            top: mouseY - containerRect.top - 10,
            backgroundColor: '#0f172a',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            maxWidth: '220px',
          }}
        >
          <div style={{ color: hovered.color, fontSize: '12px', fontWeight: 700, marginBottom: 2 }}>
            {hovered.label}
          </div>
          <div style={{ color: '#94a3b8', fontSize: '11px', lineHeight: 1.4 }}>
            {hovered.description}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnotationOverlay;
