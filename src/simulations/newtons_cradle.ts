export const newtonsCradleSimulation = () => {
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime * 2.8;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0a0a18');
    bg.addColorStop(1, '#050508');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const count = 5;
    const radius = 28;
    const spacing = radius * 2.1;
    const totalW = count * spacing;
    const startX = width / 2 - totalW / 2 + radius;
    const frameY = height * 0.22;
    const length = height * 0.38;

    // Frame (top bar with glow)
    const frameGrad = ctx.createLinearGradient(startX - 30, 0, startX + totalW + 30, 0);
    frameGrad.addColorStop(0, '#334155');
    frameGrad.addColorStop(0.5, '#64748b');
    frameGrad.addColorStop(1, '#334155');
    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(100, 116, 139, 0.5)';
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(startX - 28, frameY);
    ctx.lineTo(startX + totalW - radius + 28, frameY);
    ctx.stroke();

    // Vertical frame legs
    ctx.lineWidth = 3;
    [startX - 28, startX + totalW - radius + 28].forEach(lx => {
      ctx.beginPath();
      ctx.moveTo(lx, frameY);
      ctx.lineTo(lx, frameY + length + radius * 2.5);
      ctx.stroke();
    });
    ctx.shadowBlur = 0;

    // Smooth phase to alternate which end swings
    const phase = Math.cos(time);

    for (let i = 0; i < count; i++) {
      let angle = 0;
      if (i === 0 && phase > 0) angle = phase * Math.PI / 4.5;
      if (i === count - 1 && phase < 0) angle = phase * Math.PI / 4.5;

      const pivotX = startX + i * spacing;
      const pivotY = frameY;
      const ballX = pivotX - length * Math.sin(angle);
      const ballY = pivotY + length * Math.cos(angle);

      // String
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(ballX, ballY);
      ctx.stroke();

      // Motion blur trail for swinging balls
      const isSwinging = (i === 0 && phase > 0.05) || (i === count - 1 && phase < -0.05);
      if (isSwinging) {
        const blurSteps = 5;
        for (let b = blurSteps; b >= 1; b--) {
          const bPhase = phase * (1 - b * 0.15);
          const bAngle = (i === 0 ? bPhase : bPhase) * Math.PI / 4.5;
          const bx = pivotX - length * Math.sin(bAngle);
          const by = pivotY + length * Math.cos(bAngle);
          const alpha = (1 - b / blurSteps) * 0.2;
          ctx.fillStyle = `rgba(147, 197, 253, ${alpha})`;
          ctx.beginPath();
          ctx.arc(bx, by, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Ball outer glow
      const isActive = isSwinging;
      const glowCol = isActive ? '#93c5fd' : '#475569';
      const glow = ctx.createRadialGradient(ballX, ballY, 0, ballX, ballY, radius * 1.8);
      glow.addColorStop(0, isActive ? 'rgba(147, 197, 253, 0.25)' : 'rgba(71, 85, 105, 0.1)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ballX, ballY, radius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Ball body
      const grad = ctx.createRadialGradient(ballX - radius * 0.3, ballY - radius * 0.3, radius * 0.05, ballX, ballY, radius);
      grad.addColorStop(0, '#e2e8f0');
      grad.addColorStop(0.3, '#94a3b8');
      grad.addColorStop(0.7, '#475569');
      grad.addColorStop(1, '#1e293b');
      ctx.shadowBlur = isActive ? 20 : 8;
      ctx.shadowColor = glowCol;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ballX, ballY, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Specular
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(ballX - radius * 0.32, ballY - radius * 0.32, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shadow under balls on "table"
    const tableY = frameY + length + radius * 2.1;
    const shadowGrad = ctx.createLinearGradient(0, tableY, 0, tableY + 15);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,0.35)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(startX - 20, tableY, totalW + 10, 15);

    // Info panel
    ctx.fillStyle = 'rgba(5, 5, 8, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 62, 10) ?? ctx.rect(14, 14, 240, 62);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText("Newton's Cradle", 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.fillText('Conservation of momentum & energy', 26, 52);
    ctx.fillText('1 ball hits → 1 ball swings out', 26, 68);
  };

  return { update, draw };
};
