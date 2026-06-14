export function drawGlow(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  radius: number,
  color: string,
  intensity: number = 0.2
) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.globalAlpha = intensity;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  radius: number,
  baseColor: string,
  glowColor: string = baseColor,
  glowSize: number = 0
) {
  if (glowSize > 0) {
    ctx.shadowBlur = glowSize;
    ctx.shadowColor = glowColor;
  }

  const gradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, radius * 0.1, x, y, radius);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.2, baseColor);
  gradient.addColorStop(1, darkenColor(baseColor, 0.4));

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  color: string,
  lineWidth: number = 2,
  headSize: number = 8
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1) return;

  const nx = dx / len;
  const ny = dy / len;

  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - nx * headSize - ny * headSize * 0.4, y2 - ny * headSize + nx * headSize * 0.4);
  ctx.lineTo(x2 - nx * headSize + ny * headSize * 0.4, y2 - ny * headSize - nx * headSize * 0.4);
  ctx.closePath();
  ctx.fill();
}

function darkenColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.floor(((num >> 16) & 255) * (1 - amount));
  const g = Math.floor(((num >> 8) & 255) * (1 - amount));
  const b = Math.floor((num & 255) * (1 - amount));
  return `rgb(${r},${g},${b})`;
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number, height: number,
  color1: string = '#0c1a2e',
  color2: string = '#060d1a'
) {
  const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.7);
  bg.addColorStop(0, color1);
  bg.addColorStop(1, color2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
}

export function drawStars(
  ctx: CanvasRenderingContext2D,
  width: number, height: number,
  stars: { x: number; y: number; size: number; alpha: number }[]
) {
  stars.forEach(s => {
    ctx.fillStyle = `rgba(148, 163, 184, ${s.alpha})`;
    ctx.beginPath();
    ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function generateStars(count: number = 60) {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random() * 1.5 + 0.3,
    alpha: Math.random() * 0.4 + 0.1,
  }));
}

export function drawInfoPanel(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  width: number, height: number,
  lines: { text: string; color?: string; bold?: boolean }[],
  bgColor: string = 'rgba(6, 13, 26, 0.7)',
  borderColor: string = 'rgba(56, 189, 248, 0.3)'
) {
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  (ctx as any).roundRect?.(x, y, width, height, 10) ?? ctx.rect(x, y, width, height);
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  (ctx as any).roundRect?.(x, y, width, height, 10) ?? ctx.rect(x, y, width, height);
  ctx.stroke();

  lines.forEach((line, i) => {
    ctx.fillStyle = line.color ?? 'rgba(148, 163, 184, 0.8)';
    ctx.font = line.bold ? 'bold 11px Outfit' : '11px Outfit';
    ctx.fillText(line.text, x + 12, y + 18 + i * 16);
  });
}
