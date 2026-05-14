export const conductionSimulation = () => {
  const N = 50;
  const nodes = Array(N).fill(20);
  nodes[0] = 100;
  let flamePulse = 0;

  const update = (deltaTime: number) => {
    nodes[0] = 100;
    flamePulse += deltaTime * 6;
    const alpha = 0.5 * deltaTime * 60;
    const newNodes = [...nodes];
    for (let i = 1; i < nodes.length - 1; i++) {
      newNodes[i] = nodes[i] + alpha * (nodes[i - 1] - 2 * nodes[i] + nodes[i + 1]);
    }
    newNodes[nodes.length - 1] -= (newNodes[nodes.length - 1] - 20) * 0.01;
    for (let i = 1; i < nodes.length; i++) nodes[i] = newNodes[i];
  };

  const getColor = (temp: number): [number, number, number] => {
    const ratio = Math.max(0, Math.min(1, (temp - 20) / 80));
    // Blue → Cyan → Yellow → Orange → Red
    if (ratio < 0.25) {
      return [0, Math.floor(ratio * 4 * 200), Math.floor(200 + ratio * 4 * 55)];
    } else if (ratio < 0.5) {
      const t = (ratio - 0.25) * 4;
      return [Math.floor(t * 255), Math.floor(200 + t * 55), Math.floor(255 - t * 255)];
    } else if (ratio < 0.75) {
      const t = (ratio - 0.5) * 4;
      return [255, Math.floor(255 - t * 200), 0];
    } else {
      const t = (ratio - 0.75) * 4;
      return [255, Math.floor(55 - t * 55), 0];
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#080510');
    bg.addColorStop(1, '#060310');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const rodW = width * 0.76;
    const rodH = 46;
    const startX = width * 0.12;
    const startY = height / 2 - rodH / 2;
    const nodeW = rodW / N;

    // Animated flame
    const flameX = startX - 30;
    const flameY = height / 2;
    const flameFlicker = 1 + Math.sin(flamePulse) * 0.12 + Math.sin(flamePulse * 2.3) * 0.06;

    ctx.save();
    ctx.translate(flameX, flameY);
    ctx.scale(flameFlicker, 1 / flameFlicker);

    // Flame outer glow
    const flameGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 38);
    flameGlow.addColorStop(0, 'rgba(251, 191, 36, 0.5)');
    flameGlow.addColorStop(0.5, 'rgba(239, 68, 68, 0.3)');
    flameGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = flameGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();

    const flameGrad = ctx.createRadialGradient(0, 5, 2, 0, 0, 22);
    flameGrad.addColorStop(0, '#fef9c3');
    flameGrad.addColorStop(0.3, '#fbbf24');
    flameGrad.addColorStop(0.7, '#ef4444');
    flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ef4444';
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Rod segments with gradient colors
    for (let i = 0; i < N; i++) {
      const [r, g, b] = getColor(nodes[i]);
      const gx = startX + i * nodeW;

      // Glow for hot segments
      if (nodes[i] > 60) {
        const glowAlpha = (nodes[i] - 60) / 50 * 0.3;
        ctx.fillStyle = `rgba(${r},${g},${b},${glowAlpha})`;
        ctx.fillRect(gx, startY - 10, nodeW + 1, rodH + 20);
      }

      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(gx, startY, nodeW + 1, rodH);
    }

    // Rod outline
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.strokeRect(startX, startY, rodW, rodH);

    // Temperature curve (graph above)
    const graphBase = startY - 30;
    const graphScale = 1.8;
    ctx.shadowBlur = 6;
    ctx.shadowColor = 'rgba(251, 191, 36, 0.6)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const gx = startX + i * nodeW + nodeW / 2;
      const gy = graphBase - (nodes[i] - 20) * graphScale;
      if (i === 0) ctx.moveTo(gx, gy);
      else ctx.lineTo(gx, gy);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Gradient fill under curve
    const curveGrad = ctx.createLinearGradient(0, graphBase - 100, 0, graphBase);
    curveGrad.addColorStop(0, 'rgba(251, 191, 36, 0.15)');
    curveGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = curveGrad;
    ctx.beginPath();
    ctx.moveTo(startX, graphBase);
    for (let i = 0; i < N; i++) {
      const gx = startX + i * nodeW + nodeW / 2;
      const gy = graphBase - (nodes[i] - 20) * graphScale;
      ctx.lineTo(gx, gy);
    }
    ctx.lineTo(startX + rodW, graphBase);
    ctx.closePath();
    ctx.fill();

    // Temp scale labels
    ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.font = '11px Outfit';
    ctx.fillText('100°C', startX - 50, graphBase - 80 * graphScale + 5);
    ctx.fillText(' 20°C', startX - 50, graphBase + 5);

    // Info panel
    ctx.fillStyle = 'rgba(6, 3, 16, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 220, 60, 10) ?? ctx.rect(14, 14, 220, 60);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('Thermal Conduction', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.fillText(`Rod tip: ${nodes[N - 1].toFixed(1)}°C`, 26, 52);
    ctx.fillText('Heat diffuses left → right', 26, 68);
  };

  return { update, draw };
};
