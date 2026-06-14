import { ParamManager } from './utils/controls';
import type { Annotation } from './utils/annotations';

export const idealGasSimulation = () => {
  const params = new ParamManager({
    temperature: 300,
    volume: 1.0,
    particleCount: 80,
  });

  const particles: { x: number; y: number; vx: number; vy: number; hue: number }[] = [];

  function initParticles(count: number, maxX: number, maxY: number) {
    particles.length = 0;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: 55 + Math.random() * (maxX - 110),
        y: 55 + Math.random() * (maxY - 110),
        vx: (Math.random() - 0.5) * 400,
        vy: (Math.random() - 0.5) * 400,
        hue: Math.random() * 60 + 180,
      });
    }
  }

  let volume = 280;
  let containerW = 0;
  let containerH = 0;
  let time = 0;
  let lastCount = 80;

  const setParams = (p: Record<string, number>) => {
    params.set(p);
    volume = 200 + params.get('volume') * 200;
    lastCount = Math.round(params.get('particleCount'));
    particles.length = 0;
    time = 0;
  };

  const getParams = () => params.getAll();

  const restart = () => {
    particles.length = 0;
    time = 0;
    containerW = 0;
    containerH = 0;
    volume = 200 + params.get('volume') * 200;
    lastCount = Math.round(params.get('particleCount'));
  };

  const getAnnotations = (): Annotation[] => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 800;
    const pistonX = 50 + volume;
    return [
      {
        id: 'particles',
        x: 55 + volume * 0.5,
        y: 60,
        label: `N = ${particles.length}`,
        color: '#60a5fa',
        description: `Gas molecules moving at speed proportional to √T — more particles = more collisions`,
      },
      {
        id: 'container',
        x: 50,
        y: 50,
        label: 'Wall',
        color: '#94a3b8',
        description: 'Container walls — particle impacts create pressure',
      },
      {
        id: 'pressure',
        x: w - 55,
        y: 100,
        label: 'P',
        color: '#f87171',
        description: `Pressure depends on collision rate and force — ∝ N·T/V`,
      },
    ];
  };

  const update = (deltaTime: number, width: number, height: number) => {
    time += deltaTime;
    containerW = width;
    containerH = height - 100;

    if (particles.length === 0 && containerW > 0) {
      initParticles(lastCount, containerW, containerH);
    }

    volume = 200 + params.get('volume') * 200;
    const temp = params.get('temperature');
    const speedScale = (temp / 300) * (360 / Math.max(volume, 50));

    particles.forEach(p => {
      p.x += p.vx * speedScale * deltaTime;
      p.y += p.vy * speedScale * deltaTime;

      if (p.x < 50) { p.x = 50; p.vx *= -1; }
      if (p.x > 50 + volume) { p.x = 50 + volume; p.vx *= -1; }
      if (p.y < 50) { p.y = 50; p.vy *= -1; }
      if (p.y > 50 + containerH) { p.y = 50 + containerH; p.vy *= -1; }
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    containerH = height - 100;
    const temp = params.get('temperature');
    const speedScale = (temp / 300) * (360 / Math.max(volume, 50));
    const pressure = Math.round(speedScale * 100 * params.get('volume'));

    ctx.fillStyle = '#060810';
    ctx.fillRect(0, 0, width, height);

    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(148, 163, 184, 0.25)';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(50 + volume + 20, 50);
    ctx.lineTo(50, 50);
    ctx.lineTo(50, 50 + containerH);
    ctx.lineTo(50 + volume + 20, 50 + containerH);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const pistonX = 50 + volume;
    const pistonGrad = ctx.createLinearGradient(pistonX, 0, pistonX + 24, 0);
    pistonGrad.addColorStop(0, '#94a3b8');
    pistonGrad.addColorStop(0.5, '#475569');
    pistonGrad.addColorStop(1, '#1e293b');
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(100, 116, 139, 0.6)';
    ctx.fillStyle = pistonGrad;
    ctx.fillRect(pistonX, 50, 24, containerH);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(pistonX + 24, 50 + containerH / 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pistonX + 34, 50 + containerH / 2);
    ctx.lineTo(pistonX + 60, 50 + containerH / 2);
    ctx.stroke();

    particles.forEach(p => {
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy) * speedScale;
      const hue = 195 + Math.min(1, speed / 600) * 50;

      ctx.shadowBlur = speed > 200 ? 8 : 0;
      ctx.shadowColor = `hsla(${hue}, 85%, 65%, 0.6)`;
      ctx.fillStyle = `hsla(${hue}, 85%, 65%, 0.85)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    const barX = width - 55;
    const barH = containerH;
    const barFill = Math.min(1, pressure / 250);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.6)';
    ctx.beginPath();
    (ctx as any).roundRect?.(barX, 50, 20, barH, 4) ?? ctx.fillRect(barX, 50, 20, barH);
    ctx.fill();

    const barGrad = ctx.createLinearGradient(0, 50 + barH * (1 - barFill), 0, 50 + barH);
    barGrad.addColorStop(0, '#f87171');
    barGrad.addColorStop(1, '#3b82f6');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    const barFillY = 50 + barH * (1 - barFill);
    (ctx as any).roundRect?.(barX, barFillY, 20, barH - barH * (1 - barFill), 4) ??
      ctx.fillRect(barX, barFillY, 20, barH - barH * (1 - barFill));
    ctx.fill();

    ctx.font = '10px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.fillText('P', barX + 10, 44);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(6, 8, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 96, 10) ?? ctx.rect(14, 14, 240, 96);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('Ideal Gas Law (PV = nRT)', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`Temperature T: ${temp} K`, 26, 52);
    ctx.fillText(`Volume V: ${(volume / 100).toFixed(1)} (arb.)`, 26, 68);
    ctx.fillText(`Pressure P: ${pressure}`, 26, 84);
    ctx.fillText(`N = ${particles.length} molecules`, 26, 100);
  };

  return { update, draw, setParams, getParams, getAnnotations, restart };
};
