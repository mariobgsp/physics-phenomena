export const entropySimulation = () => {
  const particles: { x: number; y: number; vx: number; vy: number; type: 'A' | 'B' }[] = [];
  const N = 180;

  const init = (width: number, height: number) => {
    const cW = Math.min(width - 60, 600);
    const cH = height - 100;
    const bx = (width - cW) / 2;
    particles.length = 0;
    for (let i = 0; i < N; i++) {
      const isA = i < N / 2;
      particles.push({
        x: isA ? bx + 5 + Math.random() * (cW / 2 - 10) : bx + cW / 2 + 5 + Math.random() * (cW / 2 - 10),
        y: 55 + Math.random() * (cH - 10),
        vx: (Math.random() - 0.5) * 300,
        vy: (Math.random() - 0.5) * 300,
        type: isA ? 'A' : 'B',
      });
    }
  };

  let time = 0;
  let barrierRemoved = false;
  let initialized = false;
  let cW = 600, bx = 30;

  const update = (deltaTime: number, width: number, height: number) => {
    if (!initialized) {
      cW = Math.min(width - 60, 600);
      bx = (width - cW) / 2;
      init(width, height);
      initialized = true;
    }

    time += deltaTime;
    if (time > 3 && !barrierRemoved) barrierRemoved = true;
    if (time > 15) {
      time = 0;
      barrierRemoved = false;
      cW = Math.min(width - 60, 600);
      bx = (width - cW) / 2;
      init(width, height);
      return;
    }

    const cH = height - 100;
    const barrierX = bx + cW / 2;

    particles.forEach(p => {
      p.x += p.vx * deltaTime;
      p.y += p.vy * deltaTime;

      if (p.x < bx) { p.x = bx; p.vx *= -1; }
      if (p.x > bx + cW) { p.x = bx + cW; p.vx *= -1; }
      if (p.y < 50) { p.y = 50; p.vy *= -1; }
      if (p.y > 50 + cH) { p.y = 50 + cH; p.vy *= -1; }

      if (!barrierRemoved) {
        if (p.type === 'A' && p.x > barrierX) { p.x = barrierX; p.vx *= -1; }
        if (p.type === 'B' && p.x < barrierX) { p.x = barrierX; p.vx *= -1; }
      }
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    cW = Math.min(width - 60, 600);
    bx = (width - cW) / 2;
    const cH = height - 100;

    // Background
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, width, height);

    // Container with glow
    ctx.shadowBlur = 10;
    ctx.shadowColor = `rgba(148, 163, 184, 0.3)`;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, 50, cW, cH);
    ctx.shadowBlur = 0;

    // Left half shading (gas A)
    ctx.fillStyle = barrierRemoved ? 'rgba(248,113,113,0.02)' : 'rgba(248,113,113,0.06)';
    ctx.fillRect(bx, 50, cW / 2, cH);
    // Right half shading (gas B)
    ctx.fillStyle = barrierRemoved ? 'rgba(96,165,250,0.02)' : 'rgba(96,165,250,0.06)';
    ctx.fillRect(bx + cW / 2, 50, cW / 2, cH);

    // Barrier
    if (!barrierRemoved) {
      const barrierX = bx + cW / 2;
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#e2e8f0';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(barrierX, 50);
      ctx.lineTo(barrierX, 50 + cH);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Particles
    particles.forEach(p => {
      const isA = p.type === 'A';
      const hue = isA ? 0 : 220;
      const glow = barrierRemoved ? 10 : 0;
      ctx.shadowBlur = glow;
      ctx.shadowColor = `hsl(${hue}, 85%, 65%)`;
      ctx.fillStyle = `hsl(${hue}, 85%, 65%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Entropy meter
    const mixedness = () => {
      let mixed = 0;
      particles.forEach(p => {
        const isRight = p.x > bx + cW / 2;
        if ((p.type === 'A' && isRight) || (p.type === 'B' && !isRight)) mixed++;
      });
      return mixed / N;
    };
    const entropy = mixedness();

    const meterW = 160;
    const meterX = width - meterW - 16;
    ctx.fillStyle = 'rgba(5, 8, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(meterX, height - 55, meterW, 40, 8) ?? ctx.rect(meterX, height - 55, meterW, 40);
    ctx.fill();
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.fillText('Entropy / Mixing', meterX + 8, height - 38);
    const barW = (meterW - 16) * entropy;
    const entGrad = ctx.createLinearGradient(meterX + 8, 0, meterX + 8 + meterW - 16, 0);
    entGrad.addColorStop(0, '#f87171');
    entGrad.addColorStop(0.5, '#c084fc');
    entGrad.addColorStop(1, '#60a5fa');
    ctx.fillStyle = entGrad;
    ctx.beginPath();
    (ctx as any).roundRect?.(meterX + 8, height - 28, barW, 10, 4) ?? ctx.fillRect(meterX + 8, height - 28, barW, 10);
    ctx.fill();

    // Info panel
    ctx.fillStyle = 'rgba(5, 8, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 270, 72, 10) ?? ctx.rect(14, 14, 270, 72);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Entropy & Gas Mixing', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    if (!barrierRemoved) {
      ctx.fillText('Low entropy — ordered state', 26, 52);
      ctx.fillText(`Barrier removes in ${Math.max(0, 3 - time).toFixed(1)}s`, 26, 68);
      ctx.fillText('Gases spontaneously mix (↑S)', 26, 84);
    } else {
      ctx.fillText('High entropy — mixed state', 26, 52);
      ctx.fillText(`Reset in ${(15 - time).toFixed(1)}s`, 26, 68);
      ctx.fillText(`Mixing: ${(entropy * 100).toFixed(0)}%`, 26, 84);
    }
    ctx.fillStyle = '#f87171';
    ctx.fillText('● Gas A', 26 + 180, 52);
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('● Gas B', 26 + 180, 68);
  };

  return { update, draw };
};
