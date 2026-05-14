export const phaseChangeSimulation = () => {
  const rows = 10, cols = 14, spacing = 22;
  const particles: { x: number; y: number; tx: number; ty: number; vx: number; vy: number }[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      particles.push({ tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0 });
    }
  }

  let time = 0;
  let initialized = false;

  const reinit = (width: number, height: number) => {
    const startX = (width - cols * spacing) / 2;
    const startY = (height - rows * spacing) / 2;
    particles.forEach((p, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      p.tx = startX + c * spacing;
      p.ty = startY + r * spacing;
      p.x = p.tx;
      p.y = p.ty;
      p.vx = 0;
      p.vy = 0;
    });
  };

  const update = (deltaTime: number, width: number, height: number) => {
    if (!initialized) { reinit(width, height); initialized = true; }
    time += deltaTime;
    const energy = time % 12;

    particles.forEach(p => {
      if (energy < 4) {
        // Solid — vibrate in lattice
        const jitter = energy * 2.5;
        p.x = p.tx + (Math.random() - 0.5) * jitter;
        p.y = p.ty + (Math.random() - 0.5) * jitter;
        p.vx = 0; p.vy = 0;
      } else if (energy < 8) {
        // Liquid — Brownian + gravity settling
        p.vx += (Math.random() - 0.5) * 60 * deltaTime;
        p.vy += 250 * deltaTime;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        const floorY = height - 60;
        if (p.y > floorY) { p.y = floorY; p.vy *= -0.4; }
        if (p.x < 60) { p.x = 60; p.vx *= -0.5; }
        if (p.x > width - 60) { p.x = width - 60; p.vx *= -0.5; }
      } else {
        // Gas — rapid random motion
        if (Math.abs(p.vx) < 10) {
          p.vx = (Math.random() - 0.5) * 500;
          p.vy = (Math.random() - 0.5) * 500;
        }
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        if (p.x < 55) { p.x = 55; p.vx *= -1; }
        if (p.x > width - 55) { p.x = width - 55; p.vx *= -1; }
        if (p.y < 55) { p.y = 55; p.vy *= -1; }
        if (p.y > height - 55) { p.y = height - 55; p.vy *= -1; }
      }
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const energy = time % 12;
    let state: string;
    let primaryHue: number;
    let stateGlow: string;

    if (energy < 4) {
      state = 'Solid ❄'; primaryHue = 210; stateGlow = '#3b82f6';
    } else if (energy < 8) {
      state = 'Liquid 💧'; primaryHue = 185; stateGlow = '#06b6d4';
    } else {
      state = 'Gas ♨'; primaryHue = 15; stateGlow = '#f97316';
    }

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#06080e');
    bg.addColorStop(1, '#040608');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // State background glow
    const stateGlowRad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.5);
    stateGlowRad.addColorStop(0, `${stateGlow}18`);
    stateGlowRad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = stateGlowRad;
    ctx.fillRect(0, 0, width, height);

    // Container
    ctx.shadowBlur = 12;
    ctx.shadowColor = `${stateGlow}55`;
    ctx.strokeStyle = `${stateGlow}88`;
    ctx.lineWidth = 2;
    ctx.strokeRect(50, 50, width - 100, height - 100);
    ctx.shadowBlur = 0;

    // Particles
    const radius = energy < 4 ? 7 : (energy < 8 ? 6 : 4.5);
    particles.forEach(p => {
      const glowAlpha = energy > 8 ? 0.5 : (energy > 4 ? 0.2 : 0.1);
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 2.2);
      glow.addColorStop(0, `hsla(${primaryHue}, 90%, 65%, ${glowAlpha})`);
      glow.addColorStop(1, `hsla(${primaryHue}, 90%, 65%, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(p.x - radius * 0.3, p.y - radius * 0.3, radius * 0.05, p.x, p.y, radius);
      grad.addColorStop(0, `hsl(${primaryHue}, 80%, 85%)`);
      grad.addColorStop(0.5, `hsl(${primaryHue}, 85%, 60%)`);
      grad.addColorStop(1, `hsl(${primaryHue}, 90%, 30%)`);
      ctx.shadowBlur = energy > 8 ? 12 : 5;
      ctx.shadowColor = stateGlow;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Lattice bonds in solid state
    if (energy < 4 && particles.length > 0) {
      ctx.strokeStyle = `rgba(147, 197, 253, 0.15)`;
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        // Right neighbor
        if (c < cols - 1) {
          const j = i + 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
        // Bottom neighbor
        if (r < rows - 1) {
          const j = i + cols;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Energy/heat bar
    const barW = width - 120;
    ctx.fillStyle = 'rgba(5, 8, 14, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(60, height - 38, barW, 14, 6) ?? ctx.fillRect(60, height - 38, barW, 14);
    ctx.fill();
    const heatGrad = ctx.createLinearGradient(60, 0, 60 + barW, 0);
    heatGrad.addColorStop(0, '#3b82f6');
    heatGrad.addColorStop(0.33, '#06b6d4');
    heatGrad.addColorStop(0.66, '#f97316');
    heatGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = heatGrad;
    ctx.beginPath();
    const fillW = (energy / 12) * barW;
    (ctx as any).roundRect?.(60, height - 38, fillW, 14, 6) ?? ctx.fillRect(60, height - 38, fillW, 14);
    ctx.fill();
    ctx.font = 'bold 10px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText('Heat Input →', 60 + barW / 2, height - 28);
    ctx.textAlign = 'left';

    // Transition markers
    ['Solid', 'Liquid', 'Gas'].forEach((s, i) => {
      const markerX = 60 + (i / 3) * barW;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.font = '10px Outfit';
      ctx.fillText(s, markerX + 4, height - 42);
    });

    // Info panel
    ctx.fillStyle = 'rgba(4, 6, 8, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 200, 58, 10) ?? ctx.rect(14, 14, 200, 58);
    ctx.fill();
    ctx.font = 'bold 15px Outfit';
    ctx.fillStyle = stateGlow;
    ctx.fillText(state, 26, 36);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.fillText(`Energy: ${energy.toFixed(1)} / 12`, 26, 54);
    ctx.fillText(`Particles: ${particles.length}`, 26, 68);
  };

  return { update, draw };
};
