export const opticsSimulation = () => {
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0a0a14');
    bg.addColorStop(1, '#050510');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const n1 = 1.0; // Air
    const n2 = 1.5; // Glass
    const cx = width / 2;
    const cy = height / 2;

    // Glass medium (lower half)
    const glassGrad = ctx.createLinearGradient(0, cy, 0, height);
    glassGrad.addColorStop(0, 'rgba(37, 99, 235, 0.18)');
    glassGrad.addColorStop(1, 'rgba(37, 99, 235, 0.06)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(0, cy, width, height / 2);

    // Interface line
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(59, 130, 246, 0.4)';
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Incident angle oscillates
    const angle1 = Math.PI / 4 + Math.sin(time * 0.6) * 0.3;
    const angle2 = Math.asin((n1 / n2) * Math.sin(angle1));

    // Normal line (dashed)
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 130);
    ctx.lineTo(cx, cy + 130);
    ctx.stroke();
    ctx.setLineDash([]);

    // Angle arc indicators
    const arcR = 40;
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, arcR, -Math.PI / 2, -(Math.PI / 2 - angle1), false);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
    ctx.beginPath();
    ctx.arc(cx, cy, arcR, Math.PI / 2, Math.PI / 2 + angle2, false);
    ctx.stroke();

    // Incident ray with glow
    const startX = cx - Math.tan(angle1) * cy;
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#f87171';
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, 0);
    ctx.lineTo(cx, cy);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Reflected ray (faint)
    const reflEndX = cx + Math.tan(angle1) * (cy * 0.7);
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(248, 113, 113, 0.3)';
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(reflEndX, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Refracted ray with glow
    const endX = cx + Math.tan(angle2) * cy;
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#34d399';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(endX, height);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Angle labels
    ctx.font = '13px Outfit';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText(`θ₁ = ${(angle1 * 180 / Math.PI).toFixed(1)}°`, cx + 10, cy - 50);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText(`θ₂ = ${(angle2 * 180 / Math.PI).toFixed(1)}°`, cx + 10, cy + 60);

    // Medium labels
    ctx.font = '13px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.fillText(`n₁ = ${n1} (Air)`, 20, cy - 16);
    ctx.fillStyle = 'rgba(96, 165, 250, 0.8)';
    ctx.fillText(`n₂ = ${n2} (Glass)`, 20, cy + 24);

    // Info panel
    ctx.fillStyle = 'rgba(5, 5, 16, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(width - 260, 14, 246, 74, 10) ?? ctx.rect(width - 260, 14, 246, 74);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText("Snell's Law: n₁ sin θ₁ = n₂ sin θ₂", width - 250, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.fillText(`n₁ sin(${(angle1 * 180 / Math.PI).toFixed(1)}°) = n₂ sin(${(angle2 * 180 / Math.PI).toFixed(1)}°)`, width - 250, 52);
    ctx.fillStyle = '#f87171';
    ctx.fillText('— Incident', width - 250, 68);
    ctx.fillStyle = '#34d399';
    ctx.fillText('              — Refracted', width - 250, 68);
    ctx.fillStyle = 'rgba(248, 113, 113, 0.5)';
    ctx.fillText('- - Reflected', width - 250, 84);
  };

  return { update, draw };
};
