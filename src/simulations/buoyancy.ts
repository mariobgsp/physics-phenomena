import { ParamManager } from './utils/controls';
import type { Annotation } from './utils/annotations';

export const buoyancySimulation = () => {
  const params = new ParamManager({
    fluidDensity: 1.0,
    objectVolume: 0.8,
    gravity: 9.8,
  });

  const obj = {
    y: 80,
    vy: 0,
    mass: 5,
    volume: 8,
    gravity: 98,
    fluidDensity: 1.0,
    damping: 0.94,
    hue: 38,
  };

  let waveTime = 0;
  const bubbles: { x: number; y: number; r: number; vy: number; alpha: number }[] = [];

  const setParams = (p: Record<string, number>) => {
    params.set(p);
    obj.fluidDensity = params.get('fluidDensity');
    obj.volume = params.get('objectVolume') * 8;
    obj.gravity = params.get('gravity') * 10;
    obj.y = 80;
    obj.vy = 0;
    waveTime = 0;
    bubbles.length = 0;
  };

  const getParams = () => params.getAll();

  const restart = () => {
    obj.y = 80;
    obj.vy = 0;
    obj.gravity = params.get('gravity') * 10;
    obj.fluidDensity = params.get('fluidDensity');
    obj.volume = params.get('objectVolume') * 8;
    waveTime = 0;
    bubbles.length = 0;
  };

  const getAnnotations = (): Annotation[] => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 800;
    const h = typeof window !== 'undefined' ? window.innerHeight : 600;
    const cx = w / 2;
    const fluidLevel = h / 2;
    const blockH = 56;
    const by = obj.y - blockH / 2;
    const subDepth = Math.max(0, obj.y + 25 - fluidLevel);
    const subFrac = Math.min(1, Math.max(0, subDepth / blockH));

    return [
      {
        id: 'buoyantForce',
        x: cx,
        y: by - 30,
        label: 'Fb (Buoyancy)',
        color: '#38bdf8',
        description: `Upward force: ${(obj.fluidDensity * subDepth * 5 * obj.gravity * 0.05).toFixed(1)} N — increases with more submersion`,
      },
      {
        id: 'weight',
        x: cx + 40,
        y: by + blockH + 30,
        label: 'Fg (Weight)',
        color: '#f87171',
        description: `Downward force: ${(obj.mass * obj.gravity).toFixed(1)} N — constant regardless of submersion`,
      },
      {
        id: 'fluid',
        x: cx,
        y: fluidLevel + 40,
        label: `ρ = ${obj.fluidDensity.toFixed(1)}`,
        color: '#7dd3fc',
        description: `Fluid density — higher density = more buoyant force per volume displaced`,
      },
    ];
  };

  const update = (deltaTime: number, _width: number, height: number) => {
    waveTime += deltaTime;
    const fluidLevel = height / 2;
    const submergedDepth = Math.max(0, Math.min(obj.volume * 10, obj.y + 25 - fluidLevel));
    const displacedVolume = submergedDepth * 5;
    const buoyantForce = obj.fluidDensity * displacedVolume * obj.gravity * 0.05;
    const weightForce = obj.mass * obj.gravity;
    const netForce = weightForce - buoyantForce;

    obj.vy += (netForce / obj.mass) * deltaTime;
    obj.y += obj.vy * deltaTime;
    obj.vy *= obj.damping;

    if (submergedDepth > 5 && Math.random() < 0.15) {
      bubbles.push({
        x: (Math.random() - 0.5) * 40,
        y: obj.y + 25,
        r: Math.random() * 4 + 2,
        vy: -80 - Math.random() * 40,
        alpha: 0.7,
      });
    }

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y += b.vy * deltaTime;
      b.alpha -= deltaTime * 0.5;
      if (b.alpha <= 0 || b.y < fluidLevel - 10) bubbles.splice(i, 1);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const fluidLevel = height / 2;
    const cx = width / 2;

    const airBg = ctx.createLinearGradient(0, 0, 0, fluidLevel);
    airBg.addColorStop(0, '#0a1020');
    airBg.addColorStop(1, '#0d1828');
    ctx.fillStyle = airBg;
    ctx.fillRect(0, 0, width, fluidLevel);

    const waterBg = ctx.createLinearGradient(0, fluidLevel, 0, height);
    waterBg.addColorStop(0, 'rgba(14, 116, 163, 0.65)');
    waterBg.addColorStop(1, 'rgba(7, 60, 95, 0.9)');
    ctx.fillStyle = waterBg;
    ctx.fillRect(0, fluidLevel, width, height - fluidLevel);

    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(56, 189, 248, 0.5)';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x < width; x += 3) {
      const y = fluidLevel + Math.sin(x * 0.025 + waveTime * 2.5) * 6 + Math.sin(x * 0.05 + waveTime * 1.8) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.globalAlpha = 0.06;
    for (let i = 0; i < 8; i++) {
      const sx = (i * 137 + waveTime * 20) % width;
      const sy = fluidLevel + 20 + (i * 53) % (height - fluidLevel - 40);
      const sr = 20 + Math.sin(waveTime * 1.5 + i) * 8;
      const caust = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
      caust.addColorStop(0, '#7dd3fc');
      caust.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.fillStyle = caust;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    bubbles.forEach(b => {
      ctx.strokeStyle = `rgba(186, 230, 253, ${b.alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx + b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(186, 230, 253, ${b.alpha * 0.2})`;
      ctx.fill();
    });

    const blockW = 56, blockH = 56;
    const bx = cx - blockW / 2;
    const by = obj.y - blockH / 2;

    const subDepth = Math.max(0, obj.y + 25 - fluidLevel);
    if (subDepth > 0) {
      const sAlpha = Math.min(0.4, subDepth / 100);
      ctx.fillStyle = `rgba(0,0,0,${sAlpha})`;
      ctx.beginPath();
      ctx.ellipse(cx, fluidLevel + 10, 35, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const grad = ctx.createLinearGradient(bx, by, bx, by + blockH);
    grad.addColorStop(0, `hsl(${obj.hue}, 95%, 75%)`);
    grad.addColorStop(0.5, `hsl(${obj.hue}, 90%, 55%)`);
    grad.addColorStop(1, `hsl(${obj.hue}, 85%, 30%)`);
    ctx.shadowBlur = 16;
    ctx.shadowColor = `hsl(${obj.hue}, 80%, 55%)`;
    ctx.fillStyle = grad;
    ctx.beginPath();
    (ctx as any).roundRect?.(bx, by, blockW, blockH, 6) ?? ctx.fillRect(bx, by, blockW, blockH);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    (ctx as any).roundRect?.(bx + 6, by + 6, blockW - 12, 10, 3) ??
      ctx.fillRect(bx + 6, by + 6, blockW - 12, 10);
    ctx.fill();

    const subFrac = Math.min(1, Math.max(0, subDepth / (blockH)));
    if (subFrac > 0.05) {
      const arLen = subFrac * 55;
      ctx.shadowBlur = 10; ctx.shadowColor = '#38bdf8';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, by);
      ctx.lineTo(cx, by - arLen);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(cx, by - arLen);
      ctx.lineTo(cx - 6, by - arLen + 10);
      ctx.lineTo(cx + 6, by - arLen + 10);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = '11px Outfit';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('Fb', cx, by - arLen - 5);
    }

    ctx.shadowBlur = 10; ctx.shadowColor = '#f87171';
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2.5;
    const wLen = 45;
    ctx.beginPath();
    ctx.moveTo(cx, by + blockH);
    ctx.lineTo(cx, by + blockH + wLen);
    ctx.stroke();
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.moveTo(cx, by + blockH + wLen);
    ctx.lineTo(cx - 6, by + blockH + wLen - 10);
    ctx.lineTo(cx + 6, by + blockH + wLen - 10);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('Fg', cx, by + blockH + wLen + 14);
    ctx.textAlign = 'left';

    const density = obj.mass / obj.volume;
    ctx.fillStyle = 'rgba(5, 10, 20, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 230, 82, 10) ?? ctx.rect(14, 14, 230, 82);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('Archimedes Buoyancy', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`Object density: ${density.toFixed(2)} kg/L`, 26, 52);
    ctx.fillText(`Fluid density: ${obj.fluidDensity.toFixed(2)} kg/L`, 26, 68);
    ctx.fillStyle = density < obj.fluidDensity ? '#6ee7b7' : '#f87171';
    ctx.fillText(density < obj.fluidDensity ? '→ Floats' : '→ Sinks', 26, 84);
  };

  return { update, draw, setParams, getParams, getAnnotations, restart };
};
