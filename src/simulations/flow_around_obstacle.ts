export const flowAroundObstacleSimulation = () => {
  const particles: { x: number; y: number; speed: number; trail: { x: number; y: number; alpha: number }[] }[] = [];
  let waveTime = 0;

  const initParticle = (x: number, height: number) => ({
    x,
    y: 30 + Math.random() * (height - 60),
    speed: 140 + Math.random() * 40,
    trail: [] as { x: number; y: number; alpha: number }[],
  });

  let initialized = false;
  const obstacle = { x: 0.48, y: 0.5, r: 0 }; // fractional coords

  const update = (deltaTime: number, width: number, height: number) => {
    waveTime += deltaTime;
    obstacle.r = Math.min(width, height) * 0.1;

    if (!initialized) {
      for (let i = 0; i < 160; i++) particles.push(initParticle(Math.random() * width, height));
      initialized = true;
    }

    const ox = obstacle.x * width;
    const oy = obstacle.y * height;
    const r = obstacle.r;

    particles.forEach(p => {
      let vx = p.speed;
      let vy = 0;

      const dx = p.x - ox;
      const dy = p.y - oy;
      const dist2 = dx * dx + dy * dy;
      const R2 = r * r;

      if (dist2 < R2 * 9 && p.x < ox + r * 1.2) {
        const dist = Math.sqrt(dist2);
        if (dist < r + 4) {
          vy += (dy > 0 ? 1 : -1) * 220 * deltaTime;
        } else {
          vy += (dy / dist) * 160 * (R2 / dist2);
          vx -= (dx / dist) * 160 * (R2 / dist2) * 0.6;
        }
      } else if (p.x > ox && dist2 < R2 * 12) {
        // Wake / vortex
        vy += (Math.random() - 0.5) * 85;
        vx -= Math.random() * 35;
      }

      p.x += vx * deltaTime;
      p.y += vy * deltaTime;

      const speed2 = Math.sqrt(vx * vx + vy * vy);
      p.trail.push({ x: p.x, y: p.y, alpha: 0.6 });
      if (p.trail.length > 10) p.trail.shift();
      p.trail.forEach(t => (t.alpha *= 0.88));

      // Color varies with local speed
      const fast = speed2 > 180;
      void fast;

      if (p.x > width + 10) Object.assign(p, initParticle(-Math.random() * 80, height));
      if (p.y < 0 || p.y > height) Object.assign(p, initParticle(p.x, height));
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const ox = obstacle.x * width;
    const oy = obstacle.y * height;
    const r = obstacle.r;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#05080e');
    bg.addColorStop(1, '#030608');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Speed pressure field
    const pressGrad = ctx.createRadialGradient(ox - r * 1.5, oy, 0, ox, oy, r * 4);
    pressGrad.addColorStop(0, 'rgba(248, 113, 113, 0.12)'); // high pressure front
    pressGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
    ctx.fillStyle = pressGrad;
    ctx.fillRect(0, 0, width, height);

    // Low pressure behind
    const wakeGrad = ctx.createRadialGradient(ox + r * 2, oy, 0, ox + r * 2, oy, r * 5);
    wakeGrad.addColorStop(0, 'rgba(59, 130, 246, 0.1)');
    wakeGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = wakeGrad;
    ctx.fillRect(0, 0, width, height);

    // Stream particles
    particles.forEach(p => {
      const len = p.trail.length;
      for (let i = 1; i < len; i++) {
        const t = p.trail[i];
        // Color: blue far from obstacle, orange/yellow near wake
        const nearWake = p.x > ox && Math.abs(p.y - oy) < r * 3;
        const hue = nearWake ? 30 : 200;
        ctx.strokeStyle = `hsla(${hue}, 85%, 65%, ${t.alpha * 0.6})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();
      }

      const nearWake = p.x > ox && Math.abs(p.y - oy) < r * 3;
      const hue = nearWake ? 30 : 200;
      ctx.fillStyle = `hsla(${hue}, 85%, 65%, 0.7)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Obstacle
    const obGlow = ctx.createRadialGradient(ox, oy, 0, ox, oy, r * 1.8);
    obGlow.addColorStop(0, 'rgba(100, 116, 139, 0.35)');
    obGlow.addColorStop(1, 'rgba(100, 116, 139, 0)');
    ctx.fillStyle = obGlow;
    ctx.beginPath();
    ctx.arc(ox, oy, r * 1.8, 0, Math.PI * 2);
    ctx.fill();

    const obGrad = ctx.createRadialGradient(ox - r * 0.3, oy - r * 0.3, r * 0.05, ox, oy, r);
    obGrad.addColorStop(0, '#94a3b8');
    obGrad.addColorStop(0.5, '#475569');
    obGrad.addColorStop(1, '#1e293b');
    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(100, 116, 139, 0.5)';
    ctx.fillStyle = obGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Specular on obstacle
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.arc(ox - r * 0.3, oy - r * 0.35, r * 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Info panel
    ctx.fillStyle = 'rgba(3, 6, 8, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 260, 64, 10) ?? ctx.rect(14, 14, 260, 64);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Flow Around Cylinder', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.fillText('Blue: Laminar flow  |  Orange: Wake', 26, 52);
    ctx.fillText('Potential flow + vortex wake model', 26, 68);
  };

  return { update, draw };
};
