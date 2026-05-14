export const maxwellBoltzmannSimulation = () => {
  const particles: { x: number; y: number; vx: number; vy: number; speed: number }[] = [];
  const N = 280;
  const containerSize = 300;

  for (let i = 0; i < N; i++) {
    const vx = (Math.random() - 0.5) * 500;
    const vy = (Math.random() - 0.5) * 500;
    particles.push({ x: 50 + Math.random() * containerSize, y: 50 + Math.random() * containerSize, vx, vy, speed: Math.sqrt(vx * vx + vy * vy) });
  }

  let time = 0;
  let temperature = 1.0;

  const update = (deltaTime: number) => {
    time += deltaTime;
    temperature = 1.0 + Math.sin(time * 0.5) * 0.6;

    particles.forEach(p => {
      p.x += p.vx * temperature * deltaTime;
      p.y += p.vy * temperature * deltaTime;

      if (p.x < 50) { p.x = 50; p.vx *= -1; }
      if (p.x > 50 + containerSize) { p.x = 50 + containerSize; p.vx *= -1; }
      if (p.y < 50) { p.y = 50; p.vy *= -1; }
      if (p.y > 50 + containerSize) { p.y = 50 + containerSize; p.vy *= -1; }

      p.speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy) * temperature;
    });
  };

  const speedColor = (s: number): string => {
    const n = Math.min(1, s / 750);
    if (n < 0.33) {
      const t = n / 0.33;
      return `rgb(0, ${Math.floor(t * 150)}, ${Math.floor(200 + t * 55)})`;
    } else if (n < 0.66) {
      const t = (n - 0.33) / 0.33;
      return `rgb(${Math.floor(t * 255)}, ${Math.floor(150 + t * 105)}, ${Math.floor(255 - t * 255)})`;
    } else {
      const t = (n - 0.66) / 0.34;
      return `rgb(255, ${Math.floor(255 - t * 200)}, 0)`;
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, width, height);

    // Container glow
    ctx.shadowBlur = 12;
    ctx.shadowColor = `rgba(${temperature > 1.2 ? '239,68,68' : '59,130,246'}, 0.3)`;
    ctx.strokeStyle = temperature > 1.2 ? 'rgba(248,113,113,0.6)' : 'rgba(96,165,250,0.6)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(50, 50, containerSize, containerSize);
    ctx.shadowBlur = 0;

    // Particles (with glow for fast ones)
    particles.forEach(p => {
      const s = p.speed;
      const col = speedColor(s);
      const isHot = s > 500;
      ctx.shadowBlur = isHot ? 10 : 0;
      ctx.shadowColor = col;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Temperature indicator
    ctx.fillStyle = 'rgba(5, 8, 16, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(60, 358, 280, 16, 6) ?? ctx.fillRect(60, 358, 280, 16);
    ctx.fill();
    const tempGrad = ctx.createLinearGradient(60, 0, 340, 0);
    tempGrad.addColorStop(0, '#3b82f6');
    tempGrad.addColorStop(1, '#f87171');
    ctx.fillStyle = tempGrad;
    const tempFill = (temperature - 0.4) / 1.2;
    ctx.beginPath();
    (ctx as any).roundRect?.(60, 358, tempFill * 280, 16, 6) ?? ctx.fillRect(60, 358, tempFill * 280, 16);
    ctx.fill();
    ctx.font = 'bold 11px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(`T = ${temperature.toFixed(2)}`, 200, 371);
    ctx.textAlign = 'left';

    // Histogram
    const histX = 390;
    const histY = height - 30;
    const histW = width - histX - 20;
    const histH = height - 90;

    // Axes
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(histX, 50);
    ctx.lineTo(histX, histY);
    ctx.lineTo(histX + histW, histY);
    ctx.stroke();

    const bins = new Array(22).fill(0);
    const maxSpeed = 1100;
    particles.forEach(p => {
      const idx = Math.floor((p.speed / maxSpeed) * bins.length);
      if (idx >= 0 && idx < bins.length) bins[idx]++;
    });
    const maxBin = Math.max(...bins, 1);
    const bw = histW / bins.length;

    bins.forEach((count, i) => {
      const h = (count / maxBin) * histH;
      const speedFrac = (i + 0.5) / bins.length;
      const col = speedColor(speedFrac * maxSpeed);
      ctx.fillStyle = col.replace('rgb', 'rgba').replace(')', ', 0.85)');
      ctx.fillRect(histX + i * bw, histY - h, bw - 1, h);
    });

    // M-B curve overlay
    const mp = 250 * temperature; // most probable speed proxy
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(250, 204, 21, 0.6)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const v = (i / 100) * maxSpeed;
      const f = v * v * Math.exp(-v * v / (2 * mp * mp));
      const fNorm = f / (mp * mp * Math.exp(-1));
      const px = histX + (v / maxSpeed) * histW;
      const py = histY - fNorm * histH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Histogram labels
    ctx.font = 'bold 11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.fillText('f(v)', histX - 26, 60);
    ctx.fillText('Speed →', histX + histW - 55, histY + 14);
    ctx.fillStyle = '#facc15';
    ctx.fillText('— M-B curve', histX, 52);

    // Speed color legend
    const legendX = 55;
    const legendY = 26;
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = speedColor((i / 120) * 750);
      ctx.fillRect(legendX + i, legendY, 1, 8);
    }
    ctx.font = '9px Outfit';
    ctx.fillStyle = 'rgba(148,163,184,0.6)';
    ctx.fillText('Slow', legendX, legendY + 18);
    ctx.fillText('Fast', legendX + 105, legendY + 18);

    // Info panel
    ctx.fillStyle = 'rgba(5, 8, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 50, 36, 14, 4) ?? ctx.rect(14, 50, 36, 14);
    ctx.fill();
    ctx.font = '10px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('T bar', 17, 61);
  };

  return { update, draw };
};
