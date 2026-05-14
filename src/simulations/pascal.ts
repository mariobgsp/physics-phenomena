export const pascalSimulation = () => {
  let force1 = 0;
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime;
    force1 = Math.max(0, Math.sin(time * 1.8)) * 48;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    ctx.fillStyle = '#05080e';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const p1x = cx - 150;
    const p1w = 42;
    const p2x = cx + 30;
    const p2w = 126; // A2 = 3 × A1
    const baseY = height * 0.72;
    const pipeH = 55;
    const d1 = force1;
    const d2 = force1 / 3;
    const F2 = force1 * 3;

    // Fluid body
    const fluidGrad = ctx.createLinearGradient(0, baseY - 130, 0, baseY + pipeH);
    fluidGrad.addColorStop(0, 'rgba(59, 130, 246, 0.55)');
    fluidGrad.addColorStop(1, 'rgba(37, 99, 235, 0.85)');

    ctx.fillStyle = fluidGrad;
    // Left column
    ctx.fillRect(p1x + 3, baseY - 110 + d1, p1w - 5, 110 - d1);
    // Connecting pipe
    ctx.fillRect(p1x + 3, baseY, p2x - p1x + p2w - 3, pipeH);
    // Right column
    ctx.fillRect(p2x + 3, baseY - 110 - d2, p2w - 5, 110 + d2);

    // Pipe walls
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(100, 116, 139, 0.4)';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    // Outer U shape
    ctx.beginPath();
    ctx.moveTo(p1x, baseY - 150);
    ctx.lineTo(p1x, baseY + pipeH);
    ctx.lineTo(p2x + p2w, baseY + pipeH);
    ctx.lineTo(p2x + p2w, baseY - 150);
    ctx.stroke();
    // Inner separator
    ctx.beginPath();
    ctx.moveTo(p1x + p1w, baseY - 150);
    ctx.lineTo(p1x + p1w, baseY);
    ctx.lineTo(p2x, baseY);
    ctx.lineTo(p2x, baseY - 150);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Pistons
    const piston1Grad = ctx.createLinearGradient(p1x + 3, 0, p1x + p1w - 5, 0);
    piston1Grad.addColorStop(0, '#94a3b8');
    piston1Grad.addColorStop(1, '#475569');
    ctx.fillStyle = piston1Grad;
    ctx.beginPath();
    (ctx as any).roundRect?.(p1x + 3, baseY - 128 + d1, p1w - 5, 18, 4) ?? ctx.fillRect(p1x + 3, baseY - 128 + d1, p1w - 5, 18);
    ctx.fill();

    const piston2Grad = ctx.createLinearGradient(p2x + 3, 0, p2x + p2w - 5, 0);
    piston2Grad.addColorStop(0, '#94a3b8');
    piston2Grad.addColorStop(1, '#475569');
    ctx.fillStyle = piston2Grad;
    ctx.beginPath();
    (ctx as any).roundRect?.(p2x + 3, baseY - 128 - d2, p2w - 5, 18, 4) ?? ctx.fillRect(p2x + 3, baseY - 128 - d2, p2w - 5, 18);
    ctx.fill();

    // Force 1 (small red weight)
    ctx.shadowBlur = 10; ctx.shadowColor = '#f87171';
    const w1Grad = ctx.createLinearGradient(0, 0, 0, 30);
    w1Grad.addColorStop(0, '#f87171');
    w1Grad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = w1Grad;
    ctx.beginPath();
    (ctx as any).roundRect?.(p1x + p1w / 2 - 14, baseY - 148 + d1, 28, 22, 4) ?? ctx.fillRect(p1x + p1w / 2 - 14, baseY - 148 + d1, 28, 22);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Force 2 (large amber weight)
    ctx.shadowBlur = 10; ctx.shadowColor = '#fbbf24';
    const w2Grad = ctx.createLinearGradient(0, 0, 0, 50);
    w2Grad.addColorStop(0, '#fbbf24');
    w2Grad.addColorStop(1, '#78350f');
    ctx.fillStyle = w2Grad;
    ctx.beginPath();
    (ctx as any).roundRect?.(p2x + p2w / 2 - 48, baseY - 155 - d2, 96, 30, 6) ?? ctx.fillRect(p2x + p2w / 2 - 48, baseY - 155 - d2, 96, 30);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Pressure equalization text
    ctx.font = 'bold 12px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('P₁ = P₂', cx - 55, baseY + pipeH / 2 + 5);
    ctx.textAlign = 'left';

    // Pressure wave animation in pipe
    for (let i = 0; i < 5; i++) {
      const wx = p1x + p1w + ((time * 100 + i * 50) % (p2x - p1x - p1w));
      const alpha = 0.12 + 0.08 * Math.sin(time * 4 + i);
      ctx.fillStyle = `rgba(147, 197, 253, ${alpha})`;
      ctx.beginPath();
      ctx.arc(wx, baseY + pipeH / 2, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Labels
    ctx.font = '12px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText(`F₁ = ${force1.toFixed(1)}`, p1x + p1w / 2, baseY - 155 + d1);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(`F₂ = ${F2.toFixed(1)}`, p2x + p2w / 2, baseY - 168 - d2);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.font = '10px Outfit';
    ctx.fillText(`A₁ = ${p1w}`, p1x + p1w / 2, baseY + pipeH + 16);
    ctx.fillText(`A₂ = 3×A₁`, p2x + p2w / 2, baseY + pipeH + 16);
    ctx.textAlign = 'left';

    // Info panel
    ctx.fillStyle = 'rgba(5, 8, 14, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 260, 64, 10) ?? ctx.rect(14, 14, 260, 64);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText("Pascal's Principle", 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('F₁/A₁ = F₂/A₂  →  F₂ = F₁ × (A₂/A₁)', 26, 52);
    ctx.fillText(`F₁=${force1.toFixed(1)}  F₂=${F2.toFixed(1)}  (×3 multiplier)`, 26, 68);
  };

  return { update, draw };
};
