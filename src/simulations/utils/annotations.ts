export interface Annotation {
  id: string;
  x: number;
  y: number;
  label: string;
  color: string;
  description: string;
}

export function drawAnnotationLabels(
  ctx: CanvasRenderingContext2D,
  annotations: Annotation[],
  hoveredId: string | null,
  mouseX: number,
  mouseY: number
) {
  for (const ann of annotations) {
    ctx.fillStyle = ann.color;
    ctx.font = 'bold 11px Outfit';
    const textWidth = ctx.measureText(ann.label).width;

    const bgColor = ann.color + '33';
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    (ctx as any).roundRect?.(ann.x - 4, ann.y - 10, textWidth + 10, 18, 4) ?? ctx.rect(ann.x - 4, ann.y - 10, textWidth + 10, 18);
    ctx.fill();

    ctx.fillStyle = ann.color;
    ctx.fillText(ann.label, ann.x + 1, ann.y + 3);

    if (hoveredId === ann.id) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.beginPath();
      (ctx as any).roundRect?.(mouseX + 12, mouseY - 10, 220, 40, 6) ?? ctx.rect(mouseX + 12, mouseY - 10, 220, 40);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 12px Outfit';
      ctx.fillText(ann.label, mouseX + 18, mouseY + 6);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Outfit';
      const lines = wrapText(ctx, ann.description, 200);
      lines.forEach((line, i) => {
        ctx.fillText(line, mouseX + 18, mouseY + 24 + i * 14);
      });
    }
  }
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? current + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function findNearestAnnotation(
  annotations: Annotation[],
  mx: number, my: number,
  threshold: number = 20
): Annotation | null {
  let nearest: Annotation | null = null;
  let minDist = threshold;
  for (const ann of annotations) {
    const dx = ann.x - mx;
    const dy = ann.y - my;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < minDist) {
      minDist = dist;
      nearest = ann;
    }
  }
  return nearest;
}
