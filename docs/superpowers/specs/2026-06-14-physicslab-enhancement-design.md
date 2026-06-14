# PhysicsLab Enhancement Design

## Overview

Upgrade all 37 physics simulations with richer interactive controls, deeper explanatory content, and improved canvas animations. The work follows an **infrastructure-first + batch apply** approach: build shared systems first, then adopt across all simulations.

---

## 1. Data Architecture

### New Types (src/data/phenomena.ts)

```typescript
interface ExplanationSection {
  title: string;
  content: string;         // Prose explanation with key insight
  type: 'insight' | 'walkthrough' | 'real-world' | 'edge-case';
}

interface AnnotationDef {
  id: string;              // Matches sim's annotation key
  label: string;           // "Tension", "Velocity", etc.
  description: string;     // Tooltip text on hover
}
```

### Enhanced Phenomenon (backward-compatible)

```typescript
interface Phenomenon {
  // Existing (unchanged)
  id: string;
  title: string;
  description: string;
  category: string;
  equation: string;
  equationVars?: { symbol: string; description: string }[];
  controls?: ControlDef[];           // Filled for all 37 sims
  references?: Reference[];

  // NEW
  explanationSections?: ExplanationSection[];
  canvasAnnotations?: AnnotationDef[];
}
```

### Key Decisions

- Explanations are **data-driven** — prose lives in `phenomena.ts`, not sim code
- `controls` already has the type — just need `ControlDef[]` filled for all sims
- `canvasAnnotations` describe *what* labels exist; *where* they are comes from sim runtime
- Existing fields unchanged — old phenomena still work

---

## 2. Control System

### Utility: createParams (src/simulations/utils/controls.ts)

Reduces boilerplate for simple sims:

```typescript
export function createParams<T extends Record<string, number>>(
  defaults: T,
  mappings?: Partial<Record<keyof T, (val: number) => void>>
): ParamManager<T>
```

- `params.get('key')` — read current value
- `params.set({ key: val })` — update and run mappings
- Mappings handle side effects (degree→radian, px→m, etc.)
- For complex sims (pendulum, spring): keep custom `setParams` but use mappings for derivative state

### Per-Sim Adoption

Every sim factory returns:

```typescript
return {
  update,           // physics step
  draw,             // canvas render
  setParams,        // control values in
  getParams,        // current values out
  getAnnotations,   // NEW — returns {x,y,label,color,description}[]
  onMouseMove,      // NEW — mouse interactions
};
```

---

## 3. Animation Infrastructure

### Shared Utilities (src/simulations/utils/)

| File | Purpose |
|------|---------|
| `particles.ts` | Particle system: spawn, update, render sparks/debris/fluid droplets |
| `effects.ts` | Glow helpers, gradient generators, trail rendering, motion blur |
| `easing.ts` | lerp, easeInOut, spring for smooth parameter transitions |
| `annotations.ts` | Standard rendering for labeled vectors, measurements, callouts |

### SimulationCanvas Enhancements

- **Hover detection** — track mouse coords, expose to sim via `mouseX/mouseY`
- **Smooth param transitions** — lerp between old/new control values on change
- **AnnotationOverlay** — new DOM-based tooltip layer on top of canvas

---

## 4. Explanation & Annotation UI

### ExplanationAccordion (Side Panel)

Collapsible section after Governing Equation, with type-coded styling:

| Type | Emoji | Border Color | Purpose |
|------|-------|-------------|---------|
| `insight` | 💡 | Amber | Key physics insight |
| `walkthrough` | 👣 | Blue | Step-by-step process |
| `real-world` | 🌍 | Green | Real-world application |
| `edge-case` | ⚠️ | Pink | When the model breaks down |

Styled as an accordion matching the existing Interactive Parameters / Verified Sources pattern.

### Canvas Annotations + Tooltips

- Each sim's `getAnnotations()` returns `{ id, x, y, label, color, description }[]`
- Small labels rendered near (x,y) on canvas
- Hover within 20px → floating DOM tooltip with description
- Click-to-pin for persistent tooltips

### Component Hierarchy

```
App.tsx
├── SimulationCanvas          ← RAF loop, resize, mouse
│   └── AnnotationOverlay     ← DOM tooltip layer
└── Side Panel
    ├── Title / Description
    ├── Equation + Var Legend
    ├── ExplanationAccordion  ← NEW
    ├── Interactive Parameters
    └── Verified Sources
```

---

## 5. Implementation Plan

### Phase 1: Infrastructure (1 session)
1. Create `src/simulations/utils/` with particles, effects, easing, annotations, controls utilities
2. Extend `Phenomenon` interface with `explanationSections` and `canvasAnnotations`
3. Build `ExplanationAccordion` component
4. Build `AnnotationOverlay` component
5. Enhance `SimulationCanvas` with hover detection and annotation integration

### Phase 2: Batch Apply — Controls + Explanations Data
1. Add `ControlDef[]` to all 37 phenomena in `phenomena.ts`
2. Write `explanationSections` for all 37 phenomena
3. Write `canvasAnnotations` definitions for all 37 phenomena

### Phase 3: Batch Apply — Sim Code
Adopt sims by category, adding `getAnnotations()` and updating `setParams`:
1. Classical Mechanics (9 sims)
2. Thermodynamics (7 sims)
3. Waves & Optics (7 sims)
4. Fluid Dynamics (8 sims)
5. Electromagnetism (4 sims)
6. Acoustics & Building (4 sims)

### Phase 4: Animation Polish
- Integrate shared effects (particles, trails, easing) into existing sim `draw` methods
- Add visual feedback on control changes (smooth transitions, glow pulses)
- Add particle effects where appropriate (collision sparks, friction heat, fluid splashes)
