export const massDamperSimulation = () => {
  let time = 0;
  let b_x = 0, b_v = 0;
  let d_x = 0, d_v = 0;

  const m1 = 100, k1 = 50, c1 = 0.5;
  const m2 = 5, k2 = 2.5, c2 = 1.0;
  let earthquakeActive = true;

  // History for chart
  const histMax = 200;
  const buildingHist: number[] = [];
  const damperHist: number[] = [];

  const update = (deltaTime: number) => {
    time += deltaTime;
    earthquakeActive = (time % 20) < 10;

    const w_n = Math.sqrt(k1 / m1);
    let F = 0;
    if (earthquakeActive) F = 500 * Math.sin(w_n * time) + 200 * Math.sin(w_n * 1.2 * time);

    const a1 = (F - k1 * b_x - c1 * b_v + k2 * (d_x - b_x) + c2 * (d_v - b_v)) / m1;
    const a2 = (-k2 * (d_x - b_x) - c2 * (d_v - b_v)) / m2;

    b_v += a1 * deltaTime;
    d_v += a2 * deltaTime;
    b_x += b_v * deltaTime;
    d_x += d_v * deltaTime;

    buildingHist.push(b_x);
    damperHist.push(d_x - b_x);
    if (buildingHist.length > histMax) { buildingHist.shift(); damperHist.shift(); }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width * 0.35;
    const baseY = height - 60;
    const bH = height * 0.55;
    const bW = 90;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#060810');
    bg.addColorStop(1, '#040608');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Ground
    const groundGrad = ctx.createLinearGradient(0, baseY, 0, baseY + 30);
    groundGrad.addColorStop(0, '#334155');
    groundGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, baseY, width, height - baseY);

    // Earthquake shockwave visualization
    if (earthquakeActive) {
      const eqIntensity = Math.abs(Math.sin(time * 7)) * 0.5 + 0.2;
      for (let i = 0; i < 4; i++) {
        const r = (time * 80 + i * 80) % 200;
        ctx.strokeStyle = `rgba(239, 68, 68, ${eqIntensity * (1 - r / 200)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, baseY, r, Math.PI, 2 * Math.PI);
        ctx.stroke();
      }

      ctx.shadowBlur = 16;
      ctx.shadowColor = '#ef4444';
      ctx.font = 'bold 13px Outfit';
      ctx.fillStyle = '#f87171';
      ctx.fillText('⚠ EARTHQUAKE ACTIVE', cx + 80, baseY + 25);
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.font = '12px Outfit';
      ctx.fillText('✓ Calm — Damper absorbing residual sway', cx + 30, baseY + 25);
    }

    // Building
    const shear = b_x / bH;
    ctx.save();
    ctx.transform(1, 0, -shear, 1, shear * baseY, 0);

    // Building glow based on sway
    const swayGlow = Math.min(0.6, Math.abs(b_x) / 50);
    ctx.shadowBlur = 14 + swayGlow * 20;
    ctx.shadowColor = `rgba(59, 130, 246, ${0.3 + swayGlow * 0.5})`;

    const buildGrad = ctx.createLinearGradient(cx - bW / 2, 0, cx + bW / 2, 0);
    buildGrad.addColorStop(0, 'rgba(30, 58, 138, 0.95)');
    buildGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.4)');
    buildGrad.addColorStop(1, 'rgba(30, 58, 138, 0.95)');
    ctx.fillStyle = buildGrad;
    ctx.strokeStyle = `rgba(96, 165, 250, ${0.5 + swayGlow * 0.5})`;
    ctx.lineWidth = 3;
    ctx.fillRect(cx - bW / 2, baseY - bH, bW, bH);
    ctx.strokeRect(cx - bW / 2, baseY - bH, bW, bH);
    ctx.shadowBlur = 0;

    // Windows
    ctx.fillStyle = `rgba(147, 197, 253, ${0.3 + swayGlow * 0.3})`;
    for (let r = 0; r < 7; r++) {
      for (let c2 = 0; c2 < 3; c2++) {
        const wx = cx - bW / 2 + 14 + c2 * 22;
        const wy = baseY - bH + 18 + r * 40;
        ctx.fillRect(wx, wy, 14, 26);
      }
    }
    ctx.restore();

    // Damper mass
    const topBx = cx + b_x;
    const topBy = baseY - bH;
    const damperX = topBx + (d_x - b_x);
    const damperY = topBy + 38;

    // Spring rod
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(topBx, topBy);
    ctx.lineTo(damperX, damperY);
    ctx.stroke();

    // Damper mass glow
    const dmGlow = ctx.createRadialGradient(damperX, damperY, 0, damperX, damperY, 30);
    dmGlow.addColorStop(0, 'rgba(251, 191, 36, 0.5)');
    dmGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = dmGlow;
    ctx.beginPath(); ctx.arc(damperX, damperY, 30, 0, Math.PI * 2); ctx.fill();

    const dmGrad = ctx.createRadialGradient(damperX - 5, damperY - 5, 1, damperX, damperY, 16);
    dmGrad.addColorStop(0, '#fef9c3');
    dmGrad.addColorStop(0.4, '#fbbf24');
    dmGrad.addColorStop(1, '#78350f');
    ctx.shadowBlur = 18; ctx.shadowColor = '#fbbf24';
    ctx.fillStyle = dmGrad;
    ctx.beginPath(); ctx.arc(damperX, damperY, 16, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // History chart (right side)
    const chartX = width * 0.6;
    const chartY = height * 0.12;
    const chartW = width * 0.36;
    const chartH = height * 0.7;

    ctx.fillStyle = 'rgba(4, 6, 8, 0.75)';
    ctx.beginPath();
    (ctx as any).roundRect?.(chartX, chartY, chartW, chartH, 8) ?? ctx.rect(chartX, chartY, chartW, chartH);
    ctx.fill();

    ctx.font = 'bold 11px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Displacement vs Time', chartX + 10, chartY + 18);

    const midY = chartY + chartH / 2;
    const scale = chartH / 4 / 20;
    const step = chartW / histMax;

    // Building trace
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 6; ctx.shadowColor = '#f87171';
    ctx.beginPath();
    buildingHist.forEach((v, i) => {
      const px = chartX + i * step;
      const py = midY - v * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Damper relative trace
    ctx.strokeStyle = '#fbbf24';
    ctx.shadowColor = '#fbbf24';
    ctx.beginPath();
    damperHist.forEach((v, i) => {
      const px = chartX + i * step;
      const py = midY - v * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Zero line
    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(chartX, midY); ctx.lineTo(chartX + chartW, midY); ctx.stroke();
    ctx.setLineDash([]);

    // Legend
    ctx.font = '10px Outfit';
    ctx.fillStyle = '#f87171'; ctx.fillText('— Building', chartX + 10, chartY + chartH - 28);
    ctx.fillStyle = '#fbbf24'; ctx.fillText('— Damper Δ', chartX + 80, chartY + chartH - 28);

    // Info
    ctx.fillStyle = 'rgba(4, 6, 8, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 62, 10) ?? ctx.rect(14, 14, 240, 62);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('Tuned Mass Damper', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('Damper absorbs sway out-of-phase', 26, 52);
    ctx.fillText(`Building x = ${b_x.toFixed(1)}  Damper Δ = ${(d_x - b_x).toFixed(1)}`, 26, 68);
  };

  return { update, draw };
};
