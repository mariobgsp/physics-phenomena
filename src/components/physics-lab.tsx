"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import {
  Atom, X, Play, Eye, Sigma, Sliders, CaretDown, CaretUp,
  ArrowCounterClockwise, Book, ArrowUpRight, MagnifyingGlass,
  ArrowDown, Target, Planet, ShootingStar, Repeat, Pulse, Fire, Triangle, Gauge,
  WaveSine, SpeakerHigh, ArrowsLeftRight, Rainbow, WaveSquare, WaveSawtooth, Camera,
  DotsNine, Shuffle, Microscope, ThermometerSimple, Wind, ChartBar, Snowflake,
  Lightning, MagnetStraight, Crosshair, Sun, Anchor, Airplane, Drop, TestTube,
  SoccerBall, FlowArrow, RocketLaunch, SquaresFour, ClockCounterClockwise,
} from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { phenomena } from '@/data/phenomena';
import type { Phenomenon, ControlDef } from '@/data/phenomena';
import SimulationCanvas from '@/components/simulation-canvas';
import { simulationRegistry } from '@/simulations';
import type { Simulation } from '@/simulations';

import katex from 'katex';

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const SIM_ICONS: Record<string, Icon> = {
  gravity: ArrowDown,
  pendulum: ClockCounterClockwise,
  projectile: Target,
  circular: Planet,
  collision: ShootingStar,
  newtons_cradle: Repeat,
  spring: Pulse,
  friction: Fire,
  truss: Triangle,
  mass_damper: Gauge,
  waves: WaveSine,
  doppler: SpeakerHigh,
  optics: ArrowsLeftRight,
  prism: Rainbow,
  standing_waves: WaveSquare,
  beats: WaveSawtooth,
  lens: Camera,
  ideal_gas: DotsNine,
  entropy: Shuffle,
  brownian: Microscope,
  conduction: ThermometerSimple,
  convection: Wind,
  maxwell_boltzmann: ChartBar,
  phase_change: Snowflake,
  electric_field: Lightning,
  magnetism: MagnetStraight,
  lorentz: Crosshair,
  photoelectric: Sun,
  buoyancy: Anchor,
  bernoulli: Airplane,
  torricelli: Drop,
  capillary: TestTube,
  magnus: SoccerBall,
  flow_around_obstacle: FlowArrow,
  stokes: RocketLaunch,
  pascal: SquaresFour,
};

// ─── KaTeX Block ─────────────────────────────
const KaTeXBlock: React.FC<{ math: string }> = ({ math }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      katex.render(math, ref.current, { displayMode: true, throwOnError: false });
    }
  }, [math]);
  return <div ref={ref} className="katex-block" />;
};

// ─── Hero Pendulum (real canvas preview) ──────
const HeroPendulum: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 800;
    const H = 600;
    canvas.width = W;
    canvas.height = H;

    const pivot = { x: W / 2, y: H * 0.22 };
    const L = H * 0.56;
    const omega = Math.sqrt(9.8 * 3.2) / (L / 100);
    const theta0 = 1.1;
    const trace: { x: number; y: number }[] = [];
    const AMP_COLOR = [229, 178, 92];

    const render = (t: number) => {
      const theta = theta0 * Math.cos(omega * (t / 1000));
      const bob = {
        x: pivot.x + L * Math.sin(theta),
        y: pivot.y + L * Math.cos(theta),
      };
      trace.push(bob);
      if (trace.length > 110) trace.shift();

      ctx.clearRect(0, 0, W, H);

      // Amplitude guide arc
      ctx.save();
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, L, Math.PI / 2 - theta0, Math.PI / 2 + theta0);
      ctx.strokeStyle = `rgba(${AMP_COLOR.join(',')},0.16)`;
      ctx.setLineDash([3, 7]);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Fading trace
      for (let i = 1; i < trace.length; i++) {
        const a = (i / trace.length) * 0.4;
        ctx.strokeStyle = `rgba(${AMP_COLOR.join(',')},${a.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(trace[i - 1].x, trace[i - 1].y);
        ctx.lineTo(trace[i].x, trace[i].y);
        ctx.stroke();
      }

      // Rod
      ctx.strokeStyle = 'rgba(232,234,238,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pivot.x, pivot.y);
      ctx.lineTo(bob.x, bob.y);
      ctx.stroke();

      // Pivot
      ctx.fillStyle = 'rgba(232,234,238,0.7)';
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, 4, 0, Math.PI * 2);
      ctx.fill();

      // Bob with phosphor glow
      ctx.save();
      ctx.shadowColor = `rgba(${AMP_COLOR.join(',')},0.8)`;
      ctx.shadowBlur = 26;
      ctx.fillStyle = `rgb(${AMP_COLOR.join(',')})`;
      ctx.beginPath();
      ctx.arc(bob.x, bob.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    if (reduce) {
      render(900);
      return;
    }

    let raf = 0;
    const loop = (t: number) => {
      render(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      style={{ display: 'block' }}
      aria-label="Live pendulum simulation preview"
    />
  );
};

// ─── Slider ───────────────────────────────────
interface SliderControlProps {
  def: ControlDef;
  value: number;
  onChange: (key: string, value: number) => void;
  focused: boolean;
  onFocus: (key: string) => void;
  onBlur: () => void;
  delay: number;
}

const SliderControl: React.FC<SliderControlProps> = ({ def, value, onChange, focused, onFocus, onBlur, delay }) => {
  const isToggle = def.step >= 2 && def.min === -1 && def.max === 1;
  const pct = Math.max(0, Math.min(100, ((value - def.min) / (def.max - def.min)) * 100));
  const decimals = def.step < 0.001 ? 4 : def.step < 0.01 ? 3 : def.step < 0.1 ? 2 : def.step < 1 ? 1 : 0;
  const displayVal = Number.isInteger(value) && decimals === 0 ? value : value.toFixed(decimals);

  if (isToggle) {
    const isPos = value > 0;
    return (
      <motion.div
        className="rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] p-4"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay, ease: EASE }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-[var(--text-secondary)]">{def.label}</span>
          <span className={`font-mono text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 rounded-full ${isPos ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
            {isPos ? 'positive' : 'negative'}
          </span>
        </div>
        <motion.button
          type="button"
          onClick={() => onChange(def.key, isPos ? -1 : 1)}
          className={`w-full h-9 rounded-full font-semibold text-sm flex items-center justify-center cursor-pointer transition-all select-none ${isPos ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-blue-600 text-white hover:bg-blue-500'}`}
          whileTap={{ scale: 0.97 }}
        >
          Flip to {isPos ? '-' : '+'}
        </motion.button>
        {def.hint && <p className="text-[11px] text-[var(--text-tertiary)] mt-1.5">{def.hint}</p>}
      </motion.div>
    );
  }

  return (
    <motion.div
      className="rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] p-4"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      <div className="flex items-center justify-between mb-2.5">
        <label className="text-xs font-medium text-[var(--text-secondary)]" htmlFor={`slider-${def.key}`}>
          {def.label}
        </label>
        <span className="font-mono text-[11px] text-[var(--accent-bright)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-full">
          {displayVal}
          {def.unit && <span className="ml-0.5 text-[var(--text-tertiary)] text-[10px]">{def.unit}</span>}
        </span>
      </div>
      <div className="relative h-7 md:h-6 flex items-center group">
        <div className="absolute inset-x-0 h-1 rounded-full bg-white/[0.08]" />
        <div
          className="absolute left-0 h-1 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-bright)]"
          style={{ width: `${pct}%`, transition: 'width 60ms cubic-bezier(0.32,0.72,0,1)' }}
        />
        <input
          type="range"
          id={`slider-${def.key}`}
          min={def.min}
          max={def.max}
          step={def.step}
          value={value}
          onChange={e => onChange(def.key, parseFloat(e.target.value))}
          onFocus={() => onFocus(def.key)}
          onBlur={onBlur}
          aria-label={def.label}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          style={{ zIndex: 10 }}
        />
        <div
          className={`absolute w-4 h-4 rounded-full border-2 shadow-lg pointer-events-none -translate-x-1/2 transition-transform ${
            focused
              ? 'border-[var(--accent-bright)] bg-[var(--accent-primary)] scale-125'
              : 'border-[var(--accent-primary)] bg-[var(--bg-card)] scale-100'
          }`}
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="font-mono text-[10px] text-[var(--text-tertiary)]">{def.min}{def.unit}</span>
        <span className="font-mono text-[10px] text-[var(--text-tertiary)]">{def.max}{def.unit}</span>
      </div>
      {def.hint && <p className="text-[11px] text-[var(--text-tertiary)] mt-1">{def.hint}</p>}
    </motion.div>
  );
};

// ─── Equation variable legend ─────────────────
const EquationLegend: React.FC<{
  vars: { symbol: string; description: string }[];
  focusedKey: string;
}> = ({ vars, focusedKey }) => (
  <div className="flex flex-wrap gap-1.5 mt-3">
    {vars.map(v => (
      <span
        key={v.symbol}
        className={`text-[11px] px-2 py-1 rounded-lg border transition-all ${
          focusedKey && v.description.toLowerCase().includes(focusedKey.toLowerCase().replace(/([A-Z])/g, ' $1').trim().toLowerCase())
            ? 'border-amber-300/60 bg-[var(--accent-soft)] text-[var(--accent-bright)]'
            : 'border-[var(--border-hairline)] bg-white/[0.03] text-[var(--text-secondary)]'
        }`}
      >
        <span className="font-semibold font-mono text-[var(--accent-primary)] mr-1">{v.symbol}</span>
        {v.description}
      </span>
    ))}
  </div>
);

// ─── Panel section label ──────────────────────
const PanelLabel: React.FC<{ icon: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => (
  <div className="flex items-center gap-2">
    {icon}
    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">{children}</span>
  </div>
);

// ─── App ──────────────────────────────────────
const PhysicsLab: React.FC = () => {
  const [selectedPhenomenon, setSelectedPhenomenon] = useState<Phenomenon | null>(null);
  const [controlValues, setControlValues] = useState<Record<string, number>>({});
  const [focusedKey, setFocusedKey] = useState('');
  const [showControls, setShowControls] = useState(true);
  const [showRefs, setShowRefs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [simVersion, setSimVersion] = useState(0);
  const simRef = useRef<Simulation | null>(null);

  const categories = useMemo(() => {
    const seen: string[] = [];
    phenomena.forEach(p => {
      if (!seen.includes(p.category)) seen.push(p.category);
    });
    return seen.map(cat => ({
      label: cat,
      slug: cat.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    }));
  }, []);

  // simVersion is intentionally a dep: bumping it recreates the simulation (restart)
  const currentSim = useMemo(() => {
    if (selectedPhenomenon && simulationRegistry[selectedPhenomenon.id]) {
      return simulationRegistry[selectedPhenomenon.id]();
    }
    return null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPhenomenon, simVersion]);

  useEffect(() => {
    simRef.current = currentSim;
    if (currentSim?.setParams && controlValues && Object.keys(controlValues).length) {
      currentSim.setParams(controlValues);
    }
  }, [currentSim, controlValues]);

  useEffect(() => {
    if (selectedPhenomenon?.controls) {
      const defaults: Record<string, number> = {};
      selectedPhenomenon.controls.forEach(c => { defaults[c.key] = c.default; });
      simRef.current?.setParams?.(defaults);
    }
  }, [selectedPhenomenon]);

  const openSimulation = useCallback((p: Phenomenon) => {
    setSelectedPhenomenon(p);
    if (p.controls) {
      const defaults: Record<string, number> = {};
      p.controls.forEach(c => { defaults[c.key] = c.default; });
      setControlValues(defaults);
    } else {
      setControlValues({});
    }
    setFocusedKey('');
    setShowControls(true);
    setShowRefs(false);
  }, []);

  const handleControlChange = useCallback((key: string, value: number) => {
    setControlValues(prev => ({ ...prev, [key]: value }));
    if (simRef.current?.setParams) {
      simRef.current.setParams({ [key]: value });
    }
  }, []);

  const handleReset = useCallback(() => {
    if (!selectedPhenomenon?.controls) return;
    const defaults: Record<string, number> = {};
    selectedPhenomenon.controls.forEach(c => { defaults[c.key] = c.default; });
    setControlValues(defaults);
    if (simRef.current?.setParams) {
      simRef.current.setParams(defaults);
    }
  }, [selectedPhenomenon]);

  const handleRestart = useCallback(() => {
    setSimVersion(v => v + 1);
  }, []);

  const filteredPhenomena = useMemo(() => {
    if (!searchQuery.trim()) return phenomena;
    const q = searchQuery.toLowerCase();
    return phenomena.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const grouped = useMemo(() =>
    filteredPhenomena.reduce((acc, p) => {
      if (!acc[p.category]) acc[p.category] = [];
      acc[p.category].push(p);
      return acc;
    }, {} as Record<string, typeof phenomena>),
  [filteredPhenomena]);

  const hasControls = !!(selectedPhenomenon?.controls?.length);
  const hasVars = !!(selectedPhenomenon?.equationVars?.length);
  const hasRefs = !!(selectedPhenomenon?.references?.length);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <a
          href="#catalog"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-md focus:bg-[var(--bg-card)] focus:border focus:border-[var(--accent-primary)]"
        >
          Skip to catalog
        </a>

        {/* ─── Nav Bar ─── */}
        <header className="sticky top-0 z-40 px-4 pt-4">
          <div className="max-w-6xl mx-auto">
            <div className="bezel-outer">
              <div className="bezel-inner px-4 sm:px-5 h-14 flex items-center justify-between gap-4">
                <a href="#top" className="flex items-center gap-2.5 shrink-0">
                  <div className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center">
                    <Atom weight="duotone" className="w-4 h-4 text-[var(--accent-primary)]" />
                  </div>
                  <span className="font-semibold tracking-tight">Physics Lab</span>
                  <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
                    {phenomena.length} simulations
                  </span>
                </a>
                <nav className="hidden lg:flex items-center gap-1" aria-label="Categories">
                  {categories.map(c => (
                    <a
                      key={c.slug}
                      href={`#${c.slug}`}
                      className="px-3 py-1.5 rounded-md text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.05] transition-colors"
                    >
                      {c.label}
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        </header>

        {/* ─── Hero ─── */}
        <section id="top" className="max-w-6xl mx-auto px-5 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-24 scroll-mt-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              className="lg:col-span-7"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <h1 className="text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[4.25rem] font-semibold tracking-tight mb-5 text-balance">
                See physics <span className="text-[var(--accent-primary)]">respond</span>.
              </h1>
              <p className="text-lg text-[var(--text-secondary)] max-w-[60ch] leading-relaxed mb-8">
                {phenomena.length} simulations, live readouts, governing equations, and a verified source for every claim. Drag a slider, watch it respond.
              </p>
              <div className="relative max-w-md">
                <MagnifyingGlass weight="regular" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
                <input
                  type="text"
                  placeholder="Search phenomena"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  aria-label="Search simulations"
                  className="w-full h-11 pl-11 pr-11 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-hairline)] text-[16px] sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-amber-300/50 focus:ring-2 focus:ring-amber-300/20 transition-colors"
                />
                {searchQuery && (
                  <motion.button
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-white/[0.06] transition-colors"
                    whileTap={{ scale: 0.9 }}
                  >
                    <X weight="light" className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
            </motion.div>

            <motion.div
              className="lg:col-span-5"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
            >
              <div className="bezel-outer">
                <div className="bezel-inner p-0">
                  <div className="aspect-[4/3] bg-[var(--bg-secondary)] relative overflow-hidden">
                    <HeroPendulum />
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-t border-[var(--border-hairline)]">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-tertiary)]">Pendulum, live</span>
                    <span className="font-mono text-[10px] text-[var(--text-tertiary)]">T = 2π√(L/g)</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ─── Mobile category quick-nav ─── */}
        <nav
          aria-label="Categories"
          className="lg:hidden max-w-6xl mx-auto px-5 sm:px-6 -mt-10 pb-4 overflow-x-auto hide-scrollbar"
        >
          <div className="flex gap-2 snap-x w-max">
            {categories.map(c => (
              <a
                key={c.slug}
                href={`#${c.slug}`}
                className="snap-start shrink-0 h-9 px-3.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--text-secondary)] flex items-center active:bg-[var(--accent-soft)] active:text-[var(--accent-bright)] transition-colors"
              >
                {c.label}
              </a>
            ))}
          </div>
        </nav>

        {/* ─── Catalog ─── */}
        <main id="catalog" className="pb-24">
          {Object.entries(grouped).map(([category, items], catIdx) => {
            const slug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            const wide = items.length > 4;
            return (
              <section key={category} id={slug} className="max-w-6xl mx-auto px-5 sm:px-6 pt-14 first:pt-0 scroll-mt-28">
                <div className="flex items-baseline justify-between border-t border-[var(--border-hairline)] pt-6 mb-7">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">{category}</h2>
                  <span className="font-mono text-[11px] text-[var(--text-tertiary)]">{items.length} simulations</span>
                </div>

                <div className={`grid grid-cols-1 gap-5 ${wide ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'sm:grid-cols-2'}`}>
                  {items.map((p, i) => {
                    const IconComp = SIM_ICONS[p.id] ?? Atom;
                    const featured = catIdx === 0 && i === 0;
                    return (
                      <motion.div
                        key={p.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openSimulation(p)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openSimulation(p);
                          }
                        }}
                        className={`bezel-outer group cursor-pointer transition-colors duration-300 hover:border-amber-300/40 ${
                          featured ? 'sm:col-span-2 xl:col-span-2' : ''
                        }`}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.5, delay: i * 0.04, ease: EASE }}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className={`bezel-inner p-5 flex flex-col gap-4 ${featured ? 'min-h-[200px]' : 'min-h-[170px]'}`}>
                          <div className="flex items-start justify-between">
                            <div className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center transition-colors group-hover:bg-amber-300/20">
                              <IconComp weight="regular" className="w-5 h-5 text-[var(--accent-primary)]" />
                            </div>
                          </div>
                          <div>
                            <h3 className="text-[15px] font-semibold leading-snug group-hover:text-[var(--accent-bright)] transition-colors">
                              {p.title}
                            </h3>
                            <p className="text-[13px] text-[var(--text-tertiary)] leading-relaxed mt-1.5 line-clamp-2">
                              {p.description}
                            </p>
                          </div>
                          {featured && p.equation && (
                            <div className="px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-hairline)] overflow-x-auto">
                              <KaTeXBlock math={p.equation} />
                            </div>
                          )}
                          <div className="mt-auto flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                            {p.controls ? (
                              <>
                                <Play weight="fill" className="w-3 h-3 text-[var(--accent-primary)]" />
                                Interactive
                              </>
                            ) : (
                              <>
                                <Eye weight="regular" className="w-3 h-3" />
                                View only
                              </>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {Object.keys(grouped).length === 0 && (
            <motion.div
              className="text-center py-24 text-[var(--text-tertiary)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <Atom weight="light" className="w-12 h-12 mx-auto mb-4 opacity-30 text-[var(--text-tertiary)]" />
              <p className="text-[var(--text-secondary)]">No simulations found for "{searchQuery}"</p>
              <p className="font-mono text-[11px] mt-2">Try a phenomenon, category, or keyword</p>
            </motion.div>
          )}
        </main>

        {/* ─── Modal ─── */}
        <AnimatePresence>
          {selectedPhenomenon && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 modal-overlay"
              onClick={e => { if (e.target === e.currentTarget) setSelectedPhenomenon(null); }}
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 24 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: 24 }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="modal-shell w-full max-w-7xl h-[90dvh] max-h-[calc(100dvh-1rem)] overflow-hidden"
              >
                <motion.button
                  onClick={() => setSelectedPhenomenon(null)}
                  className="absolute top-5 right-5 z-20"
                  aria-label="Close simulation"
                  whileTap={{ scale: 0.9 }}
                >
                  <div className="w-9 h-9 rounded-full bg-white/[0.06] border border-[var(--border-hairline)] flex items-center justify-center hover:bg-white/[0.12] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
                    <X weight="light" className="w-5 h-5" />
                  </div>
                </motion.button>

                <div className="bezel-inner h-full overflow-hidden flex flex-col md:flex-row">
                  {/* ── Canvas ── */}
                  <div className="flex-none h-[42vh] md:flex-1 md:h-auto bg-[var(--bg-secondary)] relative overflow-hidden md:min-h-0">
                    {currentSim ? (
                      <SimulationCanvas
                        id={selectedPhenomenon.id}
                        onUpdate={(dt, w, h) => currentSim.update ? currentSim.update(dt, w, h) : null}
                        onDraw={(ctx, w, h, t) => currentSim.draw(ctx, w, h, t)}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full max-w-sm px-8 space-y-3" aria-label="Loading simulation">
                          <div className="h-3 w-1/3 rounded bg-white/[0.07] animate-pulse" />
                          <div className="h-2 w-3/4 rounded bg-white/[0.05] animate-pulse" />
                          <div className="h-2 w-1/2 rounded bg-white/[0.05] animate-pulse" />
                          <div className="h-28 w-full rounded-lg bg-white/[0.05] animate-pulse" />
                        </div>
                      </div>
                    )}

                    {/* Equation overlay on canvas */}
                    <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 pointer-events-none max-w-[calc(100vw-2.5rem)]">
                      <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-white/10">
                        <Sigma weight="light" className="w-3.5 h-3.5 text-[var(--accent-primary)] flex-shrink-0" />
                        <div className="text-[var(--text-primary)] text-sm overflow-x-auto hide-scrollbar">
                          <KaTeXBlock math={selectedPhenomenon.equation} />
                        </div>
                      </div>
                    </div>

                    {/* Restart button overlay */}
                    <motion.button
                      onClick={handleRestart}
                      className="absolute left-4 top-4 md:left-auto md:right-4 z-20"
                      aria-label="Restart animation"
                      title="Restart animation"
                      whileTap={{ scale: 0.9 }}
                      whileHover={{ scale: 1.06 }}
                    >
                      <div className="w-9 h-9 rounded-full bg-black/40 border border-white/10 flex items-center justify-center hover:bg-[var(--accent-soft)] text-[var(--text-secondary)] hover:text-[var(--accent-bright)] transition-all">
                        <ArrowCounterClockwise weight="light" className="w-5 h-5" />
                      </div>
                    </motion.button>
                  </div>

                  {/* ── Side Panel ── */}
                  <div className="flex-1 min-h-0 w-full md:flex-none md:w-[420px] flex flex-col overflow-hidden bg-gradient-to-b from-[var(--bg-card)] to-[var(--bg-secondary)]">
                    {/* Title */}
                    <div className="px-6 pt-6 pb-4 border-b border-[var(--border-hairline)] flex-shrink-0">
                      <div className="flex items-center gap-2 mb-2.5">
                        <span className="w-1.5 h-1.5 bg-[var(--accent-primary)]" aria-hidden="true" />
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-bright)]">{selectedPhenomenon.category}</span>
                      </div>
                      <h2 className="text-xl font-semibold tracking-tight mb-2">{selectedPhenomenon.title}</h2>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{selectedPhenomenon.description}</p>
                    </div>

                    {/* Scrollable body */}
                    <div className="flex-1 overflow-y-auto hide-scrollbar px-6 py-4 space-y-4">

                      {/* Equation */}
                      <div className="bezel-outer">
                        <div className="bezel-inner p-4">
                          <PanelLabel icon={<Sigma weight="light" className="w-4 h-4 text-[var(--accent-primary)]" />}>
                            Governing equation
                          </PanelLabel>
                          <div className="text-[var(--text-primary)] overflow-x-auto text-center py-1">
                            <KaTeXBlock math={selectedPhenomenon.equation} />
                          </div>
                          {hasVars && (
                            <EquationLegend
                              vars={selectedPhenomenon.equationVars!}
                              focusedKey={focusedKey}
                            />
                          )}
                        </div>
                      </div>

                      {/* Interactive Controls */}
                      {hasControls && (
                        <div className="bezel-outer">
                          <div className="bezel-inner overflow-hidden">
                            <div
                              className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/[0.03] transition-colors"
                              onClick={() => setShowControls(v => !v)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={e => e.key === 'Enter' && setShowControls(v => !v)}
                            >
                              <PanelLabel icon={<Sliders weight="light" className="w-4 h-4 text-[var(--accent-primary)]" />}>
                                Interactive parameters
                              </PanelLabel>
                              <div className="flex items-center gap-2">
                                <motion.div
                                  role="button"
                                  tabIndex={0}
                                  onClick={e => { e.stopPropagation(); handleReset(); }}
                                  onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') handleReset(); }}
                                  className="p-1.5 rounded-full hover:bg-white/[0.08] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                                  title="Reset to defaults"
                                  whileTap={{ scale: 0.9 }}
                                >
                                  <ArrowCounterClockwise weight="light" className="w-3.5 h-3.5" />
                                </motion.div>
                                {showControls ? (
                                  <CaretUp weight="light" className="w-4 h-4 text-[var(--text-tertiary)]" />
                                ) : (
                                  <CaretDown weight="light" className="w-4 h-4 text-[var(--text-tertiary)]" />
                                )}
                              </div>
                            </div>
                            <AnimatePresence initial={false}>
                              {showControls && (
                                <motion.div
                                  key="controls"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.22, ease: EASE }}
                                  className="overflow-hidden"
                                >
                                  <div className="px-4 pb-4 space-y-3 border-t border-[var(--border-hairline)] pt-3">
                                    {selectedPhenomenon.controls!.map((def, i) => (
                                      <SliderControl
                                        key={def.key}
                                        def={def}
                                        value={controlValues[def.key] ?? def.default}
                                        onChange={handleControlChange}
                                        focused={focusedKey === def.key}
                                        onFocus={setFocusedKey}
                                        onBlur={() => setFocusedKey('')}
                                        delay={i * 0.04}
                                      />
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      )}

                      {/* References */}
                      {hasRefs && (
                        <div className="bezel-outer">
                          <div className="bezel-inner overflow-hidden">
                            <div
                              className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/[0.03] transition-colors"
                              onClick={() => setShowRefs(v => !v)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={e => e.key === 'Enter' && setShowRefs(v => !v)}
                            >
                              <PanelLabel icon={<Book weight="light" className="w-4 h-4 text-[var(--accent-primary)]" />}>
                                Verified sources
                              </PanelLabel>
                              {showRefs ? <CaretUp weight="light" className="w-4 h-4 text-[var(--text-tertiary)]" /> : <CaretDown weight="light" className="w-4 h-4 text-[var(--text-tertiary)]" />}
                            </div>
                            <AnimatePresence initial={false}>
                              {showRefs && (
                                <motion.div
                                  key="refs"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.22, ease: EASE }}
                                  className="overflow-hidden"
                                >
                                  <div className="px-4 pb-4 space-y-2 border-t border-[var(--border-hairline)] pt-3">
                                    {selectedPhenomenon.references!.map((ref, i) => (
                                      <a
                                        key={i}
                                        href={ref.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.02] border border-[var(--border-hairline)] hover:border-amber-300/40 hover:bg-[var(--accent-soft)] transition-all group"
                                      >
                                        <ArrowUpRight weight="light" className="w-3.5 h-3.5 text-[var(--accent-primary)] flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                                        <div>
                                          <p className="text-xs font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-bright)] transition-colors">{ref.title}</p>
                                          <p className="font-mono text-[10px] text-[var(--text-tertiary)] mt-0.5">{ref.source}</p>
                                        </div>
                                      </a>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      )}

                      {/* Quick info */}
                      <div className="bezel-outer">
                        <div className="bezel-inner p-4">
                          <div className="mb-3">
                            <PanelLabel icon={<InfoDot />}>
                              Quick info
                            </PanelLabel>
                          </div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-[var(--text-tertiary)]">Category</span>
                              <span className="text-[var(--text-primary)] font-medium">{selectedPhenomenon.category}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[var(--text-tertiary)]">Engine</span>
                              <span className="font-mono text-[12px] text-[var(--text-primary)]">Canvas 60 fps</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[var(--text-tertiary)]">Parameters</span>
                              <span className={`font-mono text-[12px] ${hasControls ? 'text-[var(--accent-bright)]' : 'text-[var(--text-tertiary)]'}`}>
                                {hasControls ? `${selectedPhenomenon.controls!.length} sliders` : 'view only'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Footer ─── */}
        <footer className="max-w-6xl mx-auto px-5 sm:px-6 py-10 border-t border-[var(--border-hairline)] text-[var(--text-tertiary)] text-sm text-center">
          <p>&copy; 2026 Physics Lab. Equations verified against Wikipedia and academic sources.</p>
        </footer>
      </div>
    </MotionConfig>
  );
};

const InfoDot: React.FC = () => (
  <span className="w-1.5 h-1.5 bg-[var(--accent-primary)] inline-block" aria-hidden="true" />
);

export default PhysicsLab;
