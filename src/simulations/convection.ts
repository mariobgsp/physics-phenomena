export const convectionSimulation = () => {
  const particles: { x: number; y: number; temp: number; trail: { x: number; y: number }[] }[] = [];
  const N = 300;
  for (let i = 0; i < N; i++) {
    particles.push({
      x: Math.random() * 800,
      y: Math.random() * 400,
      temp: 0.5,
      trail: [],
    });
  }

  const update = (deltaTime: number, width: number, height: number) => {
    const bottomHeat = 1.0;
    const topCold = 0.0;

    particles.forEach(p => {
      if (p.y > height - 50) p.temp += (bottomHeat - p.temp) * deltaTime * 3;
      if (p.y < 50) p.temp += (topCold - p.temp) * deltaTime * 3;

      const buoyancyY = (0.5 - p.temp) * 180;
      const dx = (Math.random() - 0.5) * 80;
      const dy = (Math.random() - 0.5) * 40;

      const cx = width / 2;
      const cy = height / 2;
      const rx = p.x - cx;
      const ry = p.y - cy;
      const dist = Math.sqrt(rx * rx + ry * ry) || 1;
      const flowX = (-ry / dist) * 60 * p.temp;
      const flowY = (rx / dist) * 60 * p.temp;

      p.x += (dx + flowX) * deltaTime;
      p.y += (buoyancyY + dy + flowY) * deltaTime;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = 0;
      if (p.y > height) p.y = height;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 6) p.trail.shift();
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    ctx.fillStyle = '#05050f';
    ctx.fillRect(0, 0, width, height);

    // Heat source glow at bottom
    const heatGrad = ctx.createLinearGradient(0, height - 60, 0, height);
    heatGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    heatGrad.addColorStop(1, 'rgba(239, 68, 68, 0.5)');
    ctx.fillStyle = heatGrad;
    ctx.fillRect(0, height - 60, width, 60);

    // Cold sink glow at top
    const coldGrad = ctx.createLinearGradient(0, 0, 0, 60);
    coldGrad.addColorStop(0, 'rgba(96, 165, 250, 0.45)');
    coldGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
    ctx.fillStyle = coldGrad;
    ctx.fillRect(0, 0, width, 60);

    // Particles with trails
    particles.forEach(p => {
      const r = Math.floor(p.temp * 255);
      const b = Math.floor((1 - p.temp) * 255);
      const g = 30;
      const hsl = `rgb(${r},${g},${b})`;

      // Trail
      if (p.trail.length > 1) {
        ctx.strokeStyle = `rgba(${r},${g},${b},0.25)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        p.trail.forEach((t, i) => {
          if (i === 0) ctx.moveTo(t.x, t.y);
          else ctx.lineTo(t.x, t.y);
        });
        ctx.stroke();
      }

      // Particle glow
      const size = 3.5 + p.temp * 2.5;
      ctx.shadowBlur = p.temp > 0.7 ? 8 : (p.temp < 0.3 ? 6 : 0);
      ctx.shadowColor = p.temp > 0.5 ? '#ef4444' : '#60a5fa';
      ctx.fillStyle = hsl;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Hot label
    ctx.fillStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.font = 'bold 13px Outfit';
    ctx.fillText('🔥 Heat Source (Hot, rises)', 20, height - 12);

    // Cold label
    ctx.fillStyle = 'rgba(147, 197, 253, 0.85)';
    ctx.fillText('❄ Cold Sink (Dense, sinks)', 20, 18);

    // Info panel
    ctx.fillStyle = 'rgba(5, 5, 15, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(width - 230, 14, 216, 60, 10) ?? ctx.rect(width - 230, 14, 216, 60);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Convection Currents', width - 218, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.fillText(`Hot → Red  |  Cold → Blue`, width - 218, 52);
    ctx.fillText(`${N} fluid particles`, width - 218, 68);
  };

  return { update, draw };
};
