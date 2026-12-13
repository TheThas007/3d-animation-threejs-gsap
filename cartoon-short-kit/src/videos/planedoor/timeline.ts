// Deterministic timeline, airplane plug-door physics, camera choreography, and 3D callout anchors
// for the 79.5s English 3D Short: "Why Not Even The Hulk Can Open an Airplane Door Mid-Flight!"
// Synced directly to out/planedoor/voice_48k.wav (duration: 79.229s -> 2385 frames @ 30 fps).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 2385; // 79.50 s

export type V3 = [number, number, number];

// Exact narrative beat frames mapped directly to voice_48k.wav speech segments
export const F_HOOK_YANK = 4;         // 0.13s: "YANK!" -> instant 0.3s handle yank + clank!
export const F_HOOK_PLANE = 165;      // 5.50s: "...at 35,000 feet."
export const F_HOOK_END = 232;        // 7.73s: end of hook

export const F_HULK_START = 242;      // 8.07s: "Relax. Even if the Hulk himself sat in row 12..."
export const F_HULK_MAX = 390;        // 13.00s: "...that door wouldn't budge a single millimeter."
export const F_HOW_WORKS = 505;       // 16.83s: "Let's see how this actually works."

export const F_CLIMB_START = 572;     // 19.07s: "First, when a plane climbs high into the sky, outside air gets freezing and thin."
export const F_SODA_START = 768;      // 25.60s: "So the cabin is pumped full of thick, cozy air, turning the plane into a giant flying soda can!"
export const F_PRESSURE_OK = 895;     // 29.83s: ✓ 1. Pressurized Cabin

export const F_SUV_START = 914;       // 30.47s: "Inside the cabin, air pushes outward... with over 12 tons of force!"
export const F_SUV_STACK = 1030;      // 34.33s: "That's like parking 6 SUVs right on top of the handle!"
export const F_BLOW_WAIT = 1142;      // 38.07s: "Wait... if 12 tons is pushing outward, shouldn't the door blow wide open?"
export const F_BEDROOM_BLOW = 1230;   // 41.00s: Bedroom hinged door snaps & blows outward!

export const F_PLUG_INTRO = 1315;     // 43.83s: "Here's the genius trick."
export const F_PLUG_START = 1405;     // 46.83s: "Airplane doors aren't hinged like your bedroom door. They're plug doors, built larger than the doorway itself..."
export const F_PLUG_OK = 1565;        // 52.17s: ✓ 2. Oversized Plug Door

export const F_TUB_START = 1578;      // 52.60s: "...shaped just like the rubber stopper in your bathtub drain!"
export const F_TUB_SEAL = 1660;       // 55.33s: Rubber stopper drops tight into drain under water pressure!

export const F_INWARD_START = 1736;   // 57.87s: "Before opening, the door actually has to pull inward first, fighting 12 tons of cabin air pressure..."
export const F_LOCK_ALT = 1975;       // 65.83s: "The higher the plane flies, the harder that air locks it shut."
export const F_SEAL_OK = 2065;        // 68.83s: ✓ 3. Inward-First Seal

export const F_SAFE_START = 2082;     // 69.40s: "So don't worry about anyone popping the door mid-flight..."
export const F_SEAT_KICK = 2175;      // 72.50s: "Worry about the guy behind you kicking your seat for 6 hours straight!"
export const F_CTA_START = 2292;      // 76.40s: "Subscribe and share if you learned something crazy!"

// 5 Non-Overlapping 3D Studio Stages along X (zero camera occlusion!)
export const X_PLANE = 0;     // Stage 1: Sleek Airliner Flying Through Clouds / Freezing 35,000 FT / Golden Sunset
export const X_CABIN = 55;    // Stage 2: Aircraft Cabin Interior (Yanker, Giant Hulk in Row 12, Seat-Kicker Comedy!)
export const X_SODA = 110;    // Stage 3: Giant Flying Soda Can Pressurized Comparison Stage
export const X_MACRO = 165;   // Stage 4: Dark Engineering Macro Bay (6 SUVs Scale, Bedroom Door Blowout, Plug Door Cross-Section)
export const X_TUB = 220;     // Stage 5: Sunny Bathroom Porcelain Bathtub + Rubber Drain Stopper Analogy

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));
export const easeOutBack = (t: number) => {
  const u = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};

export type CheckStatus = "hidden" | "pending" | "done";

export interface PlaneDoorState {
  shotId: number;
  activeStageX: number;
  altitudeFt: number;
  skyMode: "day" | "high" | "sunset";

  // Stage 2: Cabin Characters
  cabinMode: "yanker" | "hulk" | "kicker";
  doorGapMm: number;       // stays 0.0!
  kickPhase: number;       // 0..1 seat kick cycle

  // Stage 3: Flying Soda Can
  sodaShake: number;
  sodaFizz: number;

  // Stage 4: Macro Engineering Bay
  macroMode: "suv" | "bedroom" | "plug";
  suvCount: number;        // 0..6 SUVs stacking!
  bedroomFly: number;      // 0..1 bedroom door blowing off hinges!
  plugPullAttempt: number; // 0..1 inward pull fighting 12 tons outward pressure!

  // Stage 5: Bathtub Stopper
  stopperDrop: number;     // 0..1 rubber stopper wedging tight into drain!

  // HUD
  checklist: {
    visible: boolean;
    cabin: CheckStatus;
    plug: CheckStatus;
    seal: CheckStatus;
  };
  showAltGauge: boolean;
  show12TonBadge: boolean;
  showPlugLockBadge: boolean;
  showFinaleBanner: boolean;
  showSubscribeCta: boolean;
}

export function planeDoorStateAt(f: number): PlaneDoorState {
  let shotId = 1;
  let activeStageX = X_PLANE;
  let cabinMode: "yanker" | "hulk" | "kicker" = "yanker";
  let macroMode: "suv" | "bedroom" | "plug" = "suv";
  let skyMode: "day" | "high" | "sunset" = "day";

  if (f < F_HOOK_PLANE) {
    shotId = 1;
    activeStageX = X_CABIN;
    cabinMode = "yanker";
  } else if (f < F_HULK_START) {
    shotId = 1;
    activeStageX = X_PLANE;
    skyMode = "high";
  } else if (f < F_HOW_WORKS) {
    shotId = 2;
    activeStageX = X_CABIN;
    cabinMode = "hulk";
  } else if (f < F_SODA_START) {
    shotId = 3;
    activeStageX = X_PLANE;
    skyMode = "high";
  } else if (f < F_SUV_START) {
    shotId = 4;
    activeStageX = X_SODA;
  } else if (f < F_BLOW_WAIT) {
    shotId = 5;
    activeStageX = X_MACRO;
    macroMode = "suv";
  } else if (f < F_PLUG_INTRO) {
    shotId = 6;
    activeStageX = X_MACRO;
    macroMode = "bedroom";
  } else if (f < F_TUB_START) {
    shotId = 7;
    activeStageX = X_MACRO;
    macroMode = "plug";
  } else if (f < F_INWARD_START) {
    shotId = 8;
    activeStageX = X_TUB;
  } else if (f < F_SAFE_START) {
    shotId = 9;
    activeStageX = X_MACRO;
    macroMode = "plug";
  } else if (f < F_SEAT_KICK) {
    shotId = 10;
    activeStageX = X_PLANE;
    skyMode = "day";
  } else if (f < F_CTA_START) {
    shotId = 10;
    activeStageX = X_CABIN;
    cabinMode = "kicker";
  } else {
    shotId = 11;
    activeStageX = X_PLANE;
    skyMode = "sunset";
  }

  let altitudeFt = 35000;
  if (f >= F_CLIMB_START && f < F_SODA_START) {
    altitudeFt = Math.round(lerp(10000, 35000, ramp(f, F_CLIMB_START, F_SODA_START - 15)));
  } else if (f >= F_LOCK_ALT && f < F_SAFE_START) {
    altitudeFt = Math.round(lerp(18000, 41000, ramp(f, F_LOCK_ALT, F_SAFE_START - 10)));
  }

  const suvCount = f >= F_SUV_START ? clamp((f - (F_SUV_START + 2)) / 24, 0, 6) : 0;
  const bedroomFly = f >= F_BEDROOM_BLOW ? ramp(f, F_BEDROOM_BLOW, F_BEDROOM_BLOW + 42) : 0;
  const plugPullAttempt = f >= F_INWARD_START ? Math.sin(ramp(f, F_INWARD_START + 10, F_LOCK_ALT) * Math.PI * 2) * 0.5 + 0.5 : 0;
  const stopperDrop = f >= F_TUB_START ? easeOutBack((f - (F_TUB_START + 18)) / 32) : 0;
  const kickPhase = f >= F_SEAT_KICK ? ((f - F_SEAT_KICK) % 18) / 18 : 0;

  const clVis = f >= F_HOW_WORKS && f < F_SEAT_KICK;
  const checklist = {
    visible: clVis,
    cabin: (!clVis ? "hidden" : f >= F_PRESSURE_OK ? "done" : f >= F_CLIMB_START ? "pending" : "hidden") as CheckStatus,
    plug: (!clVis ? "hidden" : f >= F_PLUG_OK ? "done" : f >= F_PLUG_INTRO ? "pending" : "hidden") as CheckStatus,
    seal: (!clVis ? "hidden" : f >= F_SEAL_OK ? "done" : f >= F_INWARD_START ? "pending" : "hidden") as CheckStatus,
  };

  return {
    shotId,
    activeStageX,
    altitudeFt,
    skyMode,
    cabinMode,
    doorGapMm: 0,
    kickPhase,
    sodaShake: f >= F_SODA_START && f < F_SUV_START ? 1 : 0,
    sodaFizz: ramp(f, F_SODA_START + 15, F_PRESSURE_OK),
    macroMode,
    suvCount,
    bedroomFly,
    plugPullAttempt,
    stopperDrop,
    checklist,
    showAltGauge: (f >= F_HOOK_PLANE && f < F_HULK_START) || (f >= F_CLIMB_START && f < F_SODA_START) || (f >= F_LOCK_ALT && f < F_SAFE_START),
    show12TonBadge: (f >= F_SUV_START + 15 && f < F_BLOW_WAIT) || (f >= F_INWARD_START + 15 && f < F_SAFE_START),
    showPlugLockBadge: f >= F_LOCK_ALT && f < F_SAFE_START,
    showFinaleBanner: f >= F_CTA_START - 4,
    showSubscribeCta: f >= F_CTA_START + 8,
  };
}

// ---------------- Camera Choreography ----------------
export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_HOOK_YANK, 0.22],      // 0.13s instant handle YANK!
  [F_BEDROOM_BLOW, 0.24],   // Bedroom door blows off hinges!
  [F_SEAT_KICK + 10, 0.14], // Comic seat kick thump!
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 42;

  if (f < F_HOOK_PLANE) {
    // 0.3s Instant Hook: Panicked guy yanking cabin exit door handle!
    const u = smooth(f / F_HOOK_PLANE);
    pos = lerpV3([X_CABIN + 0.5, 2.0, 5.2], [X_CABIN - 0.1, 2.1, 7.0], u);
    look = lerpV3([X_CABIN + 0.3, 1.5, 0.0], [X_CABIN + 0.1, 1.45, 0.0], u);
    fov = lerp(42, 44, u);
  } else if (f < F_HULK_START) {
    // Plane cruising high at 35,000 ft!
    const u = smooth((f - F_HOOK_PLANE) / (F_HULK_START - F_HOOK_PLANE));
    pos = lerpV3([2.5, 4.4, 21.5], [-1.5, 5.2, 22.5], u);
    look = [0.0, 2.2, 0.0];
    fov = 47;
  } else if (f < F_HOW_WORKS) {
    // Comedy 1: Giant Green Hulk in Row 12 straining with every muscle!
    const u = smooth((f - F_HULK_START) / (F_HOW_WORKS - F_HULK_START));
    pos = lerpV3([X_CABIN - 0.1, 2.1, 7.2], [X_CABIN + 0.15, 2.0, 6.2], u);
    look = [X_CABIN + 0.2, 1.55, 0.0];
    fov = 43;
  } else if (f < F_SODA_START) {
    // Airliner climbing into freezing high-altitude sky!
    const u = smooth((f - F_HOW_WORKS) / (F_SODA_START - F_HOW_WORKS));
    pos = lerpV3([-4.0, 4.0, 21.0], [3.0, 5.2, 22.5], u);
    look = [0.0, 2.2, 0.0];
    fov = 47;
  } else if (f < F_SUV_START) {
    // Giant Flying Soda Can!
    const u = smooth((f - F_SODA_START) / (F_SUV_START - F_SODA_START));
    pos = lerpV3([X_SODA - 1.5, 3.2, 12.8], [X_SODA + 1.5, 3.6, 12.2], u);
    look = [X_SODA, 2.2, 0.0];
    fov = 45;
  } else if (f < F_BLOW_WAIT) {
    // 6 SUVs stacking onto the door handle = 12 TONS! (linear drift so zero flat holds!)
    const u = clamp((f - F_SUV_START) / (F_BLOW_WAIT - F_SUV_START));
    pos = lerpV3([X_MACRO - 0.5, 4.2, 13.0], [X_MACRO + 0.5, 5.4, 15.2], u);
    look = [X_MACRO, 3.8, 0.0];
    fov = 44;
  } else if (f < F_PLUG_INTRO) {
    // Bedroom hinged door rattles under pressure then blows off into space!
    const u = clamp((f - F_BLOW_WAIT) / (F_PLUG_INTRO - F_BLOW_WAIT));
    pos = lerpV3([X_MACRO + 2.2, 3.4, 10.6], [X_MACRO + 0.6, 4.0, 13.2], u);
    look = [X_MACRO, 2.6, 0.0];
    fov = 43;
  } else if (f < F_TUB_START) {
    // Oversized Tapered Plug Door vertical cutaway!
    const u = clamp((f - F_PLUG_INTRO) / (F_TUB_START - F_PLUG_INTRO));
    pos = lerpV3([X_MACRO - 0.4, 3.8, 12.8], [X_MACRO + 0.3, 3.5, 10.8], u);
    look = [X_MACRO, 3.2, 0.0];
    fov = 43;
  } else if (f < F_INWARD_START) {
    // Bathtub Rubber Drain Stopper Analogy!
    const u = smooth((f - F_TUB_START) / (F_INWARD_START - F_TUB_START));
    pos = lerpV3([X_TUB - 0.8, 4.6, 10.2], [X_TUB + 0.6, 3.4, 8.6], u);
    look = [X_TUB, 1.9, 0.0];
    fov = 43;
  } else if (f < F_SAFE_START) {
    // Pull Inward First fighting 12 Tons Outward Pressure!
    const u = clamp((f - F_INWARD_START) / (F_SAFE_START - F_INWARD_START));
    pos = lerpV3([X_MACRO + 0.4, 3.8, 12.2], [X_MACRO - 0.5, 3.3, 10.2], u);
    look = [X_MACRO, 3.2, 0.0];
    fov = 43;
  } else if (f < F_SEAT_KICK) {
    // Safe Plane cruising smoothly!
    const u = smooth((f - F_SAFE_START) / (F_SEAT_KICK - F_SAFE_START));
    pos = lerpV3([2.5, 4.2, 21.5], [-1.5, 4.6, 22.0], u);
    look = [0.0, 2.2, 0.0];
    fov = 46;
  } else if (f < F_CTA_START) {
    // Comedy Finale: Guy kicking your seat behind Row 12 for 6 hours!
    const u = smooth((f - F_SEAT_KICK) / (F_CTA_START - F_SEAT_KICK));
    pos = lerpV3([X_CABIN, 2.0, 6.2], [X_CABIN + 0.2, 1.85, 5.4], u);
    look = [X_CABIN, 1.35, 0.0];
    fov = 42;
  } else {
    // Golden Sunset Jet + Subscribe & Share CTA!
    const u = smooth((f - F_CTA_START) / (TOTAL_FRAMES - F_CTA_START));
    pos = lerpV3([-3.5, 4.4, 21.5], [3.5, 5.0, 22.5], u);
    look = [0.0, 2.2, 0.0];
    fov = 47;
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

// ---------------- 3D-Projected English Engineering & Comedy Callouts ----------------
export interface CalloutDef {
  id: string;
  start: number;
  end: number;
  title: string;
  sub?: string;
  accent?: string;
  anchor: (st: PlaneDoorState) => V3;
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_yank",
    start: 10,
    end: 162,
    title: "YANK!! 0.0 mm MOVEMENT!",
    sub: "Locked Tight at 35,000 Feet",
    accent: "#ffd54f",
    anchor: () => [X_CABIN + 0.85, 1.45, 0.0],
    labelPos: [50, 22],
  },
  {
    id: "hulk_fail",
    start: 270,
    end: 495,
    title: "EVEN THE HULK CAN'T BUDGE IT! 💪",
    sub: "0.0 mm Opening in Row 12",
    accent: "#4ade80",
    anchor: () => [X_CABIN + 0.85, 1.5, 0.0],
    labelPos: [50, 22],
  },
  {
    id: "soda_can",
    start: 775,
    end: 905,
    title: "GIANT FLYING SODA CAN! 🥫",
    sub: "Thick Pressurized Cabin Air Inside",
    accent: "#38bdf8",
    anchor: () => [X_SODA, 2.3, 0.8],
    labelPos: [50, 77],
  },
  {
    id: "six_suvs",
    start: 940,
    end: 1138,
    title: "12 TONS = 6 SUVs ON THE HANDLE! 🚙",
    sub: "Massive Outward Air Force",
    accent: "#fbbf24",
    anchor: () => [X_MACRO, 3.6, 0.5],
    labelPos: [50, 78],
  },
  {
    id: "bedroom_fail",
    start: 1170,
    end: 1308,
    title: "ORDINARY HINGED DOOR = BLOWN OFF! 💥",
    sub: "Why Planes Don't Use Bedroom Hinges",
    accent: "#ef4444",
    anchor: (st) => [X_MACRO + st.bedroomFly * 2.2, 2.6 + st.bedroomFly * 1.4, st.bedroomFly * 1.5],
    labelPos: [50, 23],
  },
  {
    id: "plug_door",
    start: 1420,
    end: 1572,
    title: "PLUG DOOR: WIDER THAN FRAME! ✓",
    sub: "Built Larger Than the Doorway",
    accent: "#4ade80",
    anchor: () => [X_MACRO, 3.4, 0.4],
    labelPos: [50, 77],
  },
  {
    id: "bathtub_plug",
    start: 1590,
    end: 1730,
    title: "JUST LIKE A BATHTUB STOPPER! 🛁",
    sub: "Pressure Wedges It Even Tighter",
    accent: "#38bdf8",
    anchor: () => [X_TUB, 1.6, 0.2],
    labelPos: [50, 23],
  },
  {
    id: "pull_inward",
    start: 1755,
    end: 2074,
    title: "MUST PULL INWARD FIRST! ↓ 12 TONS ↑",
    sub: "Cabin Pressure Pins It Flat Shut 🔒✓",
    accent: "#4ade80",
    anchor: () => [X_MACRO, 3.4, 0.4],
    labelPos: [50, 78],
  },
  {
    id: "seat_kicker",
    start: 2180,
    end: 2290,
    title: "6 HOURS OF THIS GUY BEHIND YOU! 😭",
    sub: "Real Airplane Threat in Row 13A",
    accent: "#f97316",
    anchor: () => [X_CABIN - 0.1, 1.35, 0.4],
    labelPos: [50, 22],
  },
];

const _cam = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 480);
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
