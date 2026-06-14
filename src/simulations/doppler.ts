import { ParamManager } from './utils/controls';
import type { Annotation } from './utils/annotations';

export const dopplerSimulation = () => {
  const params = new ParamManager({
    sourceSpeed: 100,
    waveSpeed: 250,
    frequency: 2,
  });

  let time = 0;
  let sourceSpeed = 100;
  let waveSpeed = 250;
  let frequency = 2;

  const setParams = (p: Record<string, number>) => {
    params.set(p);
    sourceSpeed = params.get('sourceSpeed');
    waveSpeed = params.get('waveSpeed');
    frequency = params.get('frequency');
    time = 0;
  };

  const getParams = () => params.getAll();

  const restart = () => {
    time = 0;
    sourceSpeed = params.get('sourceSpeed');
    waveSpeed = params.get('waveSpeed');
    frequency = params.get('frequency');
  };

  const getAnnotations = (): Annotation[] => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 800;
    const h = typeof window !== 'undefined' ? window.innerHeight : 600;
    const sx = ((time * sourceSpeed) % (w + 100)) - 50;
    const cy = h / 2;
    return [
      {
        id: 'source',
        x: sx,
        y: cy - 20,
        label: 'Source',
        color: '#facc15',
        description: `Moving at ${sourceSpeed} px/s — speed ratio: ${(sourceSpeed / Math.max(waveSpeed, 1)).toFixed(2)}`,
      },
      {
        id: 'wavefronts',
        x: Math.min(sx + 40, w - 30),
        y: cy - 50,
        label: 'Wavefronts',
        color: '#60a5fa',
        description: 'Bluer ahead (compressed = higher freq), redder behind (stretched = lower freq)',
      },
      {
        id: 'direction',
        x: sx + 50,
        y: cy + 5,
        label: '→ Motion',
        color: '#facc15',
        description: 'Direction of travel — waves compress ahead, stretch behind',
      },
    ];
  };

  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#050d1a');
    bg.addColorStop(1, '#0a0520');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const t = time;
    const cy = height / 2;
    const sx = ((t * sourceSpeed) % (width + 100)) - 50;

    const spawnInterval = 0.44 / frequency;
    const maxAge = waveSpeed / 80;

    for (let i = 0; i < 30; i++) {
      const spawnT = t - i * spawnInterval;
      if (spawnT < 0) continue;

      const spawnX = ((spawnT * sourceSpeed) % (width + 100)) - 50;
      const age = t - spawnT;
      const r = age * waveSpeed * 0.4;
      const alpha = Math.max(0, 0.7 - age / maxAge);

      const isAhead = spawnX > sx - 5;
      const hueVal = isAhead ? 200 : 10;

      ctx.strokeStyle = `hsla(${hueVal}, 90%, 65%, ${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 8;
      ctx.shadowColor = `hsla(${hueVal}, 90%, 65%, ${alpha * 0.5})`;
      ctx.beginPath();
      ctx.arc(spawnX, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(96, 165, 250, 0.7)';
    ctx.fillText('Compressed (higher freq)', sx < width * 0.5 ? sx + 20 : 40, cy - 80);
    ctx.fillStyle = 'rgba(248, 113, 113, 0.7)';
    ctx.fillText('Stretched (lower freq)', sx > 60 ? sx - 160 : width - 200, cy + 90);

    const srcGlow = ctx.createRadialGradient(sx, cy, 0, sx, cy, 30);
    srcGlow.addColorStop(0, 'rgba(250, 204, 21, 0.5)');
    srcGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = srcGlow;
    ctx.beginPath();
    ctx.arc(sx, cy, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 18;
    ctx.shadowColor = '#facc15';
    const srcGrad = ctx.createRadialGradient(sx - 4, cy - 4, 1, sx, cy, 12);
    srcGrad.addColorStop(0, '#fef9c3');
    srcGrad.addColorStop(0.5, '#facc15');
    srcGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = srcGrad;
    ctx.beginPath();
    ctx.arc(sx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.shadowBlur = 8; ctx.shadowColor = '#facc15';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 14, cy);
    ctx.lineTo(sx + 36, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx + 36, cy);
    ctx.lineTo(sx + 28, cy - 5);
    ctx.lineTo(sx + 28, cy + 5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.8)';
    ctx.fill();
    ctx.shadowBlur = 0;

    const mach = sourceSpeed / Math.max(waveSpeed, 1);

    ctx.fillStyle = 'rgba(5, 13, 26, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 82, 10) ?? ctx.rect(14, 14, 240, 82);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#facc15';
    ctx.fillText('Doppler Effect', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`Source speed: ${sourceSpeed} px/s`, 26, 52);
    ctx.fillText(`Wave speed: ${waveSpeed} px/s`, 26, 68);
    ctx.fillText(`Mach: ${mach.toFixed(2)}  ${mach > 1 ? '⚠ Supersonic!' : 'Subsonic'}`, 26, 84);
  };

  return { update, draw, setParams, getParams, getAnnotations, restart };
};
