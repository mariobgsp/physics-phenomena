import { ParamManager } from './utils/controls';
import type { Annotation } from './utils/annotations';

export const wavesSimulation = () => {
  const params = new ParamManager({
    freq1: 2,
    freq2: 2.5,
    amplitude: 50,
  });

  let timeSeconds = 0;
  const sources = [
    { x: 0.3, y: 0.5, freq: 7, phase: 0, hue: 200 },
    { x: 0.7, y: 0.5, freq: 7, phase: 0, hue: 160 },
  ];
  const initialSources = sources.map(s => ({ ...s }));

  const setParams = (p: Record<string, number>) => {
    params.set(p);
    sources[0].freq = params.get('freq1') * 3;
    sources[1].freq = params.get('freq2') * 3;
    timeSeconds = 0;
    sources[0].x = initialSources[0].x;
    sources[0].y = initialSources[0].y;
    sources[1].x = initialSources[1].x;
    sources[1].y = initialSources[1].y;
  };

  const getParams = () => params.getAll();

  const restart = () => {
    timeSeconds = 0;
    sources[0].x = initialSources[0].x;
    sources[0].y = initialSources[0].y;
    sources[1].x = initialSources[1].x;
    sources[1].y = initialSources[1].y;
    sources[0].freq = params.get('freq1') * 3;
    sources[1].freq = params.get('freq2') * 3;
  };

  const getAnnotations = (): Annotation[] => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 800;
    const h = typeof window !== 'undefined' ? window.innerHeight : 600;
    return [
      {
        id: 'wave1',
        x: sources[0].x * w,
        y: sources[0].y * h,
        label: 'Wave 1',
        color: '#60a5fa',
        description: `Source 1 — frequency: ${params.get('freq1')} Hz`,
      },
      {
        id: 'wave2',
        x: sources[1].x * w,
        y: sources[1].y * h,
        label: 'Wave 2',
        color: '#34d399',
        description: `Source 2 — frequency: ${params.get('freq2')} Hz`,
      },
      {
        id: 'resultant',
        x: w * 0.5,
        y: h * 0.2,
        label: 'Interference',
        color: '#fbbf24',
        description: 'Bright = constructive, Dark = destructive',
      },
    ];
  };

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
    const amp = params.get('amplitude');

    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        let amplitude = 0;

        sources.forEach(s => {
          const dx = (x / width) - s.x;
          const dy = (y / height) - s.y;
          const dist = Math.sqrt(dx * dx + dy * dy) * (280 / (amp / 50));
          amplitude += Math.sin(dist - t * s.freq + s.phase);
        });

        const norm = (amplitude + 2) / 4;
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

      ctx.font = '11px Outfit';
      ctx.fillStyle = i === 0 ? '#93c5fd' : '#6ee7b7';
      ctx.fillText(`S${i + 1}`, sx + 12, sy - 8);
    });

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
    ctx.fillText(`f₁ = ${params.get('freq1')} Hz  |  f₂ = ${params.get('freq2')} Hz`, 26, 68);
  };

  return { update, draw, setParams, getParams, getAnnotations, restart };
};
