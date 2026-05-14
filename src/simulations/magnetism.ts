export const magnetismSimulation = () => {
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.6);
    bg.addColorStop(0, '#0d1117');
    bg.addColorStop(1, '#020408');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const mw = 110;
    const mh = 44;

    // Draw animated field lines (dipole approximation)
    const lineCount = 10;
    for (let li = 0; li < lineCount; li++) {
      const frac = li / lineCount;
      const r = 55 + frac * 250;

      // Flow animation phase offset per line
      const phase = (time * 0.6 + li * 0.4) % 1;

      // Draw upper arc
      const drawArc = (sign: number) => {
        const steps = 80;
        const pts: [number, number][] = [];
        for (let s = 0; s <= steps; s++) {
          const t = -Math.PI / 2 + (Math.PI * s) / steps;
          const x = r * Math.pow(Math.sin(t), 3) * sign;
          const y = r * Math.cos(t);
          pts.push([cx + x, cy + y]);
        }

        // Compute gradient alpha: fade older part of animated path
        for (let s = 1; s < pts.length; s++) {
          const segFrac = s / pts.length;
          const distFromPhase = Math.abs(segFrac - phase);
          const glow = Math.max(0, 1 - distFromPhase * 6);
          const base = 0.1 + frac * 0.15;
          ctx.strokeStyle = `rgba(148, 163, 184, ${base + glow * 0.4})`;
          ctx.lineWidth = 1 + glow * 1.5;
          ctx.shadowBlur = glow * 12;
          ctx.shadowColor = 'rgba(148, 163, 184, 0.5)';
          ctx.beginPath();
          ctx.moveTo(pts[s - 1][0], pts[s - 1][1]);
          ctx.lineTo(pts[s][0], pts[s][1]);
          ctx.stroke();
        }
      };

      drawArc(1);
      drawArc(-1);
    }
    ctx.shadowBlur = 0;

    // Moving test particles along one field loop
    const numParticles = 6;
    for (let i = 0; i < numParticles; i++) {
      const phase2 = ((time * 0.4 + i / numParticles) % 1);
      const t2 = -Math.PI / 2 + phase2 * Math.PI;
      const pr = 160;
      const px = cx + pr * Math.pow(Math.sin(t2), 3);
      const py = cy + pr * Math.cos(t2);

      ctx.shadowBlur = 10;
      ctx.shadowColor = '#f87171';
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Magnet body
    const northGrad = ctx.createLinearGradient(cx - mw / 2, 0, cx, 0);
    northGrad.addColorStop(0, '#7f1d1d');
    northGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = northGrad;
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#ef4444';
    ctx.beginPath();
    (ctx as any).roundRect?.(cx - mw / 2, cy - mh / 2, mw / 2, mh, [6, 0, 0, 6]) ??
      ctx.rect(cx - mw / 2, cy - mh / 2, mw / 2, mh);
    ctx.fill();

    const southGrad = ctx.createLinearGradient(cx, 0, cx + mw / 2, 0);
    southGrad.addColorStop(0, '#1d4ed8');
    southGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = southGrad;
    ctx.shadowColor = '#3b82f6';
    ctx.beginPath();
    (ctx as any).roundRect?.(cx, cy - mh / 2, mw / 2, mh, [0, 6, 6, 0]) ??
      ctx.rect(cx, cy - mh / 2, mw / 2, mh);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'white';
    ctx.font = 'bold 18px Outfit';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', cx - mw / 4, cy);
    ctx.fillText('S', cx + mw / 4, cy);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Info panel
    ctx.fillStyle = 'rgba(2, 4, 8, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 220, 60, 10) ?? ctx.rect(14, 14, 220, 60);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Magnetic Dipole Field', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.fillText('Lines exit N, enter S pole', 26, 52);
    ctx.fillStyle = '#f87171';
    ctx.fillText('● moving test charges', 26, 68);
  };

  return { update, draw };
};
