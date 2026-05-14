export const bernoulliSimulation = () => {
  const particles: { x: number; y: number; vy: number; trail: { x: number; y: number }[]; alpha: number }[] = [];

  const initParticle = (xPos?: number) => ({
    x: xPos !== undefined ? xPos : -Math.random() * 200,
    y: (Math.random() - 0.5) * 140,
    vy: 0,
    trail: [] as { x: number; y: number }[],
    alpha: 0.5 + Math.random() * 0.5,
  });

  for (let i = 0; i < 140; i++) particles.push(initParticle(Math.random() * 800));

  let waveTime = 0;

  const getMaxOffset = (x: number, width: number): number => {
    const narrowStart = width * 0.35;
    const narrowEnd = width * 0.65;
    const transitionLen = width * 0.12;
    if (x > narrowStart && x < narrowEnd) return 28;
    if (x > narrowStart - transitionLen && x <= narrowStart) {
      const t = (x - (narrowStart - transitionLen)) / transitionLen;
      return 80 - 52 * t;
    }
    if (x >= narrowEnd && x < narrowEnd + transitionLen) {
      const t = (x - narrowEnd) / transitionLen;
      return 28 + 52 * t;
    }
    return 80;
  };

  const getVelocity = (x: number, width: number): number => {
    const narrowStart = width * 0.35;
    const narrowEnd = width * 0.65;
    const transitionLen = width * 0.12;
    if (x > narrowStart && x < narrowEnd) return 270;
    if (x > narrowStart - transitionLen && x <= narrowStart) {
      const t = (x - (narrowStart - transitionLen)) / transitionLen;
      return 80 + 190 * t;
    }
    if (x >= narrowEnd && x < narrowEnd + transitionLen) {
      const t = (x - narrowEnd) / transitionLen;
      return 270 - 190 * t;
    }
    return 80;
  };

  const update = (deltaTime: number, width: number, _height: number) => {
    waveTime += deltaTime;
    particles.forEach(p => {
      const v = getVelocity(p.x, width);
      const maxOffset = getMaxOffset(p.x, width);

      p.x += v * deltaTime;

      if (p.y > maxOffset - 5) p.y -= 80 * deltaTime;
      if (p.y < -maxOffset + 5) p.y += 80 * deltaTime;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 8) p.trail.shift();

      if (p.x > width + 50) Object.assign(p, initParticle());
    });
  };

  const drawPipePath = (ctx: CanvasRenderingContext2D, width: number, cy: number, sign: number) => {
    const narrowStart = width * 0.35;
    const narrowEnd = width * 0.65;
    const transitionLen = width * 0.12;
    const outer = 80 * sign;
    const inner = 28 * sign;

    ctx.beginPath();
    ctx.moveTo(0, cy + outer);
    ctx.lineTo(narrowStart - transitionLen, cy + outer);
    ctx.bezierCurveTo(
      narrowStart, cy + outer,
      narrowStart - transitionLen / 2, cy + inner,
      narrowStart, cy + inner,
    );
    ctx.lineTo(narrowEnd, cy + inner);
    ctx.bezierCurveTo(
      narrowEnd + transitionLen / 2, cy + inner,
      narrowEnd, cy + outer,
      narrowEnd + transitionLen, cy + outer,
    );
    ctx.lineTo(width, cy + outer);
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cy = height / 2;
    const narrowStart = width * 0.35;
    const narrowEnd = width * 0.65;
    const transitionLen = width * 0.12;

    // Background
    ctx.fillStyle = '#04060c';
    ctx.fillRect(0, 0, width, height);

    // Pressure gradient inside pipe
    const pgGrad = ctx.createLinearGradient(0, 0, width, 0);
    pgGrad.addColorStop(0, 'rgba(59, 130, 246, 0.18)');
    pgGrad.addColorStop((narrowStart - transitionLen / 2) / width, 'rgba(59, 130, 246, 0.16)');
    pgGrad.addColorStop((narrowStart + narrowEnd) / 2 / width, 'rgba(239, 68, 68, 0.18)');
    pgGrad.addColorStop((narrowEnd + transitionLen / 2) / width, 'rgba(59, 130, 246, 0.16)');
    pgGrad.addColorStop(1, 'rgba(59, 130, 246, 0.18)');

    // Pipe fill region (both halves)
    ctx.save();
    drawPipePath(ctx, width, cy, 1);
    ctx.lineTo(width, cy - 80);
    // Draw top as reverse
    ctx.lineTo(narrowEnd + transitionLen, cy - 80);
    ctx.bezierCurveTo(narrowEnd, cy - 80, narrowEnd + transitionLen / 2, cy - 28, narrowEnd, cy - 28);
    ctx.lineTo(narrowStart, cy - 28);
    ctx.bezierCurveTo(narrowStart - transitionLen / 2, cy - 28, narrowStart, cy - 80, narrowStart - transitionLen, cy - 80);
    ctx.lineTo(0, cy - 80);
    ctx.closePath();
    ctx.fillStyle = pgGrad;
    ctx.fill();
    ctx.restore();

    // Pipe walls (top and bottom)
    [1, -1].forEach(sign => {
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(100, 116, 139, 0.4)';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      drawPipePath(ctx, width, cy, sign);
      ctx.stroke();
    });
    ctx.shadowBlur = 0;

    // Particles
    particles.forEach(p => {
      const isFast = p.x > narrowStart && p.x < narrowEnd;
      const hue = isFast ? 0 : 210;
      const col = `hsl(${hue}, 85%, 65%)`;

      // Trail
      if (p.trail.length > 1) {
        ctx.strokeStyle = `hsla(${hue}, 85%, 65%, 0.3)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        p.trail.forEach((t, i) => {
          if (i === 0) ctx.moveTo(t.x, cy + t.y);
          else ctx.lineTo(t.x, cy + t.y);
        });
        ctx.stroke();
      }

      // Particle
      ctx.shadowBlur = isFast ? 10 : 0;
      ctx.shadowColor = col;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(p.x, cy + p.y, isFast ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Pressure gauge tubes (vertical)
    const gaugePositions = [
      { x: width * 0.15, label: 'High P', isFast: false },
      { x: width * 0.5, label: 'Low P', isFast: true },
      { x: width * 0.85, label: 'High P', isFast: false },
    ];
    gaugePositions.forEach(g => {
      const tubeH = 55;
      const fluidH = g.isFast ? tubeH * 0.3 : tubeH * 0.9;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(g.x - 6, cy - 80 - tubeH, 12, tubeH);

      const fGrad = ctx.createLinearGradient(0, cy - 80 - fluidH, 0, cy - 80);
      fGrad.addColorStop(0, g.isFast ? 'rgba(248,113,113,0.5)' : 'rgba(96,165,250,0.7)');
      fGrad.addColorStop(1, g.isFast ? 'rgba(248,113,113,0.8)' : 'rgba(37,99,235,0.9)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(g.x - 5, cy - 80 - fluidH, 10, fluidH);

      ctx.font = '10px Outfit';
      ctx.textAlign = 'center';
      ctx.fillStyle = g.isFast ? '#f87171' : '#60a5fa';
      ctx.fillText(g.label, g.x, cy - 80 - tubeH - 6);
    });
    ctx.textAlign = 'left';

    // Info panel
    ctx.fillStyle = 'rgba(4, 6, 12, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 280, 64, 10) ?? ctx.rect(14, 14, 280, 64);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText("Bernoulli's Principle", 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('P + ½ρv² + ρgh = const', 26, 52);
    ctx.fillStyle = '#f87171';
    ctx.fillText('● Fast (low P)', 26, 68);
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('              ● Slow (high P)', 26, 68);
  };

  return { update, draw };
};
