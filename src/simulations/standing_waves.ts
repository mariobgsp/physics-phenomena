export const standingWavesSimulation = () => {
  let time = 0;
  let currentN = 1;
  let targetN = 1;
  let transitionProgress = 1; // 1 = complete, 0 = starting
  let blendAmplitude = 1;

  const update = (deltaTime: number) => {
    time += deltaTime;

    // Smooth harmonic transition every 3s
    const newN = Math.floor((time / 3) % 4) + 1;
    if (newN !== targetN) {
      targetN = newN;
      transitionProgress = 0;
    }

    if (transitionProgress < 1) {
      transitionProgress = Math.min(1, transitionProgress + deltaTime * 2.5);
      blendAmplitude = Math.sin(transitionProgress * Math.PI);
      if (transitionProgress >= 1) currentN = targetN;
    } else {
      blendAmplitude = 1;
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#08101e');
    bg.addColorStop(1, '#040810');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const cy = height / 2;
    const padding = 80;
    const L = width - 2 * padding;
    const n = currentN;
    const amplitude = 75 * blendAmplitude;

    // Grid
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Equilibrium line
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(padding, cy);
    ctx.lineTo(width - padding, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Wave glow (soft fill underneath)
    const k = (n * Math.PI) / L;
    const w = n * 5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(padding, cy);
    for (let x = 0; x <= L; x += 3) {
      const y = amplitude * Math.sin(k * x) * Math.cos(w * time);
      ctx.lineTo(padding + x, cy - y);
    }
    ctx.lineTo(padding + L, cy);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, cy - amplitude, 0, cy + amplitude);
    fillGrad.addColorStop(0, 'rgba(59, 130, 246, 0.15)');
    fillGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.05)');
    fillGrad.addColorStop(1, 'rgba(59, 130, 246, 0.15)');
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    // Anti-wave (180° phase shifted) for interference viz
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let x = 0; x <= L; x += 3) {
      const y = amplitude * Math.sin(k * x) * Math.cos(w * time + Math.PI);
      if (x === 0) ctx.moveTo(padding + x, cy - y);
      else ctx.lineTo(padding + x, cy - y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Main wave
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#3b82f6';
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= L; x += 2) {
      const y = amplitude * Math.sin(k * x) * Math.cos(w * time);
      if (x === 0) ctx.moveTo(padding + x, cy - y);
      else ctx.lineTo(padding + x, cy - y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Fixed endpoints
    [padding, padding + L].forEach(ex => {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(ex, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      // Wall marks
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex, cy - 90);
      ctx.lineTo(ex, cy + 90);
      ctx.stroke();
    });

    // Node markers
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#f87171';
    ctx.fillStyle = '#f87171';
    for (let i = 0; i <= n; i++) {
      const nodeX = padding + (i * L) / n;
      ctx.beginPath();
      ctx.arc(nodeX, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Antinode markers (max amplitude positions)
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#34d399';
    ctx.fillStyle = 'rgba(52, 211, 153, 0.7)';
    for (let i = 0; i < n; i++) {
      const antinodeX = padding + ((i + 0.5) * L) / n;
      const ay = amplitude * Math.cos(w * time);
      ctx.beginPath();
      ctx.arc(antinodeX, cy - ay, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Info panel
    ctx.fillStyle = 'rgba(4, 8, 16, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 230, 78, 10) ?? ctx.rect(14, 14, 230, 78);
    ctx.fill();
    ctx.font = 'bold 14px Outfit';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText(`Harmonic n = ${n}`, 26, 36);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`Wavelength: λ = 2L/${n}`, 26, 54);
    ctx.fillText(`Frequency: f = ${n} × f₁`, 26, 70);
    ctx.fillStyle = '#f87171';
    ctx.fillText(`● Nodes: ${n + 1}`, 26, 86);
    ctx.fillStyle = '#34d399';
    ctx.fillText(`         ● Antinodes: ${n}`, 26, 86);
  };

  return { update, draw };
};
