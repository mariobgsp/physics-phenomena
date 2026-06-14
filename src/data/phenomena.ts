export interface ControlDef {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  default: number;
  hint?: string;
}

export interface Reference {
  title: string;
  source: string;
  url: string;
}

export interface ExplanationSection {
  title: string;
  content: string;
  type: 'insight' | 'walkthrough' | 'real-world' | 'edge-case';
}

export interface AnnotationDef {
  id: string;
  label: string;
  description: string;
}

export interface Phenomenon {
  id: string;
  title: string;
  description: string;
  category: string;
  equation: string;
  equationVars?: { symbol: string; description: string }[];
  controls?: ControlDef[];
  references?: Reference[];
  explanationSections?: ExplanationSection[];
  canvasAnnotations?: AnnotationDef[];
}

import { phenomenaReferences } from './references';

const _raw: Phenomenon[] = [
  {
    id: "gravity",
    title: "Gravity (Free Fall)",
    description: "Gravity is the force by which a planet or other body draws objects toward its center. In free fall, an object accelerates at 9.8 m/s² (on Earth), regardless of its mass.",
    category: "Classical Mechanics",
    equation: "y(t) = y_0 + v_0 t - \\frac{1}{2} g t^2",
    equationVars: [
      { symbol: "y(t)", description: "Position at time t" },
      { symbol: "y₀", description: "Initial position" },
      { symbol: "v₀", description: "Initial velocity" },
      { symbol: "g", description: "Gravitational acceleration (9.8 m/s²)" },
    ],
    controls: [
      { key: "height", label: "Drop Height (h)", min: 50, max: 350, step: 5, unit: "px", default: 250, hint: "Higher → longer fall, more impact" },
      { key: "gravity", label: "Gravity (g)", min: 1, max: 25, step: 0.5, unit: "m/s²", default: 9.8, hint: "Higher g → faster fall, harder bounce" },
      { key: "bounciness", label: "Bounciness", min: 0, max: 0.9, step: 0.05, unit: "", default: 0.5, hint: "Higher → more energy retained on bounce" },
    ],
    explanationSections: [
      { title: "Why mass doesn't matter", content: "In free fall, all objects accelerate at the same rate regardless of mass. A feather and a hammer fall equally fast in a vacuum. This is because gravitational force (mg) and inertia (m) cancel out in F=ma.", type: "insight" },
      { title: "What determines impact speed?", content: "The final velocity before impact depends only on drop height: v = √(2gh). Higher drops or stronger gravity → faster impact. The bounciness control determines how much energy is kept after hitting the ground.", type: "walkthrough" },
      { title: "Real-world application", content: "This principle let Apollo 15 astronaut David Scott demonstrate that a hammer and feather fall at the same rate on the Moon (where there's no air resistance).", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "position", label: "y(t)", description: "Current vertical position of the falling object" },
      { id: "velocity", label: "Velocity", description: "Speed of the object, increasing by 9.8 m/s each second" },
      { id: "ground", label: "Ground", description: "Impact surface — energy dissipates on contact" },
    ],
  },
  {
    id: "pendulum",
    title: "Pendulum Motion",
    description: "A pendulum is a weight suspended from a pivot so that it can swing freely. The period depends on the string length and gravitational acceleration — not the mass.",
    category: "Classical Mechanics",
    equation: "T = 2\\pi \\sqrt{\\frac{L}{g}}",
    equationVars: [
      { symbol: "T", description: "Period (time for one full swing)" },
      { symbol: "L", description: "Pendulum length" },
      { symbol: "g", description: "Gravitational acceleration" },
    ],
    controls: [
      { key: "length", label: "Length (L)", min: 80, max: 350, step: 5, unit: "px", default: 220, hint: "Longer → slower swing" },
      { key: "gravity", label: "Gravity (g)", min: 1, max: 25, step: 0.5, unit: "m/s²", default: 9.8, hint: "Higher g → faster swing" },
      { key: "initialAngle", label: "Initial Angle (θ₀)", min: 5, max: 85, step: 1, unit: "°", default: 45, hint: "Starting displacement" },
      { key: "damping", label: "Damping", min: 0.990, max: 0.9999, step: 0.0001, unit: "", default: 0.9992, hint: "Lower → faster decay" },
      { key: "mass", label: "Mass (m)", min: 0.5, max: 5, step: 0.1, unit: "kg", default: 1, hint: "Note: period is independent of mass!" },
    ],
    explanationSections: [
      { title: "The period doesn't depend on mass", content: "A heavier pendulum swings at the exact same frequency as a lighter one of the same length. The formula T = 2π√(L/g) contains only length and gravity — not mass. This is because both inertia and gravitational force scale with mass.", type: "insight" },
      { title: "What affects swing speed?", content: "Longer pendulum → slower swing. Stronger gravity → faster swing. The angle also matters: the formula assumes small angles (≤15°). At large angles, the period becomes longer than predicted — a phenomenon called 'anharmonicity'.", type: "walkthrough" },
      { title: "Real-world application", content: "Pendulums powered the first accurate clocks (Huygens, 1656). Foucault's pendulum (1851) demonstrated Earth's rotation by slowly changing its swing plane over hours.", type: "real-world" },
      { title: "Large-angle limitation", content: "Beyond 15°, the small-angle approximation sin θ ≈ θ breaks down. The period becomes amplitude-dependent. This is why grandfather clocks keep their swing small.", type: "edge-case" },
    ],
    canvasAnnotations: [
      { id: "angle", label: "θ", description: "Angular displacement from vertical" },
      { id: "velocity", label: "v (Velocity)", description: "Tangential velocity — max at bottom, zero at peak" },
      { id: "rope", label: "String (L)", description: "Length L determines the period" },
      { id: "gravity", label: "g (Gravity)", description: "Downward gravitational acceleration" },
    ],
  },
  {
    id: "projectile",
    title: "Projectile Motion",
    description: "Projectile motion is the motion of an object thrown into the air, subject only to acceleration as a result of gravity. The path is always a parabola.",
    category: "Classical Mechanics",
    equation: "y = x \\tan(\\theta) - \\frac{g x^2}{2 v_0^2 \\cos^2(\\theta)}",
    equationVars: [
      { symbol: "θ", description: "Launch angle" },
      { symbol: "v₀", description: "Initial speed" },
      { symbol: "g", description: "Gravitational acceleration" },
    ],
    controls: [
      { key: "angle", label: "Launch Angle (θ)", min: 10, max: 80, step: 1, unit: "°", default: 45, hint: "45° = max range; steeper → higher, shorter" },
      { key: "speed", label: "Initial Speed (v₀)", min: 150, max: 500, step: 10, unit: "px/s", default: 320, hint: "Faster → farther and higher trajectory" },
      { key: "gravity", label: "Gravity (g)", min: 2, max: 20, step: 0.5, unit: "m/s²", default: 9.8, hint: "Lower g → longer flight time, flatter arc" },
    ],
    explanationSections: [
      { title: "The optimal angle", content: "For a given launch speed, 45° gives the maximum horizontal distance. Angles that sum to 90° (e.g., 30° and 60°) produce the same range but different flight times and peak heights.", type: "insight" },
      { title: "What affects the trajectory?", content: "The launch angle θ controls the initial vertical vs horizontal velocity split. Higher speed stretches the whole parabola. Stronger gravity pulls the projectile down faster, shortening the range.", type: "walkthrough" },
      { title: "Real-world application", content: "Projectile motion governs everything from basketball free-throws to artillery fire. The same physics describes water fountains, fireworks, and long-jump trajectories.", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "trajectory", label: "Parabola", description: "The predicted path based on initial conditions" },
      { id: "velocity", label: "v₀", description: "Initial velocity vector — split into horizontal and vertical components" },
      { id: "apex", label: "Apex", description: "Highest point — vertical velocity is zero here" },
    ],
  },
  {
    id: "circular",
    title: "Circular Motion",
    description: "Uniform circular motion describes the motion of a body traversing a circular path at a constant speed. A centripetal force constantly pulls the object toward the center.",
    category: "Classical Mechanics",
    equation: "F_c = \\frac{m v^2}{r}",
    equationVars: [
      { symbol: "Fc", description: "Centripetal force" },
      { symbol: "m", description: "Mass of object" },
      { symbol: "v", description: "Speed" },
      { symbol: "r", description: "Radius of circle" },
    ],
  },
  {
    id: "collision",
    title: "Elastic Collision",
    description: "An elastic collision is an encounter between two bodies in which the total kinetic energy and total momentum of the two bodies are conserved.",
    category: "Classical Mechanics",
    equation: "m_1 v_{1i} + m_2 v_{2i} = m_1 v_{1f} + m_2 v_{2f}",
  },
  {
    id: "waves",
    title: "Wave Interference",
    description: "Wave interference is the phenomenon that occurs when two waves meet while traveling along the same medium. They superpose to form a resultant wave of greater or lower amplitude.",
    category: "Waves & Optics",
    equation: "y(x,t) = y_1(x,t) + y_2(x,t)",
    controls: [
      { key: "freq1", label: "Wave 1 Frequency", min: 0.5, max: 4, step: 0.1, unit: "Hz", default: 2, hint: "Higher → more peaks per second" },
      { key: "freq2", label: "Wave 2 Frequency", min: 0.5, max: 4, step: 0.1, unit: "Hz", default: 2.5, hint: "Different from Wave 1 → beat pattern" },
      { key: "amplitude", label: "Amplitude", min: 20, max: 80, step: 5, unit: "px", default: 50, hint: "Higher → taller wave peaks" },
    ],
    explanationSections: [
      { title: "Constructive vs destructive interference", content: "When wave peaks align (same phase), they add up to a larger wave — constructive interference. When a peak meets a trough (opposite phase), they cancel — destructive interference.", type: "insight" },
      { title: "How to create different patterns", content: "When both waves have the same frequency, the interference pattern is stable. Different frequencies create a moving beat pattern (the envelope oscillates at the frequency difference).", type: "walkthrough" },
      { title: "Real-world application", content: "Noise-canceling headphones use destructive interference — a microphone detects ambient noise and the speaker emits an anti-phase wave to cancel it.", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "wave1", label: "Wave 1", description: "First source wave" },
      { id: "wave2", label: "Wave 2", description: "Second source wave" },
      { id: "resultant", label: "Resultant", description: "Sum of both waves — shows interference pattern" },
    ],
  },
  {
    id: "doppler",
    title: "Doppler Effect",
    description: "The Doppler effect is the change in frequency of a wave in relation to an observer who is moving relative to the wave source.",
    category: "Waves & Optics",
    equation: "f' = \\left(\\frac{v \\pm v_o}{v \\mp v_s}\\right) f",
    equationVars: [
      { symbol: "f'", description: "Observed frequency" },
      { symbol: "v", description: "Wave speed in medium" },
      { symbol: "vₒ", description: "Observer velocity" },
      { symbol: "vₛ", description: "Source velocity" },
    ],
    controls: [
      { key: "sourceSpeed", label: "Source Speed (vₛ)", min: 20, max: 300, step: 5, unit: "px/s", default: 100, hint: "Faster source → more compressed waves ahead" },
      { key: "waveSpeed", label: "Wave Speed (v)", min: 100, max: 400, step: 10, unit: "px/s", default: 250, hint: "Faster medium → waves spread out more" },
      { key: "frequency", label: "Base Frequency (f)", min: 1, max: 5, step: 0.25, unit: "Hz", default: 2, hint: "Higher → more wavefronts per second" },
    ],
    explanationSections: [
      { title: "Why the pitch changes", content: "When a source moves toward you, each wavefront is emitted from a closer position, compressing the waves. The perceived frequency increases (higher pitch). Moving away stretches them (lower pitch).", type: "insight" },
      { title: "The Mach cone", content: "When the source exceeds the wave speed (supersonic), the wavefronts stack into a cone shape — this creates a sonic boom. The angle of the cone depends on the speed ratio.", type: "edge-case" },
      { title: "Real-world application", content: "Radar speed guns use the Doppler shift of reflected radio waves to measure vehicle speed. Redshift in astronomy measures how fast galaxies are moving away from us.", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "source", label: "Source", description: "Moving wave source — direction of motion affects wave spacing" },
      { id: "wavefronts", label: "Wavefronts", description: "Circles show wave peaks — closer spacing ahead means higher perceived frequency" },
      { id: "direction", label: "Motion", description: "Direction the source is traveling" },
    ],
  },
  {
    id: "optics",
    title: "Reflection & Refraction",
    description: "Reflection is the change in direction of a wavefront at an interface. Refraction is the bending of light as it passes from one medium to another with a different density.",
    category: "Waves & Optics",
    equation: "n_1 \\sin(\\theta_1) = n_2 \\sin(\\theta_2)",
  },
  {
    id: "magnetism",
    title: "Magnetism",
    description: "Magnetism is a class of physical phenomena that are mediated by magnetic fields. Electric currents and the magnetic moments of elementary particles give rise to a magnetic field.",
    category: "Electromagnetism",
    equation: "B = \\frac{\\mu_0 I}{2\\pi r}",
    equationVars: [
      { symbol: "B", description: "Magnetic field strength" },
      { symbol: "μ₀", description: "Permeability of free space" },
      { symbol: "I", description: "Current" },
      { symbol: "r", description: "Distance from wire" },
    ],
  },
  {
    id: "electric_field",
    title: "Electric Field",
    description: "An electric field surrounds electrically charged particles and exerts force on all other charged particles in the field. Change the charge signs and separation to see how the field lines respond.",
    category: "Electromagnetism",
    equation: "\\vec{E} = \\frac{1}{4\\pi\\epsilon_0} \\frac{q}{r^2} \\hat{r}",
    equationVars: [
      { symbol: "E", description: "Electric field strength" },
      { symbol: "ε₀", description: "Permittivity of free space" },
      { symbol: "q", description: "Charge magnitude" },
      { symbol: "r", description: "Distance from charge" },
    ],
    controls: [
      { key: "charge1", label: "Charge 1 (q₁)", min: -1, max: 1, step: 2, unit: "", default: 1, hint: "+1 = positive, -1 = negative" },
      { key: "charge2", label: "Charge 2 (q₂)", min: -1, max: 1, step: 2, unit: "", default: -1, hint: "+1 = positive, -1 = negative" },
      { key: "separation", label: "Separation", min: 0.05, max: 0.35, step: 0.01, unit: "%", default: 0.18, hint: "Orbit radius fraction" },
      { key: "orbitSpeed", label: "Orbit Speed", min: 0.05, max: 1.5, step: 0.05, unit: "×", default: 0.3 },
    ],
    explanationSections: [
      { title: "Opposites attract, likes repel", content: "Electric field lines flow from positive to negative charges. Two opposite charges create a dipole field — lines arc from + to −. Two like charges create a saddle point where field lines bend away.", type: "insight" },
      { title: "Reading the field lines", content: "Denser field lines = stronger field. The lines never cross. They show the direction a positive test charge would move. The inverse-square law means field strength drops rapidly with distance.", type: "walkthrough" },
      { title: "Real-world application", content: "Capacitors store energy using electric fields between parallel plates. Photocopiers use electric fields to attract toner particles to charged regions on a drum.", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "charge1", label: "q₁", description: "First point charge — toggle between positive and negative" },
      { id: "charge2", label: "q₂", description: "Second point charge — controls field line pattern" },
      { id: "fieldLines", label: "E-Field", description: "Electric field lines — direction a test charge would move" },
    ],
  },
  {
    id: "buoyancy",
    title: "Archimedes' Principle",
    description: "Archimedes' principle states that the upward buoyant force that is exerted on a body immersed in a fluid is equal to the weight of the fluid that the body displaces.",
    category: "Fluid Dynamics",
    equation: "F_b = \\rho g V",
    equationVars: [
      { symbol: "Fb", description: "Buoyant force" },
      { symbol: "ρ", description: "Fluid density" },
      { symbol: "g", description: "Gravitational acceleration" },
      { symbol: "V", description: "Volume of displaced fluid" },
    ],
    controls: [
      { key: "fluidDensity", label: "Fluid Density (ρ)", min: 0.5, max: 2.5, step: 0.1, unit: "g/cm³", default: 1.0, hint: "Higher density → more buoyant force" },
      { key: "objectVolume", label: "Object Volume (V)", min: 0.3, max: 1.5, step: 0.1, unit: "L", default: 0.8, hint: "Larger volume → displaces more fluid" },
      { key: "gravity", label: "Gravity (g)", min: 1, max: 25, step: 0.5, unit: "m/s²", default: 9.8, hint: "Higher g → stronger buoyant force (and weight)" },
    ],
    explanationSections: [
      { title: "What decides if something floats?", content: "An object floats if its density is less than the fluid's density. The buoyant force equals the weight of displaced fluid. If this exceeds the object's weight, it rises — if less, it sinks.", type: "insight" },
      { title: "How to control buoyancy", content: "Increase fluid density (add salt to water) to make objects float higher. Increase object volume without adding weight to increase buoyancy — this is how ships float despite being heavy.", type: "walkthrough" },
      { title: "The Eureka moment", content: "Archimedes discovered this principle while bathing, noticing the water rose as he submerged. He ran naked through Syracuse shouting 'Eureka!' (I found it!).", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "buoyantForce", label: "Fb (Buoyancy)", description: "Upward force from displaced fluid" },
      { id: "weight", label: "Fg (Weight)", description: "Downward gravitational force" },
      { id: "fluid", label: "Fluid", description: "The surrounding liquid — denser fluids push harder upward" },
    ],
  },
  {
    id: "brownian",
    title: "Brownian Motion",
    description: "Brownian motion is the random motion of particles suspended in a medium. The displacement scales with temperature and time. Higher temperature → larger, faster random steps.",
    category: "Thermodynamics",
    equation: "\\langle x^2 \\rangle = 2Dt",
    equationVars: [
      { symbol: "⟨x²⟩", description: "Mean squared displacement" },
      { symbol: "D", description: "Diffusion coefficient (∝ Temperature)" },
      { symbol: "t", description: "Time elapsed" },
    ],
    controls: [
      { key: "temperature", label: "Temperature (T)", min: 0.1, max: 3.0, step: 0.1, unit: "×", default: 1.0, hint: "Higher T → faster random walk" },
      { key: "numMolecules", label: "Molecules", min: 20, max: 200, step: 10, unit: "", default: 80 },
      { key: "pollenSize", label: "Pollen Size", min: 8, max: 35, step: 1, unit: "px", default: 18 },
    ],
    explanationSections: [
      { title: "Why pollen moves randomly", content: "Pollen molecules are constantly bombarded by surrounding water molecules. At higher temperatures, water molecules move faster, causing larger random displacements of the pollen — this is Brownian motion.", type: "insight" },
      { title: "The diffusion relationship", content: "The mean squared displacement ⟨x²⟩ grows linearly with time: ⟨x²⟩ = 2Dt. The diffusion coefficient D is proportional to temperature. Higher T or more time → particles spread farther from their starting point.", type: "walkthrough" },
      { title: "Einstein's explanation", content: "In 1905, Einstein published a paper explaining Brownian motion using kinetic theory, proving atoms and molecules exist. This was one of his three landmark papers that year (along with relativity and the photoelectric effect).", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "pollen", label: "Pollen", description: "Large particle visible under microscope — moves due to molecular impacts" },
      { id: "molecules", label: "H₂O", description: "Water molecules — invisible individually but their collective impact moves the pollen" },
      { id: "path", label: "Trail", description: "Random walk path — shows the displacement over time" },
    ],
  },
  {
    id: "conduction",
    title: "Heat Conduction",
    description: "Conduction is the process by which heat energy is transmitted through collisions between neighboring atoms or molecules.",
    category: "Thermodynamics",
    equation: "\\frac{Q}{t} = -kA \\frac{\\Delta T}{\\Delta x}",
  },
  {
    id: "newtons_cradle",
    title: "Newton's Cradle",
    description: "Newton's cradle is a device that demonstrates conservation of momentum and energy via a series of swinging spheres.",
    category: "Classical Mechanics",
    equation: "p_i = p_f \\implies m v_i = m v_f",
  },
  {
    id: "friction",
    title: "Friction",
    description: "Friction is the force resisting the relative motion of solid surfaces, fluid layers, and material elements sliding against each other.",
    category: "Classical Mechanics",
    equation: "f_k = \\mu_k N",
  },
  {
    id: "spring",
    title: "Spring-Mass System",
    description: "A spring-mass system undergoes Simple Harmonic Motion (SHM) where the restoring force is directly proportional to the displacement. Adjust k, mass, and damping to change period and amplitude decay.",
    category: "Classical Mechanics",
    equation: "F = -kx",
    equationVars: [
      { symbol: "F", description: "Restoring force" },
      { symbol: "k", description: "Spring constant (stiffness)" },
      { symbol: "x", description: "Displacement from equilibrium" },
    ],
    controls: [
      { key: "springConstant", label: "Spring Constant (k)", min: 10, max: 200, step: 5, unit: "N/m", default: 60, hint: "Stiffer → faster oscillation" },
      { key: "mass", label: "Mass (m)", min: 0.2, max: 5, step: 0.1, unit: "kg", default: 1, hint: "Heavier → slower oscillation" },
      { key: "damping", label: "Damping", min: 0.970, max: 0.999, step: 0.001, unit: "", default: 0.992, hint: "Lower → faster decay" },
      { key: "amplitude", label: "Set Amplitude", min: 20, max: 150, step: 5, unit: "px", default: 100, hint: "Displacement from equilibrium" },
    ],
    explanationSections: [
      { title: "Why it oscillates", content: "Hooke's Law (F = -kx) means the spring always pushes or pulls back toward equilibrium. The farther you stretch it, the harder it pulls. This restoring force, combined with the mass's inertia, creates the back-and-forth motion.", type: "insight" },
      { title: "What affects the period?", content: "The period T = 2π√(m/k). Stiffer spring (higher k) → faster oscillation. Heavier mass (higher m) → slower oscillation. Unlike pendulums, the amplitude does NOT affect the period in an ideal spring.", type: "walkthrough" },
      { title: "Real-world application", content: "Car suspensions use springs and dampers (shock absorbers) to smooth out bumps. The spring absorbs the impact, and the damper dissipates energy so you don't keep bouncing.", type: "real-world" },
      { title: "Critical damping", content: "At a specific damping level (critical damping), the system returns to equilibrium as fast as possible without oscillating. Less = underdamped (oscillates). More = overdamped (slow return).", type: "edge-case" },
    ],
    canvasAnnotations: [
      { id: "mass", label: "Mass (m)", description: "The oscillating mass — heavier means slower cycles" },
      { id: "spring", label: "Spring (k)", description: "Spring stiffness — determines restoring force" },
      { id: "equilibrium", label: "Equilibrium", description: "Rest position where net force is zero" },
      { id: "displacement", label: "Displacement (x)", description: "Distance from equilibrium — force is proportional to this" },
    ],
  },
  {
    id: "capillary",
    title: "Capillary Action",
    description: "Capillary action is the ability of a liquid to flow in narrow spaces without the assistance of, or even in opposition to, external forces like gravity.",
    category: "Fluid Dynamics",
    equation: "h = \\frac{2 \\gamma \\cos(\\theta)}{\\rho g r}",
    equationVars: [
      { symbol: "h", description: "Height of liquid rise" },
      { symbol: "γ", description: "Surface tension" },
      { symbol: "θ", description: "Contact angle" },
      { symbol: "r", description: "Tube radius" },
    ],
  },
  {
    id: "bernoulli",
    title: "Bernoulli's Principle",
    description: "An increase in fluid speed occurs with a decrease in static pressure. Narrow the pipe throat to see velocity increase and pressure drop — drag the neck ratio slider to observe the effect.",
    category: "Fluid Dynamics",
    equation: "P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{constant}",
    equationVars: [
      { symbol: "P", description: "Static pressure" },
      { symbol: "ρ", description: "Fluid density" },
      { symbol: "v", description: "Flow velocity" },
      { symbol: "h", description: "Height (elevation)" },
    ],
    controls: [
      { key: "neckRatio", label: "Throat Ratio (A₂/A₁)", min: 0.15, max: 0.55, step: 0.01, unit: "", default: 0.35, hint: "Smaller → faster narrow flow, lower pressure" },
      { key: "flowSpeed", label: "Base Flow Speed (v₁)", min: 30, max: 200, step: 5, unit: "px/s", default: 80, hint: "Continuity: v₂ = v₁ · (A₁/A₂)" },
    ],
    explanationSections: [
      { title: "Fast flow = low pressure", content: "Bernoulli's principle states that the total energy in a steady fluid flow is constant: P + ½ρv² + ρgh = constant. When velocity increases (in the narrow throat), pressure must drop to conserve energy.", type: "insight" },
      { title: "How the Venturi tube works", content: "The neck ratio controls how much the pipe narrows. A smaller throat → higher velocity in the constriction → lower pressure. The gauge tubes show the pressure difference between wide and narrow sections.", type: "walkthrough" },
      { title: "Real-world application", content: "Airplane wings are shaped so air moves faster over the top than the bottom. The resulting pressure difference creates lift. Carburetors use the Venturi effect to mix fuel with air.", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "inlet", label: "Inlet (A₁, v₁)", description: "Wide section — slower flow, higher pressure" },
      { id: "throat", label: "Throat (A₂, v₂)", description: "Narrow section — faster flow, lower pressure" },
      { id: "outlet", label: "Outlet", description: "Returns to original width — pressure recovers" },
      { id: "pressureGauge", label: "P", description: "Pressure tube — shows pressure difference visually" },
    ],
  },
  {
    id: "lorentz",
    title: "Lorentz Force",
    description: "The Lorentz force acts on a moving charged particle in electromagnetic fields, causing circular motion in a uniform magnetic field. Change cyclotron frequency and particle speed to control orbit radius.",
    category: "Electromagnetism",
    equation: "\\vec{F} = q(\\vec{E} + \\vec{v} \\times \\vec{B})",
    equationVars: [
      { symbol: "F", description: "Lorentz force" },
      { symbol: "q", description: "Particle charge" },
      { symbol: "E", description: "Electric field" },
      { symbol: "v×B", description: "Velocity cross magnetic field" },
    ],
    controls: [
      { key: "omega", label: "Cyclotron Freq (ω)", min: 0.5, max: 8, step: 0.25, unit: "rad/s", default: 3, hint: "r = v/ω — larger ω → tighter circle" },
      { key: "v0", label: "Particle Speed (v₀)", min: 50, max: 300, step: 10, unit: "px/s", default: 150, hint: "r = v/ω — faster → wider orbit" },
      { key: "charge", label: "Charge Sign (q)", min: -1, max: 1, step: 2, unit: "", default: 1, hint: "Positive → clockwise, negative → counterclockwise" },
    ],
    explanationSections: [
      { title: "Why charged particles spiral", content: "The Lorentz force F = q(v × B) always acts perpendicular to the particle's velocity. This sideways push doesn't speed up or slow down the particle — it just bends its path into a circle.", type: "insight" },
      { title: "What determines orbit size?", content: "The orbital radius is r = mv/(qB) = v/ω. Faster particles make wider circles. Stronger magnetic fields (higher ω) make tighter circles. Opposite charge → opposite rotation direction.", type: "walkthrough" },
      { title: "Real-world application", content: "Cyclotrons and synchrotrons use Lorentz forces to accelerate charged particles in spiral paths for particle physics research. Mass spectrometers separate ions by their charge-to-mass ratio this way.", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "particle", label: "e⁻", description: "Charged particle — path bends due to magnetic field" },
      { id: "orbit", label: "Orbit", description: "Circular path — radius r = v/ω" },
      { id: "velocity", label: "v", description: "Velocity vector — always tangent to the orbit" },
      { id: "force", label: "F (Lorentz)", description: "Magnetic force — always perpendicular to velocity, toward center" },
    ],
  },
  {
    id: "photoelectric",
    title: "Photoelectric Effect",
    description: "The photoelectric effect is the emission of electrons when electromagnetic radiation, such as light, hits a material.",
    category: "Modern Physics",
    equation: "K_{\\max} = hf - \\Phi",
    equationVars: [
      { symbol: "Kmax", description: "Maximum kinetic energy of emitted electron" },
      { symbol: "h", description: "Planck's constant" },
      { symbol: "f", description: "Photon frequency" },
      { symbol: "Φ", description: "Work function of material" },
    ],
  },
  {
    id: "ideal_gas",
    title: "Ideal Gas Law",
    description: "The ideal gas law describes the state of a hypothetical ideal gas, relating pressure, volume, temperature, and amount of substance.",
    category: "Thermodynamics",
    equation: "PV = nRT",
    equationVars: [
      { symbol: "P", description: "Pressure" },
      { symbol: "V", description: "Volume" },
      { symbol: "n", description: "Amount of substance (moles)" },
      { symbol: "R", description: "Ideal gas constant" },
      { symbol: "T", description: "Temperature (Kelvin)" },
    ],
    controls: [
      { key: "temperature", label: "Temperature (T)", min: 200, max: 600, step: 10, unit: "K", default: 300, hint: "Higher → faster particles, more pressure" },
      { key: "volume", label: "Volume (V)", min: 0.5, max: 2.0, step: 0.1, unit: "L", default: 1.0, hint: "Smaller → more collisions, higher pressure" },
      { key: "particleCount", label: "Particle Count (n)", min: 30, max: 200, step: 10, unit: "", default: 80, hint: "More particles → more frequent collisions" },
    ],
    explanationSections: [
      { title: "What determines pressure?", content: "Gas pressure comes from particles colliding with the container walls. Higher temperature → faster particles → harder collisions. Smaller volume → more frequent collisions. More particles → more collisions overall.", type: "insight" },
      { title: "The relationships at a glance", content: "Boyle's Law: P ∝ 1/V (inverse). Charles's Law: V ∝ T (direct). Gay-Lussac's Law: P ∝ T (direct). Changing one variable affects at least one other to maintain PV = nRT.", type: "walkthrough" },
      { title: "What about real gases?", content: "Real gases deviate from ideal behavior at high pressure and low temperature, where intermolecular forces and molecular volume matter. The van der Waals equation adds correction terms.", type: "edge-case" },
    ],
    canvasAnnotations: [
      { id: "particles", label: "Particles", description: "Gas molecules moving randomly — speed reflects temperature" },
      { id: "container", label: "Container Wall", description: "Particle collisions with walls create pressure" },
      { id: "pressure", label: "Pressure", description: "Force from particle-wall collisions per unit area" },
    ],
  },
  {
    id: "entropy",
    title: "Entropy & Mixing",
    description: "Entropy is a measure of the disorder or randomness of a system. When two gases mix, the total entropy of the universe increases.",
    category: "Thermodynamics",
    equation: "\\Delta S \\ge 0",
  },
  {
    id: "maxwell_boltzmann",
    title: "Maxwell-Boltzmann Distribution",
    description: "This distribution describes the speeds of particles in an idealized gas, showing how higher temperatures lead to a wider range of faster particle speeds.",
    category: "Thermodynamics",
    equation: "f(v) \\propto v^2 e^{-mv^2 / 2kT}",
  },
  {
    id: "convection",
    title: "Convection Currents",
    description: "Convection is heat transfer by the macroscopic movement of a fluid. Hot fluid rises due to lower density, while cold fluid sinks.",
    category: "Thermodynamics",
    equation: "\\dot{q} = h A \\Delta T",
  },
  {
    id: "phase_change",
    title: "Phase Transitions",
    description: "A phase transition is the physical process of transition between basic states of matter: solid, liquid, and gas, usually due to temperature changes.",
    category: "Thermodynamics",
    equation: "Q = mL",
  },
  {
    id: "flow_around_obstacle",
    title: "Laminar vs Turbulent Flow",
    description: "Fluid flow can be laminar (smooth, parallel layers) or turbulent (chaotic property changes and eddies), often determined by the Reynolds number.",
    category: "Fluid Dynamics",
    equation: "Re = \\frac{\\rho v L}{\\mu}",
  },
  {
    id: "torricelli",
    title: "Torricelli's Law",
    description: "Torricelli's law relates the speed of fluid flowing out of an opening to the height of the fluid above the opening.",
    category: "Fluid Dynamics",
    equation: "v = \\sqrt{2gh}",
  },
  {
    id: "magnus",
    title: "Magnus Effect",
    description: "The Magnus effect is the observable phenomenon where a spinning object dragged through a fluid creates a whirlpool of fluid, leading to a force perpendicular to the line of motion.",
    category: "Fluid Dynamics",
    equation: "F = G \\rho v",
  },
  {
    id: "pascal",
    title: "Pascal's Principle",
    description: "Pascal's principle states that pressure applied to a confined fluid is transmitted equally in all directions. A small force on a small piston creates a large force on a large piston.",
    category: "Fluid Dynamics",
    equation: "\\frac{F_1}{A_1} = \\frac{F_2}{A_2}",
    equationVars: [
      { symbol: "F₁", description: "Input force on small piston" },
      { symbol: "A₁", description: "Area of small piston" },
      { symbol: "F₂", description: "Output force on large piston" },
      { symbol: "A₂", description: "Area of large piston" },
    ],
    controls: [
      { key: "areaRatio", label: "Area Ratio (A₂/A₁)", min: 1.5, max: 6, step: 0.5, unit: "×", default: 3, hint: "F₂ = F₁ × ratio — mechanical advantage" },
      { key: "inputForce", label: "Max Input Force (F₁)", min: 10, max: 100, step: 5, unit: "N", default: 48 },
    ],
    explanationSections: [
      { title: "Pressure is transmitted equally", content: "Pascal's principle says pressure applied anywhere to a confined fluid transmits undiminished throughout. A small force on a small piston creates the same pressure as a large force on a large piston — giving mechanical advantage.", type: "insight" },
      { title: "The mechanical advantage", content: "Since F₁/A₁ = F₂/A₂, the output force is F₂ = F₁ × (A₂/A₁). With an area ratio of 5, a 20 N input lifts 100 N. This is how hydraulic presses multiply force.", type: "walkthrough" },
      { title: "Real-world application", content: "Car brake systems use Pascal's principle: pressing the brake pedal applies force to a small piston, which transmits pressure through brake fluid to larger pistons at each wheel, multiplying the braking force.", type: "real-world" },
    ],
    canvasAnnotations: [
      { id: "piston1", label: "A₁ (Small)", description: "Small piston — input force applied here" },
      { id: "piston2", label: "A₂ (Large)", description: "Large piston — output force is magnified" },
      { id: "fluid", label: "Hydraulic Fluid", description: "Confined fluid transmits pressure equally in all directions" },
    ],
  },
  {
    id: "stokes",
    title: "Stokes' Law",
    description: "Stokes' law calculates the drag force exerted on spherical objects with very small Reynolds numbers in a viscous fluid.",
    category: "Fluid Dynamics",
    equation: "F_d = 6 \\pi \\mu R v",
  },
  {
    id: "standing_waves",
    title: "Standing Waves & Harmonics",
    description: "A standing wave is formed by the interference of two waves traveling in opposite directions. It features nodes (zero displacement) and antinodes (maximum displacement).",
    category: "Acoustics & Audio Physics",
    equation: "f_n = \\frac{n v}{2 L}",
  },
  {
    id: "beats",
    title: "Acoustic Beats",
    description: "Beats are an interference pattern between two sounds of slightly different frequencies, perceived as a periodic variation in volume whose rate is the difference of the two frequencies.",
    category: "Acoustics & Audio Physics",
    equation: "f_{beat} = |f_1 - f_2|",
  },
  {
    id: "truss",
    title: "Truss Bridge Load",
    description: "A truss is an assembly of members creating a rigid structure. When a load is applied, forces distribute as tension (stretching) and compression (pushing) along the members.",
    category: "Physics of Building",
    equation: "\\sum \\vec{F} = 0, \\quad \\sum \\vec{\\tau} = 0",
  },
  {
    id: "mass_damper",
    title: "Tuned Mass Damper",
    description: "A tuned mass damper is a device mounted in structures to reduce the amplitude of mechanical vibrations, such as those caused by earthquakes or strong winds.",
    category: "Physics of Building",
    equation: "m \\ddot{x} + c \\dot{x} + kx = F(t)",
  },
  {
    id: "prism",
    title: "Prismatic Dispersion",
    description: "Dispersion is the phenomenon in which the phase velocity of a wave depends on its frequency, causing white light to separate into its constituent colors through a prism.",
    category: "Waves & Optics",
    equation: "n(\\lambda) = A + \\frac{B}{\\lambda^2}",
  },
  {
    id: "lens",
    title: "Thin Lens Ray Tracing",
    description: "Rays of light originating from an object converge or diverge when passing through a lens, forming real or virtual images depending on the focal length.",
    category: "Waves & Optics",
    equation: "\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}",
  }
];

// Attach references from the references module
export const phenomena: Phenomenon[] = _raw.map(p => ({
  ...p,
  references: phenomenaReferences[p.id] ?? [],
}));
