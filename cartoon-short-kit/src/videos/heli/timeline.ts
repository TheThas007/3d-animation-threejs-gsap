// Deterministic timeline, helicopter anti-torque physics, camera choreography, and 3D callout anchors
// for the Tamil 3D Cutaway Short: "ஹெலிகாப்டர்ல சின்ன வால் ஃபேன் நின்னுட்டா என்ன ஆகும்?"
// Voiceover duration: 53.969s -> 1635 frames @ 30 fps (54.50s).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 1635; // 54.50 s

export type V3 = [number, number, number];

// Key narrative beat frames mapped directly to heli/voice_48k.wav segments
export const F_HOOK_STOP = 105;       // 3.50s: "திடீர்னு நின்னுட்டா..." -> tail rotor stops dead!
export const F_HOOK_END = 214;        // 7.13s: end of hook
export const F_INTRO_END = 352;       // 11.73s: end of "வாங்க, Zero-ல இருந்து..."
export const F_SPIN_CHAOS = 460;      // 15.33s: "நியூட்டன் மூணாம் விதிப்படி ஹெலிகாப்டர் உடம்பு எதிர் திசையில..."
export const F_BOOM_START = 603;      // 20.10s: "இதைத் தடுக்க, முதல்ல நீளமான வால் குழாயும்..."
export const F_BOOM_OK = 695;         // 23.17s: ✓ Tail Boom & Shaft
export const F_GEARBOX_OK = 758;      // 25.27s: ✓ 90° Bevel Gearbox
export const F_TAILROTOR_START = 783; // 26.10s: "அடுத்ததா, வால் நுனியில பக்கவாட்டுல காத்தைத் தள்ளுற..."
export const F_STABILIZE = 945;       // 31.50s: "இது எதிர் சுழற்சியை உடனே சமநிலைப்படுத்தி நேரா நிறுத்தும்!"
export const F_TAILROTOR_OK = 1005;   // 33.50s: ✓ Anti-Torque Tail Rotor
export const F_PITCH_START = 1074;    // 35.80s: "அப்புறம், பைலட் கால் பெடலை அழுத்துனதும்..."
export const F_PITCH_OK = 1242;       // 41.40s: ✓ Blade Pitch Control
export const F_CLUTCH_START = 1281;   // 42.70s: "கடைசியா, ஃப்ரீவீல் கிளட்ச் என்ஜின் நின்னாலும்..."
export const F_ENGINE_CUT = 1335;     // 44.50s: Inner engine shaft stops, outer rotor glides free!
export const F_CLUTCH_OK = 1415;      // 47.17s: ✓ Freewheel Clutch
export const F_FINALE = 1446;         // 48.20s: "இப்போ, நீங்க Zero-ல இருந்து ஒரு ஹெலிகாப்டரை செஞ்சுட்டீங்க!"
export const F_CTA_SHOW = 1560;       // 52.00s: "Please subscribe and share."

// Non-overlapping 3D Studio Stages along X (guarantees zero camera occlusion!)
export const X_HELI = 0;      // Main sunlit sky + valley helipad + Rescue Helicopter
export const X_TAIL = 36;     // Macro Bay A: 90° Bevel Gearbox + Tail Pitch Slider + Foot Pedals
export const X_CLUTCH = 72;   // Macro Bay B: One-Way Sprag Freewheel Autorotation Clutch

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));

export type CheckStatus = "hidden" | "pending" | "done";

export interface HeliState {
  shotId: number;
  heliY: number;            // hover altitude above helipad
  heliYaw: number;          // radians (wild counter-spin in Shot 3, locked 0 when tail rotor kicks in!)
  heliTiltZ: number;        // subtle wobble during spin-out
  yawRateDeg: number;       // live deg/s readout for Yaw Stability HUD
  mainRotorAngle: number;   // radians (clockwise top view)
  tailRotorAngle: number;   // radians
  tailRotorStopped: boolean;// true during hook "stopped" flash
  tailBoomVisible: number;  // 0..1 (hidden in Shot 3 fail, slides smoothly in at Shot 4!)
  tailRotorInstalled: number; // 0..1 (slides cleanly in at Shot 5!)
  cutaway: number;          // 0 = sleek solid red/white fuselage, 1 = transparent X-ray cutaway
  torqueArrowsRed: number;  // 0..1 Newton's 3rd law red reaction torque arrows around cabin
  thrustArrowGreen: number; // 0..1 green anti-torque tail arrow & cyan air thrust rings
  cyanThrustPower: number;  // 0..1 intensity of pulsing cyan tail-rotor air rings
  // Macro Bay A (Pitch Control + 90° Bevel Gears)
  pedalShift: number;       // -1..+1 pilot foot pedal push
  tailBladePitch: number;   // radians blade pitch twist angle
  // Macro Bay B (One-Way Freewheel Autorotation Clutch)
  engineShaftAngle: number; // stops dead at F_ENGINE_CUT!
  outerRotorAngle: number;  // keeps spinning smoothly freely!
  engineOff: boolean;
  spragDisengaged: number;  // 0..1 golden sprag rollers retracting cleanly
  // Overlays & HUD
  safeGlow: number;
  checklist: {
    visible: boolean;
    boom: CheckStatus;
    gearbox: CheckStatus;
    tailRotor: CheckStatus;
    pitch: CheckStatus;
    clutch: CheckStatus;
  };
  showYawGauge: boolean;
  showStopBadge: boolean;
  showEngineBadge: boolean;
  showFinaleBanner: boolean;
  showSubscribeCta: boolean;
}

export function heliStateAt(f: number): HeliState {
  let shotId = 1;
  if (f >= F_FINALE) shotId = 8;
  else if (f >= F_CLUTCH_START) shotId = 7;
  else if (f >= F_PITCH_START) shotId = 6;
  else if (f >= F_TAILROTOR_START) shotId = 5;
  else if (f >= F_BOOM_START) shotId = 4;
  else if (f >= F_INTRO_END) shotId = 3;
  else if (f >= F_HOOK_END) shotId = 2;

  // Main rotor spins fast & continuously clockwise throughout
  const mainRotorAngle = f * 0.42;

  // Tail rotor angle: spins in hook until F_HOOK_STOP (freezes for dramatic "stopped!" question), spins fast once installed
  let tailRotorAngle = 0;
  const tailRotorStopped = f >= F_HOOK_STOP && f < F_HOOK_END;
  if (f < F_HOOK_STOP) tailRotorAngle = f * 0.65;
  else if (f < F_HOOK_END) tailRotorAngle = F_HOOK_STOP * 0.65; // frozen dead!
  else tailRotorAngle = f * 0.65;

  // Tail boom & tail rotor visibility (removed during Shot 3 naive fail, then built step by step!)
  let tailBoomVisible = 1;
  let tailRotorInstalled = 1;
  if (f >= F_INTRO_END && f < F_BOOM_START) {
    tailBoomVisible = 1 - ramp(f, F_INTRO_END, F_INTRO_END + 16);
    tailRotorInstalled = 0;
  } else if (f >= F_BOOM_START && f < F_TAILROTOR_START) {
    tailBoomVisible = ramp(f, F_BOOM_START + 8, F_BOOM_START + 42);
    tailRotorInstalled = 0;
  } else if (f >= F_TAILROTOR_START) {
    tailBoomVisible = 1;
    tailRotorInstalled = ramp(f, F_TAILROTOR_START + 10, F_TAILROTOR_START + 42);
  }

  // Helicopter Yaw & Altitude: calm hover in hook/intro, WILD Newton's 3rd Law spin-out in Shot 3 -> arrested flat in Shot 5!
  let heliY = 4.6 + Math.sin(f * 0.07) * 0.14;
  let heliYaw = 0;
  let heliTiltZ = 0;
  let yawRateDeg = 0;

  if (f >= F_HOOK_STOP && f < F_HOOK_END) {
    // Subtle ominous start of yaw twitch when tail fan stops in hook
    const u = ramp(f, F_HOOK_STOP, F_HOOK_END);
    heliYaw = u * 0.55;
    heliTiltZ = Math.sin(f * 0.35) * 0.08 * u;
    yawRateDeg = -u * 65;
  } else if (f >= F_INTRO_END && f < F_BOOM_START) {
    // Shot 3: Uncontrolled counter-clockwise spin-out (Newton's 3rd Law!)
    const dt = (f - F_INTRO_END) / FPS;
    const rampUp = ramp(f, F_INTRO_END + 14, F_SPIN_CHAOS + 18);
    heliYaw = dt * dt * 0.45 + rampUp * dt * 2.2;
    heliTiltZ = Math.sin(f * 0.25) * 0.24 * rampUp;
    heliY = 4.6 - ramp(f, F_SPIN_CHAOS + 40, F_BOOM_START) * 1.1;
    yawRateDeg = -lerp(20, 240, rampUp);
  } else if (f >= F_TAILROTOR_START && f < F_PITCH_START) {
    // Shot 5: Rapidly decelerates residual spin down to 0°/s locked stability!
    const calm = ramp(f, F_STABILIZE - 24, F_STABILIZE + 30);
    heliYaw = lerp(1.2, 0, calm);
    heliTiltZ = lerp(0.14, 0, calm);
    yawRateDeg = -lerp(180, 0, calm);
  } else if (f >= F_FINALE) {
    // Shot 8 Finale: Rock-steady triumphant hover
    heliY = 4.8 + Math.sin(f * 0.06) * 0.12;
    heliYaw = 0;
    heliTiltZ = 0;
    yawRateDeg = 0;
  }

  // X-Ray cutaway opacity (100% solid red/white during hook, smooth X-ray dissolve in Shot 2+)
  const cutaway = f < F_HOOK_END
    ? 0.0
    : f < F_FINALE
      ? ramp(f, F_HOOK_END, F_HOOK_END + 35)
      : lerp(1.0, 0.55, ramp(f, F_FINALE, F_FINALE + 45));

  // Visual torque & thrust arrows
  const torqueArrowsRed = f >= F_INTRO_END + 16 && f < F_BOOM_START - 4
    ? ramp(f, F_INTRO_END + 16, F_INTRO_END + 36) * (1 - ramp(f, F_BOOM_START - 14, F_BOOM_START - 4))
    : 0;
  const thrustArrowGreen = f >= F_TAILROTOR_START + 25 && f < F_PITCH_START - 6
    ? ramp(f, F_TAILROTOR_START + 25, F_TAILROTOR_START + 45) * (1 - ramp(f, F_PITCH_START - 16, F_PITCH_START - 6))
    : 0;
  const cyanThrustPower = tailRotorStopped ? 0 : tailRotorInstalled * (f >= F_TAILROTOR_START || f < F_HOOK_STOP ? 1 : 0.2);

  // Macro Bay A: Pilot Foot Pedals & Tail Blade Pitch Angle (Shot 6)
  let pedalShift = 0;
  if (f >= F_PITCH_START && f < F_CLUTCH_START) {
    const p1 = ramp(f, F_PITCH_START + 20, F_PITCH_START + 75);
    const p2 = ramp(f, F_PITCH_START + 95, F_PITCH_START + 150);
    pedalShift = lerp(0, 1, p1) - lerp(0, 2, p2);
  }
  const tailBladePitch = pedalShift * 0.42; // ±24 degrees visible blade twist!

  // Macro Bay B: One-Way Freewheel Autorotation Clutch (Shot 7)
  const engineOff = f >= F_ENGINE_CUT;
  const engineShaftAngle = f < F_ENGINE_CUT
    ? f * 0.22
    : F_ENGINE_CUT * 0.22 + (1 - Math.exp(-(f - F_ENGINE_CUT) * 0.25)) * 0.8; // grinds to dead stop!
  const outerRotorAngle = f * 0.22; // outer hub glides smoothly right on spinning!
  const spragDisengaged = ramp(f, F_ENGINE_CUT, F_ENGINE_CUT + 18);

  const safeGlow = ramp(f, F_FINALE, F_FINALE + 28);

  // Top-left 5-item progressive checklist HUD
  const clVis = f >= F_INTRO_END - 16;
  const checklist = {
    visible: clVis,
    boom: (!clVis ? "hidden" : f >= F_BOOM_OK ? "done" : f >= F_BOOM_START ? "pending" : "hidden") as CheckStatus,
    gearbox: (!clVis ? "hidden" : f >= F_GEARBOX_OK ? "done" : f >= F_BOOM_OK - 10 ? "pending" : "hidden") as CheckStatus,
    tailRotor: (!clVis ? "hidden" : f >= F_TAILROTOR_OK ? "done" : f >= F_TAILROTOR_START ? "pending" : "hidden") as CheckStatus,
    pitch: (!clVis ? "hidden" : f >= F_PITCH_OK ? "done" : f >= F_PITCH_START ? "pending" : "hidden") as CheckStatus,
    clutch: (!clVis ? "hidden" : f >= F_CLUTCH_OK ? "done" : f >= F_CLUTCH_START ? "pending" : "hidden") as CheckStatus,
  };

  return {
    shotId,
    heliY,
    heliYaw,
    heliTiltZ,
    yawRateDeg,
    mainRotorAngle,
    tailRotorAngle,
    tailRotorStopped,
    tailBoomVisible,
    tailRotorInstalled,
    cutaway,
    torqueArrowsRed,
    thrustArrowGreen,
    cyanThrustPower,
    pedalShift,
    tailBladePitch,
    engineShaftAngle,
    outerRotorAngle,
    engineOff,
    spragDisengaged,
    safeGlow,
    checklist,
    showYawGauge: (f >= F_INTRO_END + 10 && f < F_BOOM_START) || (f >= F_TAILROTOR_START && f < F_PITCH_START),
    showStopBadge: f >= F_HOOK_STOP && f < F_HOOK_END - 6,
    showEngineBadge: f >= F_ENGINE_CUT && f < F_FINALE - 6,
    showFinaleBanner: f >= F_FINALE + 12,
    showSubscribeCta: f >= F_CTA_SHOW,
  };
}

// ---------------- Camera Choreography (9:16 portrait-safe distances across all 3 stages!) ----------------
export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_HOOK_STOP, 0.08],
  [F_SPIN_CHAOS, 0.07],
  [F_ENGINE_CUT, 0.07],
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number, st: HeliState): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 42;

  if (f < F_HOOK_END) {
    // Shot 1 Hook: Hero sky glide showing full helicopter nose-to-tail -> zooming cleanly onto STOPPED Tail Rotor!
    const u = smooth(f / F_HOOK_END);
    pos = lerpV3([1.8, st.heliY + 1.4, 21.0], [4.0, st.heliY + 0.5, 9.4], u);
    look = lerpV3([1.25, st.heliY + 0.2, 0.0], [3.85, st.heliY + 0.45, 0.0], u);
    fov = lerp(44, 38, u);
  } else if (f < F_INTRO_END) {
    // Shot 2 Intro: Full 9:16 portrait establishing orbit showing entire red-and-white helicopter dissolving to X-Ray
    const u = smooth((f - F_HOOK_END) / (F_INTRO_END - F_HOOK_END));
    const ang = lerp(0.28, -0.20, u);
    const r = lerp(21.2, 19.6, u);
    pos = [1.2 + Math.sin(ang) * r, st.heliY + lerp(2.2, 1.5, u), Math.cos(ang) * r];
    look = [1.2, st.heliY + 0.2, 0.0];
    fov = 44;
  } else if (f < F_BOOM_START) {
    // Shot 3 Fail: Elevated 3/4 view showing cabin violently spinning counter-clockwise under red torque arrows!
    const u = smooth((f - F_INTRO_END) / (F_BOOM_START - F_INTRO_END));
    pos = lerpV3([0.5, st.heliY + 5.8, 13.8], [-1.2, st.heliY + 6.4, 12.6], u);
    look = [0.0, st.heliY + 0.4, 0.0];
    fov = 44;
  } else if (f < F_TAILROTOR_START) {
    // Shot 4 Tail Boom & Golden Drive Shaft: Crisp side X-ray glide tracking along the hollow boom to the 90° gearbox!
    const u = smooth((f - F_BOOM_START) / (F_TAILROTOR_START - F_BOOM_START));
    pos = lerpV3([1.8, st.heliY + 1.2, 14.8], [3.1, st.heliY + 0.85, 10.6], u);
    look = lerpV3([1.8, st.heliY + 0.45, 0.0], [3.15, st.heliY + 0.45, 0.0], u);
    fov = lerp(42, 38, u);
  } else if (f < F_PITCH_START) {
    // Shot 5 Anti-Torque Tail Rotor: Starts tight on cyan air rings at tail -> pulls wide to show full helicopter locked level!
    const u = smooth((f - F_TAILROTOR_START) / (F_PITCH_START - F_TAILROTOR_START));
    pos = lerpV3([4.6, st.heliY + 0.85, 10.2], [2.4, st.heliY + 2.8, 21.4], u);
    look = lerpV3([3.9, st.heliY + 0.45, 0.0], [1.25, st.heliY + 0.25, 0.0], u);
    fov = lerp(38, 44, u);
  } else if (f < F_CLUTCH_START) {
    // Shot 6 Macro Bay A: Complete 90° Bevel Gearbox + Brass Pitch Slider + Twisting Tail Blades + Foot Pedals (zero cropping!)
    const u = smooth((f - F_PITCH_START) / (F_CLUTCH_START - F_PITCH_START));
    pos = lerpV3([X_TAIL + 0.05, 2.35, 9.8], [X_TAIL + 0.15, 2.2, 8.9], u);
    look = [X_TAIL + 0.15, 2.0, 0.0];
    fov = lerp(42, 39, u);
  } else if (f < F_FINALE) {
    // Shot 7 Macro Bay B: Complete One-Way Sprag Freewheel Autorotation Clutch (100% ring + arrows inside 9:16 portrait!)
    const u = smooth((f - F_CLUTCH_START) / (F_FINALE - F_CLUTCH_START));
    pos = lerpV3([X_CLUTCH, 2.25, 9.2], [X_CLUTCH, 2.15, 8.3], u);
    look = [X_CLUTCH, 2.1, 0.0];
    fov = lerp(40, 38, u);
  } else {
    // Shot 8 Finale + Subscribe/Share: Sunlit heroic victory hover orbit around the complete rescue helicopter!
    const u = smooth((f - F_FINALE) / (TOTAL_FRAMES - F_FINALE));
    const ang = lerp(-0.24, 0.22, u);
    const r = lerp(20.8, 22.0, u);
    pos = [1.25 + Math.sin(ang) * r, st.heliY + lerp(2.0, 2.8, u), Math.cos(ang) * r];
    look = [1.25, st.heliY + 0.2, 0.0];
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
  anchor: (st: HeliState) => V3;
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_tail",
    start: 28,
    end: 206,
    tamil: "சின்ன வால் ஃபேன்!",
    sub: "Anti-Torque Tail Rotor",
    accent: "#ffd54f",
    anchor: (st) => [4.15, st.heliY + 0.65, 0.28],
    labelPos: [48, 25],
  },
  {
    id: "newton_fail",
    start: 385,
    end: 595,
    tamil: "நியூட்டன் எதிர்விசை! ✗",
    sub: "Cabin Spins Out of Control",
    accent: "#ef4444",
    anchor: (st) => [0.0, st.heliY + 0.4, 0.6],
    labelPos: [48, 76],
  },
  {
    id: "drive_shaft",
    start: 615,
    end: 778,
    tamil: "எஃகு டிரைவ் ஷாஃப்ட்",
    sub: "Tail Drive Shaft + 90° Gearbox",
    accent: "#ffd54f",
    anchor: (st) => [2.65, st.heliY + 0.42, 0.22],
    labelPos: [50, 27],
  },
  {
    id: "tail_thrust",
    start: 800,
    end: 1065,
    tamil: "பக்கவாட்டு காற்று தள்ளல் ✓",
    sub: "Cancels Reaction Torque",
    accent: "#38bdf8",
    anchor: (st) => [4.25, st.heliY + 0.62, 0.45],
    labelPos: [48, 76],
  },
  {
    id: "pitch_pedals",
    start: 1088,
    end: 1272,
    tamil: "கால் பெடல் & பிளேடு கோணம்",
    sub: "Tail Blade Pitch Control",
    accent: "#4ade80",
    anchor: () => [X_TAIL + 0.55, 2.25, 0.25],
    labelPos: [50, 81],
  },
  {
    id: "bevel_macro",
    start: 1110,
    end: 1272,
    tamil: "90° பெவல் கியர்பாக்ஸ்",
    sub: "90° Bevel Gear Transfer",
    accent: "#ffd54f",
    anchor: () => [X_TAIL - 0.55, 2.25, 0.22],
    labelPos: [50, 32],
  },
  {
    id: "freewheel",
    start: 1295,
    end: 1440,
    tamil: "ஃப்ரீவீல் கிளட்ச் ✓",
    sub: "Autorotation Safe Glide",
    accent: "#4ade80",
    anchor: () => [X_CLUTCH, 2.15, 0.25],
    labelPos: [50, 81],
  },
];

const _cam = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 350);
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
