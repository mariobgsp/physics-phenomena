export const stokesSimulation = () => {
  const sphere = { y: 60, vy: 0, r: 22, mass: 12 };
  const trail: { y: number; alpha: number }[] = [];
  let terminal = false;

  const update = (deltaTime: number, _width: number, height: number) => {
    const gravity = 500;
    const viscosity = 1.6;
    const k = viscosity * sphere.r;

    const Fg = sphere.mass * gravity;
    const Fd = k * sphere.vy;
    const a = (Fg - Fd) / sphere.mass;

    sphere.vy += a * deltaTime;
    sphere.y += sphere.vy * deltaTime;

    terminal = Math.abs(Fg - Fd) < Fg * 0.03;

    trail.push({ y: sphere.y, alpha: 0.5 });
    if (trail.length > 25) trail.shift();
    trail.forEach(t => (t.alpha *= 0.88));

    if (sphere.y > height + 50) {
      sphere.y = 60;
      sphere.vy = 0;
      trail.length = 0;
      terminal = false;
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const cx = width / 2;
    const gravity = 500;
    const viscosity = 1.6;
    const k = viscosity * sphere.r;
    const Fg = sphere.mass * gravity;
    const Fd = k * sphere.vy;

    // Viscous fluid background
    const fluidGrad = ctx.createLinearGradient(0, 0, 0, height);
    fluidGrad.addColorStop(0, 'rgba(5, 150, 105, 0.12)');
    fluidGrad.addColorStop(1, 'rgba(5, 150, 105, 0.55)');
    ctx.fillStyle = '#040e0a';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = fluidGrad;
    ctx.fillRect(0, 0, width, height);

    // Fluid particles (ambient)
    ctx.globalAlpha = 0.06;
    for (let i = 0; i < 20; i++) {
      const fx = ((i * 137 + Date.now() * 0.002) % width);
      const fy = (i * 53 + sphere.y * 0.1) % height;
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Trail
    trail.forEach(t => {
      ctx.fillStyle = `rgba(250, 250, 250, ${t.alpha * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(cx, t.y, sphere.r * 0.6, sphere.r * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sphere glow
    const sphGlow = ctx.createRadialGradient(cx, sphere.y, 0, cx, sphere.y, sphere.r * 2.2);
    sphGlow.addColorStop(0, 'rgba(248, 250, 252, 0.3)');
    sphGlow.addColorStop(1, 'rgba(248, 250, 252, 0)');
    ctx.fillStyle = sphGlow;
    ctx.beginPath();
    ctx.arc(cx, sphere.y, sphere.r * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Sphere body
    const sphGrad = ctx.createRadialGradient(cx - sphere.r * 0.3, sphere.y - sphere.r * 0.3, sphere.r * 0.05, cx, sphere.y, sphere.r);
    sphGrad.addColorStop(0, '#f8fafc');
    sphGrad.addColorStop(0.35, '#cbd5e1');
    sphGrad.addColorStop(0.8, '#64748b');
    sphGrad.addColorStop(1, '#1e293b');
    ctx.shadowBlur = terminal ? 20 : 12;
    ctx.shadowColor = terminal ? '#34d399' : '#fff';
    ctx.fillStyle = sphGrad;
    ctx.beginPath();
    ctx.arc(cx, sphere.y, sphere.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Specular
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(cx - sphere.r * 0.32, sphere.y - sphere.r * 0.32, sphere.r * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Forces
    const scl = 50;
    const FgLen = scl;
    const FdLen = Math.min(FgLen, (Fd / Fg) * scl);

    // Gravity down
    ctx.shadowBlur = 10; ctx.shadowColor = '#f87171';
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + 35, sphere.y);
    ctx.lineTo(cx + 35, sphere.y + FgLen);
    ctx.stroke();
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.moveTo(cx + 35, sphere.y + FgLen);
    ctx.lineTo(cx + 29, sphere.y + FgLen - 10);
    ctx.lineTo(cx + 41, sphere.y + FgLen - 10);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.font = '11px Outfit';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('Fg', cx + 40, sphere.y + FgLen / 2);

    // Drag up
    ctx.shadowBlur = 10; ctx.shadowColor = '#60a5fa';
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 35, sphere.y);
    ctx.lineTo(cx - 35, sphere.y - FdLen);
    ctx.stroke();
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.moveTo(cx - 35, sphere.y - FdLen);
    ctx.lineTo(cx - 29, sphere.y - FdLen + 10);
    ctx.lineTo(cx - 41, sphere.y - FdLen + 10);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#93c5fd';
    ctx.fillText('Fd', cx - 52, sphere.y - FdLen / 2);

    // Terminal velocity banner
    if (terminal) {
      ctx.shadowBlur = 16;
      ctx.shadowColor = '#34d399';
      ctx.font = 'bold 14px Outfit';
      ctx.fillStyle = '#34d399';
      ctx.textAlign = 'center';
      ctx.fillText('⚖ Terminal Velocity!', cx, 30);
      ctx.textAlign = 'left';
      ctx.shadowBlur = 0;
    }

    // Info panel
    ctx.fillStyle = 'rgba(4, 14, 10, 0.85)';
    ctx.beginPath();
    (ctx as any).roundRect?.(14, 14, 240, 82, 10) ?? ctx.rect(14, 14, 240, 82);
    ctx.fill();
    ctx.font = 'bold 12px Outfit';
    ctx.fillStyle = '#34d399';
    ctx.fillText("Stokes' Law & Terminal Velocity", 26, 34);
    ctx.font = '11px Outfit';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.fillText('Fd = 6πμrv  →  F_net = Fg − Fd', 26, 52);
    ctx.fillText(`v = ${(sphere.vy / 100).toFixed(2)} m/s`, 26, 68);
    ctx.fillText(`Fd/Fg = ${(Fd / Fg * 100).toFixed(1)}%`, 26, 84);
  };

  return { update, draw };
};
