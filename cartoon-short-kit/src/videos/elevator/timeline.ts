// Deterministic timeline, physics state, camera choreography, and 3D callout anchors
// for the Tamil 3D Mechanical Cutaway Short: "லிஃப்ட் கயிறு அறுந்தால் கீழே விழாது!"
// Voiceover duration: 38.766s -> 1185 frames @ 30 fps (39.50s with clean ending hold).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 1185; // 39.50 s

export type V3 = [number, number, number];

// Key narrative event frames aligned directly to voice_48k.wav speech segments
export const F_HOOK_END = 90;       // 3.00s: end of "லிஃப்ட் கயிறு அறுந்தால் கீழே விழாது."
export const F_QUESTION_END = 255;  // 8.50s: end of "20 மாடி உயரத்திலிருந்து..."
export const F_REVEAL_END = 411;    // 13.70s: end of "உண்மையில் அது கீழே விழாது. காரணம்..."
export const F_SNAP1 = 446;         // 14.87s: "1" -> cable 1 snaps
export const F_SNAP2 = 465;         // 15.50s: "2" -> cable 2 snaps
export const F_SNAP3 = 487;         // 16.23s: "3" -> cable 3 snaps, freefall begins
export const F_FALL_TRACK = 500;    // 16.67s: "ஒரு லிஃப்டை சுற்றியுள்ள கயிறுகள் அறுந்தாலும்"
export const F_GOV_CUT = 584;       // 19.47s: "அதன் அதிவேகக் கட்டுப்பாட்டுக் கருவி உடனடியாகச் செயல்படும்."
export const F_GOV_LOCK = 626;      // 20.87s: centrifugal flyweights lock ratchet!
export const F_WEDGE_CUT = 690;     // 23.00s: "அடுத்ததாக, அதன் பிடிமான இயந்திரம்..."
export const F_WEDGE_CLAMP = 774;   // 25.80s: "தண்டவாளத்தை இறுக்கப் பற்றிக்கொள்ளும்."
export const F_BUF_CUT = 834;       // 27.80s: "இறுதியாக, அதிலுள்ள ஹைட்ராலிக் தாங்கி..."
export const F_BUF_TOUCH = 924;     // 30.80s: "மீதமுள்ள அதிர்வை உறிஞ்சி..."
export const F_BUF_STOP = 1002;     // 33.40s: "...பாதுகாப்பாக நிறுத்திவிடும்."
export const F_FINALE = 1026;       // 34.20s: "இப்போது நீங்கள் சுயமாகவே..."

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

// Shaft geometry constants (metres)
export const SHAFT_H = 66;          // 20 floors * 3.1m + 4m machine room deck
export const FLOOR_H = 3.0;
export const CAR_W = 2.6;
export const CAR_H = 3.0;
export const CAR_D = 2.4;
export const CAR_TOP_Y = 58.0;      // 20th floor cabin base Y
export const CAR_MID_Y = 31.0;      // mid-shaft position where wedge brake locks
export const CAR_PIT_REST_Y = 3.1;  // height just touching the hydraulic pit buffers
export const GOV_Y = 68.55;         // rooftop machine-room overspeed governor wheel center Y (clear above parapet)
export const RAIL_X = 1.48;         // left/right T-rail X offset from shaft center

export type CheckStatus = "hidden" | "pending" | "done";

export interface ElevatorState {
  shotId: number;
  carY: number;
  counterweightY: number;
  speedMs: number;          // live downward speed m/s for gauge & audio feel
  cutaway: number;          // 0 = solid cabin, 1 = translucent X-ray cutaway
  shaftCutaway: number;     // 0 = subtle building glass, 1 = full mechanical X-ray
  cablesSnapped: [number, number, number]; // 0 = taut, >0 = frames since snap
  snapSpark: number;        // 0..1 spark flash intensity at cable hitch
  govAngle: number;         // radians rotated
  flyweightOpen: number;    // 0..1 radial swing out of centrifugal weights
  govLocked: number;        // 0..1 governor locked highlight
  wedgeEngaged: number;     // 0..1 wedge clamp engagement stroke
  wedgeSparks: number;      // 0..1 braking spark shower intensity
  railHeat: number;         // 0..1 friction glow on guide rails
  bufferCompress: number;   // 0..1 hydraulic buffer compression stroke (0..1.1m)
  oilFlow: number;          // 0..1 pressurized hydraulic oil orifice jet intensity
  doorsOpen: number;        // 0..1 finale safe door opening
  dangerArrows: number;     // 0..1 red downward arrows during shot 2
  clampArrows: number;      // 0..1 inward clamp force arrows during shot 6
  safeGlow: number;         // 0..1 emerald safe-highlight glow in finale
  checklist: {
    visible: boolean;
    governor: CheckStatus;
    wedge: CheckStatus;
    buffer: CheckStatus;
  };
  countdownNum: 0 | 1 | 2 | 3;
  showHeightRuler: boolean;
  showSpeedometer: boolean;
  showFinaleBanner: boolean;
  heroCheckFlash: number;   // 0..1 green shield flash at "உண்மையில் அது கீழே விழாது"
}

export function elevatorStateAt(f: number): ElevatorState {
  let shotId = 1;
  if (f >= F_FINALE) shotId = 8;
  else if (f >= F_BUF_CUT) shotId = 7;
  else if (f >= F_WEDGE_CUT) shotId = 6;
  else if (f >= F_GOV_CUT) shotId = 5;
  else if (f >= F_FALL_TRACK) shotId = 45; // fall tracking sub-beat
  else if (f >= F_REVEAL_END) shotId = 4;
  else if (f >= F_QUESTION_END) shotId = 3;
  else if (f >= F_HOOK_END) shotId = 2;

  // Cabin vertical trajectory across all 8 narrative stages
  let carY = CAR_TOP_Y;
  let speedMs = 0;

  if (f < F_SNAP3) {
    // Gentle hover / slight tension shudder before snap
    const jitter = f >= F_REVEAL_END ? Math.sin(f * 2.1) * 0.03 * ramp(f, F_REVEAL_END, F_SNAP3) : 0;
    carY = CAR_TOP_Y + Math.sin(f * 0.05) * 0.04 + jitter;
    speedMs = 0;
  } else if (f < F_WEDGE_CUT) {
    // Accelerating free-fall from 58m down toward 36m until governor locks
    const dt = (f - F_SNAP3) / FPS; // up to ~6.7s
    const accelPhase = Math.min(dt, 4.4);
    const drop = 0.5 * 3.1 * accelPhase * accelPhase; // stylized readable gravity
    carY = Math.max(CAR_MID_Y + 4.5, CAR_TOP_Y - drop);
    // Speed builds cleanly to 14.8 m/s, holds slightly during governor cut
    speedMs = f < F_GOV_LOCK
      ? Math.min(14.8, 1.5 + dt * 3.1)
      : Math.max(11.2, 14.8 - ramp(f, F_GOV_LOCK, F_WEDGE_CUT) * 3.6);
  } else if (f < F_BUF_CUT) {
    // Shot 6: Wedge brake engages at F_WEDGE_CLAMP and brings cabin to dead stop at CAR_MID_Y
    if (f < F_WEDGE_CLAMP) {
      const u = (f - F_WEDGE_CUT) / (F_WEDGE_CLAMP - F_WEDGE_CUT);
      carY = lerp(CAR_MID_Y + 4.5, CAR_MID_Y + 0.9, u);
      speedMs = lerp(11.2, 12.6, u);
    } else {
      const u = easeOutCubic((f - F_WEDGE_CLAMP) / 36);
      carY = lerp(CAR_MID_Y + 0.9, CAR_MID_Y, u);
      speedMs = lerp(12.6, 0.0, u);
    }
  } else if (f < F_FINALE) {
    // Shot 7: Dedicated Pit Buffer demo — cabin gently settles down onto hydraulic buffers
    if (f < F_BUF_TOUCH) {
      const u = clamp((f - F_BUF_CUT) / (F_BUF_TOUCH - F_BUF_CUT));
      carY = lerp(CAR_PIT_REST_Y + 3.4, CAR_PIT_REST_Y, smooth(u));
      speedMs = lerp(3.8, 2.2, u);
    } else {
      const u = easeOutCubic((f - F_BUF_TOUCH) / (F_BUF_STOP - F_BUF_TOUCH));
      const stroke = 1.05 * u; // compresses buffer plunger by 1.05m
      carY = CAR_PIT_REST_Y - stroke;
      speedMs = lerp(2.2, 0.0, u);
    }
  } else {
    // Shot 8: Hero finale — cabin safely stabilized at 10th-floor showcase / pit-safe level with doors opening
    carY = 18.0;
    speedMs = 0;
  }

  // Counterweight moves opposite the cabin while ropes intact, drops/rests gently at bottom after snap
  const counterweightY = f < F_SNAP3
    ? 64.0 - carY + 6.0
    : lerp(12.0, 3.2, easeOutCubic((f - F_SNAP3) / 45));

  // Cutaway X-ray transparency: solid in hook/question, X-ray from reveal through buffer, semi-solid hero in finale
  const cutaway = f < F_QUESTION_END
    ? 0.12
    : f < F_FINALE
      ? lerp(0.12, 0.88, ramp(f, F_QUESTION_END, F_QUESTION_END + 28))
      : lerp(0.88, 0.28, ramp(f, F_FINALE, F_FINALE + 35));

  const shaftCutaway = clamp(ramp(f, F_HOOK_END, F_HOOK_END + 30) - ramp(f, F_FINALE + 20, F_FINALE + 65) * 0.45, 0.2, 1);

  // Hoist cables snapping sequentially on "1", "2", "3"
  const c1 = f >= F_SNAP1 ? f - F_SNAP1 : 0;
  const c2 = f >= F_SNAP2 ? f - F_SNAP2 : 0;
  const c3 = f >= F_SNAP3 ? f - F_SNAP3 : 0;
  const sparkOf = (age: number) => (age > 0 && age < 18 ? Math.pow(1 - age / 18, 1.5) : 0);
  const snapSpark = Math.max(sparkOf(c1), sparkOf(c2), sparkOf(c3) * 1.35);

  // Overspeed Governor physics: spins slowly before snap, rapidly accelerates after SNAP3, hard-locks at F_GOV_LOCK!
  let govAngle = 0;
  if (f < F_SNAP3) {
    govAngle = f * 0.03;
  } else if (f < F_GOV_LOCK) {
    const dt = f - F_SNAP3;
    govAngle = F_SNAP3 * 0.03 + dt * 0.06 + 0.0022 * dt * dt;
  } else {
    const dtLock = F_GOV_LOCK - F_SNAP3;
    const lockedAngle = F_SNAP3 * 0.03 + dtLock * 0.06 + 0.0022 * dtLock * dtLock;
    // Tiny damped mechanical recoil on ratchet lock
    const age = f - F_GOV_LOCK;
    const recoil = age < 14 ? Math.sin(age * 1.1) * Math.exp(-age * 0.25) * 0.09 : 0;
    govAngle = lockedAngle + recoil;
  }
  const flyweightOpen = f < F_SNAP3
    ? 0.04
    : f < F_GOV_LOCK
      ? lerp(0.04, 1.0, ramp(f, F_SNAP3 + 30, F_GOV_LOCK))
      : 1.0;
  const govLocked = ramp(f, F_GOV_LOCK - 2, F_GOV_LOCK + 10);

  // Wedge safety brake clamping onto steel T-rails
  const wedgeEngaged = ramp(f, F_WEDGE_CLAMP - 6, F_WEDGE_CLAMP + 14);
  const wedgeSparks = f >= F_WEDGE_CLAMP && f < F_WEDGE_CLAMP + 42
    ? Math.pow(1 - (f - F_WEDGE_CLAMP) / 42, 1.2)
    : 0;
  const railHeat = f >= F_WEDGE_CLAMP && f < F_BUF_CUT
    ? clamp(ramp(f, F_WEDGE_CLAMP, F_WEDGE_CLAMP + 12) * (1 - ramp(f, F_WEDGE_CLAMP + 38, F_BUF_CUT) * 0.5))
    : 0;

  // Hydraulic buffer pit compression & oil orifice jet flow
  const bufferCompress = f >= F_BUF_TOUCH && f < F_FINALE
    ? easeOutCubic((f - F_BUF_TOUCH) / (F_BUF_STOP - F_BUF_TOUCH))
    : f >= F_FINALE
      ? 0.35
      : 0;
  const oilFlow = f >= F_BUF_TOUCH && f < F_BUF_STOP + 15
    ? Math.sin(clamp((f - F_BUF_TOUCH) / (F_BUF_STOP - F_BUF_TOUCH)) * Math.PI)
    : 0;

  // Finale doors & safe emerald highlight
  const doorsOpen = ramp(f, F_FINALE + 35, F_FINALE + 85);
  const safeGlow = ramp(f, F_FINALE, F_FINALE + 30);

  // Visual overlays / helper arrows
  const dangerArrows = f >= F_HOOK_END + 10 && f < F_QUESTION_END
    ? ramp(f, F_HOOK_END + 10, F_HOOK_END + 25) * (1 - ramp(f, F_QUESTION_END - 12, F_QUESTION_END))
    : 0;
  const clampArrows = f >= F_WEDGE_CLAMP - 12 && f < F_BUF_CUT - 8
    ? ramp(f, F_WEDGE_CLAMP - 12, F_WEDGE_CLAMP + 2) * (1 - ramp(f, F_BUF_CUT - 18, F_BUF_CUT - 8))
    : 0;
  const heroCheckFlash = f >= F_QUESTION_END + 4 && f < F_QUESTION_END + 54
    ? ramp(f, F_QUESTION_END + 4, F_QUESTION_END + 14) * (1 - ramp(f, F_QUESTION_END + 40, F_QUESTION_END + 54))
    : 0;

  // Top-left build checklist HUD (matches reference GMG Creations style!)
  const checklistVisible = f >= F_QUESTION_END + 65; // appears cleanly on "காரணம், அதிலுள்ள பாதுகாப்பு பொறிமுறை"
  const checklist = {
    visible: checklistVisible,
    governor: (!checklistVisible ? "hidden" : f >= F_GOV_LOCK + 6 ? "done" : "pending") as CheckStatus,
    wedge: (!checklistVisible ? "hidden" : f >= F_WEDGE_CLAMP + 6 ? "done" : f >= F_GOV_LOCK + 10 ? "pending" : "hidden") as CheckStatus,
    buffer: (!checklistVisible ? "hidden" : f >= F_BUF_TOUCH + 32 ? "done" : f >= F_WEDGE_CLAMP + 12 ? "pending" : "hidden") as CheckStatus,
  };

  let countdownNum: 0 | 1 | 2 | 3 = 0;
  if (f >= F_SNAP3 - 3 && f < F_SNAP3 + 18) countdownNum = 3;
  else if (f >= F_SNAP2 - 3 && f < F_SNAP2 + 18) countdownNum = 2;
  else if (f >= F_SNAP1 - 3 && f < F_SNAP1 + 18) countdownNum = 1;

  return {
    shotId,
    carY,
    counterweightY,
    speedMs,
    cutaway,
    shaftCutaway,
    cablesSnapped: [c1, c2, c3],
    snapSpark,
    govAngle,
    flyweightOpen,
    govLocked,
    wedgeEngaged,
    wedgeSparks,
    railHeat,
    bufferCompress,
    oilFlow,
    doorsOpen,
    dangerArrows,
    clampArrows,
    safeGlow,
    checklist,
    countdownNum,
    showHeightRuler: f >= F_HOOK_END && f < F_GOV_CUT,
    showSpeedometer: f >= F_SNAP3 - 8 && f < F_FINALE,
    showFinaleBanner: f >= F_FINALE + 12,
    heroCheckFlash,
  };
}

// ---------------- Camera Choreography (cinematic-skills + claude-animated-shorts rules) ----------------
// Every hold creeps continuously (zero frozen frames), hard cuts on mechanism switches,
// and 7-frame decaying impact flip-shakes on cable snaps, governor lock, and wedge clamp.

export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_SNAP1, 0.08],
  [F_SNAP2, 0.11],
  [F_SNAP3, 0.18],
  [F_GOV_LOCK, 0.12],
  [F_WEDGE_CLAMP, 0.16],
  [F_BUF_TOUCH, 0.06],
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number, st: ElevatorState): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 40;

  if (f < F_HOOK_END) {
    // Shot 1: Hero upward glide up the 20-story sunlit cutaway shaft toward the suspended cabin at floor 20
    const u = smooth(f / F_HOOK_END);
    pos = lerpV3([5.2, 46.0, 15.5], [2.6, 59.8, 10.2], u);
    look = lerpV3([0.0, 53.0, 0.0], [0.0, 59.3, 0.0], u);
    fov = lerp(44, 39, u);
  } else if (f < F_QUESTION_END) {
    // Shot 2: Dramatic wide cutaway showing sky, 20F cabin near top, and cascading red drop arrows down the shaft
    const u = (f - F_HOOK_END) / (F_QUESTION_END - F_HOOK_END);
    if (u < 0.65) {
      const v = smooth(u / 0.65);
      pos = lerpV3([10.5, 53.0, 35.0], [8.5, 43.0, 32.0], v);
      look = lerpV3([0.0, 49.0, 0.0], [0.0, 41.0, 0.0], v);
      fov = 46;
    } else {
      const v = smooth((u - 0.65) / 0.35);
      pos = lerpV3([8.5, 43.0, 32.0], [4.5, 56.5, 13.5], v);
      look = lerpV3([0.0, 41.0, 0.0], [0.0, 32.0, 0.0], v);
      fov = lerp(46, 48, v);
    }
  } else if (f < F_REVEAL_END) {
    // Shot 3: Clean orbital X-ray reveal around the 20th-floor elevator cabin & exposed mechanical ecosystem
    const u = (f - F_QUESTION_END) / (F_REVEAL_END - F_QUESTION_END);
    const ang = lerp(-0.28, 0.28, smooth(u));
    const r = lerp(10.2, 8.4, smooth(u));
    pos = [Math.sin(ang) * r, 59.6 - u * 0.7, Math.cos(ang) * r];
    look = [0.0, 59.2, 0.0];
    fov = 38;
  } else if (f < F_FALL_TRACK) {
    // Shot 4: Close-up on the 3 braided steel hoist cables at the top of the elevator cabin ("1, 2, 3")
    const u = smooth((f - F_REVEAL_END) / (F_FALL_TRACK - F_REVEAL_END));
    pos = lerpV3([1.4, st.carY + 3.9, 5.2], [0.7, st.carY + 3.65, 3.9], u);
    look = [0.0, st.carY + 3.55, 0.0];
    fov = lerp(35, 32, u);
  } else if (f < F_GOV_CUT) {
    // Shot 4b: Dynamic downward tracking shot riding beside the accelerating free-falling cabin
    const u = smooth((f - F_FALL_TRACK) / (F_GOV_CUT - F_FALL_TRACK));
    pos = [lerp(2.2, 1.8, u), st.carY + lerp(2.2, 1.4, u), lerp(8.6, 7.6, u)];
    look = [0.0, st.carY + 1.2, 0.0];
    fov = lerp(42, 46, u);
  } else if (f < F_WEDGE_CUT) {
    // Shot 5: Unobstructed macro hero close-up on Rooftop Overspeed Governor flywheel & brass centrifugal weights!
    const u = (f - F_GOV_CUT) / (F_WEDGE_CUT - F_GOV_CUT);
    const push = smooth(u);
    pos = lerpV3([1.75, GOV_Y + 0.2, 5.4], [1.45, GOV_Y + 0.05, 4.15], push);
    look = [1.45, GOV_Y - 0.05, 0.0];
    fov = lerp(36, 33, push);
  } else if (f < F_BUF_CUT) {
    // Shot 6: Unobstructed in-shaft macro cutaway on Under-Car Wedge Safety Brake clamping the right steel T-rail!
    const u = (f - F_WEDGE_CUT) / (F_BUF_CUT - F_WEDGE_CUT);
    const push = smooth(u);
    pos = [lerp(0.25, 0.52, push), st.carY - 0.18 + lerp(0.35, 0.08, push), lerp(4.4, 3.45, push)];
    look = [RAIL_X - 0.14, st.carY - 0.34, 0.0];
    fov = lerp(36, 32, push);
  } else if (f < F_FINALE) {
    // Shot 7: Full hero cross-section of Twin Hydraulic Pit Buffers from baseplate to cabin underside!
    const u = (f - F_BUF_CUT) / (F_FINALE - F_BUF_CUT);
    const push = smooth(u);
    pos = lerpV3([1.5, 2.35, 6.9], [0.85, 1.9, 5.65], push);
    look = [0.0, 1.7, 0.0];
    fov = lerp(38, 35, push);
  } else {
    // Shot 8: Heroic sweeping pullback & gentle orbit around the safe, lit elevator cabin with doors opening!
    const u = smooth((f - F_FINALE) / (TOTAL_FRAMES - F_FINALE));
    const ang = lerp(-0.22, 0.2, u);
    const r = lerp(8.8, 12.2, u);
    pos = [Math.sin(ang) * r, lerp(19.5, 21.0, u), Math.cos(ang) * r];
    look = [0.0, 19.3, 0.0];
    fov = lerp(38, 42, u);
  }

  // Apply crisp decaying flip-shakes on physical impact beats
  let kx = 0;
  let ky = 0;
  for (const [f0, amp] of IMPACT_KICKS) {
    const age = f - f0;
    if (age >= 0 && age < 8) {
      const sign = age % 2 === 0 ? 1 : -1;
      const decay = 1 - age / 8;
      kx += sign * amp * decay * 0.7;
      ky += sign * amp * decay;
    }
  }

  return {
    pos: [pos[0] + kx, pos[1] + ky, pos[2]],
    look: [look[0] + kx * 0.4, look[1] + ky * 0.4, look[2]],
    fov,
  };
}

// ---------------- 3D Callout Labels (projected to 2D SVG leader lines) ----------------
export interface CalloutDef {
  id: string;
  start: number;
  end: number;
  tamil: string;
  sub?: string;
  accent?: string;
  /** World-space anchor point on the 3D mechanical part */
  anchor: (st: ElevatorState) => V3;
  /** Screen-space label box position (% of 1080x1920) */
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_20",
    start: 10,
    end: 84,
    tamil: "20-வது மாடி",
    sub: "200 அடி உயரம்",
    accent: "#ffd54f",
    anchor: (st) => [0.2, st.carY + 1.5, 1.2],
    labelPos: [64, 29],
  },
  {
    id: "q_drop",
    start: 102,
    end: 245,
    tamil: "கயிறு அறுந்தால்?",
    sub: "200 அடி வீழ்ச்சி",
    accent: "#ff5252",
    anchor: (st) => [0.0, st.carY - 2.0, 1.0],
    labelPos: [62, 42],
  },
  {
    id: "rev_mech",
    start: 332,
    end: 406,
    tamil: "பாதுகாப்பு பொறிமுறை",
    sub: "3-Stage Safety System",
    accent: "#4ade80",
    anchor: (st) => [0.0, st.carY + 0.2, 1.2],
    labelPos: [54, 72],
  },
  {
    id: "snap_cables",
    start: 416,
    end: 495,
    tamil: "எஃகு கயிறுகள்",
    sub: "Steel Hoist Ropes",
    accent: "#fb923c",
    anchor: (st) => [0.0, st.carY + 3.55, 0.0],
    labelPos: [66, 26],
  },
  {
    id: "gov_main",
    start: 590,
    end: 686,
    tamil: "அதிவேகக் கட்டுப்பாட்டுக் கருவி",
    sub: "Overspeed Governor",
    accent: "#ffd54f",
    anchor: () => [1.45, GOV_Y + 0.55, 0.22],
    labelPos: [50, 26],
  },
  {
    id: "gov_lock",
    start: 626,
    end: 686,
    tamil: "பூட்டு செயல்பாடு ✓",
    sub: "Centrifugal Lock",
    accent: "#4ade80",
    anchor: () => [1.95, GOV_Y - 0.15, 0.25],
    labelPos: [52, 74],
  },
  {
    id: "wedge_clamp",
    start: 700,
    end: 828,
    tamil: "பிடிமான இயந்திரம்",
    sub: "Wedge Safety Clamp",
    accent: "#ffd54f",
    anchor: (st) => [RAIL_X - 0.18, st.carY - 0.34, 0.18],
    labelPos: [44, 27],
  },
  {
    id: "guide_rail",
    start: 766,
    end: 828,
    tamil: "எஃகு தண்டவாளம்",
    sub: "Steel T-Guide Rail",
    accent: "#38bdf8",
    anchor: (st) => [RAIL_X + 0.04, st.carY - 0.95, 0.05],
    labelPos: [56, 75],
  },
  {
    id: "hyd_buffer",
    start: 842,
    end: 1018,
    tamil: "ஹைட்ராலிக் தாங்கி",
    sub: "Hydraulic Pit Buffer",
    accent: "#ffd54f",
    anchor: () => [0.68, 1.9, 0.25],
    labelPos: [52, 27],
  },
  {
    id: "oil_absorb",
    start: 928,
    end: 1018,
    tamil: "அதிர்வு உறிஞ்சல் ✓",
    sub: "Hydraulic Oil Cushion",
    accent: "#38bdf8",
    anchor: (st) => [-0.68, 1.25 - st.bufferCompress * 0.35, 0.28],
    labelPos: [48, 78],
  },
];

// Helper to project a 3D world point to 1080x1920 pixel coordinates using exact camera parameters
const _cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 500);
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
