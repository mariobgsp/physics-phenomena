export const prismSimulation = () => {
  let time = 0;
  const rays: { x: number; y: number; color: string; angle: number; wavelength: number; trail: { x: number; y: number }[] }[] = [];

  const update = (deltaTime: number, width: number, height: number) => {
    time += deltaTime;

    if (rays.length < 60 && Math.random() < 0.35) {
      const wl = Math.random(); // 0=red, 1=violet
      rays.push({
        x: 0,
        y: height / 2 + (Math.random() - 0.5) * 6,
        color: `hsl(${(1 - wl) * 280}, 100%, 55%)`,
        angle: 0,
        wavelength: wl,
        trail: [],
      });
    }

    const prismCX = width * 0.42;
    const prismSize = Math.min(width, height) * 0.30;
    const leftFaceX = prismCX - prismSize / 2;
    const rightFaceX = prismCX + prismSize / 2;

    for (let i = rays.length - 1; i >= 0; i--) {
      const r = rays[i];
      const speed = 320;

      if (r.x > leftFaceX && r.x < rightFaceX) {
        const baseBend = 0.28;
        r.angle = baseBend + 0.22 * r.wavelength;
      } else if (r.x >= rightFaceX) {
        r.angle = 0.58 + 0.42 * r.wavelength;
      }

      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 4) r.trail.shift();

      r.x += Math.cos(r.angle) * speed * deltaTime;
      r.y += Math.sin(r.angle) * speed * deltaTime;

      if (r.x > width + 20 || r.y > height + 20 || r.y < -20) {
        rays.splice(i, 1);
      }
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    ctx.fillStyle = '#030308';
    ctx.fillRect(0, 0, width, height);

    const prismCX = width * 0.42;
    const prismCY = height / 2;
    const prismSize = Math.min(width, height) * 0.30;

    const topV = { x: prismCX, y: prismCY - prismSize / 2 };
    const botR = { x: prismCX + prismSize / 2, y: prismCY + prismSize / 2 };
    const botL = { x: prismCX - prismSize / 2, y: prismCY + prismSize / 2 };

    // Draw rays with additive blending
    ctx.globalCompositeOperation = 'screen';
    rays.forEach(r => {
      // Trail glow
      if (r.trail.length > 0) {
        const start = r.trail[0];
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = r.color;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        r.trail.forEach(t => ctx.lineTo(t.x, t.y));
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    });
    ctx.globalCompositeOperation = 'source-over';

    // Prism glass — frosted look
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(255,255,255,0.2)';
    ctx.fillStyle = 'rgba(200, 220, 255, 0.06)';
    ctx.beginPath();
    ctx.moveTo(topV.x, topV.y);
    ctx.lineTo(botR.x, botR.y);
    ctx.lineTo(botL.x, botL.y);
    ctx.closePath();
    ctx.fill();

    // Prism edges
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(topV.x, topV.y);
    ctx.lineTo(botR.x, botR.y);
    ctx.lineTo(botL.x, botL.y);
    ctx.closePath();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Label: "White Light"
    const arrowY = height / 2;
    ctx.shadowBlur = 10; ctx.shadowColor = '#f8fafc';
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, arrowY);
    ctx.lineTo(botL.x - 20, arrowY);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.moveTo(botL.x - 20, arrowY);
    ctx.lineTo(botL.x - 32, arrowY - 5);
    ctx.lineTo(botL.x - 32, arrowY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = '13px Outfit';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText('White light', 20, arrowY - 10);

    // Spectrum labels on right
    const spectraLabels = [
      { label: 'Violet', y: 0.85, col: '#a78bfa' },
      { label: 'Blue',   y: 0.72, col: '#60a5fa' },
      { label: 'Green',  y: 0.59, col: '#4ade80' },
      { label: 'Yellow', y: 0.46, col: '#facc15' },
      { label: 'Red',    y: 0.33, col: '#f87171' },
    ];
    spectraLabels.forEach(s => {
      ctx.fillStyle = s.col;
      ctx.font = '11px Outfit';
      ctx.fillText(`● ${s.label}`, width - 72, height * s.y);
    });

    // Info panel
    ctx.fillStyle = 'rgba(3, 3, 8, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 250, 62, 10) ?? ctx.rect(14, 14, 250, 62);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Prism Dispersion', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('Shorter wavelength (violet) bends more', 26, 52);
    ctx.fillText('n(λ) = Cauchy dispersion formula', 26, 68);
  };

  return { update, draw };
};
