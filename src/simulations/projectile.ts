import { ParamManager } from './utils/controls';
import type { Annotation } from './utils/annotations';

export const projectileSimulation = () => {
  const params = new ParamManager({
    angle: 45,
    speed: 320,
    gravity: 9.8,
  });

  let gravity = 750;
  let time = 0;
  let floor = 0;

  const ball = {
    x: 55, y: 0,
    vx: 0, vy: 0,
    active: false,
    trail: [] as { x: number; y: number; alpha: number }[],
  };

  let launchAngle = 45;
  let launchSpeed = 320;
  let launched = false;
  let apexY = Infinity;

  const resetProjectile = () => {
    ball.x = 55;
    ball.y = floor;
    const rad = (launchAngle * Math.PI) / 180;
    ball.vx = launchSpeed * Math.cos(rad);
    ball.vy = -launchSpeed * Math.sin(rad);
    ball.active = false;
    ball.trail = [];
    time = 0;
    apexY = ball.y;
  };

  const setParams = (p: Record<string, number>) => {
    params.set(p);
    launchAngle = params.get('angle');
    launchSpeed = params.get('speed');
    gravity = params.get('gravity') * 80;
    resetProjectile();
  };

  const getParams = () => params.getAll();

  const restart = () => {
    gravity = params.get('gravity') * 80;
    time = 0;
    floor = 0;
    launchAngle = params.get('angle');
    launchSpeed = params.get('speed');
    launched = false;
    ball.x = 55;
    ball.y = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.active = false;
    ball.trail = [];
    apexY = Infinity;
  };

  const getAnnotations = (): Annotation[] => {
    const apex = ball.trail.reduce((min, t) => t.y < min ? t.y : min, ball.y);
    return [
      {
        id: 'trajectory',
        x: ball.x,
        y: ball.y - 20,
        label: 'Trajectory',
        color: '#f59e0b',
        description: `Launch: ${launchAngle}° at ${launchSpeed} px/s`,
      },
      {
        id: 'apex',
        x: ball.trail.length > 0 ? ball.trail.reduce((max, t) => t.y < max.y ? max : t, ball.trail[0]).x || ball.x : ball.x,
        y: apex + (typeof window !== 'undefined' ? -30 : -30),
        label: 'Apex',
        color: '#f472b6',
        description: 'Highest point — vertical velocity is zero',
      },
    ];
  };

  const update = (deltaTime: number, width: number, height: number) => {
    floor = height - 55;

    if (!launched) {
      resetProjectile();
      launched = true;
    }

    time += deltaTime;

    if (!ball.active) {
      if (time > 0.2) ball.active = true;
      return;
    }

    if (ball.y < floor + 1 || ball.vy < 0) {
      ball.vy += gravity * deltaTime;
      ball.x += ball.vx * deltaTime;
      ball.y += ball.vy * deltaTime;

      if (ball.y < apexY) apexY = ball.y;

      ball.trail.push({ x: ball.x, y: ball.y, alpha: 0.7 });
      if (ball.trail.length > 120) ball.trail.shift();
      ball.trail.forEach(t => (t.alpha *= 0.98));
    }

    if (ball.x > width + 100 || ball.y > height + 100) {
      ball.active = false;
    }

    if (!ball.active && time > 1) {
      resetProjectile();
      time = 0.2;
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#06090e');
    bg.addColorStop(1, '#0a1218');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    const floorGrad = ctx.createLinearGradient(0, floor, 0, floor + 12);
    floorGrad.addColorStop(0, 'rgba(100, 116, 139, 0.8)');
    floorGrad.addColorStop(1, 'rgba(100, 116, 139, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floor, width, 12);

    // Reference parabola
    const rad = (launchAngle * Math.PI) / 180;
    const refVx = launchSpeed * Math.cos(rad);
    const refVy = -launchSpeed * Math.sin(rad);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    for (let s = 0; s <= 200; s++) {
      const t2 = (s / 200) * 4;
      const px = 55 + refVx * t2;
      const py = floor + refVy * t2 + 0.5 * gravity * t2 * t2;
      if (py > floor + 20) break;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Trail
    for (let i = 1; i < ball.trail.length; i++) {
      const t = ball.trail[i];
      ctx.strokeStyle = `rgba(251, 191, 36, ${t.alpha})`;
      ctx.lineWidth = 1 + (i / ball.trail.length) * 2.5;
      ctx.shadowBlur = t.alpha > 0.3 ? 6 : 0;
      ctx.shadowColor = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(ball.trail[i - 1].x, ball.trail[i - 1].y);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Ball
    if (ball.active) {
      const pGlow = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, 28);
      pGlow.addColorStop(0, 'rgba(251, 191, 36, 0.4)');
      pGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 28, 0, Math.PI * 2); ctx.fill();

      const grad = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, 12);
      grad.addColorStop(0, '#fef3c7');
      grad.addColorStop(0.5, '#fbbf24');
      grad.addColorStop(1, '#b45309');
      ctx.shadowBlur = 18; ctx.shadowColor = '#fbbf24';
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(ball.x - 4, ball.y - 4, 4, 0, Math.PI * 2); ctx.fill();
    }

    // Velocity vector
    if (ball.active) {
      const vScale = 0.12;
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      ctx.lineTo(ball.x + ball.vx * vScale, ball.y + ball.vy * vScale);
      ctx.stroke();
    }

    // Info
    ctx.fillStyle = 'rgba(6, 9, 14, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 220, 90, 10) ?? ctx.rect(14, 14, 220, 90);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('Projectile Motion', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    ctx.fillText(`θ: ${launchAngle}°  v₀: ${launchSpeed} px/s`, 26, 52);
    ctx.fillText(`Current v: ${speed.toFixed(0)} px/s`, 26, 68);
    ctx.fillText(`Range: ${(ball.x / 100).toFixed(2)} m`, 26, 84);
    ctx.fillText(`Height: ${(Math.max(0, (floor - apexY) / 100)).toFixed(2)} m`, 26, 100);
  };

  return { update, draw, setParams, getParams, getAnnotations, restart };
};
