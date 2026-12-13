// Deterministic timeline, hydraulic dam physics, camera choreography, and 3D callout anchors
// for the Tamil 3D Cutaway Short: "1902 கிளிநொச்சி இரணைமடுக் குளம் — 3 km மண் அணை 36 அடி தண்ணீரை எப்படித் தாங்குது?"
// Voiceover duration: 73.874s -> 2235 frames @ 30 fps (74.50s).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 2235; // 74.50 s

export type V3 = [number, number, number];

// Exact narrative beat frames synced directly to out/iranaimadu/voice_48k.wav speech segments
export const F_HOOK_DEPTH = 215;     // 7.17s: "36 அடி ஆழத் தண்ணீரை உடையாம எப்படித் தாங்குதுன்னு தெரியுமா?"
export const F_HOOK_END = 350;       // 11.67s: end of hook
export const F_INTRO_END = 472;      // 15.73s: end of "வாங்க, ஜீரோல இருந்து நாமளே இரணைமடுக் குளத்தை பில்ட் பண்ணுவோம்"
export const F_HOLE_PUNCH = 576;     // 19.20s: "தண்ணி எடுக்க ஓட்டை போட்டா..."
export const F_BUND_FAIL = 640;      // 21.33s: "உள்ள இருக்குற அழுத்தத்துல மண் கரைஞ்சு மொத்த அணையும் உடைஞ்சு போயிடும்!"
export const F_CLAY_START = 750;     // 25.00s: "இதைத் தடுக்க, முதல்ல 3 கிலோமீட்டர் அணையின் நடுவுல..."
export const F_CLAY_OK = 954;        // 31.80s: ✓ Impermeable Clay Core Wall
export const F_RIPRAP_OK = 1055;     // 35.17s: ✓ Granite Rock Riprap Armor
export const F_SLUICE_START = 1070;  // 35.67s: "அடுத்ததா, கனகராயன் ஆத்துத் தண்ணியைப் பாதுகாப்பா வெளியே எடுக்க..."
export const F_WHEEL_TURN = 1299;    // 43.30s: "சக்கரத்தைச் சுத்தினதும், இந்த மதகுத் தொட்டி தண்ணியோட அழுத்தத்தைக் குறைச்சு..."
export const F_SLUICE_OK = 1460;     // 48.67s: ✓ Sluice Tower & Iron Gate
export const F_CANAL_START = 1490;   // 49.67s: "அப்புறம், அந்தத் தண்ணி 30 கிலோமீட்டர் நீளமான இடது, வலது வாய்க்கால்கள் வழியா..."
export const F_CANAL_OK = 1695;      // 56.50s: ✓ Left & Right Bank Canals
export const F_SPILL_START = 1720;   // 57.33s: "கடைசியா, பெருமழை வெள்ளம் வந்தா அணை நிரம்பி வழியாம இருக்க..."
export const F_FLOOD_PEAK = 1865;    // 62.17s: "14 வான் கதவுகள் தானா தூக்கி, அதிகப்படியான தண்ணியைப் பாதுகாப்பா வெளியேத்தும்!"
export const F_SPILL_OK = 2010;      // 67.00s: ✓ 14 Radial Spillway Gates
export const F_FINALE = 2040;        // 68.00s: "இப்போ, நீங்க ஜீரோல இருந்து ஒரு இரணைமடுக் குளத்தை செஞ்சுட்டீங்க!"
export const F_CTA_SHOW = 2160;      // 72.00s: "Please subscribe and share."

// 4 Non-Overlapping 3D Studio Stages along X (zero camera occlusion or backdrop bleed!)
export const X_TANK = 0;       // Stage 1: Iranaimadu Tank 3km Bund Cross-Section & Sunlit Reservoir
export const X_SLUICE = 45;    // Stage 2: Macro Bay A - Cutaway Sluice Tower, Handwheel, Screw-Spindle & Pressure Chamber
export const X_CANAL = 90;     // Stage 3: Sunlit Kilinochchi 30km Left & Right Bank Canals + Terraced Paddy Fields
export const X_SPILL = 135;    // Stage 4: Macro Bay B - 14 Curved Steel Radial Spillway Gates + Monsoon Flood Discharge

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));

export type CheckStatus = "hidden" | "pending" | "done";

export interface TankState {
  shotId: number;
  // Main Tank Cross-Section (Stage 1: X=0)
  cutaway: number;          // 0 = full grassy bund, 1 = X-ray cross-section interior
  waterLevelFt: number;     // 32..41.5 ft live reservoir depth
  breachProgress: number;   // 0..1 Shot 3 plain-earth dam erosion & blowout
  clayCoreBuild: number;    // 0..1 Shot 4 impermeable clay core rising down center
  riprapBuild: number;      // 0..1 Shot 4 granite riprap wave-armor locking on upstream face
  seepageArrows: number;    // 0..1 red danger seepage arrows in Shot 3
  // Macro Bay A: Sluice Valve Tower (Stage 2: X=45)
  wheelAngle: number;       // handwheel rotation radians
  sluiceGateLift: number;   // 0..1 iron gate lifting smoothly
  sluiceFlow: number;       // 0..1 controlled outflow jet through culvert
  outletPressureKpa: number;// drops 110 -> 24 kPa as chamber calms pressure!
  // Stage 3: Left & Right Bank Canals (X=90)
  canalGateOpen: number;    // 0..1 head regulator lift
  canalFlow: number;        // 0..1 blue water advance down LB & RB canals
  paddyGreen: number;       // 0..1 dry Kilinochchi fields turning vibrant emerald green!
  // Macro Bay B: 14 Radial Spillway Gates (Stage 4: X=135)
  rainIntensity: number;    // 0..1 monsoon storm rain streaks
  radialGateOpen: number;   // 0..1 curved steel radial gates lifting via hoist winches
  spillJetPower: number;    // 0..1 roaring white-foam spillway discharge
  // HUD Flags
  safeGlow: number;
  checklist: {
    visible: boolean;
    clay: CheckStatus;
    riprap: CheckStatus;
    sluice: CheckStatus;
    canals: CheckStatus;
    spillway: CheckStatus;
  };
  showHistoricBadge: boolean;
  showWaterGauge: boolean;
  waterGaugeDanger: boolean;
  showPressureDropBadge: boolean;
  showFinaleBanner: boolean;
  showSubscribeCta: boolean;
}

export function tankStateAt(f: number): TankState {
  let shotId = 1;
  if (f >= F_FINALE) shotId = 8;
  else if (f >= F_SPILL_START) shotId = 7;
  else if (f >= F_CANAL_START) shotId = 6;
  else if (f >= F_SLUICE_START) shotId = 5;
  else if (f >= F_CLAY_START) shotId = 4;
  else if (f >= F_INTRO_END) shotId = 3;
  else if (f >= F_HOOK_END) shotId = 2;

  // X-Ray cutaway opacity (0 in Hook, dissolves to 1 in Shots 2-4, partial 0.35 in Finale)
  const cutaway = f < F_HOOK_END
    ? 0.0
    : f < F_SLUICE_START
      ? ramp(f, F_HOOK_END + 6, F_HOOK_END + 42)
      : f >= F_FINALE
        ? lerp(0.5, 0.08, ramp(f, F_FINALE, F_FINALE + 55))
        : 0.0;

  // Shot 3: Naive plain-earth bund breach!
  const breachProgress = f >= F_HOLE_PUNCH && f < F_CLAY_START
    ? ramp(f, F_HOLE_PUNCH, F_BUND_FAIL + 65)
    : 0;
  const seepageArrows = f >= F_HOLE_PUNCH - 8 && f < F_CLAY_START - 6
    ? ramp(f, F_HOLE_PUNCH - 8, F_HOLE_PUNCH + 16) * (1 - ramp(f, F_CLAY_START - 18, F_CLAY_START - 6))
    : 0;

  // Shot 4: Impermeable Clay Core & Granite Riprap Armor build!
  let clayCoreBuild = 1;
  let riprapBuild = 1;
  if (f >= F_INTRO_END && f < F_CLAY_START) {
    clayCoreBuild = 0;
    riprapBuild = 0;
  } else if (f >= F_CLAY_START && f < F_SLUICE_START) {
    clayCoreBuild = ramp(f, F_CLAY_START + 25, F_CLAY_OK - 18);
    riprapBuild = ramp(f, F_CLAY_OK - 12, F_RIPRAP_OK - 14);
  }

  // Reservoir Water Level (ft): 36 ft full supply; surges to 41.2 ft during Shot 7 monsoon flood -> drops back to 36 ft!
  let waterLevelFt = 36.0 + Math.sin(f * 0.05) * 0.25;
  if (f >= F_BUND_FAIL && f < F_CLAY_START) {
    waterLevelFt = lerp(36.0, 29.5, ramp(f, F_BUND_FAIL, F_CLAY_START - 10));
  } else if (f >= F_SPILL_START && f < F_FINALE) {
    const surge = ramp(f, F_SPILL_START + 15, F_FLOOD_PEAK + 10);
    const drain = ramp(f, F_FLOOD_PEAK + 45, F_SPILL_OK + 15);
    waterLevelFt = 36.0 + surge * 5.2 - drain * 5.0;
  }

  // Shot 5 Macro Bay A: Sluice Valve Tower handwheel, screw-spindle & pressure chamber
  const gateOpen = f >= F_SLUICE_START ? ramp(f, F_WHEEL_TURN, F_WHEEL_TURN + 75) : 0;
  const wheelAngle = gateOpen * Math.PI * 6;
  const sluiceFlow = f >= F_SLUICE_START ? ramp(f, F_WHEEL_TURN + 12, F_WHEEL_TURN + 85) : 0;
  const outletPressureKpa = lerp(110, 24, ramp(f, F_WHEEL_TURN + 30, F_WHEEL_TURN + 110));

  // Shot 6 Stage 3: 30 km Left & Right Bank Canals + Kilinochchi Paddy Fields
  const canalGateOpen = f >= F_CANAL_START ? ramp(f, F_CANAL_START + 16, F_CANAL_START + 55) : 0;
  const canalFlow = f >= F_CANAL_START ? ramp(f, F_CANAL_START + 25, F_CANAL_START + 135) : 0;
  const paddyGreen = f >= F_CANAL_START ? ramp(f, F_CANAL_START + 70, F_CANAL_OK + 5) : 0;

  // Shot 7 Macro Bay B: Monsoon rain + 14 Curved Steel Radial Spillway Gates
  const rainIntensity = f >= F_SPILL_START && f < F_FINALE
    ? ramp(f, F_SPILL_START + 6, F_SPILL_START + 35) * (1 - ramp(f, F_FINALE - 25, F_FINALE - 4))
    : 0;
  const radialGateOpen = f >= F_SPILL_START ? ramp(f, F_FLOOD_PEAK, F_FLOOD_PEAK + 65) : 0;
  const spillJetPower = f >= F_SPILL_START ? ramp(f, F_FLOOD_PEAK + 8, F_FLOOD_PEAK + 65) : 0;

  const safeGlow = ramp(f, F_FINALE, F_FINALE + 32);

  // Top-left 5-item progressive checklist HUD
  const clVis = f >= F_INTRO_END - 16;
  const checklist = {
    visible: clVis,
    clay: (!clVis ? "hidden" : f >= F_CLAY_OK ? "done" : f >= F_CLAY_START ? "pending" : "hidden") as CheckStatus,
    riprap: (!clVis ? "hidden" : f >= F_RIPRAP_OK ? "done" : f >= F_CLAY_OK - 10 ? "pending" : "hidden") as CheckStatus,
    sluice: (!clVis ? "hidden" : f >= F_SLUICE_OK ? "done" : f >= F_SLUICE_START ? "pending" : "hidden") as CheckStatus,
    canals: (!clVis ? "hidden" : f >= F_CANAL_OK ? "done" : f >= F_CANAL_START ? "pending" : "hidden") as CheckStatus,
    spillway: (!clVis ? "hidden" : f >= F_SPILL_OK ? "done" : f >= F_SPILL_START ? "pending" : "hidden") as CheckStatus,
  };

  const showWaterGauge =
    (f >= F_HOOK_DEPTH - 15 && f < F_HOOK_END) ||
    (f >= F_INTRO_END + 10 && f < F_SLUICE_START) ||
    (f >= F_SPILL_START + 10 && f < F_FINALE);

  const waterGaugeDanger =
    (f >= F_HOLE_PUNCH && f < F_CLAY_START) ||
    (f >= F_SPILL_START + 60 && f < F_FLOOD_PEAK + 70);

  return {
    shotId,
    cutaway,
    waterLevelFt,
    breachProgress,
    clayCoreBuild,
    riprapBuild,
    seepageArrows,
    wheelAngle,
    sluiceGateLift: gateOpen,
    sluiceFlow,
    outletPressureKpa,
    canalGateOpen,
    canalFlow,
    paddyGreen,
    rainIntensity,
    radialGateOpen,
    spillJetPower,
    safeGlow,
    checklist,
    showHistoricBadge: f >= 16 && f < F_HOOK_END - 8,
    showWaterGauge,
    waterGaugeDanger,
    showPressureDropBadge: f >= F_WHEEL_TURN + 10 && f < F_CANAL_START - 6,
    showFinaleBanner: f >= F_FINALE + 14,
    showSubscribeCta: f >= F_CTA_SHOW,
  };
}

// ---------------- Camera Choreography (9:16 portrait-safe framing across all 4 stages!) ----------------
export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_BUND_FAIL, 0.11],
  [F_FLOOD_PEAK, 0.08],
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 42;

  if (f < F_HOOK_END) {
    // Shot 1 Hook: Grand sunlit aerial glide sweeping over 1902 Iranaimadu Tank & 3km earthen bund
    const u = smooth(f / F_HOOK_END);
    pos = lerpV3([-5.5, 9.2, 20.5], [1.2, 6.2, 16.2], u);
    look = lerpV3([-0.2, 2.2, -1.0], [0.0, 2.4, 0.0], u);
    fov = lerp(45, 42, u);
  } else if (f < F_INTRO_END) {
    // Shot 2 Intro: Glides straight into front X-ray cross-section view of the earthen bund
    const u = smooth((f - F_HOOK_END) / (F_INTRO_END - F_HOOK_END));
    pos = lerpV3([1.2, 6.2, 16.2], [0.0, 3.6, 15.6], u);
    look = lerpV3([0.0, 2.4, 0.0], [0.0, 2.4, 0.0], u);
    fov = 42;
  } else if (f < F_CLAY_START) {
    // Shot 3 Fail: Front cross-section showing plain mud bund crumbling under 36ft water pressure!
    const u = smooth((f - F_INTRO_END) / (F_CLAY_START - F_INTRO_END));
    pos = lerpV3([0.0, 3.7, 16.4], [0.55, 3.4, 15.2], u);
    look = [0.35, 2.3, 0.0];
    fov = lerp(42, 40, u);
  } else if (f < F_SLUICE_START) {
    // Shot 4 Solution: Shows Impermeable Clay Core wall rising down center + Granite Riprap armor locking on slope
    const u = smooth((f - F_CLAY_START) / (F_SLUICE_START - F_CLAY_START));
    pos = lerpV3([0.2, 3.6, 15.6], [-0.8, 4.1, 15.8], u);
    look = lerpV3([0.1, 2.4, 0.0], [-0.4, 2.4, 0.0], u);
    fov = 42;
  } else if (f < F_CANAL_START) {
    // Shot 5 Macro Bay A: Full Cutaway Concrete Sluice Tower + Spinning Red Handwheel + Brass Screw-Spindle + Iron Gate + Pressure Well
    const u = smooth((f - F_SLUICE_START) / (F_CANAL_START - F_SLUICE_START));
    pos = lerpV3([X_SLUICE + 0.1, 5.2, 16.8], [X_SLUICE + 0.25, 4.6, 15.6], u);
    look = lerpV3([X_SLUICE + 0.05, 4.0, 0.0], [X_SLUICE + 0.15, 3.75, 0.0], u);
    fov = lerp(42, 40, u);
  } else if (f < F_SPILL_START) {
    // Shot 6 Stage 3: Sunlit Kilinochchi 30km Left & Right Bank Canals feeding lush terraced green paddy fields!
    const u = smooth((f - F_CANAL_START) / (F_SPILL_START - F_CANAL_START));
    pos = lerpV3([X_CANAL, 11.8, 15.8], [X_CANAL, 10.6, 13.8], u);
    look = lerpV3([X_CANAL, 1.0, 0.5], [X_CANAL, 0.8, 1.5], u);
    fov = 44;
  } else if (f < F_FINALE) {
    // Shot 7 Macro Bay B: All 3 Hero Curved Steel Radial Spillway Gates + Hoist Winches lifting in monsoon flood!
    const u = smooth((f - F_SPILL_START) / (F_FINALE - F_SPILL_START));
    pos = lerpV3([X_SPILL + 1.5, 6.6, 16.6], [X_SPILL - 0.5, 5.8, 15.2], u);
    look = [X_SPILL, 2.8, 0.0];
    fov = lerp(43, 41, u);
  } else {
    // Shot 8 Finale + Subscribe/Share: Golden sunlit victory sweep across the complete Iranaimadu Tank & green valley!
    const u = smooth((f - F_FINALE) / (TOTAL_FRAMES - F_FINALE));
    const ang = lerp(-0.28, 0.28, u);
    const r = lerp(18.5, 20.5, u);
    pos = [Math.sin(ang) * r, lerp(6.8, 8.6, u), Math.cos(ang) * r];
    look = [0.0, 2.2, 0.0];
    fov = lerp(43, 45, u);
  }

  let kx = 0;
  let ky = 0;
  for (const [f0, amp] of IMPACT_KICKS) {
    const age = f - f0;
    if (age >= 0 && age < 10) {
      const s = age % 2 === 0 ? 1 : -1;
      const d = 1 - age / 10;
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
  anchor: (st: TankState) => V3;
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_bund",
    start: 42,
    end: 335,
    tamil: "3 கி.மீ மண் அணை (36 அடி)",
    sub: "1902 Iranaimadu Earth Bund",
    accent: "#ffd54f",
    anchor: () => [0.0, 4.1, 0.4],
    labelPos: [50, 25],
  },
  {
    id: "fail_breach",
    start: 510,
    end: 742,
    tamil: "மண் அரித்து அணை உடையும்! ✗",
    sub: "Uncontrolled Seepage Collapse",
    accent: "#ef4444",
    anchor: () => [1.3, 1.5, 1.1],
    labelPos: [48, 76],
  },
  {
    id: "clay_core",
    start: 775,
    end: 965,
    tamil: "கெட்டியான களிமண் சுவர் ✓",
    sub: "Impermeable Clay Core Wall",
    accent: "#fbbf24",
    anchor: () => [0.0, 3.0, 0.9],
    labelPos: [50, 27],
  },
  {
    id: "rock_riprap",
    start: 960,
    end: 1064,
    tamil: "கருங்கல் அலைத்தடுப்பு கவசம் ✓",
    sub: "Granite Rock Riprap Armor",
    accent: "#38bdf8",
    anchor: () => [-1.9, 2.7, 0.9],
    labelPos: [48, 76],
  },
  {
    id: "sluice_wheel",
    start: 1105,
    end: 1478,
    tamil: "மதகுக் கோபுரம் & Sluice Gate",
    sub: "Handwheel + Screw-Spindle Gate",
    accent: "#ffd54f",
    anchor: () => [X_SLUICE - 0.82, 5.75, 0.2],
    labelPos: [50, 23],
  },
  {
    id: "pressure_well",
    start: 1320,
    end: 1478,
    tamil: "அழுத்தக் குறைப்புத் தொட்டி ✓",
    sub: "Pressure Dissipating Chamber",
    accent: "#4ade80",
    anchor: () => [X_SLUICE - 0.25, 1.8, 0.5],
    labelPos: [50, 81],
  },
  {
    id: "dual_canals",
    start: 1515,
    end: 1712,
    tamil: "30 கி.மீ இடது & வலது வாய்க்கால் ✓",
    sub: "Left & Right Bank Canals → Kilinochchi",
    accent: "#38bdf8",
    anchor: () => [X_CANAL, 0.8, 0.8],
    labelPos: [50, 77],
  },
  {
    id: "radial_gates",
    start: 1755,
    end: 2028,
    tamil: "14 வான் கதவுகள் (Spillway) ✓",
    sub: "Automated Radial Flood Gates",
    accent: "#4ade80",
    anchor: () => [X_SPILL, 3.2, 0.5],
    labelPos: [50, 78],
  },
];

const _cam = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 420);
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
