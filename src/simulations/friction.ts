export const frictionSimulation = () => {
  const p = {
    x: 60,
    v: 480,
    mass: 10,
    mu: 0.3,
    g: 9.8,
  };

  const sparkParticles: { x: number; y: number; vx: number; vy: number; life: number; hue: number }[] = [];
  let floorY = 0;

  const update = (deltaTime: number, width: number, height: number) => {
    floorY = height / 2 + 40;
    const a = -p.mu * p.g * 50;
    if (p.v > 0) {
      p.v += a * deltaTime;
      if (p.v < 0) p.v = 0;
      p.x += p.v * deltaTime;

      // Spawn sparks under block
      if (p.v > 20 && Math.random() < 0.3) {
        sparkParticles.push({
          x: p.x + Math.random() * 80,
          y: floorY,
          vx: (Math.random() - 0.7) * 60,
          vy: -Math.random() * 120 - 40,
          life: 1,
          hue: 30 + Math.random() * 30,
        });
      }
    }

    if (p.x > width + 50) {
      p.x = 60;
      p.v = 480;
    }

    for (let i = sparkParticles.length - 1; i >= 0; i--) {
      const s = sparkParticles[i];
      s.x += s.vx * deltaTime;
      s.y += s.vy * deltaTime;
      s.vy += 300 * deltaTime;
      s.life -= deltaTime * 3;
      if (s.life <= 0) sparkParticles.splice(i, 1);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    floorY = height / 2 + 40;

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#080a10');
    bg.addColorStop(1, '#0a0c14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Surface texture
    const surfaceGrad = ctx.createLinearGradient(0, floorY, 0, height);
    surfaceGrad.addColorStop(0, '#2d3748');
    surfaceGrad.addColorStop(0.1, '#1a202c');
    surfaceGrad.addColorStop(1, '#0d1117');
    ctx.fillStyle = surfaceGrad;
    ctx.fillRect(0, floorY, width, height - floorY);

    // Roughness hatching
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x + 9, floorY + 9);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();

    // Sparks
    sparkParticles.forEach(s => {
      ctx.shadowBlur = 8;
      ctx.shadowColor = `hsl(${s.hue}, 100%, 60%)`;
      ctx.fillStyle = `hsla(${s.hue}, 100%, 70%, ${s.life})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5 * s.life, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Block body
    const blockH = 58;
    const blockW = 82;
    const bx = p.x;
    const by = floorY - blockH;

    const grad = ctx.createLinearGradient(bx, by, bx, by + blockH);
    grad.addColorStop(0, '#60a5fa');
    grad.addColorStop(0.5, '#2563eb');
    grad.addColorStop(1, '#1e3a8a');
    ctx.shadowBlur = p.v > 50 ? 18 : 6;
    ctx.shadowColor = '#3b82f6';
    ctx.fillStyle = grad;
    ctx.beginPath();
    (ctx as any).roundRect?.(bx, by, blockW, blockH, 6) ?? ctx.fillRect(bx, by, blockW, blockH);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Block specular
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    (ctx as any).roundRect?.(bx + 6, by + 6, blockW - 12, 12, 3) ?? ctx.fillRect(bx + 6, by + 6, blockW - 12, 12);
    ctx.fill();

    // Speed label on block
    ctx.font = 'bold 13px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${(p.v / 100).toFixed(1)} m/s`, bx + blockW / 2, by + blockH / 2 + 5);
    ctx.textAlign = 'left';

    // Friction force arrow (pointing backward)
    if (p.v > 0) {
      const arLen = Math.min(65, p.v * 0.12);
      ctx.shadowBlur = 10; ctx.shadowColor = '#f87171';
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, by + blockH / 2);
      ctx.lineTo(bx - arLen, by + blockH / 2);
      ctx.stroke();
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.moveTo(bx - arLen, by + blockH / 2);
      ctx.lineTo(bx - arLen + 9, by + blockH / 2 - 6);
      ctx.lineTo(bx - arLen + 9, by + blockH / 2 + 6);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '11px Outfit';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('Fk', bx - arLen - 22, by + blockH / 2 - 8);
    }

    // Normal force arrow (up)
    ctx.shadowBlur = 10; ctx.shadowColor = '#34d399';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + blockW / 2, by);
    ctx.lineTo(bx + blockW / 2, by - 38);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(bx + blockW / 2, by - 38);
    ctx.lineTo(bx + blockW / 2 - 5, by - 28);
    ctx.lineTo(bx + blockW / 2 + 5, by - 28);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.font = '11px Outfit';
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText('N', bx + blockW / 2 + 6, by - 30);

    // Info panel
    ctx.fillStyle = 'rgba(8, 10, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 230, 80, 10) ?? ctx.rect(14, 14, 230, 80);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('Kinetic Friction', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`μk = ${p.mu}  |  m = ${p.mass} kg`, 26, 52);
    ctx.fillText(`a = −μk·g = −${(p.mu * p.g).toFixed(2)} m/s²`, 26, 68);
    ctx.fillStyle = '#f87171';
    ctx.fillText('← Fk (friction)', 26, 84);
    ctx.fillStyle = '#34d399';
    ctx.fillText('            ↑ N (normal)', 26, 84);
  };

  return { update, draw };
};
