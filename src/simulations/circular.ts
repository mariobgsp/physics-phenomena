export const circularSimulation = () => {
  const orbitTrail: { x: number; y: number; alpha: number }[] = [];
  let time = 0;
  const p = { radius: 160, speed: 1.8, color: '#f472b6' };

  const update = (deltaTime: number) => {
    time += deltaTime;
    const angle = time * p.speed;
    const cx = 0; // will be set relatively in draw
    const cy = 0;
    void cx; void cy;

    // Only push trail in update if we track absolute positions
    // We track angle-based trail instead
    orbitTrail.push({ x: angle, y: 0, alpha: 0.7 });
    if (orbitTrail.length > 50) orbitTrail.shift();
    orbitTrail.forEach(t => (t.alpha *= 0.92));
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.6);
    bg.addColorStop(0, '#1a0a1e');
    bg.addColorStop(1, '#080010');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const angle = time * p.speed;
    const bx = cx + Math.cos(angle) * p.radius;
    const by = cy + Math.sin(angle) * p.radius;

    // Orbit ring glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(244, 114, 182, 0.15)';
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, p.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Trail arc from stored angles
    const trailCount = orbitTrail.length;
    for (let i = 1; i < trailCount; i++) {
      const ta = orbitTrail[i - 1].x;
      const tb = orbitTrail[i].x;
      const t1x = cx + Math.cos(ta) * p.radius;
      const t1y = cy + Math.sin(ta) * p.radius;
      const t2x = cx + Math.cos(tb) * p.radius;
      const t2y = cy + Math.sin(tb) * p.radius;
      const alpha = orbitTrail[i].alpha;
      ctx.strokeStyle = `rgba(244, 114, 182, ${alpha * 0.7})`;
      ctx.lineWidth = 1 + (i / trailCount) * 3;
      ctx.beginPath();
      ctx.moveTo(t1x, t1y);
      ctx.lineTo(t2x, t2y);
      ctx.stroke();
    }

    // Center mass (star)
    const centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40);
    centerGlow.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
    centerGlow.addColorStop(0.4, 'rgba(251, 191, 36, 0.2)');
    centerGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = centerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 40, 0, Math.PI * 2);
    ctx.fill();

    const centerGrad = ctx.createRadialGradient(cx - 4, cy - 4, 1, cx, cy, 14);
    centerGrad.addColorStop(0, '#fef3c7');
    centerGrad.addColorStop(0.6, '#fbbf24');
    centerGrad.addColorStop(1, '#92400e');
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#fbbf24';
    ctx.fillStyle = centerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Centripetal force vector (red arrow toward center)
    const fcLen = 55;
    const fcDx = (cx - bx) / p.radius * fcLen;
    const fcDy = (cy - by) / p.radius * fcLen;
    ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(248, 113, 113, 0.8)';
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + fcDx, by + fcDy);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Velocity vector (tangent, green)
    const vx = -Math.sin(angle) * 55;
    const vy = Math.cos(angle) * 55;
    ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(74, 222, 128, 0.8)';
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + vx, by + vy);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Orbiting body
    const bodyGlow = ctx.createRadialGradient(bx, by, 0, bx, by, 40);
    bodyGlow.addColorStop(0, 'rgba(244, 114, 182, 0.35)');
    bodyGlow.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = bodyGlow;
    ctx.beginPath();
    ctx.arc(bx, by, 40, 0, Math.PI * 2);
    ctx.fill();

    const bodyGrad = ctx.createRadialGradient(bx - 5, by - 5, 1, bx, by, 16);
    bodyGrad.addColorStop(0, '#fbcfe8');
    bodyGrad.addColorStop(0.5, '#f472b6');
    bodyGrad.addColorStop(1, '#9d174d');
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#f472b6';
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(bx, by, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Info
    const v = p.radius * p.speed;
    const fc = (1 * v * v) / p.radius;
    ctx.fillStyle = 'rgba(10, 0, 16, 0.75)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 220, 80, 10) ?? ctx.rect(14, 14, 220, 80);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#f472b6';
    ctx.fillText('Uniform Circular Motion', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`v: ${v.toFixed(1)} px/s`, 26, 52);
    ctx.fillText(`Fc: ${fc.toFixed(2)} units  (→ center)`, 26, 68);
    ctx.fillText(`ω: ${p.speed.toFixed(2)} rad/s`, 26, 84);

    // Legend
    ctx.fillStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.fillText('▶ centripetal', width - 140, height - 40);
    ctx.fillStyle = 'rgba(74, 222, 128, 0.85)';
    ctx.fillText('▶ velocity', width - 140, height - 22);
  };

  return { update, draw };
};
