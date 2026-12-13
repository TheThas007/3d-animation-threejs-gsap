// Deterministic timeline, mechanical animation state, camera choreography, and 3D callout anchors
// for the Tamil 3D Mechanical Cutaway Short: "ATM மெஷின் ரெண்டு ₹500 நோட்டு ஒட்டிட்டு வந்தா என்ன பண்ணும்?"
// Voiceover duration: 52.506s -> 1590 frames @ 30 fps (53.00s).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 1590; // 53.00 s

export type V3 = [number, number, number];

// Key narrative beat frames mapped directly to atm/voice_48k.wav segments
export const F_HOOK_END = 213;       // 7.10s: end of "...உங்களுக்கு எக்ஸ்ட்ரா பணம் கிடைக்குமா?"
export const F_INTRO_END = 352;      // 11.73s: end of "வாங்க, Zero-ல இருந்து ஒரு ATM மெஷினை நாமளே build பண்ணிப் பார்ப்போம்!"
export const F_CASSETTE_OK = 405;    // 13.50s: ✓ Cash Cassette ticks green
export const F_NAIVE_FAIL = 482;     // 16.07s: "புது நோட்டுகள் ரெண்டு சேர்ந்து வெளிய வந்துடும்."
export const F_RETARD_START = 552;   // 18.40s: "இதைத் தடுக்க, முதல்ல எதிர் திசையில சுத்துற பிரிக்கும் ரோலரை சேர்ப்போம்."
export const F_RETARD_DEMO = 688;    // 22.93s: "இது மேலே இருக்குற ஒரு நோட்டை மட்டும் தனியா தள்ளும்."
export const F_RETARD_OK = 724;      // 24.13s: ✓ Retard Roller ticks green
export const F_SENSOR_START = 785;   // 26.17s: "ஆனாலும் ரெண்டு நோட்டு ஒட்டிட்டு போனா?"
export const F_SENSOR_DETECT = 924;  // 30.80s: Ultrasonic sensor detects 0.22mm double note!
export const F_SENSOR_OK = 992;      // 33.07s: ✓ Thickness Sensor ticks green
export const F_DIVERTER_START = 1055;// 35.17s: "அடுத்ததா, டைவர்ட்டர் கேட் அந்த ரெண்டு நோட்டையும் தனியா ரிஜெக்ட் ட்ரேக்கு..."
export const F_REJECT_DROP = 1140;   // 38.00s: Double note drops into Reject Tray
export const F_REJECT_OK = 1184;     // 39.47s: ✓ Reject Tray ticks green
export const F_CLEAN_NOTE = 1212;    // 40.40s: "மறுபடியும் சரியான நோட்டை மட்டும் எடுக்கும்."
export const F_LASER_START = 1282;   // 42.73s: "கடைசியா, லேசர் கவுண்டர் துல்லியமா எண்ணி கதவைத் திறக்கும்."
export const F_LASER_COUNT1 = 1316;  // 43.87s: Note 1 crosses laser -> Count 1
export const F_LASER_COUNT2 = 1344;  // 44.80s: Note 2 crosses laser -> Count 2 + ✓ Laser Counter
export const F_SHUTTER_OPEN = 1356;  // 45.20s: Front cash shutter slides open
export const F_FINALE = 1396;        // 46.53s: "இப்போ, நீங்க Zero-ல இருந்து ஒரு ATM மெஷினை செஞ்சுட்டீங்க!"
export const F_CTA_SHOW = 1518;      // 50.60s: "Please subscribe and share."

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));

// 3D Internal Mechanical Coordinates (metres, left-to-right flow along +X, cutaway viewed from +Z)
export const X_CASSETTE = -2.35;  // Cash cassette center X
export const X_ROLLER = -1.15;    // Picker + Retard roller nip X
export const X_SENSOR = 0.05;     // Ultrasonic thickness sensor X
export const X_DIVERTER = 1.05;   // Diverter gate pivot X
export const X_REJECT = 1.65;     // Lower Reject Tray X
export const X_LASER = 2.05;      // Upper Optical Laser Counter X
export const X_SHUTTER = 2.92;    // Front ATM Cash Dispense Shutter X
export const Y_TRACK = 1.65;      // Main horizontal note transport track Y
export const Y_REJECT = 0.52;     // Lower Reject Tray Y

export type CheckStatus = "hidden" | "pending" | "done";

export interface NotePose {
  visible: boolean;
  x: number;
  y: number;
  z: number;
  rotZ: number;
  isDouble: boolean; // renders two slightly offset stuck-together ₹500 notes!
  redTint: number;   // 0..1 red reject/error highlight
}

export interface AtmState {
  shotId: number;
  cutaway: number;          // 0 = solid bank ATM exterior, 1 = full internal cutaway
  pickerAngle: number;      // radians (clockwise forward feed)
  retardInstalled: number;  // 0..1 smooth drop-in of counter-rotating retard roller
  retardAngle: number;      // radians (counter-clockwise reverse friction!)
  showRollerArrows: number; // 0..1 curved 3D arrows showing opposite rotation
  sensorPulse: number;      // 0..1 ultrasonic wave intensity
  sensorAlert: number;      // 0..1 red double-note detection alert
  thicknessMm: number;      // live readout: 0.00 / 0.11 / 0.22 mm
  diverterAngle: number;    // 0 rad = straight to dispense, -0.58 rad = route down to Reject Tray
  rejectStackCount: number; // 0..2 notes visibly sitting inside Reject Tray
  laserActive: number;      // 0..1 emerald laser beam intensity
  laserPulse: number;       // 0..1 flash when note breaks laser beam
  dispenseCount: number;    // 0, 1, or 2 counted notes
  shutterOpen: number;      // 0..1 front metal dispense shutter opening
  naiveFailFlash: number;   // 0..1 red "2 NOTES STUCK ✗" alert during Shot 3
  hookBonusBadge: number;   // 0..1 "+₹500 ???" during Shot 1 hook
  safeGlow: number;         // 0..1 emerald finale highlight
  activeNoteA: NotePose;    // primary moving banknote (single or double)
  activeNoteB: NotePose;    // secondary banknote (e.g. rejected/pushed back note or 2nd dispensed note)
  checklist: {
    visible: boolean;
    cassette: CheckStatus;
    retard: CheckStatus;
    sensor: CheckStatus;
    reject: CheckStatus;
    laser: CheckStatus;
  };
  showThicknessMeter: boolean;
  showCounterBadge: boolean;
  showFinaleBanner: boolean;
  showSubscribeCta: boolean;
}

const HIDDEN_NOTE: NotePose = { visible: false, x: X_CASSETTE, y: Y_TRACK, z: 0, rotZ: 0, isDouble: false, redTint: 0 };

export function atmStateAt(f: number): AtmState {
  let shotId = 1;
  if (f >= F_FINALE) shotId = 8;
  else if (f >= F_LASER_START) shotId = 7;
  else if (f >= F_DIVERTER_START) shotId = 6;
  else if (f >= F_SENSOR_START) shotId = 5;
  else if (f >= F_RETARD_START) shotId = 4;
  else if (f >= F_INTRO_END) shotId = 3;
  else if (f >= F_HOOK_END) shotId = 2;

  // Cutaway dissolve: solid ATM booth in hook -> crystal-clear X-ray across shots 2-7 -> clean X-ray hero in finale
  const cutaway = f < F_HOOK_END
    ? 0.0
    : f < F_FINALE
      ? ramp(f, F_HOOK_END, F_HOOK_END + 42)
      : lerp(1.0, 0.84, ramp(f, F_FINALE, F_FINALE + 45));

  // Rollers
  const pickerAngle = f * 0.14;
  const retardInstalled = ramp(f, F_RETARD_START + 18, F_RETARD_START + 55);
  const retardAngle = -f * 0.13; // counter-rotating!
  const showRollerArrows = f >= F_RETARD_START + 35 && f < F_SENSOR_START - 6
    ? ramp(f, F_RETARD_START + 35, F_RETARD_START + 52) * (1 - ramp(f, F_SENSOR_START - 18, F_SENSOR_START - 6))
    : 0;

  // Ultrasonic sensor & thickness readout
  const sensorPulse = f >= F_SENSOR_START && f < F_FINALE ? 1.0 : 0.25;
  let sensorAlert = 0;
  let thicknessMm = 0.0;
  if (f >= F_SENSOR_START && f < F_DIVERTER_START) {
    const enter = ramp(f, F_SENSOR_DETECT - 28, F_SENSOR_DETECT);
    sensorAlert = ramp(f, F_SENSOR_DETECT - 4, F_SENSOR_DETECT + 10);
    thicknessMm = lerp(0.0, 0.22, enter);
  } else if (f >= F_DIVERTER_START && f < F_CLEAN_NOTE) {
    sensorAlert = 1 - ramp(f, F_REJECT_DROP, F_REJECT_DROP + 20);
    thicknessMm = f < F_REJECT_DROP ? 0.22 : 0.0;
  } else if (f >= F_CLEAN_NOTE && f < F_LASER_START) {
    sensorAlert = 0;
    thicknessMm = lerp(0.0, 0.11, ramp(f, F_CLEAN_NOTE + 8, F_CLEAN_NOTE + 28));
  }

  // Diverter flapper gate: opens downward to route double-note to Reject Tray, then returns straight for clean note
  let diverterAngle = 0;
  if (f >= F_DIVERTER_START + 12 && f < F_CLEAN_NOTE + 10) {
    diverterAngle = -0.58 * ramp(f, F_DIVERTER_START + 12, F_DIVERTER_START + 30) * (1 - ramp(f, F_CLEAN_NOTE - 12, F_CLEAN_NOTE + 8));
  }
  const rejectStackCount = f >= F_REJECT_DROP + 24 ? 2 : 0;

  // Optical laser counter & front dispense shutter
  const laserActive = f >= F_LASER_START - 20 ? 1.0 : 0.2;
  const pulseAt = (fc: number) => {
    const d = Math.abs(f - fc);
    return d < 12 ? Math.pow(1 - d / 12, 1.8) : 0;
  };
  const laserPulse = Math.max(pulseAt(F_LASER_COUNT1), pulseAt(F_LASER_COUNT2));
  const dispenseCount = f >= F_LASER_COUNT2 ? 2 : f >= F_LASER_COUNT1 ? 1 : 0;

  // Front shutter opens in Hook (previewing stuck notes) and cleanly in Shot 7/8 (dispensing!)
  let shutterOpen = 0;
  if (f < F_HOOK_END) {
    shutterOpen = ramp(f, 20, 48) * (1 - ramp(f, F_HOOK_END - 16, F_HOOK_END));
  } else if (f >= F_SHUTTER_OPEN) {
    shutterOpen = ramp(f, F_SHUTTER_OPEN, F_SHUTTER_OPEN + 22);
  }

  // ---- Banknote Choreography (activeNoteA & activeNoteB) ----
  let activeNoteA: NotePose = { ...HIDDEN_NOTE };
  let activeNoteB: NotePose = { ...HIDDEN_NOTE };

  if (f < F_HOOK_END) {
    // Shot 1 Hook: Two stuck-together crisp ₹500 notes emerge out of the front ATM cash slot!
    const emerge = ramp(f, 34, 110);
    activeNoteA = {
      visible: true,
      x: lerp(X_SHUTTER - 0.15, X_SHUTTER + 0.56, emerge),
      y: Y_TRACK,
      z: 0,
      rotZ: 0,
      isDouble: true,
      redTint: 0,
    };
  } else if (f >= F_INTRO_END + 10 && f < F_RETARD_START) {
    // Shot 3 Naive Fail: Single rubber roller pulls TWO stuck ₹500 notes cleanly across center frame!
    const travel = ramp(f, F_INTRO_END + 35, F_NAIVE_FAIL + 48);
    activeNoteA = {
      visible: true,
      x: lerp(X_CASSETTE + 0.52, X_SENSOR - 0.12, travel),
      y: Y_TRACK,
      z: 0,
      rotZ: 0,
      isDouble: true,
      redTint: ramp(f, F_NAIVE_FAIL - 6, F_NAIVE_FAIL + 10),
    };
  } else if (f >= F_RETARD_DEMO - 16 && f < F_SENSOR_START) {
    // Shot 4 Retard Roller Demo: Top note glides cleanly forward, bottom stuck note is pushed BACK by retard roller!
    const u = ramp(f, F_RETARD_DEMO - 10, F_SENSOR_START - 12);
    activeNoteA = {
      visible: true,
      x: lerp(X_CASSETTE + 0.48, X_SENSOR + 0.4, u),
      y: Y_TRACK + 0.04,
      z: 0,
      rotZ: 0,
      isDouble: false,
      redTint: 0,
    };
    // Second stuck note advances to roller nip then gets pushed cleanly back!
    const pushBack = u < 0.42 ? lerp(X_CASSETTE + 0.48, X_ROLLER - 0.04, u / 0.42) : lerp(X_ROLLER - 0.04, X_CASSETTE + 0.35, (u - 0.42) / 0.58);
    activeNoteB = {
      visible: true,
      x: pushBack,
      y: Y_TRACK - 0.045,
      z: 0.02,
      rotZ: 0,
      isDouble: false,
      redTint: 0,
    };
  } else if (f >= F_SENSOR_START && f < F_DIVERTER_START) {
    // Shot 5 Ultrasonic Thickness Sensor: Stuck double note slides right between the transducers & triggers RED alert!
    const u = ramp(f, F_SENSOR_START + 10, F_SENSOR_DETECT + 15);
    activeNoteA = {
      visible: true,
      x: lerp(X_ROLLER + 0.1, X_SENSOR + 0.04, u),
      y: Y_TRACK,
      z: 0,
      rotZ: 0,
      isDouble: true,
      redTint: sensorAlert,
    };
  } else if (f >= F_DIVERTER_START && f < F_LASER_START) {
    // Shot 6 Diverter Gate + Reject Tray:
    // Part A: Double note routes down the angled diverter chute straight into the Reject Tray!
    const uRej = ramp(f, F_DIVERTER_START + 18, F_REJECT_DROP + 26);
    if (uRej < 1) {
      const split = clamp((uRej - 0.32) / 0.68);
      activeNoteA = {
        visible: true,
        x: lerp(X_SENSOR + 0.1, X_REJECT, uRej),
        y: lerp(Y_TRACK, Y_REJECT + 0.14, split * split),
        z: 0,
        rotZ: split > 0 && split < 0.88 ? -0.52 * Math.sin(split * Math.PI) : 0,
        isDouble: true,
        redTint: 0.85,
      };
    }
    // Part B: Fresh SINGLE clean ₹500 note passes sensor & glides along upper delivery track!
    if (f >= F_CLEAN_NOTE - 6) {
      const uOk = ramp(f, F_CLEAN_NOTE - 6, F_LASER_START - 4);
      activeNoteB = {
        visible: true,
        x: lerp(X_ROLLER + 0.15, X_LASER - 0.25, uOk),
        y: Y_TRACK,
        z: 0,
        rotZ: 0,
        isDouble: false,
        redTint: 0,
      };
    }
  } else if (f >= F_LASER_START && f < F_FINALE) {
    // Shot 7 Laser Counter & Dispense Shutter: Two crisp single ₹500 notes pass green laser -> out slot!
    const u1 = ramp(f, F_LASER_START + 6, F_FINALE - 12);
    activeNoteA = {
      visible: true,
      x: lerp(X_DIVERTER + 0.2, X_SHUTTER + 0.56, u1),
      y: Y_TRACK + 0.025,
      z: 0,
      rotZ: 0,
      isDouble: false,
      redTint: 0,
    };
    const u2 = ramp(f, F_LASER_START + 34, F_FINALE - 4);
    activeNoteB = {
      visible: u2 > 0.01,
      x: lerp(X_DIVERTER + 0.2, X_SHUTTER + 0.42, u2),
      y: Y_TRACK - 0.025,
      z: 0.015,
      rotZ: 0,
      isDouble: false,
      redTint: 0,
    };
  } else if (f >= F_FINALE) {
    // Shot 8 Finale: Clean stack of crisp ₹500 notes neatly presented at open front slot!
    activeNoteA = {
      visible: true,
      x: X_SHUTTER + 0.52,
      y: Y_TRACK + 0.02,
      z: 0,
      rotZ: 0,
      isDouble: false,
      redTint: 0,
    };
    activeNoteB = {
      visible: true,
      x: X_SHUTTER + 0.44,
      y: Y_TRACK - 0.02,
      z: 0.015,
      rotZ: 0,
      isDouble: false,
      redTint: 0,
    };
  }

  // Narrative badges & checklist HUD (exact GMG Creations style!)
  const hookBonusBadge = f >= 130 && f < F_HOOK_END - 4
    ? ramp(f, 130, 145) * (1 - ramp(f, F_HOOK_END - 16, F_HOOK_END - 4))
    : 0;
  const naiveFailFlash = f >= F_NAIVE_FAIL - 4 && f < F_RETARD_START - 6
    ? ramp(f, F_NAIVE_FAIL - 4, F_NAIVE_FAIL + 10) * (1 - ramp(f, F_RETARD_START - 18, F_RETARD_START - 6))
    : 0;
  const safeGlow = ramp(f, F_FINALE, F_FINALE + 28);

  const clVis = f >= F_INTRO_END;
  const checklist = {
    visible: clVis,
    cassette: (!clVis ? "hidden" : f >= F_CASSETTE_OK ? "done" : "pending") as CheckStatus,
    retard: (!clVis ? "hidden" : f >= F_RETARD_OK ? "done" : f >= F_RETARD_START ? "pending" : "hidden") as CheckStatus,
    sensor: (!clVis ? "hidden" : f >= F_SENSOR_OK ? "done" : f >= F_SENSOR_START ? "pending" : "hidden") as CheckStatus,
    reject: (!clVis ? "hidden" : f >= F_REJECT_OK ? "done" : f >= F_DIVERTER_START ? "pending" : "hidden") as CheckStatus,
    laser: (!clVis ? "hidden" : f >= F_LASER_COUNT2 ? "done" : f >= F_LASER_START ? "pending" : "hidden") as CheckStatus,
  };

  return {
    shotId,
    cutaway,
    pickerAngle,
    retardInstalled,
    retardAngle,
    showRollerArrows,
    sensorPulse,
    sensorAlert,
    thicknessMm,
    diverterAngle,
    rejectStackCount,
    laserActive,
    laserPulse,
    dispenseCount,
    shutterOpen,
    naiveFailFlash,
    hookBonusBadge,
    safeGlow,
    activeNoteA,
    activeNoteB,
    checklist,
    showThicknessMeter: f >= F_SENSOR_START && f < F_LASER_START,
    showCounterBadge: f >= F_LASER_START && f < F_FINALE,
    showFinaleBanner: f >= F_FINALE + 12,
    showSubscribeCta: f >= F_CTA_SHOW,
  };
}

// ---------------- Camera Choreography (all views from open +Z cutaway side, zero occlusion!) ----------------
export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_NAIVE_FAIL, 0.06],
  [F_SENSOR_DETECT, 0.07],
  [F_DIVERTER_START + 18, 0.05],
  [F_SHUTTER_OPEN, 0.04],
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 38;

  if (f < F_HOOK_END) {
    // Shot 1 Hook: Hero glide onto the ATM front touchscreen + cash dispenser slot as two stuck ₹500 notes slide out
    const u = smooth(f / F_HOOK_END);
    pos = lerpV3([6.8, 2.65, 5.8], [6.0, 2.22, 3.65], u);
    look = lerpV3([2.85, 2.25, 0.0], [3.12, 1.98, 0.0], u);
    fov = lerp(42, 36, u);
  } else if (f < F_INTRO_END) {
    // Shot 2 Intro: Sweeping side cutaway establishing shot showing the whole internal ATM architecture
    const u = smooth((f - F_HOOK_END) / (F_INTRO_END - F_HOOK_END));
    pos = lerpV3([3.8, 2.65, 8.8], [0.2, 2.25, 8.6], u);
    look = lerpV3([1.0, 1.65, 0.0], [0.2, 1.55, 0.0], u);
    fov = lerp(42, 40, u);
  } else if (f < F_RETARD_START) {
    // Shot 3 Naive Fail: Slight 15° top-down angle so ₹500 print on stuck double notes shines clearly!
    const u = smooth((f - F_INTRO_END) / (F_RETARD_START - F_INTRO_END));
    pos = lerpV3([-1.8, 2.38, 4.9], [-0.75, 2.28, 4.35], u);
    look = lerpV3([-1.55, 1.65, 0.0], [-0.75, 1.62, 0.0], u);
    fov = lerp(38, 35, u);
  } else if (f < F_SENSOR_START) {
    // Shot 4 Retard Roller: Crisp macro cutaway on counter-rotating Feed + Retard Rollers separating 1 note
    const u = smooth((f - F_RETARD_START) / (F_SENSOR_START - F_RETARD_START));
    pos = lerpV3([-1.3, 2.18, 4.2], [-1.05, 2.02, 3.45], u);
    look = [X_ROLLER + 0.05, Y_TRACK, 0.0];
    fov = lerp(35, 32, u);
  } else if (f < F_DIVERTER_START) {
    // Shot 5 Ultrasonic Thickness Sensor: Macro view with slight elevation showing ₹500 double notes + wave rings
    const u = smooth((f - F_SENSOR_START) / (F_DIVERTER_START - F_SENSOR_START));
    pos = lerpV3([-0.1, 2.18, 4.0], [0.1, 2.04, 3.25], u);
    look = [X_SENSOR, Y_TRACK + 0.02, 0.0];
    fov = lerp(35, 32, u);
  } else if (f < F_LASER_START) {
    // Shot 6 Diverter Gate + Reject Tray: Crisp view of Y-junction flapper routing stuck notes down to Reject Bin
    const u = smooth((f - F_DIVERTER_START) / (F_LASER_START - F_DIVERTER_START));
    pos = lerpV3([1.25, 1.85, 4.85], [1.45, 1.58, 4.25], u);
    look = [1.38, 1.18, 0.0];
    fov = lerp(38, 35, u);
  } else if (f < F_FINALE) {
    // Shot 7 Laser Counter & Shutter: Frames BOTH glowing emerald laser beam AND opening front dispense slot!
    const u = smooth((f - F_LASER_START) / (F_FINALE - F_LASER_START));
    pos = lerpV3([2.25, 2.25, 4.95], [2.95, 2.15, 4.75], u);
    look = lerpV3([2.35, 1.65, 0.0], [2.55, 1.65, 0.0], u);
    fov = lerp(38, 36, u);
  } else {
    // Shot 8 Finale + Subscribe/Share: Heroic wide X-ray orbit showing all 5 subsystems + dispensed ₹500 bills!
    const u = smooth((f - F_FINALE) / (TOTAL_FRAMES - F_FINALE));
    const ang = lerp(0.45, 0.28, u);
    const r = lerp(8.8, 10.6, u);
    pos = [0.75 + Math.sin(ang) * r, lerp(2.35, 2.65, u), Math.cos(ang) * r];
    look = [0.75, 1.62, 0.0];
    fov = lerp(39, 42, u);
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

// ---------------- 3D-Projected Tamil Callout Labels ----------------
export interface CalloutDef {
  id: string;
  start: number;
  end: number;
  tamil: string;
  sub?: string;
  accent?: string;
  anchor: (st: AtmState) => V3;
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_notes",
    start: 42,
    end: 198,
    tamil: "ரெண்டு ₹500 நோட்டு!",
    sub: "Stuck Double Banknotes",
    accent: "#ffd54f",
    anchor: (st) => [st.activeNoteA.x, st.activeNoteA.y + 0.06, 0.15],
    labelPos: [50, 27],
  },
  {
    id: "cassette",
    start: 360,
    end: 482,
    tamil: "பணப் பெட்டி",
    sub: "Cash Cassette + Spring",
    accent: "#ffd54f",
    anchor: () => [X_CASSETTE, Y_TRACK + 0.22, 0.2],
    labelPos: [44, 28],
  },
  {
    id: "naive_err",
    start: 482,
    end: 548,
    tamil: "2 நோட்டு சேர்ந்து வருது! ✗",
    sub: "Single Roller Fails",
    accent: "#ef4444",
    anchor: (st) => [st.activeNoteA.x, st.activeNoteA.y + 0.1, 0.15],
    labelPos: [50, 74],
  },
  {
    id: "retard_roller",
    start: 562,
    end: 778,
    tamil: "பிரிக்கும் ரோலர்",
    sub: "Counter-Rotating Retard Roller",
    accent: "#ffd54f",
    anchor: () => [X_ROLLER, Y_TRACK - 0.26, 0.2],
    labelPos: [48, 74],
  },
  {
    id: "one_note_only",
    start: 696,
    end: 778,
    tamil: "ஒரு நோட்டு மட்டும் ✓",
    sub: "Single Bill Separated",
    accent: "#4ade80",
    anchor: (st) => [st.activeNoteA.x, st.activeNoteA.y + 0.08, 0.12],
    labelPos: [56, 28],
  },
  {
    id: "ultra_sensor",
    start: 800,
    end: 1048,
    tamil: "அல்ட்ராசோனிக் சென்சார்",
    sub: "Ultrasonic Thickness Sensor",
    accent: "#38bdf8",
    anchor: () => [X_SENSOR, Y_TRACK + 0.44, 0.18],
    labelPos: [48, 27],
  },
  {
    id: "double_detect",
    start: 924,
    end: 1048,
    tamil: "தடிமன் அதிகம்! 0.22 mm",
    sub: "Double Note Detected ✗",
    accent: "#ef4444",
    anchor: () => [X_SENSOR, Y_TRACK, 0.18],
    labelPos: [48, 75],
  },
  {
    id: "diverter_gate",
    start: 1062,
    end: 1208,
    tamil: "டைவர்ட்டர் கேட்",
    sub: "Motorized Diverter Gate",
    accent: "#ffd54f",
    anchor: () => [X_DIVERTER, Y_TRACK + 0.12, 0.18],
    labelPos: [44, 28],
  },
  {
    id: "reject_tray",
    start: 1120,
    end: 1272,
    tamil: "ரிஜெக்ட் ட்ரே (Reject Tray)",
    sub: "Stuck Notes Isolated ✓",
    accent: "#fb923c",
    anchor: () => [X_REJECT, Y_REJECT + 0.1, 0.22],
    labelPos: [52, 78],
  },
  {
    id: "laser_counter",
    start: 1288,
    end: 1390,
    tamil: "லேசர் கவுண்டர் ✓",
    sub: "Optical Laser Counter",
    accent: "#4ade80",
    anchor: () => [X_LASER, Y_TRACK + 0.42, 0.15],
    labelPos: [46, 27],
  },
];

const _cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 200);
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
