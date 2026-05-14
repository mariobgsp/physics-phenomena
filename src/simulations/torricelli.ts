export const torricelliSimulation = () => {
  let waterLevel = 350;
  const maxLevel = 350;
  const drops: { x: number; y: number; vx: number; vy: number; hue: number; trail: { x: number; y: number }[] }[] = [];
  let waveTime = 0;
  let refilling = false;

  const TANK_X = 55;
  const TANK_W = 130;
  const TANK_BOTTOM = 380;
  const HOLES = [
    { y: 150, open: false },
    { y: 245, open: false },
    { y: 340, open: false },
  ];

  const update = (deltaTime: number, _width: number, height: number) => {
    waveTime += deltaTime;

    HOLES.forEach(h => { h.open = waterLevel > h.y; });

    HOLES.forEach(hole => {
      if (!hole.open) return;
      const depth = waterLevel - hole.y; // h above hole
      const v = Math.sqrt(2 * 600 * depth) * 0.55;
      const hue = Math.floor(200 + (depth / maxLevel) * 60);
      if (Math.random() < 0.35) {
        drops.push({ x: TANK_X + TANK_W, y: hole.y, vx: v, vy: (Math.random() - 0.5) * 10, hue, trail: [] });
      }
    });

    // Drain slowly
    if (waterLevel > 80) waterLevel -= 8 * deltaTime;
    else {
      if (!refilling) refilling = true;
    }
    if (refilling) {
      waterLevel += 60 * deltaTime;
      if (waterLevel >= maxLevel) { waterLevel = maxLevel; refilling = false; }
    }

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.vy += 700 * deltaTime;
      d.x += d.vx * deltaTime;
      d.y += d.vy * deltaTime;
      d.trail.push({ x: d.x, y: d.y });
      if (d.trail.length > 10) d.trail.shift();
      if (d.y > height + 10 || d.x > 900) drops.splice(i, 1);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#05080e');
    bg.addColorStop(1, '#030608');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Water inside tank
    const waterTop = TANK_BOTTOM - waterLevel;
    const waterGrad = ctx.createLinearGradient(0, waterTop, 0, TANK_BOTTOM);
    waterGrad.addColorStop(0, 'rgba(56, 189, 248, 0.6)');
    waterGrad.addColorStop(1, 'rgba(14, 116, 163, 0.85)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(TANK_X + 3, waterTop, TANK_W - 5, waterLevel);

    // Water surface wave
    ctx.shadowBlur = 10; ctx.shadowColor = '#7dd3fc';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = TANK_X + 3; x < TANK_X + TANK_W - 2; x += 3) {
      const y = waterTop + Math.sin((x + waveTime * 70) * 0.1) * 4;
      if (x === TANK_X + 3) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tank walls (glowing)
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(100, 116, 139, 0.4)';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    // Left, bottom, back right (with hole gaps)
    ctx.beginPath();
    ctx.moveTo(TANK_X, 30);
    ctx.lineTo(TANK_X, TANK_BOTTOM);
    ctx.lineTo(TANK_X + TANK_W, TANK_BOTTOM);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Right wall with holes
    const sortedHoles = [...HOLES].sort((a, b) => a.y - b.y);
    let prevY = 30;
    sortedHoles.forEach(h => {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(TANK_X + TANK_W, prevY);
      ctx.lineTo(TANK_X + TANK_W, h.y - 6);
      ctx.stroke();
      prevY = h.y + 6;
    });
    ctx.beginPath();
    ctx.moveTo(TANK_X + TANK_W, prevY);
    ctx.lineTo(TANK_X + TANK_W, TANK_BOTTOM);
    ctx.stroke();

    // Hole glow when active
    HOLES.forEach(h => {
      if (!h.open) return;
      const depth = waterLevel - h.y;
      const alpha = Math.min(0.6, depth / maxLevel);
      ctx.shadowBlur = 12;
      ctx.shadowColor = `rgba(56, 189, 248, ${alpha})`;
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.beginPath();
      ctx.arc(TANK_X + TANK_W, h.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Drops with trails
    drops.forEach(d => {
      if (d.trail.length > 1) {
        ctx.strokeStyle = `rgba(56, 189, 248, 0.35)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        d.trail.forEach((t, i) => {
          if (i === 0) ctx.moveTo(t.x, t.y);
          else ctx.lineTo(t.x, t.y);
        });
        ctx.stroke();
      }

      ctx.shadowBlur = 10;
      ctx.shadowColor = `hsl(${d.hue}, 85%, 65%)`;
      ctx.fillStyle = `hsl(${d.hue}, 85%, 65%)`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Floor puddle (subtle) — range calculations omitted for brevity

    // Labels: h arrows
    HOLES.forEach((h, i) => {
      if (!h.open) return;
      const depth = waterLevel - h.y;
      const v = Math.sqrt(2 * 600 * depth) * 0.55;
      const labelX = TANK_X + TANK_W + 14;
      ctx.font = '11px Outfit';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.8)';
      ctx.fillText(`h${i + 1}=${depth.toFixed(0)}  v=${(v / 50).toFixed(1)} m/s`, labelX, h.y + 4);
    });

    // Refill indicator
    if (refilling) {
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 11px Outfit';
      ctx.textAlign = 'center';
      ctx.fillText('↑ Refilling…', TANK_X + TANK_W / 2, waterTop - 10);
      ctx.textAlign = 'left';
    }

    // Info panel
    ctx.fillStyle = 'rgba(5, 8, 14, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(width - 260, 14, 246, 64, 10) ?? ctx.rect(width - 260, 14, 246, 64);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText("Torricelli's Theorem", width - 248, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('v = √(2gh)  —  Deeper hole → faster jet', width - 248, 52);
    ctx.fillText(`Water level: ${waterLevel.toFixed(0)} / ${maxLevel}`, width - 248, 68);
  };

  return { update, draw };
};
