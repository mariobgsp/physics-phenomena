interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
}

interface ParticleConfig {
  x: number;
  y: number;
  count?: number;
  color?: string;
  speed?: number;
  size?: [number, number];
  life?: [number, number];
  spread?: number;
}

export function createParticleSystem() {
  const particles: Particle[] = [];

  function emit(config: ParticleConfig) {
    const count = config.count ?? 10;
    const baseColor = config.color ?? '#38bdf8';
    const speed = config.speed ?? 60;
    const sizeRange = config.size ?? [2, 5];
    const lifeRange = config.life ?? [0.5, 1.5];
    const spread = config.spread ?? Math.PI * 2;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * spread - spread / 2 + Math.PI / 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      particles.push({
        x: config.x,
        y: config.y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 40,
        life: 0,
        maxLife: lifeRange[0] + Math.random() * (lifeRange[1] - lifeRange[0]),
        size: sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]),
        color: baseColor,
        alpha: 1,
      });
    }
  }

  function update(dt: number) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  function draw(ctx: CanvasRenderingContext2D) {
    for (const p of particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function clear() {
    particles.length = 0;
  }

  return { emit, update, draw, clear, particles };
}
