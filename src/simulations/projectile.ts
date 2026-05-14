export const projectileSimulation = () => {
  const gravity = 750;
  let time = 0;

  type Projectile = {
    x: number; y: number; vx: number; vy: number;
    color: string; hue: number;
    trail: { x: number; y: number; alpha: number }[];
    active: boolean;
  };

  const configs = [
    { vx: 380, vy: -580, hue: 0 },
    { vx: 480, vy: -390, hue: 220 },
    { vx: 290, vy: -680, hue: 142 },
  ];

  let projectiles: Projectile[] = [];
  let initialized = false;
  let floor = 0;

  const resetProjectiles = (floorY: number) => {
    projectiles = configs.map(c => ({
      x: 55, y: floorY, vx: c.vx, vy: c.vy,
      color: `hsl(${c.hue}, 85%, 60%)`,
      hue: c.hue, trail: [], active: false,
    }));
    time = 0;
  };

  const update = (deltaTime: number, width: number, height: number) => {
    floor = height - 55;
    if (!initialized) {
      resetProjectiles(floor);
      initialized = true;
    }

    time += deltaTime;

    let allDone = true;
    projectiles.forEach((p, idx) => {
      if (time > idx * 0.6) {
        p.active = true;
      }
      if (!p.active) return;

      if (p.y < floor + 1 || p.vy < 0) {
        p.vy += gravity * deltaTime;
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;

        p.trail.push({ x: p.x, y: p.y, alpha: 0.7 });
        if (p.trail.length > 80) p.trail.shift();
        p.trail.forEach(t => (t.alpha *= 0.97));

        allDone = false;
      }

      if (p.x > width + 100 || p.y > height + 100) {
        p.active = false;
      } else {
        allDone = false;
      }
    });

    if (allDone && time > 4) {
      resetProjectiles(floor);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#06090e');
    bg.addColorStop(1, '#0a1218');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Floor
    const floorGrad = ctx.createLinearGradient(0, floor, 0, floor + 12);
    floorGrad.addColorStop(0, 'rgba(100, 116, 139, 0.8)');
    floorGrad.addColorStop(1, 'rgba(100, 116, 139, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floor, width, 12);

    // Ideal parabolas (max range reference)
    configs.forEach((c, idx) => {
      const alpha = 0.08;
      ctx.strokeStyle = `hsla(${c.hue}, 80%, 60%, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      const steps = 200;
      for (let s = 0; s <= steps; s++) {
        const t2 = (s / steps) * 3.5;
        const px = 55 + c.vx * t2;
        const py = floor + c.vy * t2 + 0.5 * gravity * t2 * t2;
        if (py > floor + 20) break;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      void idx;
    });

    // Trails
    projectiles.forEach(p => {
      if (!p.active && p.trail.length === 0) return;
      for (let i = 1; i < p.trail.length; i++) {
        const t = p.trail[i];
        const alpha = t.alpha;
        ctx.strokeStyle = `hsla(${p.hue}, 85%, 65%, ${alpha})`;
        ctx.lineWidth = 1 + (i / p.trail.length) * 2.5;
        ctx.shadowBlur = alpha > 0.3 ? 6 : 0;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    });

    // Projectiles
    projectiles.forEach(p => {
      if (!p.active) return;
      const pGlow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 28);
      pGlow.addColorStop(0, `hsla(${p.hue}, 85%, 65%, 0.4)`);
      pGlow.addColorStop(1, `hsla(${p.hue}, 85%, 65%, 0)`);
      ctx.fillStyle = pGlow;
      ctx.beginPath(); ctx.arc(p.x, p.y, 28, 0, Math.PI * 2); ctx.fill();

      const grad = ctx.createRadialGradient(p.x - 3, p.y - 3, 1, p.x, p.y, 12);
      grad.addColorStop(0, `hsl(${p.hue}, 100%, 85%)`);
      grad.addColorStop(0.5, `hsl(${p.hue}, 90%, 60%)`);
      grad.addColorStop(1, `hsl(${p.hue}, 80%, 28%)`);
      ctx.shadowBlur = 18; ctx.shadowColor = p.color;
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Specular
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(p.x - 4, p.y - 4, 4, 0, Math.PI * 2); ctx.fill();
    });

    // Info panel
    ctx.fillStyle = 'rgba(6, 9, 14, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 270, 90, 10) ?? ctx.rect(14, 14, 270, 90);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Projectile Motion Comparison', 26, 34);
    ctx.font = '11px Outfit';
    configs.forEach((c, i) => {
      const speed = Math.sqrt(c.vx * c.vx + c.vy * c.vy);
      const angle = Math.atan2(-c.vy, c.vx) * 180 / Math.PI;
      ctx.fillStyle = `hsl(${c.hue}, 85%, 65%)`;
      ctx.fillText(`● v₀=${speed.toFixed(0)} px/s  θ=${angle.toFixed(0)}°`, 26, 52 + i * 16);
    });
  };

  return { update, draw };
};
