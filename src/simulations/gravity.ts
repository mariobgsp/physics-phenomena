export const gravitySimulation = () => {
  const ball = {
    y: 80,
    vy: 0,
    radius: 28,
    gravity: 980,
    bounce: 0.72,
    color: '#34d399',
    squash: 1, // y-scale factor on bounce
    stretch: 1, // x-scale factor on bounce
  };

  const trail: { y: number; r: number; alpha: number }[] = [];
  let bounceFlash = 0;

  const update = (deltaTime: number, _width: number, height: number) => {
    ball.vy += ball.gravity * deltaTime;
    ball.y += ball.vy * deltaTime;

    // Ease squash/stretch back to 1
    ball.squash += (1 - ball.squash) * deltaTime * 12;
    ball.stretch += (1 - ball.stretch) * deltaTime * 12;

    const floor = height - 55;
    if (ball.y + ball.radius * ball.squash > floor) {
      ball.y = floor - ball.radius * ball.squash;
      ball.vy *= -ball.bounce;
      if (Math.abs(ball.vy) < 60) {
        ball.vy = 0;
        ball.y = floor - ball.radius;
      } else {
        // Squash on impact
        ball.squash = 0.6;
        ball.stretch = 1.5;
        bounceFlash = 1.0;
      }
    }

    bounceFlash *= 0.85;

    // Trail particles
    trail.push({ y: ball.y, r: ball.radius * 0.8, alpha: 0.4 });
    if (trail.length > 22) trail.shift();
    trail.forEach(t => { t.alpha *= 0.82; t.r *= 0.94; });
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const floor = height - 55;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#051a0f');
    bg.addColorStop(1, '#0a1a10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Vertical measurement ticks
    for (let y = 50; y < floor; y += 60) {
      const alpha = 0.15;
      ctx.strokeStyle = `rgba(52, 211, 153, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.moveTo(width / 2 - 55, y); ctx.lineTo(width / 2 + 55, y); ctx.stroke();
    }
    ctx.setLineDash([]);

    // Floor with glow
    if (bounceFlash > 0.05) {
      ctx.shadowBlur = 25 * bounceFlash;
      ctx.shadowColor = `rgba(52, 211, 153, ${bounceFlash})`;
    }
    const floorGrad = ctx.createLinearGradient(0, floor, 0, floor + 10);
    floorGrad.addColorStop(0, `rgba(52, 211, 153, ${0.4 + bounceFlash * 0.6})`);
    floorGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floor, width, 8);
    ctx.shadowBlur = 0;

    // Trail
    trail.forEach(t => {
      ctx.fillStyle = `rgba(52, 211, 153, ${t.alpha})`;
      ctx.beginPath();
      ctx.arc(width / 2, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Outer glow
    const outerGlow = ctx.createRadialGradient(width / 2, ball.y, 0, width / 2, ball.y, 70);
    outerGlow.addColorStop(0, 'rgba(52, 211, 153, 0.2)');
    outerGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = outerGlow;
    ctx.save();
    ctx.translate(width / 2, ball.y);
    ctx.scale(ball.stretch, ball.squash);
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.restore();
    ctx.fill();

    // Ball with squash/stretch
    ctx.save();
    ctx.translate(width / 2, ball.y);
    ctx.scale(ball.stretch, ball.squash);
    const ballGrad = ctx.createRadialGradient(-8, -8, 2, 0, 0, ball.radius);
    ballGrad.addColorStop(0, '#a7f3d0');
    ballGrad.addColorStop(0.5, '#34d399');
    ballGrad.addColorStop(1, '#065f46');
    ctx.shadowBlur = 22;
    ctx.shadowColor = '#34d399';
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Specular
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(-8, -9, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Info panel
    ctx.fillStyle = 'rgba(5, 26, 15, 0.75)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 210, 74, 10) ?? ctx.rect(14, 14, 210, 74);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#34d399';
    ctx.fillText('Free Fall & Bounce', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    const heightM = Math.max(0, (floor - ball.y - ball.radius) / 100).toFixed(3);
    ctx.fillText(`h: ${heightM} m`, 26, 52);
    ctx.fillText(`v: ${(ball.vy / 100).toFixed(3)} m/s`, 26, 68);
    ctx.fillText(`e (bounce): ${ball.bounce.toFixed(2)}`, 26, 84);
  };

  return { update, draw };
};
