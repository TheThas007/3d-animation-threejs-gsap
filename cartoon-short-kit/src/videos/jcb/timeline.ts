// Deterministic timeline, JCB hydraulic kinematics, cutaway bay choreography, and 3D callout anchors
// for the Tamil 60s 3D Cutaway Short: "வெறும் எண்ணெய் வச்சு JCB எப்படி 10 டன் பாறைய தூக்குது?"
// Voiceover duration: 60.291s -> 1815 frames @ 30 fps (60.50s).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 1815; // 60.50 s

export type V3 = [number, number, number];

// Key narrative beat frames mapped directly to jcb/voice_48k.wav segments
export const F_HOOK_END = 222;        // 7.40s: end of "...என்னைக்காவது யோசிச்சிருக்கீங்களா?"
export const F_INTRO_END = 393;       // 13.10s: end of "வாங்க, Zero-ல இருந்து..."
export const F_GEAR_SNAP = 520;       // 17.33s: "அதிக பாரத்துல கியர் பல்லு உடைஞ்சுடும்."
export const F_PUMP_START = 584;      // 19.47s: "இதுக்கு பதிலா, முதல்ல டேங்க்ல இருந்து..."
export const F_PUMP_OK = 748;         // 24.93s: ✓ Hydraulic Pump
export const F_PASCAL_START = 788;    // 26.27s: "எண்ணெய்ய அழுத்த முடியாது!..."
export const F_PASCAL_PUSH = 885;     // 29.50s: small piston pushes down -> 10x giant piston lifts!
export const F_PASCAL_OK = 1038;      // 34.60s: ✓ Pascal Piston
export const F_SPOOL_START = 1094;    // 36.47s: "அடுத்ததா, ஸ்பூல் கண்ட்ரோல் வால்வு சேர்ப்போம்..."
export const F_SPOOL_SHIFT = 1190;    // 39.67s: driver joystick shifts -> oil changes route!
export const F_SPOOL_OK = 1290;       // 43.00s: ✓ Spool Valve
export const F_CYL3_START = 1328;     // 44.27s: "இந்த அழுத்தம் மூணு சிலிண்டர்களுக்கும் போய் கை மடங்கி பாறைய தூக்கும்."
export const F_CYL3_OK = 1446;        // 48.20s: ✓ 3-Stage Cylinders
export const F_RELIEF_START = 1466;   // 48.87s: "பிரஷர் ஓவரானா ரிலீஃப் வால்வு..."
export const F_RELIEF_SPIKE = 1508;   // 50.27s: pressure spikes 360 BAR -> relief spring opens!
export const F_RELIEF_OK = 1572;      // 52.40s: ✓ Relief Valve
export const F_FINALE = 1602;         // 53.40s: "இப்போ, நீங்க Zero-ல இருந்து..."
export const F_CTA_SHOW = 1746;       // 58.20s: "Please subscribe and share."

// Dedicated non-overlapping cutaway bay X offsets along the studio stage
export const X_JCB = 0;       // Main sunlit construction site + full yellow JCB Excavator
export const X_GEAR = 28;     // Macro Bay A: Naive Motor + Breaking Spur Gears
export const X_PUMP = 56;     // Macro Bay B: Oil Tank + Twin-Gear High-Pressure Pump
export const X_PASCAL = 84;   // Macro Bay C: Pascal's Law 1x -> 10x Glass U-Tube Press
export const X_SPOOL = 112;   // Macro Bay D: Spool Control Valve + Driver Joystick
export const X_RELIEF = 140;  // Macro Bay E: Spring-Loaded Pressure Relief Valve

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));

export type CheckStatus = "hidden" | "pending" | "done";

export interface JcbState {
  shotId: number;
  // Main JCB articulated arm angles (radians)
  boomAngle: number;       // shoulder pitch up (0.15..0.95 rad)
  dipperAngle: number;     // elbow bend (-1.35..-0.45 rad)
  bucketAngle: number;     // wrist curl (-1.1..0.35 rad)
  boulderInBucket: boolean;
  jcbCutaway: number;      // 0 = solid yellow metal, 1 = transparent X-ray hydraulic cylinders/hood
  // Macro Bay A: Breaking Spur Gear
  gearAngle: number;
  gearStrain: number;      // 0..1 red heat + vibration
  gearBroken: number;      // 0..1 teeth snapped & flying out
  gearSparks: number;      // 0..1 spark burst intensity
  // Macro Bay B: High-Pressure Gear Pump
  pumpAngle: number;
  pumpFlow: number;        // 0..1 glowing amber oil flow intensity
  // Macro Bay C: Pascal's Law 1x -> 10x Force Multiplier
  pascalPush: number;      // 0..1 small piston stroke down -> big piston power up!
  // Macro Bay D: Spool Control Valve + Joystick
  joystickTilt: number;    // -1..+1 driver lever angle
  spoolPos: number;        // -1..+1 sliding chrome spool shaft position
  // Macro Bay E: Pressure Relief Valve
  pressureBar: number;     // live hydraulic pressure in BAR (0..360)
  reliefOpen: number;      // 0..1 red poppet ball compressing helical spring & bypassing oil
  // Overlays & HUD
  safeGlow: number;
  checklist: {
    visible: boolean;
    pump: CheckStatus;
    pascal: CheckStatus;
    spool: CheckStatus;
    cylinders: CheckStatus;
    relief: CheckStatus;
  };
  showPressureGauge: boolean;
  showForceBadge: boolean;
  showFinaleBanner: boolean;
  showSubscribeCta: boolean;
}

export function jcbStateAt(f: number): JcbState {
  let shotId = 1;
  if (f >= F_FINALE) shotId = 8;
  else if (f >= F_RELIEF_START) shotId = 75; // Shot 7b Relief Valve
  else if (f >= F_CYL3_START) shotId = 7;    // Shot 7a 3-Stage Cylinders
  else if (f >= F_SPOOL_START) shotId = 6;
  else if (f >= F_PASCAL_START) shotId = 5;
  else if (f >= F_PUMP_START) shotId = 4;
  else if (f >= F_INTRO_END) shotId = 3;
  else if (f >= F_HOOK_END) shotId = 2;

  // Main JCB Excavator Arm Articulation (smooth powerful scooping & hoisting of the 10-ton boulder!)
  let boomAngle = 0.55;
  let dipperAngle = -0.88;
  let bucketAngle = -0.45;
  let boulderInBucket = true;

  if (f < F_HOOK_END) {
    // Shot 1 Hook: Powerful hydraulic scoop & lift of the 10-ton boulder cleanly inside the 9:16 vertical frame!
    const lift = ramp(f, 18, 175);
    boomAngle = lerp(0.32, 0.96, lift);
    dipperAngle = lerp(-1.58, -1.22, lift);
    bucketAngle = lerp(-0.25, -0.82, lift);
    boulderInBucket = true;
  } else if (f < F_INTRO_END) {
    // Shot 2 Intro: Hold proudly mid-air while dissolving into X-ray cutaway
    const u = smooth((f - F_HOOK_END) / (F_INTRO_END - F_HOOK_END));
    boomAngle = lerp(0.96, 0.78, u);
    dipperAngle = lerp(-1.22, -1.35, u);
    bucketAngle = lerp(-0.82, -0.68, u);
    boulderInBucket = true;
  } else if (f >= F_CYL3_START && f < F_RELIEF_START) {
    // Shot 7a: Coordinated 3-stage Boom/Dipper/Bucket hydraulic lift of the 10-ton boulder!
    const u = ramp(f, F_CYL3_START + 8, F_RELIEF_START - 12);
    boomAngle = lerp(0.28, 0.98, u);
    dipperAngle = lerp(-1.62, -1.18, u);
    bucketAngle = lerp(-0.15, -0.82, u);
    boulderInBucket = true;
  } else if (f >= F_FINALE) {
    // Shot 8 Finale: Smooth confident victory lift & steady poise holding 10-ton boulder!
    const u = smooth((f - F_FINALE) / (TOTAL_FRAMES - F_FINALE));
    boomAngle = lerp(0.76, 0.98, u);
    dipperAngle = lerp(-1.35, -1.18, u);
    bucketAngle = lerp(-0.7, -0.84, u);
    boulderInBucket = true;
  }

  const jcbCutaway = f < F_HOOK_END
    ? 0.25
    : f < F_FINALE
      ? 0.92
      : lerp(0.92, 0.55, ramp(f, F_FINALE, F_FINALE + 50));

  // Macro Bay A: Naive Motor + Breaking Spur Gears (Shot 3)
  let gearAngle = f * 0.06;
  let gearStrain = 0;
  let gearBroken = 0;
  let gearSparks = 0;
  if (f >= F_INTRO_END && f < F_PUMP_START) {
    gearStrain = ramp(f, F_INTRO_END + 30, F_GEAR_SNAP);
    if (f < F_GEAR_SNAP) {
      // Struggling slower and shuddering as load builds
      const t = (f - F_INTRO_END) / (F_GEAR_SNAP - F_INTRO_END);
      gearAngle = t * 1.4 + Math.sin(f * 2.8) * 0.04 * gearStrain;
    } else {
      const age = f - F_GEAR_SNAP;
      gearBroken = clamp(age / 24);
      gearAngle = 1.4 - easeOutBack(clamp(age / 12)) * 0.25;
      gearSparks = age < 28 ? Math.pow(1 - age / 28, 1.3) : 0;
    }
  }

  // Macro Bay B: Twin-Gear High-Pressure Hydraulic Pump (Shot 4)
  const pumpAngle = f * 0.16;
  const pumpFlow = ramp(f, F_PUMP_START + 15, F_PUMP_START + 50);

  // Macro Bay C: Pascal's Law Force Multiplier (Shot 5)
  const pascalPush = f >= F_PASCAL_START
    ? ramp(f, F_PASCAL_PUSH, F_PASCAL_OK - 10)
    : 0;

  // Macro Bay D: Spool Control Valve + Driver Joystick (Shot 6)
  let joystickTilt = 0;
  let spoolPos = 0;
  if (f >= F_SPOOL_START && f < F_CYL3_START) {
    const p1 = ramp(f, F_SPOOL_START + 30, F_SPOOL_START + 75);
    const p2 = ramp(f, F_SPOOL_SHIFT, F_SPOOL_SHIFT + 48);
    joystickTilt = lerp(0, 1, p1) - lerp(0, 2, p2); // tilts right (+1), then smoothly left (-1)!
    spoolPos = joystickTilt;
  }

  // Macro Bay E & Live Hydraulic Pressure Gauge (BAR)
  let pressureBar = 0;
  let reliefOpen = 0;
  if (f >= F_PUMP_START && f < F_PASCAL_START) {
    pressureBar = lerp(40, 260, ramp(f, F_PUMP_START + 12, F_PUMP_OK));
  } else if (f >= F_PASCAL_START && f < F_SPOOL_START) {
    pressureBar = lerp(120, 290, pascalPush);
  } else if (f >= F_SPOOL_START && f < F_CYL3_START) {
    pressureBar = 240 + Math.abs(spoolPos) * 45;
  } else if (f >= F_CYL3_START && f < F_RELIEF_START) {
    pressureBar = lerp(190, 285, ramp(f, F_CYL3_START, F_CYL3_OK));
  } else if (f >= F_RELIEF_START && f < F_FINALE) {
    // Spikes into dangerous 360 BAR red overload -> relief valve pops open -> safely drops to 220 BAR!
    const spikeUp = ramp(f, F_RELIEF_START + 8, F_RELIEF_SPIKE);
    const ventDown = ramp(f, F_RELIEF_SPIKE + 14, F_RELIEF_OK + 10);
    pressureBar = lerp(240, 365, spikeUp) - lerp(0, 145, ventDown);
    reliefOpen = ramp(f, F_RELIEF_SPIKE - 4, F_RELIEF_SPIKE + 14) * (1 - ramp(f, F_FINALE - 16, F_FINALE) * 0.4);
  }

  const safeGlow = ramp(f, F_FINALE, F_FINALE + 30);

  // Top-left 5-item progressive engineering checklist HUD
  const clVis = f >= F_INTRO_END - 20;
  const checklist = {
    visible: clVis,
    pump: (!clVis ? "hidden" : f >= F_PUMP_OK ? "done" : f >= F_PUMP_START ? "pending" : "hidden") as CheckStatus,
    pascal: (!clVis ? "hidden" : f >= F_PASCAL_OK ? "done" : f >= F_PASCAL_START ? "pending" : "hidden") as CheckStatus,
    spool: (!clVis ? "hidden" : f >= F_SPOOL_OK ? "done" : f >= F_SPOOL_START ? "pending" : "hidden") as CheckStatus,
    cylinders: (!clVis ? "hidden" : f >= F_CYL3_OK ? "done" : f >= F_CYL3_START ? "pending" : "hidden") as CheckStatus,
    relief: (!clVis ? "hidden" : f >= F_RELIEF_OK ? "done" : f >= F_RELIEF_START ? "pending" : "hidden") as CheckStatus,
  };

  return {
    shotId,
    boomAngle,
    dipperAngle,
    bucketAngle,
    boulderInBucket,
    jcbCutaway,
    gearAngle,
    gearStrain,
    gearBroken,
    gearSparks,
    pumpAngle,
    pumpFlow,
    pascalPush,
    joystickTilt,
    spoolPos,
    pressureBar,
    reliefOpen,
    safeGlow,
    checklist,
    showPressureGauge: f >= F_PUMP_START && f < F_FINALE,
    showForceBadge: f >= F_PASCAL_PUSH && f < F_SPOOL_START - 6,
    showFinaleBanner: f >= F_FINALE + 12,
    showSubscribeCta: f >= F_CTA_SHOW,
  };
}

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// ---------------- Camera Choreography (each macro bay has its own unobstructed front camera!) ----------------
export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_GEAR_SNAP, 0.14],
  [F_PASCAL_PUSH + 22, 0.06],
  [F_RELIEF_SPIKE, 0.08],
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 40;

  if (f < F_HOOK_END) {
    // Shot 1 Hook: Full 9:16 portrait view framing yellow JCB chassis + 3 glowing cylinders + bucket + 10-ton boulder!
    const u = smooth(f / F_HOOK_END);
    pos = lerpV3([2.6, 3.8, 19.2], [2.4, 4.3, 16.8], u);
    look = lerpV3([2.1, 2.7, 0.0], [2.2, 3.2, 0.0], u);
    fov = lerp(45, 43, u);
  } else if (f < F_INTRO_END) {
    // Shot 2 Intro: Sweeping X-ray cutaway orbit framing the entire JCB hydraulic silhouette
    const u = smooth((f - F_HOOK_END) / (F_INTRO_END - F_HOOK_END));
    const ang = lerp(0.14, -0.18, u);
    const r = lerp(17.8, 16.4, u);
    pos = [2.0 + Math.sin(ang) * r, lerp(4.1, 3.6, u), Math.cos(ang) * r];
    look = [2.0, 2.9, 0.0];
    fov = 44;
  } else if (f < F_PUMP_START) {
    // Shot 3 Macro Bay A: Complete motor + both spur gears + flying snapping teeth framed cleanly in 9:16!
    const u = smooth((f - F_INTRO_END) / (F_PUMP_START - F_INTRO_END));
    pos = lerpV3([X_GEAR + 0.25, 2.35, 7.6], [X_GEAR + 0.1, 2.15, 6.4], u);
    look = [X_GEAR + 0.1, 2.05, 0.0];
    fov = lerp(40, 38, u);
  } else if (f < F_PASCAL_START) {
    // Shot 4 Macro Bay B: Complete Oil Tank + Counter-Rotating Twin-Gear Pump + discharge pipe in 9:16!
    const u = smooth((f - F_PUMP_START) / (F_PASCAL_START - F_PUMP_START));
    pos = lerpV3([X_PUMP - 0.15, 2.35, 8.6], [X_PUMP + 0.25, 2.15, 7.6], u);
    look = [X_PUMP + 0.1, 2.0, 0.0];
    fov = lerp(42, 39, u);
  } else if (f < F_SPOOL_START) {
    // Shot 5 Macro Bay C: Complete Glass U-Tube Pascal Press (both 1x & 10x cylinders + boulder + arrows) in 9:16!
    const u = smooth((f - F_PASCAL_START) / (F_SPOOL_START - F_PASCAL_START));
    pos = lerpV3([X_PASCAL - 0.1, 2.65, 9.8], [X_PASCAL + 0.05, 2.85, 8.8], u);
    look = [X_PASCAL, 2.35, 0.0];
    fov = lerp(43, 41, u);
  } else if (f < F_CYL3_START) {
    // Shot 6 Macro Bay D: Complete Spool Control Valve + Full Operator Joystick Knob + Amber/Cyan Ports in 9:16!
    const u = smooth((f - F_SPOOL_START) / (F_CYL3_START - F_SPOOL_START));
    pos = lerpV3([X_SPOOL - 0.1, 2.7, 7.4], [X_SPOOL + 0.05, 2.55, 6.5], u);
    look = [X_SPOOL, 2.3, 0.0];
    fov = lerp(41, 39, u);
  } else if (f < F_RELIEF_START) {
    // Shot 7a Main Stage: Hero cutaway framing ALL 3 glowing hydraulic cylinders + bucket + 10-ton boulder!
    const u = smooth((f - F_CYL3_START) / (F_RELIEF_START - F_CYL3_START));
    pos = lerpV3([2.5, 3.6, 17.8], [2.3, 4.3, 16.4], u);
    look = lerpV3([2.1, 2.9, 0.0], [2.3, 3.4, 0.0], u);
    fov = lerp(44, 42, u);
  } else if (f < F_FINALE) {
    // Shot 7b Macro Bay E: Spring-Loaded Pressure Relief Valve popping open under 360 BAR spike!
    const u = smooth((f - F_RELIEF_START) / (F_FINALE - F_RELIEF_START));
    pos = lerpV3([X_RELIEF + 0.2, 2.35, 5.4], [X_RELIEF, 2.18, 4.5], u);
    look = [X_RELIEF, 2.1, 0.0];
    fov = lerp(37, 34, u);
  } else {
    // Shot 8 Finale + Subscribe/Share: Sunlit heroic victory orbit showing full JCB + 10-ton boulder held high!
    const u = smooth((f - F_FINALE) / (TOTAL_FRAMES - F_FINALE));
    const ang = lerp(-0.22, 0.18, u);
    const r = lerp(17.8, 19.6, u);
    pos = [2.1 + Math.sin(ang) * r, lerp(4.1, 4.6, u), Math.cos(ang) * r];
    look = [2.1, 3.0, 0.0];
    fov = lerp(43, 45, u);
  }

  let kx = 0;
  let ky = 0;
  for (const [f0, amp] of IMPACT_KICKS) {
    const age = f - f0;
    if (age >= 0 && age < 8) {
      const s = age % 2 === 0 ? 1 : -1;
      const d = 1 - age / 8;
      kx += s * amp * d;
      ky += s * amp * d * 0.7;
    }
  }

  return {
    pos: [pos[0] + kx, pos[1] + ky, pos[2]],
    look: [look[0] + kx * 0.35, look[1] + ky * 0.35, look[2]],
    fov,
  };
}

// ---------------- 3D-Projected Tamil Engineering Callouts ----------------
export interface CalloutDef {
  id: string;
  start: number;
  end: number;
  tamil: string;
  sub?: string;
  accent?: string;
  anchor: (st: JcbState) => V3;
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_rock",
    start: 28,
    end: 210,
    tamil: "10 டன் பாறை!",
    sub: "Lifted Purely by Oil Pressure",
    accent: "#ffd54f",
    anchor: (st) => {
      const ex = 1.15 + Math.cos(st.boomAngle) * 3.55 + Math.cos(st.boomAngle + st.dipperAngle) * 2.55;
      const ey = 1.65 + Math.sin(st.boomAngle) * 3.55 + Math.sin(st.boomAngle + st.dipperAngle) * 2.55;
      return [ex, ey, 0.2];
    },
    labelPos: [52, 24],
  },
  {
    id: "gear_fail",
    start: 430,
    end: 576,
    tamil: "கியர் பல்லு உடையுது! ✗",
    sub: "Ordinary Gears Snap Under 10T",
    accent: "#ef4444",
    anchor: () => [X_GEAR + 0.15, 2.08, 0.22],
    labelPos: [48, 76],
  },
  {
    id: "hyd_pump",
    start: 605,
    end: 780,
    tamil: "ஹை-பிரஷர் பம்ப்",
    sub: "High-Pressure Hydraulic Pump",
    accent: "#ffd54f",
    anchor: () => [X_PUMP + 0.55, 2.05, 0.2],
    labelPos: [48, 27],
  },
  {
    id: "oil_tank",
    start: 640,
    end: 780,
    tamil: "ஹைட்ராலிக் எண்ணெய்",
    sub: "Pressurized Oil Flow (260 BAR)",
    accent: "#38bdf8",
    anchor: () => [X_PUMP - 0.9, 1.95, 0.22],
    labelPos: [46, 76],
  },
  {
    id: "pascal_small",
    start: 825,
    end: 1084,
    tamil: "சின்ன அழுத்தம் (1×)",
    sub: "Small Input Piston",
    accent: "#38bdf8",
    anchor: (st) => [X_PASCAL - 1.0, 2.85 - st.pascalPush * 0.75, 0.2],
    labelPos: [36, 26],
  },
  {
    id: "pascal_big",
    start: 900,
    end: 1084,
    tamil: "10× பிரம்மாண்ட சக்தி! ✓",
    sub: "Pascal's Law Force Multiplier",
    accent: "#ffd54f",
    anchor: (st) => [X_PASCAL + 0.95, 2.65 + st.pascalPush * 0.85, 0.2],
    labelPos: [54, 77],
  },
  {
    id: "spool_valve",
    start: 1106,
    end: 1320,
    tamil: "ஸ்பூல் கண்ட்ரோல் வால்வு",
    sub: "Directional Oil Flow Control",
    accent: "#ffd54f",
    anchor: () => [X_SPOOL, 2.0, 0.25],
    labelPos: [48, 76],
  },
  {
    id: "driver_lever",
    start: 1175,
    end: 1320,
    tamil: "டிரைவர் லீவர்",
    sub: "Operator Joystick",
    accent: "#4ade80",
    anchor: (st) => [X_SPOOL + st.joystickTilt * 0.25, 3.25, 0.2],
    labelPos: [50, 26],
  },
  {
    id: "three_cyls",
    start: 1340,
    end: 1460,
    tamil: "3 ஹைட்ராலிக் சிலிண்டர்கள் ✓",
    sub: "Boom • Dipper • Bucket",
    accent: "#ffd54f",
    anchor: () => [2.2, 3.6, 0.25],
    labelPos: [52, 26],
  },
  {
    id: "relief_valve",
    start: 1476,
    end: 1596,
    tamil: "பாதுகாப்பு ரிலீஃப் வால்வு ✓",
    sub: "Overpressure Bypass Spring",
    accent: "#4ade80",
    anchor: () => [X_RELIEF, 2.15, 0.25],
    labelPos: [48, 76],
  },
];

const _cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 300);
const _proj = new THREE.Vector3();

export function projectToScreen(worldPos: V3, camPose: CamPose): [number, number] {
  _cam.fov = camPose.fov;
  _cam.aspect = 1080 / 1920;
  _cam.position.set(...camPose.pos);
  _cam.lookAt(...camPose.look);
  _cam.updateMatrixWorld();
  _cam.updateProjectionMatrix();
  _proj.set(...worldPos).project(_cam);
  return [(_proj.x * 0.5 + 0.5) * 1080, (-_proj.y * 0.5 + 0.5) * 1920];
}
