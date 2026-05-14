export const idealGasSimulation = () => {
  const particles: { x: number; y: number; vx: number; vy: number; hue: number }[] = [];
  const N = 140;

  for (let i = 0; i < N; i++) {
    particles.push({
      x: 55 + Math.random() * 180,
      y: 55 + Math.random() * 180,
      vx: (Math.random() - 0.5) * 400,
      vy: (Math.random() - 0.5) * 400,
      hue: Math.random() * 60 + 180, // cyan-blue range
    });
  }

  let volume = 280;
  let time = 0;

  const update = (deltaTime: number, _width: number, height: number) => {
    time += deltaTime;
    volume = 400 + Math.sin(time * 0.9) * 160;
    const speedScale = 360 / volume;
    const containerH = height - 100;

    particles.forEach(p => {
      p.x += p.vx * speedScale * deltaTime;
      p.y += p.vy * speedScale * deltaTime;

      if (p.x < 50) { p.x = 50; p.vx *= -1; }
      if (p.x > 50 + volume) { p.x = 50 + volume; p.vx *= -1; }
      if (p.y < 50) { p.y = 50; p.vy *= -1; }
      if (p.y > 50 + containerH) { p.y = 50 + containerH; p.vy *= -1; }

      // Update hue based on speed
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy) * speedScale;
      p.hue = 180 + Math.min(1, speed / 600) * 60; // cyan to green-yellow when fast
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const containerH = height - 100;
    const speedScale = 360 / volume;
    const pressure = Math.round(speedScale * 100);

    // Background
    ctx.fillStyle = '#060810';
    ctx.fillRect(0, 0, width, height);

    // Container walls with glow
    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(148, 163, 184, 0.25)';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    // Three sides (open right)
    ctx.beginPath();
    ctx.moveTo(50 + volume + 20, 50);
    ctx.lineTo(50, 50);
    ctx.lineTo(50, 50 + containerH);
    ctx.lineTo(50 + volume + 20, 50 + containerH);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Piston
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

    // Piston handle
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

    // Particles
    particles.forEach(p => {
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy) * speedScale;
      const hue = 195 + Math.min(1, speed / 600) * 50;
      const glowAlpha = Math.min(0.6, speed / 500);

      ctx.shadowBlur = glowAlpha > 0.2 ? 8 : 0;
      ctx.shadowColor = `hsla(${hue}, 85%, 65%, 0.6)`;
      ctx.fillStyle = `hsla(${hue}, 85%, 65%, 0.85)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Pressure bar on right side
    const barX = width - 55;
    const barH = containerH;
    const barFill = Math.min(1, pressure / 200);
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

    // Info panel
    ctx.fillStyle = 'rgba(6, 8, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 80, 10) ?? ctx.rect(14, 14, 240, 80);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('Ideal Gas Law (PV = nRT)', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`Volume V: ${Math.round(volume)} (arb. units)`, 26, 52);
    ctx.fillText(`Pressure P: ${pressure}  (V↓ → P↑)`, 26, 68);
    ctx.fillText(`N = ${N} molecules`, 26, 84);
  };

  return { update, draw };
};
