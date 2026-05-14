export const trussSimulation = () => {
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2 + 30;
    const load = 50 + Math.sin(time * 1.8) * 42;

    // Background
    ctx.fillStyle = '#040810';
    ctx.fillRect(0, 0, width, height);

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Node positions (scaled to canvas)
    const nL = cx - 200; const nR = cx + 200; const nM = cx;
    const nBot = cy + 70;
    const nTopL = cx - 100; const nTopR = cx + 100;
    const nTop = cy - 80;

    const nodes = [
      { x: nL, y: nBot },     // 0: bottom left (pinned)
      { x: nM, y: nBot },     // 1: bottom center (loaded)
      { x: nR, y: nBot },     // 2: bottom right (roller)
      { x: nTopL, y: nTop },  // 3: top left
      { x: nTopR, y: nTop },  // 4: top right
    ];

    const members = [
      { a: 0, b: 1, f: load * 0.5 },      // bottom chord left (tension)
      { a: 1, b: 2, f: load * 0.5 },      // bottom chord right (tension)
      { a: 3, b: 4, f: -load * 0.5 },     // top chord (compression)
      { a: 0, b: 3, f: -load * 0.8 },     // left diagonal (compression)
      { a: 2, b: 4, f: -load * 0.8 },     // right diagonal (compression)
      { a: 1, b: 3, f: load * 0.65 },     // left inner diagonal (tension)
      { a: 1, b: 4, f: load * 0.65 },     // right inner diagonal (tension)
    ];

    // Draw members
    members.forEach(m => {
      const n1 = nodes[m.a];
      const n2 = nodes[m.b];
      const isTension = m.f > 0;
      const intensity = Math.min(1, Math.abs(m.f) / 100);

      // Color: Blue=compression, Red=tension
      const hue = isTension ? 0 : 215;
      const glow = intensity > 0.5;
      ctx.shadowBlur = glow ? 12 : 0;
      ctx.shadowColor = `hsl(${hue}, 85%, 65%)`;

      // Gradient along member
      const mGrad = ctx.createLinearGradient(n1.x, n1.y, n2.x, n2.y);
      mGrad.addColorStop(0, `hsla(${hue}, 85%, 60%, ${0.5 + intensity * 0.5})`);
      mGrad.addColorStop(0.5, `hsla(${hue}, 95%, 70%, ${0.6 + intensity * 0.4})`);
      mGrad.addColorStop(1, `hsla(${hue}, 85%, 60%, ${0.5 + intensity * 0.5})`);

      ctx.strokeStyle = mGrad;
      ctx.lineWidth = 3 + intensity * 7;
      ctx.beginPath();
      ctx.moveTo(n1.x, n1.y);
      ctx.lineTo(n2.x, n2.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    // Draw nodes
    nodes.forEach((n, i) => {
      const nGlow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 22);
      nGlow.addColorStop(0, 'rgba(203, 213, 225, 0.3)');
      nGlow.addColorStop(1, 'rgba(203, 213, 225, 0)');
      ctx.fillStyle = nGlow;
      ctx.beginPath(); ctx.arc(n.x, n.y, 22, 0, Math.PI * 2); ctx.fill();

      const nGrad = ctx.createRadialGradient(n.x - 4, n.y - 4, 1, n.x, n.y, 9);
      nGrad.addColorStop(0, '#e2e8f0');
      nGrad.addColorStop(0.5, '#94a3b8');
      nGrad.addColorStop(1, '#334155');
      ctx.shadowBlur = 10; ctx.shadowColor = 'rgba(148, 163, 184, 0.6)';
      ctx.fillStyle = nGrad;
      ctx.beginPath(); ctx.arc(n.x, n.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      void i;
    });

    // Support: pin at node 0
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(nL, nBot + 10);
    ctx.lineTo(nL - 18, nBot + 35);
    ctx.lineTo(nL + 18, nBot + 35);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nL - 24, nBot + 36);
    ctx.lineTo(nL + 24, nBot + 36);
    ctx.stroke();

    // Roller at node 2
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(nR, nBot + 18, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nR - 20, nBot + 28);
    ctx.lineTo(nR + 20, nBot + 28);
    ctx.stroke();

    // Load arrow at node 1
    const arrowLen = 30 + load * 0.5;
    ctx.shadowBlur = 12; ctx.shadowColor = '#fbbf24';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(nM, nBot + 16);
    ctx.lineTo(nM, nBot + 16 + arrowLen);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(nM, nBot + 16 + arrowLen);
    ctx.lineTo(nM - 8, nBot + 16 + arrowLen - 12);
    ctx.lineTo(nM + 8, nBot + 16 + arrowLen - 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.font = 'bold 11px Outfit';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(`F = ${load.toFixed(0)} kN`, nM, nBot + 16 + arrowLen + 16);
    ctx.textAlign = 'left';

    // Info panel
    ctx.fillStyle = 'rgba(4, 8, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 250, 64, 10) ?? ctx.rect(14, 14, 250, 64);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Truss Stress Analysis', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = '#f87171';
    ctx.fillText('■ Red: Tension (member pulls)', 26, 52);
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('■ Blue: Compression (member pushes)', 26, 68);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.fillText('Thickness = force magnitude', 26, 84);
  };

  return { update, draw };
};
