export const dopplerSimulation = () => {
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#050d1a');
    bg.addColorStop(1, '#0a0520');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const t = time;
    const sourceSpeed = 120; // px/s
    const soundSpeed = 240;  // px/s
    const cy = height / 2;

    // Source position wraps
    const sx = ((t * sourceSpeed) % (width + 100)) - 50;

    // Draw expanding wave rings
    const spawnInterval = 0.22; // seconds between ring spawns
    const maxAge = soundSpeed / 80;

    for (let i = 0; i < 30; i++) {
      const spawnT = t - i * spawnInterval;
      if (spawnT < 0) continue;

      // Position of source at spawn time
      const spawnX = ((spawnT * sourceSpeed) % (width + 100)) - 50;
      const age = t - spawnT;
      const r = age * soundSpeed * 0.4;
      const alpha = Math.max(0, 0.7 - age / maxAge);

      // Color: ahead of source = compressed (blue/cool), behind = stretched (red/warm)
      // Actually: rings AHEAD of source are compressed → higher freq → blue
      // rings BEHIND are stretched → lower freq → red
      const isAhead = spawnX > sx - 5;
      const hueVal = isAhead ? 200 : 10;

      ctx.strokeStyle = `hsla(${hueVal}, 90%, 65%, ${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 8;
      ctx.shadowColor = `hsla(${hueVal}, 90%, 65%, ${alpha * 0.5})`;
      ctx.beginPath();
      ctx.arc(spawnX, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Doppler labels
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(96, 165, 250, 0.7)';
    ctx.fillText('Compressed (higher freq)', sx < width * 0.5 ? sx + 20 : 40, cy - 80);
    ctx.fillStyle = 'rgba(248, 113, 113, 0.7)';
    ctx.fillText('Stretched (lower freq)', sx > 60 ? sx - 160 : width - 200, cy + 90);

    // Source vehicle
    const srcGlow = ctx.createRadialGradient(sx, cy, 0, sx, cy, 30);
    srcGlow.addColorStop(0, 'rgba(250, 204, 21, 0.5)');
    srcGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = srcGlow;
    ctx.beginPath();
    ctx.arc(sx, cy, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 18;
    ctx.shadowColor = '#facc15';
    const srcGrad = ctx.createRadialGradient(sx - 4, cy - 4, 1, sx, cy, 12);
    srcGrad.addColorStop(0, '#fef9c3');
    srcGrad.addColorStop(0.5, '#facc15');
    srcGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = srcGrad;
    ctx.beginPath();
    ctx.arc(sx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Velocity arrow
    ctx.shadowBlur = 8; ctx.shadowColor = '#facc15';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 14, cy);
    ctx.lineTo(sx + 36, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx + 36, cy);
    ctx.lineTo(sx + 28, cy - 5);
    ctx.lineTo(sx + 28, cy + 5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.8)';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Info panel
    ctx.fillStyle = 'rgba(5, 13, 26, 0.8)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 66, 10) ?? ctx.rect(14, 14, 240, 66);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#facc15';
    ctx.fillText('Doppler Effect', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText(`Source speed: ${sourceSpeed} px/s`, 26, 52);
    ctx.fillText(`Sound speed: ${soundSpeed} px/s  (Mach ${(sourceSpeed / soundSpeed).toFixed(2)})`, 26, 68);
  };

  return { update, draw };
};
