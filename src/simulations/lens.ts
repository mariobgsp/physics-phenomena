export const lensSimulation = () => {
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cy = height / 2;
    const cx = width / 2;
    const focalLength = 160;
    const f1x = cx - focalLength;
    const f2x = cx + focalLength;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#050510');
    bg.addColorStop(1, '#030308');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let y2 = 0; y2 < height; y2 += 50) {
      ctx.beginPath(); ctx.moveTo(0, y2); ctx.lineTo(width, y2); ctx.stroke();
    }

    // Lens glow (ambient)
    const lensGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 120);
    lensGlow.addColorStop(0, 'rgba(14, 165, 233, 0.12)');
    lensGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = lensGlow;
    ctx.fillRect(cx - 120, cy - 120, 240, 240);

    // Principal axis (dashed)
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Convex lens body
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#0ea5e9';
    ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 100);
    ctx.quadraticCurveTo(cx + 35, cy, cx, cy + 100);
    ctx.quadraticCurveTo(cx - 35, cy, cx, cy - 100);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Focal points
    [f1x, f2x].forEach((fx, i) => {
      const fpGlow = ctx.createRadialGradient(fx, cy, 0, fx, cy, 20);
      fpGlow.addColorStop(0, 'rgba(248, 113, 113, 0.45)');
      fpGlow.addColorStop(1, 'rgba(248, 113, 113, 0)');
      ctx.fillStyle = fpGlow;
      ctx.beginPath(); ctx.arc(fx, cy, 20, 0, Math.PI * 2); ctx.fill();

      ctx.shadowBlur = 12; ctx.shadowColor = '#f87171';
      ctx.fillStyle = '#f87171';
      ctx.beginPath(); ctx.arc(fx, cy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = 'bold 13px Outfit';
      ctx.fillStyle = '#fca5a5';
      ctx.textAlign = 'center';
      ctx.fillText(`F${i + 1}`, fx, cy + 20);
    });
    ctx.textAlign = 'left';

    // Animated rays (5 parallel rays converging to focal point)
    const rayHeights = [-70, -40, 0, 40, 70];
    const animPhase = time % 6;
    const rayProgress = Math.min(1, animPhase / 3);
    const postProgress = animPhase > 3 ? Math.min(1, (animPhase - 3) / 3) : 0;

    rayHeights.forEach((yOff, i) => {
      const startY = cy + yOff;
      const lensHitY = startY;
      const endX2 = width;
      const m = (cy - lensHitY) / (f2x - cx);
      void (lensHitY + m * (endX2 - cx)); // endY2 not used in current draw

      // Hue per ray
      const hue = i * 35 + 30;

      ctx.shadowBlur = 10;
      ctx.shadowColor = `hsl(${hue}, 100%, 65%)`;
      ctx.strokeStyle = `hsla(${hue}, 100%, 65%, 0.85)`;
      ctx.lineWidth = 2;

      // Segment 1: left → lens
      const seg1EndX = cx * rayProgress;
      ctx.beginPath();
      ctx.moveTo(0, startY);
      ctx.lineTo(seg1EndX, startY);
      ctx.stroke();

      // Segment 2: lens → focal point
      if (rayProgress >= 1) {
        const seg2EndX = cx + (endX2 - cx) * postProgress;
        const seg2EndY = lensHitY + m * (seg2EndX - cx);
        ctx.strokeStyle = `hsla(${hue}, 100%, 65%, 0.7)`;
        ctx.beginPath();
        ctx.moveTo(cx, lensHitY);
        ctx.lineTo(seg2EndX, seg2EndY);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    });

    // Focal point convergence glow (when rays converge)
    if (postProgress > 0.5) {
      const fpGlow2 = ctx.createRadialGradient(f2x, cy, 0, f2x, cy, 30 * postProgress);
      fpGlow2.addColorStop(0, `rgba(251, 191, 36, ${postProgress * 0.6})`);
      fpGlow2.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = fpGlow2;
      ctx.beginPath(); ctx.arc(f2x, cy, 30, 0, Math.PI * 2); ctx.fill();
    }

    // Info panel
    ctx.fillStyle = 'rgba(3, 3, 8, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 250, 62, 10) ?? ctx.rect(14, 14, 250, 62);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('Convex Lens & Focal Point', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`Focal length: f = ${focalLength} px`, 26, 52);
    ctx.fillText('Parallel rays converge at F', 26, 68);
  };

  return { update, draw };
};
