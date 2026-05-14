export const beatsSimulation = () => {
  let time = 0;

  const update = (deltaTime: number) => {
    time += deltaTime;
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    ctx.fillStyle = '#060810';
    ctx.fillRect(0, 0, width, height);

    const padding = 55;
    const L = width - 2 * padding;
    const f1 = 10, f2 = 11;

    // Section heights
    const wave1CY = height * 0.22;
    const wave2CY = height * 0.46;
    const beatCY = height * 0.77;

    const drawWave = (cy: number, f: number, color: string, shadowCol: string, label: string, amp: number) => {
      // Fill beneath wave
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(padding, cy);
      for (let x = 0; x <= L; x += 2) {
        const t_x = time + x / 180;
        const y = amp * Math.sin(2 * Math.PI * f * t_x);
        ctx.lineTo(padding + x, cy - y);
      }
      ctx.lineTo(padding + L, cy);
      ctx.closePath();
      const fillG = ctx.createLinearGradient(0, cy - amp, 0, cy + amp);
      fillG.addColorStop(0, `${color}28`);
      fillG.addColorStop(0.5, `${color}10`);
      fillG.addColorStop(1, `${color}28`);
      ctx.fillStyle = fillG;
      ctx.fill();
      ctx.restore();

      // Wave line
      ctx.shadowBlur = 10;
      ctx.shadowColor = shadowCol;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= L; x += 2) {
        const t_x = time + x / 180;
        const y = amp * Math.sin(2 * Math.PI * f * t_x);
        if (x === 0) ctx.moveTo(padding + x, cy - y);
        else ctx.lineTo(padding + x, cy - y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Label
      ctx.font = 'bold 12px Outfit';
      ctx.fillStyle = color;
      ctx.fillText(label, padding, cy - amp - 10);
    };

    // Dividers
    [wave1CY, wave2CY, beatCY].forEach(cy => {
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, cy - 50);
      ctx.lineTo(width, cy - 50);
      ctx.stroke();
    });

    drawWave(wave1CY, f1, '#60a5fa', '#3b82f6', `Wave 1  f₁ = ${f1} Hz`, 28);
    drawWave(wave2CY, f2, '#f87171', '#ef4444', `Wave 2  f₂ = ${f2} Hz`, 28);

    // Beat resultant
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(padding, beatCY);
    for (let x = 0; x <= L; x += 2) {
      const t_x = time + x / 180;
      const y = 28 * Math.sin(2 * Math.PI * f1 * t_x) + 28 * Math.sin(2 * Math.PI * f2 * t_x);
      ctx.lineTo(padding + x, beatCY - y);
    }
    ctx.lineTo(padding + L, beatCY);
    ctx.closePath();
    const beatFill = ctx.createLinearGradient(0, beatCY - 60, 0, beatCY + 60);
    beatFill.addColorStop(0, 'rgba(167,139,250,0.18)');
    beatFill.addColorStop(0.5, 'rgba(167,139,250,0.05)');
    beatFill.addColorStop(1, 'rgba(167,139,250,0.18)');
    ctx.fillStyle = beatFill;
    ctx.fill();
    ctx.restore();

    ctx.shadowBlur = 14;
    ctx.shadowColor = '#a78bfa';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= L; x += 2) {
      const t_x = time + x / 180;
      const y = 28 * Math.sin(2 * Math.PI * f1 * t_x) + 28 * Math.sin(2 * Math.PI * f2 * t_x);
      if (x === 0) ctx.moveTo(padding + x, beatCY - y);
      else ctx.lineTo(padding + x, beatCY - y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Envelope ±
    ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(167,139,250,0.4)';
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 5]);
    [1, -1].forEach(sign => {
      ctx.beginPath();
      for (let x = 0; x <= L; x += 2) {
        const t_x = time + x / 180;
        const env = sign * 56 * Math.abs(Math.cos(Math.PI * (f1 - f2) * t_x));
        if (x === 0) ctx.moveTo(padding + x, beatCY - env);
        else ctx.lineTo(padding + x, beatCY - env);
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Beat frequency label
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#c084fc';
    ctx.fillText(`Resultant Beat Wave   f_beat = |f₁ − f₂| = ${Math.abs(f1 - f2)} Hz`, padding, beatCY - 68);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(167,139,250,0.6)';
    ctx.fillText('--- envelope', padding + 6, beatCY + 50);

    // Info panel
    ctx.fillStyle = 'rgba(6, 8, 16, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(width - 220, 14, 206, 60, 10) ?? ctx.rect(width - 220, 14, 206, 60);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Acoustic Beats', width - 208, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.fillText(`f_beat = |${f1} − ${f2}| = ${Math.abs(f1 - f2)} Hz`, width - 208, 52);
    ctx.fillText(`T_beat = 1 s`, width - 208, 68);
  };

  return { update, draw };
};
