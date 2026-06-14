import { ParamManager } from './utils/controls';
import type { Annotation } from './utils/annotations';
import { createParticleSystem } from './utils/particles';

export const gravitySimulation = () => {
  const params = new ParamManager({
    height: 250,
    gravity: 9.8,
    bounciness: 0.5,
  });

  const ball = {
    y: 80,
    vy: 0,
    radius: 28,
    gravity: 980,
    bounce: 0.72,
    squash: 1,
    stretch: 1,
  };

  let initialHeight = 250;
  let floorY = 0;
  const trail: { y: number; r: number; alpha: number }[] = [];
  let bounceFlash = 0;
  const particles = createParticleSystem();

  const setParams = (p: Record<string, number>) => {
    params.set(p);
    const prevBounce = ball.bounce;
    ball.bounce = 0.1 + params.get('bounciness') * 0.85;
    ball.gravity = params.get('gravity') * 100;
    const newHeight = params.get('height');
    initialHeight = newHeight;
    if (floorY > 0) ball.y = floorY - initialHeight;
    ball.vy = 0;
    ball.squash = 1;
    ball.stretch = 1;
    trail.length = 0;
    bounceFlash = 0;
  };

  const getParams = () => params.getAll();

  const restart = () => {
    setParams(params.getAll());
  };

  const getAnnotations = (): Annotation[] => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 800;
    return [
      {
        id: 'position',
        x: w / 2,
        y: ball.y - ball.radius - 14,
        label: 'y(t) Position',
        color: '#34d399',
        description: `Current height: ${Math.max(0, (floorY - ball.y - ball.radius) / 100).toFixed(2)} m`,
      },
      {
        id: 'velocity',
        x: w / 2 + 70,
        y: ball.y + ball.vy * 0.15,
        label: 'v Velocity',
        color: '#60a5fa',
        description: `Speed: ${(Math.abs(ball.vy) / 100).toFixed(2)} m/s — increasing at 9.8 m/s²`,
      },
      {
        id: 'ground',
        x: w / 2,
        y: floorY + 20,
        label: 'Ground',
        color: '#f59e0b',
        description: 'Impact surface — bounciness controls energy retained',
      },
    ];
  };

  const update = (deltaTime: number, width: number, height: number) => {
    floorY = height - 55;
    ball.vy += ball.gravity * deltaTime;
    ball.y += ball.vy * deltaTime;

    ball.squash += (1 - ball.squash) * deltaTime * 12;
    ball.stretch += (1 - ball.stretch) * deltaTime * 12;

    if (ball.y + ball.radius * ball.squash > floorY) {
      ball.y = floorY - ball.radius * ball.squash;
      ball.vy *= -ball.bounce;
      if (Math.abs(ball.vy) < 60) {
        ball.vy = 0;
        ball.y = floorY - ball.radius;
      } else {
        ball.squash = 0.6;
        ball.stretch = 1.5;
        bounceFlash = 1.0;
        particles.emit({
          x: width !== undefined ? width / 2 : 400,
          y: floorY,
          count: 15,
          color: '#34d399',
          speed: 120,
          spread: Math.PI * 0.8,
          life: [0.3, 0.7],
          size: [1.5, 4],
        });
      }
    }

    bounceFlash *= 0.85;
    particles.update(deltaTime);

    trail.push({ y: ball.y, r: ball.radius * 0.8, alpha: 0.4 });
    if (trail.length > 22) trail.shift();
    trail.forEach(t => { t.alpha *= 0.82; t.r *= 0.94; });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    floorY = height - 55;

    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#051a0f');
    bg.addColorStop(1, '#0a1a10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    for (let y = 50; y < floorY; y += 60) {
      const alpha = 0.15;
      ctx.strokeStyle = `rgba(52, 211, 153, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.moveTo(width / 2 - 55, y); ctx.lineTo(width / 2 + 55, y); ctx.stroke();
    }
    ctx.setLineDash([]);

    if (bounceFlash > 0.05) {
      ctx.shadowBlur = 25 * bounceFlash;
      ctx.shadowColor = `rgba(52, 211, 153, ${bounceFlash})`;
    }
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, floorY + 10);
    floorGrad.addColorStop(0, `rgba(52, 211, 153, ${0.4 + bounceFlash * 0.6})`);
    floorGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, width, 8);
    ctx.shadowBlur = 0;

    trail.forEach(t => {
      ctx.fillStyle = `rgba(52, 211, 153, ${t.alpha})`;
      ctx.beginPath();
      ctx.arc(width / 2, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
    });

    particles.draw(ctx);

    const outerGlow = ctx.createRadialGradient(width / 2, ball.y, 0, width / 2, ball.y, 70);
    outerGlow.addColorStop(0, 'rgba(52, 211, 153, 0.2)');
    outerGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = outerGlow;
    ctx.save();
    ctx.translate(width / 2, ball.y);
    ctx.scale(ball.stretch, ball.squash);
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.restore();
    ctx.fill();

    ctx.save();
    ctx.translate(width / 2, ball.y);
    ctx.scale(ball.stretch, ball.squash);
    const ballGrad = ctx.createRadialGradient(-8, -8, 2, 0, 0, ball.radius);
    ballGrad.addColorStop(0, '#a7f3d0');
    ballGrad.addColorStop(0.5, '#34d399');
    ballGrad.addColorStop(1, '#065f46');
    ctx.shadowBlur = 22;
    ctx.shadowColor = '#34d399';
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(-8, -9, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(5, 26, 15, 0.75)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 210, 74, 10) ?? ctx.rect(14, 14, 210, 74);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#34d399';
    ctx.fillText('Free Fall & Bounce', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    const heightM = Math.max(0, (floorY - ball.y - ball.radius) / 100).toFixed(3);
    ctx.fillText(`h: ${heightM} m`, 26, 52);
    ctx.fillText(`v: ${(ball.vy / 100).toFixed(3)} m/s`, 26, 68);
    ctx.fillText(`e (bounce): ${ball.bounce.toFixed(2)}`, 26, 84);
  };

  return { update, draw, setParams, getParams, getAnnotations, restart };
};
