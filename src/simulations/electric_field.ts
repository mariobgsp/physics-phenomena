export const electricFieldSimulation = () => {
  let time = 0;



  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.7);
    bg.addColorStop(0, '#0f0f1a');
    bg.addColorStop(1, '#05050f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Slowly rotate charges
    const orbit = time * 0.3;
    const r = Math.min(width, height) * 0.18;
    const cx = width / 2;
    const cy = height / 2;

    const c0x = cx + Math.cos(orbit) * r;
    const c0y = cy + Math.sin(orbit) * r;
    const c1x = cx + Math.cos(orbit + Math.PI) * r;
    const c1y = cy + Math.sin(orbit + Math.PI) * r;

    const positions = [
      { x: c0x, y: c0y, q: 1, color: '#f87171', label: '+' },
      { x: c1x, y: c1y, q: -1, color: '#60a5fa', label: '−' },
    ];

    // Field line grid with animated arrows
    const spacing = 38;
    for (let gx = spacing / 2; gx < width; gx += spacing) {
      for (let gy = spacing / 2; gy < height; gy += spacing) {
        let ex = 0, ey = 0;
        positions.forEach(c => {
          const dx = gx - c.x;
          const dy = gy - c.y;
          const r2 = dx * dx + dy * dy;
          const r = Math.sqrt(r2);
          if (r < 12) return;
          const f = c.q / (r2 / 800 + 1);
          ex += f * (dx / r);
          ey += f * (dy / r);
        });

        const mag = Math.sqrt(ex * ex + ey * ey);
        if (mag < 0.001) continue;
        const len = Math.min(spacing * 0.7, mag * 18);
        const alpha = Math.min(0.55, mag * 0.6);
        const nx = ex / mag;
        const ny = ey / mag;

        // Animated flow offset along field direction
        const flow = ((gx * 0.01 + gy * 0.013 + time * 1.2) % 1);
        const ox = nx * len * flow * 0.3;
        const oy = ny * len * flow * 0.3;

        ctx.strokeStyle = `rgba(148, 163, 184, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gx + ox, gy + oy);
        ctx.lineTo(gx + ox + nx * len * 0.7, gy + oy + ny * len * 0.7);
        ctx.stroke();

        // Arrowhead
        if (len > 12) {
          const ax = gx + ox + nx * len * 0.7;
          const ay = gy + oy + ny * len * 0.7;
          ctx.fillStyle = `rgba(148, 163, 184, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - nx * 5 - ny * 3, ay - ny * 5 + nx * 3);
          ctx.lineTo(ax - nx * 5 + ny * 3, ay - ny * 5 - nx * 3);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Field line connecting the charges (equipotential-style arcs hint)
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Charge glows and bodies
    positions.forEach(c => {
      const glowR = c.q > 0 ? 50 : 45;
      const glow = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, glowR);
      glow.addColorStop(0, `${c.color}55`);
      glow.addColorStop(1, `${c.color}00`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(c.x, c.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(c.x - 5, c.y - 5, 1, c.x, c.y, 18);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, c.color);
      grad.addColorStop(1, c.q > 0 ? '#7f1d1d' : '#1e3a5f');
      ctx.shadowBlur = 22;
      ctx.shadowColor = c.color;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = 'bold 16px Outfit';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(c.label, c.x, c.y);
    });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Info panel
    ctx.fillStyle = 'rgba(5, 5, 15, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 64, 10) ?? ctx.rect(14, 14, 240, 64);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Electric Dipole Field', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.fillStyle = '#f87171';
    ctx.fillText('● +q', 26, 52);
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('           ● −q', 26, 52);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.fillText('Arrows show field direction & magnitude', 26, 68);
  };

  return { update, draw };
};
