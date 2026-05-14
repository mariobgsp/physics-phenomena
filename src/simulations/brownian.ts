export const brownianSimulation = () => {
  // Large central particle (pollen grain)
  const pollen = { x: 0, y: 0, radius: 18, trail: [] as { x: number; y: number }[] };

  // Small water molecules
  const molecules = Array.from({ length: 80 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 3,
    vy: (Math.random() - 0.5) * 3,
    r: Math.random() * 3 + 2,
    hue: Math.round(Math.random() * 60 + 180), // cyan-blue range
    alpha: Math.random() * 0.5 + 0.4,
  }));

  let initialized = false;

  const update = (_deltaTime: number, width: number, height: number) => {
    if (!initialized) {
      pollen.x = width / 2;
      pollen.y = height / 2;
      initialized = true;
    }

    // Random walk — pollen
    pollen.x += (Math.random() - 0.5) * 14;
    pollen.y += (Math.random() - 0.5) * 14;
    pollen.x = Math.max(pollen.radius, Math.min(width - pollen.radius, pollen.x));
    pollen.y = Math.max(pollen.radius, Math.min(height - pollen.radius, pollen.y));

    pollen.trail.push({ x: pollen.x, y: pollen.y });
    if (pollen.trail.length > 120) pollen.trail.shift();

    // Molecules bounce around walls
    molecules.forEach(m => {
      m.x += m.vx;
      m.y += m.vy;
      if (m.x < 0 || m.x > 1) { m.vx *= -1; m.x = Math.max(0, Math.min(1, m.x)); }
      if (m.y < 0 || m.y > 1) { m.vy *= -1; m.y = Math.max(0, Math.min(1, m.y)); }
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.7);
    bg.addColorStop(0, '#05131f');
    bg.addColorStop(1, '#010a14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Draw molecules (water)
    molecules.forEach(m => {
      const mx = m.x * width;
      const my = m.y * height;
      ctx.shadowBlur = 6;
      ctx.shadowColor = `hsla(${m.hue}, 80%, 65%, 0.5)`;
      ctx.fillStyle = `hsla(${m.hue}, 80%, 65%, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Pollen trail (fading path)
    if (pollen.trail.length > 2) {
      for (let i = 1; i < pollen.trail.length; i++) {
        const alpha = (i / pollen.trail.length) * 0.6;
        const width2 = (i / pollen.trail.length) * 3;
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
        ctx.lineWidth = width2;
        ctx.beginPath();
        ctx.moveTo(pollen.trail[i - 1].x, pollen.trail[i - 1].y);
        ctx.lineTo(pollen.trail[i].x, pollen.trail[i].y);
        ctx.stroke();
      }
    }

    // Pollen grain glow
    const pollenGlow = ctx.createRadialGradient(pollen.x, pollen.y, 0, pollen.x, pollen.y, 55);
    pollenGlow.addColorStop(0, 'rgba(251, 191, 36, 0.3)');
    pollenGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = pollenGlow;
    ctx.beginPath();
    ctx.arc(pollen.x, pollen.y, 55, 0, Math.PI * 2);
    ctx.fill();

    // Pollen body
    const pollenGrad = ctx.createRadialGradient(pollen.x - 5, pollen.y - 5, 2, pollen.x, pollen.y, pollen.radius);
    pollenGrad.addColorStop(0, '#fde68a');
    pollenGrad.addColorStop(0.6, '#f59e0b');
    pollenGrad.addColorStop(1, '#92400e');
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#fbbf24';
    ctx.fillStyle = pollenGrad;
    ctx.beginPath();
    ctx.arc(pollen.x, pollen.y, pollen.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(pollen.x - 6, pollen.y - 6, 5, 0, Math.PI * 2);
    ctx.fill();

    // Info panel
    ctx.fillStyle = 'rgba(1, 10, 20, 0.75)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 230, 60, 10) ?? ctx.rect(14, 14, 230, 60);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('Brownian Motion', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('Yellow: Pollen  ·  Blue: H₂O molecules', 26, 52);
    ctx.fillText(`Trail length: ${pollen.trail.length} steps`, 26, 68);
  };

  return { update, draw };
};
