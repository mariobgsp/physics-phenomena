export const magnusSimulation = () => {
  let time = 0;

  // Air streamline particles
  const streamParticles: { x: number; y: number; vy: number; alpha: number }[] = [];
  for (let i = 0; i < 120; i++) {
    streamParticles.push({
      x: Math.random() * 900,
      y: Math.random() * 500,
      vy: 0,
      alpha: Math.random() * 0.6 + 0.3,
    });
  }

  const update = (deltaTime: number, width: number, height: number) => {
    time += deltaTime;

    const cx = width / 2;
    const cy = height / 2;
    const r = 55;

    streamParticles.forEach(p => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist2 = dx * dx + dy * dy;

      let vx = 320;
      let vy = 0;

      // Magnus deflection: spinning ball deflects flow downward above
      if (dist2 < (r + 120) * (r + 120)) {
        // Above ball: flow accelerates (lower pressure)
        // Below ball: flow slows (higher pressure)
        // Result: net upward Magnus force on ball, downward deflection on fluid above
        const deflect = Math.max(0, 1 - Math.sqrt(dist2) / (r + 120));
        vy += 110 * deflect * (dy < 0 ? -1 : 1); // Up side: downward deflect, below: less
        vy += 90 * deflect;
      }

      p.x += vx * deltaTime;
      p.y += vy * deltaTime;

      if (p.x > width + 10) {
        p.x = -10;
        p.y = Math.random() * height;
        p.alpha = Math.random() * 0.5 + 0.3;
      }
    });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2;
    const r = 55;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#06080e');
    bg.addColorStop(1, '#04060c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Pressure regions
    // Low pressure above (blue)
    const lowPressGrad = ctx.createRadialGradient(cx, cy - r * 1.2, 0, cx, cy - r, r * 2.5);
    lowPressGrad.addColorStop(0, 'rgba(59, 130, 246, 0.18)');
    lowPressGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = lowPressGrad;
    ctx.fillRect(0, 0, width, cy);

    // High pressure below (red)
    const highPressGrad = ctx.createRadialGradient(cx, cy + r * 1.2, 0, cx, cy + r, r * 2.5);
    highPressGrad.addColorStop(0, 'rgba(248, 113, 113, 0.15)');
    highPressGrad.addColorStop(1, 'rgba(248, 113, 113, 0)');
    ctx.fillStyle = highPressGrad;
    ctx.fillRect(0, cy, width, height / 2);

    // Stream particles
    streamParticles.forEach(p => {
      ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha * 0.55})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ball with spin stripes
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 6);

    // Outer glow
    const ballGlow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2);
    ballGlow.addColorStop(0, 'rgba(251, 191, 36, 0.3)');
    ballGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = ballGlow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
    ctx.fill();

    // Ball body
    const ballGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.05, 0, 0, r);
    ballGrad.addColorStop(0, '#fef9c3');
    ballGrad.addColorStop(0.35, '#fbbf24');
    ballGrad.addColorStop(1, '#78350f');
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#fbbf24';
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Spin stripes
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();

    // Specular
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.3, r * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Magnus force arrow (upward)
    ctx.shadowBlur = 14; ctx.shadowColor = '#34d399';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - 8);
    ctx.lineTo(cx, cy - r - 70);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - 70);
    ctx.lineTo(cx - 8, cy - r - 55);
    ctx.lineTo(cx + 8, cy - r - 55);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.font = 'bold 12px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText('F_Magnus', cx + 58, cy - r - 52);

    // Wind arrow (right)
    ctx.shadowBlur = 8; ctx.shadowColor = '#7dd3fc';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(50, cy);
    ctx.lineTo(cx - r - 20, cy);
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(cx - r - 20, cy);
    ctx.lineTo(cx - r - 34, cy - 6);
    ctx.lineTo(cx - r - 34, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(125, 211, 252, 0.7)';
    ctx.font = '11px Outfit';
    ctx.fillText('Wind →', 50 + 30, cy - 8);
    ctx.textAlign = 'left';

    // Pressure labels
    ctx.font = '12px Outfit';
    ctx.fillStyle = 'rgba(147, 197, 253, 0.8)';
    ctx.fillText('Low Pressure (fast flow)', cx - 60, cy - r - 85);
    ctx.fillStyle = 'rgba(252, 165, 165, 0.8)';
    ctx.fillText('High Pressure (slow flow)', cx - 60, cy + r + 50);

    // Info panel
    ctx.fillStyle = 'rgba(4, 6, 12, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 230, 62, 10) ?? ctx.rect(14, 14, 230, 62);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('Magnus Effect', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.fillText('Ball spins → curved trajectory', 26, 52);
    ctx.fillText('F = ρ × v × ω × r (Kutta–Joukowski)', 26, 68);
  };

  return { update, draw };
};
