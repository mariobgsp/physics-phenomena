export const wavesSimulation = () => {
  let timeSeconds = 0;
  const sources = [
    { x: 0.3, y: 0.5, freq: 7, phase: 0, hue: 200 },
    { x: 0.7, y: 0.5, freq: 7, phase: 0, hue: 160 },
  ];

  const update = (deltaTime: number) => {
    timeSeconds += deltaTime;
    sources[0].x = 0.5 + Math.cos(timeSeconds * 0.55) * 0.22;
    sources[0].y = 0.5 + Math.sin(timeSeconds * 0.55) * 0.20;
    sources[1].x = 0.5 + Math.cos(timeSeconds * 0.55 + Math.PI) * 0.22;
    sources[1].y = 0.5 + Math.sin(timeSeconds * 0.55 + Math.PI) * 0.20;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number, timeMs: number) => {
    const t = timeMs / 1000;
    const step = 2;

    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        let amplitude = 0;

        sources.forEach(s => {
          const dx = (x / width) - s.x;
          const dy = (y / height) - s.y;
          const dist = Math.sqrt(dx * dx + dy * dy) * 28;
          amplitude += Math.sin(dist - t * s.freq + s.phase);
        });

        // Destructive = dark, constructive = bright glow
        const norm = (amplitude + 2) / 4; // 0..1
        const r = Math.floor(norm * 20);
        const g = Math.floor(norm * 220);
        const b = Math.floor(norm * 255);

        for (let dy = 0; dy < step; dy++) {
          for (let dx2 = 0; dx2 < step; dx2++) {
            const idx = ((y + dy) * width + (x + dx2)) * 4;
            if (idx < data.length - 3) {
              data[idx] = r;
              data[idx + 1] = g;
              data[idx + 2] = b;
              data[idx + 3] = 255;
            }
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Source glows
    sources.forEach((s, i) => {
      const sx = s.x * width;
      const sy = s.y * height;

      const outerGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 30);
      outerGlow.addColorStop(0, i === 0 ? 'rgba(96, 165, 250, 0.55)' : 'rgba(52, 211, 153, 0.55)');
      outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(sx, sy, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 18;
      ctx.shadowColor = i === 0 ? '#60a5fa' : '#34d399';
      ctx.fillStyle = i === 0 ? '#93c5fd' : '#6ee7b7';
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Source label
      ctx.font = '11px Outfit';
      ctx.fillStyle = i === 0 ? '#93c5fd' : '#6ee7b7';
      ctx.fillText(`S${i + 1}`, sx + 12, sy - 8);
    });

    // Info panel (dark semi-transparent)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 270, 62, 10) ?? ctx.rect(14, 14, 270, 62);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillText('Wave Interference Pattern', 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillText('Bright = Constructive  |  Dark = Destructive', 26, 52);
    ctx.fillText(`f = ${sources[0].freq} Hz  |  Sources orbit each other`, 26, 68);
  };

  return { update, draw };
};
