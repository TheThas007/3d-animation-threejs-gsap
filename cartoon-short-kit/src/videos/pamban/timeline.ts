// Deterministic timeline, Scherzer rolling-lift kinematics, comedy scene states, camera choreography,
// and 3D callout anchors for the 91.5s Tamil 3D Short:
// "படார்னு கடலுக்கு நடுவுல இருக்குற பாம்பன் ரயில் பாலம் எப்படி ரெண்டா திறக்குது?"
// Synced directly to out/pamban/voice_48k.wav (duration: 91.167s -> 2745 frames @ 30 fps).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 2745; // 91.50 s

export type V3 = [number, number, number];

// Exact narrative beat frames mapped directly to voice_48k.wav speech segments
export const F_HOOK_BANG = 3;         // 0.10s: "படார்னு" -> instant 0.3s clang + leaves snap open!
export const F_HOOK_SPLIT = 80;       // 2.67s: "ரெண்டாப் பிளந்து வானத்தை நோக்கித் தூக்குதே"
export const F_HOOK_END = 212;        // 7.07s: end of "அது எப்படின்னு தெரியுமா?"

export const F_GATE_START = 215;      // 7.17s: "நம்ம வீட்டு வாசல்ல இருக்குற துருப்பிடிச்ச இரும்பு கேட்டைத் தள்ளவே..."
export const F_GATE_STRAIN = 315;     // 10.50s: "...ரெண்டு பேர் முக்கி முனகணும்."
export const F_HAND_START = 380;      // 12.67s: "ஆனா, 300 டன் எடையுள்ள பாம்பன் பாலத்தை..."
export const F_WORKERS_CRANK = 480;   // 16.00s: "...வெறும் நாலு பேர் கையால சுத்தியே தூக்கியிருக்காங்க."
export const F_LOOK_INTRO = 626;      // 20.87s: "வாங்க, இது எப்படி ஒர்க் ஆகுதுன்னு பார்ப்போம்."

export const F_PROB_START = 708;      // 23.60s: "கடலுக்கு மேல பாலத்தை ரொம்ப உயரமா கட்டுனா..."
export const F_TRAIN_STALL = 805;     // 26.83s: "...ரயில் மூச்சு வாங்கிட்டு ஏற்றத்துல ஏற முடியாது."
export const F_PROB_LOW = 880;        // 29.33s: "அதுவே தாழ்வா கட்டுனா..."
export const F_SHIP_CRASH = 954;      // 31.80s: "...வர்ற கப்பல் பாலத்தை இடிச்சுத் தள்ளிட்டுப் போயிடும்."

export const F_SPLIT_START = 1018;    // 33.93s: "அதனாலதான் பாலத்தோட நடுப் பகுதியை மட்டும்..."
export const F_SCISSOR_SNIP = 1095;   // 36.50s: "...கத்திரிக்கோல் மாதிரி ரெண்டு துண்டா வச்சிட்டாங்க."
export const F_SPLIT_OK = 1155;       // 38.50s: ✓ Dual Split Span

export const F_HINGE_START = 1180;    // 39.33s: "ஆனா, அவ்வளவு பெரிய இரும்பை சாதாரண கதவு மாதிரி தூக்குனா..."
export const F_HINGE_SNAP = 1309;     // 43.63s: "...கீல் பிஞ்சு கடலுக்குள்ள விழுந்துடும்."
export const F_SPLASH = 1335;         // 44.50s: 150-ton girder splashes into ocean!

export const F_SEESAW_START = 1372;   // 45.73s: "இங்கதான் ஒரு செம தந்திரம் பண்ணிருக்காங்க."
export const F_HEAVY_DROP = 1495;     // 49.83s: "பூங்காவுல 'சீ-சா' பலகையில ஒரு பக்கம் வெயிட்டான ஆள் உட்கார்ந்தா..."
export const F_SKINNY_FLY = 1572;     // 52.40s: "...இன்னொரு பக்கம் அசால்ட்டா மேல பறக்கும்ல?"

export const F_CW_START = 1652;       // 55.07s: "அதே மாதிரி, பாலத்தோட பின்பக்கம் ராட்சத எடையைக் கட்டி..."
export const F_CW_ZERO = 1765;        // 58.83s: "...பாலத்தோட பாரத்தை ஜீரோ ஆக்கிட்டாங்க."
export const F_CW_OK = 1825;          // 60.83s: ✓ Rear Counterweight

export const F_GEAR_START = 1844;     // 61.47s: "கூடவே அடியில வளைவான பற்சக்கரம் இருக்குறதால..."
export const F_GRANDPA_START = 1940;  // 64.67s: "...தாத்தா ஆடுற சாய்வு நாற்காலி மாதிரி..."
export const F_SALAM_OPEN = 2008;     // 66.93s: "...பின்னாடி அழகா உருண்டு, கப்பலுக்கு வழி விட்டுட்டு சலாம் போடும்."
export const F_GEAR_OK = 2065;        // 68.83s: ✓ Rolling Gear Track

export const F_CLOSE_START = 2080;    // 69.33s: "கப்பல் போனதும் மறுபடியும் மூடி..."
export const F_LOCK_SHUT = 2195;      // 73.17s: "...நடுவுல பெரிய இரும்புத் தாழ்ப்பாள் போட்டுப் பூட்டிட்டா..."
export const F_LOCK_OK = 2212;        // 73.73s: ✓ Center Shear Lock
export const F_TRAIN_GO = 2232;       // 74.40s: "...மேல ரயில் ஜம்முனு போகும்."
export const F_HERITAGE_SUN = 2368;   // 78.93s: "100 வருஷத்துக்கு முன்னாடியே கரண்ட் இல்லாம பாலத்தையே தூக்கியிருக்காங்க..."

export const F_COUCH_START = 2486;    // 82.87s: "நாம தான் இன்னைக்கும் பக்கத்துல இருக்குற டிவி ரிமோட் எடுக்கக் கூட கால் விரலை நீட்டித் தேடுறோம்!"
export const F_CTA_START = 2641;      // 88.03s: "வீடியோ பிடிச்சிருந்தா சிரிச்சிட்டே சப்ஸ்கிரைப் பண்ணி ஷேர் பண்ணுங்க!"

// 6 Non-Overlapping 3D Studio Stages along X (zero camera occlusion!)
export const X_PAMBAN = 0;    // Stage 1: Sunlit Palk Strait Ocean & 1914 Pamban Double-Leaf Bascule Bridge
export const X_GATE = 55;     // Stage 2: Funny Tamil Home Front Compound & Crooked Rusty Iron Gate
export const X_PROBLEM = 110; // Stage 3: Steep Mountain Ramp Train Slip vs Low Bridge Ship Crash
export const X_MACRO = 165;   // Stage 4: Macro Engineering Cutaway Bay (Scissors Split, Hinge Snap, Counterweight, Quadrant Gear & Grandpa Rocking Chair)
export const X_PARK = 220;    // Stage 5: Sunlit Playground Park See-Saw (Heavy vs Skinny Launch)
export const X_COUCH = 275;   // Stage 6: Cozy Living Room Couch & Bare-Toe TV Remote Stretch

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

export interface PambanState {
  shotId: number;
  activeStageX: number;
  goldenT: number; // 0 = bright coastal blue day, 1 = golden sunset

  // Stage 1: Pamban Bridge (X = 0)
  spanAngleDeg: number;     // 0 = flat closed, 81 = full Scherzer salute
  shearLockPos: number;     // 0 = unlocked/retracted, 1 = bolted tight across center seam
  mainShipZ: number;        // cargo ship Z position gliding under span
  mainTrainX: number;       // Indian Railways Express X position across bridge
  crankAngle: number;       // manual capstan crank rotation for 4 workers
  showWorkers: boolean;

  // Stage 2: Rusty Home Gate (X = 55)
  gateStrain: number;       // 0..1 pushing oscillation & sweat level
  gateOpenDeg: number;      // 0..7 degrees barely budging

  // Stage 3: Problem Bridge (X = 110)
  probMode: "steep" | "low";
  steepTrainProg: number;   // climbs up then slides back!
  probShipZ: number;        // advances & smashes low deck at F_SHIP_CRASH
  probCrash: number;        // 0..1 girder shatter & flying chunks

  // Stage 4: Macro Engineering Bay (X = 165)
  macroMode: "split" | "hinge" | "scherzer";
  scissorCut: number;       // 0..1 scissors closing & splitting center span
  hingeDrop: number;        // 0..1 hinge snapping & truss splashing into sea
  hingeStrain: number;      // 0..1 red heat glow on door hinges before snap
  cwHighlight: number;      // 0..1 amber glow on rear counterweight block
  effortTon: number;        // 300 -> 0 TON EFFORT
  macroAngleDeg: number;    // 0 -> 81 deg Scherzer rolling lift
  grandpaVisible: boolean;  // Grandpa rocking chair sync
  macroShipZ: number;       // miniature ship gliding beneath macro leaf

  // Stage 5: Park See-Saw (X = 220)
  seesawTilt: number;       // -1 (right low) -> +1 (left slammed down, right high!)
  skinnyFlyY: number;       // extra jump height when launched!

  // Stage 6: Couch TV Remote (X = 275)
  toeStretch: number;       // 0..1 comic leg/toe reach toward TV remote

  // HUD
  checklist: {
    visible: boolean;
    split: CheckStatus;
    counterweight: CheckStatus;
    gear: CheckStatus;
    lock: CheckStatus;
  };
  showHeritageBadge: boolean;
  showAngleGauge: boolean;
  showEffortBadge: boolean;
  showLockBadge: boolean;
  showFinaleBanner: boolean;
  showSubscribeCta: boolean;
}

export function pambanStateAt(f: number): PambanState {
  let shotId = 1;
  let activeStageX = X_PAMBAN;

  if (f >= F_CTA_START) {
    shotId = 9;
    activeStageX = X_PAMBAN;
  } else if (f >= F_COUCH_START) {
    shotId = 9;
    activeStageX = X_COUCH;
  } else if (f >= F_CLOSE_START) {
    shotId = 8;
    activeStageX = X_PAMBAN;
  } else if (f >= F_CW_START) {
    shotId = 7;
    activeStageX = X_MACRO;
  } else if (f >= F_SEESAW_START) {
    shotId = 6;
    activeStageX = X_PARK;
  } else if (f >= F_SPLIT_START) {
    shotId = 5;
    activeStageX = X_MACRO;
  } else if (f >= F_PROB_START) {
    shotId = 4;
    activeStageX = X_PROBLEM;
  } else if (f >= F_HAND_START) {
    shotId = 3;
    activeStageX = X_PAMBAN;
  } else if (f >= F_GATE_START) {
    shotId = 2;
    activeStageX = X_GATE;
  }

  // Golden sunset glow during 100-year heritage praise & finale CTA
  const goldenT =
    f >= F_HERITAGE_SUN && f < F_COUCH_START
      ? ramp(f, F_HERITAGE_SUN, F_HERITAGE_SUN + 35)
      : f >= F_CTA_START
        ? 1.0
        : 0.0;

  // Stage 1: Main Pamban Bridge Kinematics
  let spanAngleDeg = 0;
  let shearLockPos = 1;
  let mainShipZ = 16;
  let mainTrainX = -26;
  let crankAngle = 0;
  const showWorkers = f >= F_HAND_START && f < F_PROB_START;

  if (f < F_HOOK_END) {
    // 0.3s Hook: Snaps open FAST on "படார்னு" (f3)!
    spanAngleDeg = lerp(6, 78, easeOutBack((f - F_HOOK_BANG) / 36)) + Math.sin(f * 0.06) * 0.6;
    shearLockPos = 0;
    mainShipZ = lerp(13.5, 1.5, ramp(f, 20, F_HOOK_END));
    mainTrainX = -15.2; // train waits on left approach pier!
  } else if (f >= F_HAND_START && f < F_PROB_START) {
    // 1914 4 workers hand-crank the 300-ton span upward smoothly!
    const liftT = ramp(f, F_WORKERS_CRANK - 12, F_LOOK_INTRO + 36);
    spanAngleDeg = lerp(12, 76, liftT);
    shearLockPos = 0;
    crankAngle = (f - F_HAND_START) * 0.16;
    mainShipZ = lerp(14.5, 2.0, ramp(f, F_WORKERS_CRANK, F_PROB_START));
    mainTrainX = -16.5;
  } else if (f >= F_CLOSE_START && f < F_COUCH_START) {
    // Shot 8: Ship clears -> leaves descend cleanly -> Center Shear Lock slams shut -> Indian Express zooms across!
    const closeT = ramp(f, F_CLOSE_START + 4, F_LOCK_SHUT - 16);
    spanAngleDeg = lerp(78, 0, closeT);
    shearLockPos = ramp(f, F_LOCK_SHUT - 12, F_LOCK_SHUT + 10);
    mainShipZ = lerp(-3.5, -26.0, ramp(f, F_CLOSE_START, F_LOCK_SHUT));
    const trainGo = ramp(f, F_TRAIN_GO - 18, F_COUCH_START - 6);
    mainTrainX = lerp(-5.5, 16.5, trainGo);
  } else if (f >= F_CTA_START) {
    // Finale golden triumph: train glides across Pamban bridge!
    spanAngleDeg = 0;
    shearLockPos = 1;
    mainShipZ = 18;
    mainTrainX = lerp(-9.5, 11.5, ramp(f, F_CTA_START, TOTAL_FRAMES));
  }

  // Stage 2: Home Rusty Gate (f215..f379)
  const gateStrain = f >= F_GATE_START && f < F_HAND_START ? 0.55 + 0.45 * Math.sin((f - F_GATE_START) * 0.42) : 0;
  const gateOpenDeg = f >= F_GATE_START && f < F_HAND_START
    ? 4.0 + Math.sin((f - F_GATE_START) * 0.55) * 2.5 + ramp(f, F_GATE_STRAIN, F_HAND_START) * 2.5
    : 0;

  // Stage 3: Problem Bridge (f708..f1017)
  const probMode: "steep" | "low" = f < F_PROB_LOW ? "steep" : "low";
  let steepTrainProg = 0;
  if (f >= F_PROB_START && f < F_PROB_LOW) {
    // Climbs halfway up steep ramp (0 -> 0.58) then slips backwards!
    const up = ramp(f, F_PROB_START + 8, F_TRAIN_STALL + 18);
    const slip = ramp(f, F_TRAIN_STALL + 22, F_PROB_LOW - 6);
    steepTrainProg = up * 0.62 - slip * 0.55;
  }
  const probShipZ = f >= F_PROB_LOW && f < F_SPLIT_START ? lerp(12.5, -3.5, clamp((f - F_PROB_LOW) / (F_SPLIT_START - F_PROB_LOW))) : 12.5;
  const probCrash = f >= F_SHIP_CRASH && f < F_SPLIT_START ? ramp(f, F_SHIP_CRASH, F_SHIP_CRASH + 26) : 0;

  // Stage 4: Macro Engineering Bay (Scissors Split, Door Hinge Fail, Scherzer Counterweight & Rolling Quadrant)
  const macroMode: "split" | "hinge" | "scherzer" =
    f < F_HINGE_START ? "split" : f < F_SEESAW_START ? "hinge" : "scherzer";
  const scissorCut = f >= F_SPLIT_START && f < F_HINGE_START ? ramp(f, F_SCISSOR_SNIP - 14, F_SCISSOR_SNIP + 26) : 1;
  const hingeStrain = f >= F_HINGE_START && f < F_HINGE_SNAP ? ramp(f, F_HINGE_START + 18, F_HINGE_SNAP - 2) : 0;
  const hingeDrop = f >= F_HINGE_SNAP && f < F_SEESAW_START ? ramp(f, F_HINGE_SNAP, F_SPLASH + 26) : 0;

  const cwHighlight = f >= F_CW_START && f < F_GEAR_START ? ramp(f, F_CW_START + 16, F_CW_START + 55) : 0.4;
  const effortTon = f < F_CW_START ? 300 : Math.round(lerp(300, 0, ramp(f, F_CW_START + 25, F_CW_ZERO + 25)));
  const macroAngleDeg =
    f >= F_GEAR_START && f < F_CLOSE_START
      ? lerp(0, 81, ramp(f, F_GEAR_START + 14, F_SALAM_OPEN + 36))
      : 0;
  const grandpaVisible = f >= F_GRANDPA_START - 12 && f < F_CLOSE_START;
  const macroShipZ = f >= F_SALAM_OPEN - 10 && f < F_CLOSE_START ? lerp(10.5, -4.5, ramp(f, F_SALAM_OPEN - 8, F_CLOSE_START - 4)) : 12;

  // Stage 5: Park See-Saw (f1372..f1651)
  let seesawTilt = -0.7; // starts tilted down on right (skinny waiting)
  let skinnyFlyY = 0;
  if (f >= F_SEESAW_START && f < F_CW_START) {
    const slam = easeOutBack((f - (F_HEAVY_DROP + 8)) / 24);
    seesawTilt = lerp(-0.7, 1.0, slam);
    const launch = ramp(f, F_SKINNY_FLY - 8, F_SKINNY_FLY + 28);
    skinnyFlyY = Math.sin(launch * Math.PI) * 2.25 + launch * 0.9;
  }

  // Stage 6: Couch TV Remote Toe-Stretch (f2486..f2640)
  const toeStretch =
    f >= F_COUCH_START && f < F_CTA_START
      ? ramp(f, F_COUCH_START + 12, F_COUCH_START + 65)
      : 0;

  // Progressive 4-Step Engineering Checklist
  const clVis = f >= F_LOOK_INTRO + 10 && f < F_COUCH_START;
  const checklist = {
    visible: clVis,
    split: (!clVis ? "hidden" : f >= F_SPLIT_OK ? "done" : f >= F_SPLIT_START ? "pending" : "hidden") as CheckStatus,
    counterweight: (!clVis ? "hidden" : f >= F_CW_OK ? "done" : f >= F_CW_START ? "pending" : "hidden") as CheckStatus,
    gear: (!clVis ? "hidden" : f >= F_GEAR_OK ? "done" : f >= F_GEAR_START ? "pending" : "hidden") as CheckStatus,
    lock: (!clVis ? "hidden" : f >= F_LOCK_OK ? "done" : f >= F_CLOSE_START ? "pending" : "hidden") as CheckStatus,
  };

  const showHeritageBadge = (f >= F_HAND_START + 8 && f < F_LOOK_INTRO) || (f >= F_HERITAGE_SUN && f < F_COUCH_START);
  const showAngleGauge = f < F_HOOK_END || (f >= F_WORKERS_CRANK && f < F_PROB_START) || (f >= F_GEAR_START + 10 && f < F_LOCK_SHUT);
  const showEffortBadge = f >= F_CW_START + 25 && f < F_GEAR_START + 20;
  const showLockBadge = f >= F_LOCK_SHUT && f < F_TRAIN_GO + 45;
  const showFinaleBanner = f >= F_CTA_START - 6;
  const showSubscribeCta = f >= F_CTA_START + 8;

  return {
    shotId,
    activeStageX,
    goldenT,
    spanAngleDeg,
    shearLockPos,
    mainShipZ,
    mainTrainX,
    crankAngle,
    showWorkers,
    gateStrain,
    gateOpenDeg,
    probMode,
    steepTrainProg,
    probShipZ,
    probCrash,
    macroMode,
    scissorCut,
    hingeDrop,
    hingeStrain,
    cwHighlight,
    effortTon,
    macroAngleDeg,
    grandpaVisible,
    macroShipZ,
    seesawTilt,
    skinnyFlyY,
    toeStretch,
    checklist,
    showHeritageBadge,
    showAngleGauge,
    showEffortBadge,
    showLockBadge,
    showFinaleBanner,
    showSubscribeCta,
  };
}

// ---------------- Camera Choreography (9:16 portrait-safe framing across all 6 stages!) ----------------
export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_HOOK_BANG, 0.22],   // 0.3s Instant CLANG hook!
  [F_SHIP_CRASH, 0.24],  // Low bridge ship smash!
  [F_HINGE_SNAP, 0.20],  // Door hinge snap!
  [F_LOCK_SHUT, 0.12],   // Heavy steel Center Shear Lock!
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 42;

  if (f < F_GATE_START) {
    // Shot 1 (0.3s Hook): Close snap on center seam -> fast pull-back by f75 to show BOTH towering 78° crimson leaves + ship!
    const u = ramp(f, 0, 95);
    const drift = (f / F_GATE_START) * 1.4;
    pos = lerpV3([0.4, 3.8, 10.5], [drift - 0.6, 6.2, 26.0], u);
    look = lerpV3([0.0, 3.6, 0.0], [0.0, 4.9, 0.0], u);
    fov = lerp(45, 48, u);
  } else if (f < F_HAND_START) {
    // Shot 2 (Comedy 1): Sunny home front gate framing BOTH sweating cartoon pushers + full rusty gate!
    const u = smooth((f - F_GATE_START) / (F_HAND_START - F_GATE_START));
    pos = lerpV3([X_GATE - 0.15, 2.25, 10.2], [X_GATE - 0.3, 2.1, 9.4], u);
    look = lerpV3([X_GATE - 0.2, 1.45, 0.0], [X_GATE - 0.25, 1.4, 0.0], u);
    fov = lerp(44, 43, u);
  } else if (f < F_PROB_START) {
    // Shot 3 (1914 Hand-Cranked Workers): Frame ALL 4 workers + 2 gold capstan wheels cleanly -> pull back to grand lift!
    if (f < F_LOOK_INTRO) {
      const u = smooth((f - F_HAND_START) / (F_LOOK_INTRO - F_HAND_START));
      pos = lerpV3([-5.0, 4.4, 11.0], [-4.4, 4.8, 12.2], u);
      look = lerpV3([-4.8, 3.9, 0.8], [-3.2, 4.4, 0.4], u);
      fov = 43;
    } else {
      const u = smooth((f - F_LOOK_INTRO) / (F_PROB_START - F_LOOK_INTRO));
      pos = lerpV3([-4.4, 4.8, 12.2], [0.0, 6.4, 20.2], u);
      look = lerpV3([-3.2, 4.4, 0.4], [0.0, 4.8, 0.0], u);
      fov = 46;
    }
  } else if (f < F_SPLIT_START) {
    // Shot 4 (Problem Stage): Steep mountain rail slip -> flat low deck ship smash!
    if (f < F_PROB_LOW) {
      const u = smooth((f - F_PROB_START) / (F_PROB_LOW - F_PROB_START));
      pos = lerpV3([X_PROBLEM - 1.2, 5.6, 19.0], [X_PROBLEM - 2.2, 5.4, 17.5], u);
      look = [X_PROBLEM - 1.4, 3.6, 0.0];
      fov = 46;
    } else {
      const u = smooth((f - F_PROB_LOW) / (F_SPLIT_START - F_PROB_LOW));
      pos = lerpV3([X_PROBLEM + 3.8, 4.2, 12.8], [X_PROBLEM + 1.5, 3.6, 11.4], u);
      look = [X_PROBLEM, 1.8, 0.0];
      fov = 42;
    }
  } else if (f < F_SEESAW_START) {
    // Shot 5 (Macro Bay): Scissors split center -> red household door hinge snapping & splashing into water!
    if (f < F_HINGE_START) {
      const u = smooth((f - F_SPLIT_START) / (F_HINGE_START - F_SPLIT_START));
      pos = lerpV3([X_MACRO, 4.5, 12.2], [X_MACRO, 4.0, 10.6], u);
      look = [X_MACRO, 3.2, 0.0];
      fov = 41;
    } else {
      const u = smooth((f - F_HINGE_START) / (F_SEESAW_START - F_HINGE_START));
      pos = lerpV3([X_MACRO + 1.6, 4.4, 12.6], [X_MACRO + 0.6, 3.2, 13.6], u);
      look = lerpV3([X_MACRO + 1.6, 3.1, 0.0], [X_MACRO + 1.0, 2.0, 0.0], u);
      fov = 43;
    }
  } else if (f < F_CW_START) {
    // Shot 6 (Comedy 2 - Park See-Saw): Bright green park framing BOTH heavy drop left & skinny sky-launch right!
    const u = smooth((f - F_SEESAW_START) / (F_CW_START - F_SEESAW_START));
    pos = lerpV3([X_PARK, 3.2, 13.8], [X_PARK + 0.2, 3.7, 14.8], u);
    look = lerpV3([X_PARK, 2.0, 0.0], [X_PARK + 0.1, 2.35, 0.0], u);
    fov = lerp(44, 46, u);
  } else if (f < F_CLOSE_START) {
    // Shot 7 (Macro Scherzer Cutaway): Rear counterweight -> curved toothed quadrant -> Grandpa rocking chair sync + ship passing!
    if (f < F_GEAR_START) {
      const u = smooth((f - F_CW_START) / (F_GEAR_START - F_CW_START));
      pos = lerpV3([X_MACRO - 2.6, 4.2, 12.0], [X_MACRO - 3.6, 4.4, 10.2], u);
      look = lerpV3([X_MACRO - 1.2, 3.4, 0.0], [X_MACRO - 3.2, 3.6, 0.0], u);
      fov = 40;
    } else if (f < F_GRANDPA_START) {
      const u = smooth((f - F_GEAR_START) / (F_GRANDPA_START - F_GEAR_START));
      pos = lerpV3([X_MACRO - 2.4, 3.8, 10.6], [X_MACRO - 0.6, 4.1, 13.2], u);
      look = lerpV3([X_MACRO - 1.8, 3.0, 0.0], [X_MACRO - 0.1, 3.4, 0.0], u);
      fov = 43;
    } else {
      const u = smooth((f - F_GRANDPA_START) / (F_CLOSE_START - F_GRANDPA_START));
      pos = lerpV3([X_MACRO + 0.2, 4.5, 16.4], [X_MACRO + 0.4, 4.9, 17.4], u);
      look = [X_MACRO + 0.1, 3.7, 0.0];
      fov = 46;
    }
  } else if (f < F_COUCH_START) {
    // Shot 8 (Lock & Train + Golden Heritage): Close span descend -> Center Shear Lock zoom -> Train crossing sweep -> Golden aerial!
    if (f < F_TRAIN_GO) {
      const u = smooth((f - F_CLOSE_START) / (F_TRAIN_GO - F_CLOSE_START));
      pos = lerpV3([0.0, 6.2, 15.8], [0.0, 4.5, 8.2], u);
      look = lerpV3([0.0, 4.2, 0.0], [0.0, 3.35, 0.0], u);
      fov = lerp(43, 39, u);
    } else if (f < F_HERITAGE_SUN) {
      const u = smooth((f - F_TRAIN_GO) / (F_HERITAGE_SUN - F_TRAIN_GO));
      pos = lerpV3([-2.5, 6.0, 22.0], [3.5, 6.4, 22.5], u);
      look = lerpV3([-0.5, 3.6, 0.0], [0.5, 3.6, 0.0], u);
      fov = 46;
    } else {
      const u = smooth((f - F_HERITAGE_SUN) / (F_COUCH_START - F_HERITAGE_SUN));
      pos = lerpV3([4.5, 6.2, 17.5], [-4.5, 8.2, 18.8], u);
      look = [0.0, 3.3, 0.0];
      fov = 45;
    }
  } else if (f < F_CTA_START) {
    // Shot 9A (Comedy Finale): Cozy couch living room framing COMPLETE hero on sofa AND wiggling bare toes vs TV remote!
    const u = smooth((f - F_COUCH_START) / (F_CTA_START - F_COUCH_START));
    pos = lerpV3([X_COUCH - 0.15, 2.4, 9.2], [X_COUCH - 0.05, 2.1, 7.8], u);
    look = lerpV3([X_COUCH - 0.15, 1.25, 0.0], [X_COUCH - 0.1, 1.15, 0.0], u);
    fov = lerp(46, 44, u);
  } else {
    // Shot 9B (Golden Finale CTA): Heroic sunset sweep over the complete Pamban Sea Bridge!
    const u = smooth((f - F_CTA_START) / (TOTAL_FRAMES - F_CTA_START));
    pos = lerpV3([-4.2, 6.8, 17.0], [4.2, 7.4, 18.0], u);
    look = [0.0, 3.3, 0.0];
    fov = 44;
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

// ---------------- 3D-Projected Tamil + English Engineering & Comedy Callouts ----------------
export interface CalloutDef {
  id: string;
  start: number;
  end: number;
  tamil: string;
  sub?: string;
  accent?: string;
  anchor: (st: PambanState) => V3;
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_lift",
    start: 14,
    end: 205,
    tamil: "300 டன் பாலம்! வானத்தை நோக்கித் தூக்குது!",
    sub: "Pamban Rolling-Lift Bascule Span",
    accent: "#ffd54f",
    anchor: () => [4.8, 5.4, 0.2],
    labelPos: [50, 22],
  },
  {
    id: "gate_comedy",
    start: 228,
    end: 374,
    tamil: "துருப்பிடிச்ச கேட் — 2 பேர் முக்கி முனகணும்! 😤",
    sub: "Rusty Home Gate Struggle",
    accent: "#f97316",
    anchor: () => [X_GATE - 0.1, 1.4, 0.0],
    labelPos: [50, 23],
  },
  {
    id: "four_workers",
    start: 472,
    end: 632,
    tamil: "வெறும் 4 பேர் கையால சுத்தித் தூக்குறாங்க! 💪",
    sub: "1914 Manual Hand-Crank Capstan",
    accent: "#4ade80",
    anchor: () => [-4.8, 3.8, 1.1],
    labelPos: [50, 77],
  },
  {
    id: "prob_steep",
    start: 735,
    end: 874,
    tamil: "ரொம்ப உயரம் → ரயில் மூச்சு வாங்குது! 🚂💨",
    sub: "Steep Bridge = Train Can't Climb ✗",
    accent: "#ef4444",
    anchor: (st) => [X_PROBLEM + lerp(-7.8, -0.8, st.steepTrainProg), lerp(1.8, 6.0, st.steepTrainProg), 0.2],
    labelPos: [50, 24],
  },
  {
    id: "prob_low",
    start: 900,
    end: 1010,
    tamil: "ரொம்ப தாழ்வு → கப்பல் இடிக்கும்! 💥",
    sub: "Low Bridge = Ship Collision ✗",
    accent: "#ef4444",
    anchor: () => [X_PROBLEM, 2.2, 0.4],
    labelPos: [50, 24],
  },
  {
    id: "split_scissors",
    start: 1045,
    end: 1170,
    tamil: "கத்திரிக்கோல் மாதிரி ரெண்டு துண்டு! ✂️",
    sub: "Split Dual Bascule Leaves ✓",
    accent: "#38bdf8",
    anchor: () => [X_MACRO, 3.6, 0.4],
    labelPos: [50, 76],
  },
  {
    id: "hinge_fail",
    start: 1215,
    end: 1364,
    tamil: "சாதாரண கீல் பிஞ்சு கடல்ல விழும்! ✗",
    sub: "Ordinary Door Hinges Snap!",
    accent: "#ef4444",
    anchor: () => [X_MACRO + 1.8, 1.9, 0.3],
    labelPos: [50, 24],
  },
  {
    id: "seesaw_comedy",
    start: 1445,
    end: 1645,
    tamil: "வெயிட் இங்கே → அசால்ட்டா பறக்கும்! 😄",
    sub: "Park See-Saw Counterbalance!",
    accent: "#ffd54f",
    anchor: (st) => [X_PARK + 2.0, 2.2 + st.skinnyFlyY * 0.65, 0.2],
    labelPos: [50, 20],
  },
  {
    id: "counterweight",
    start: 1675,
    end: 1838,
    tamil: "பின்பக்க ராட்சத எடை = பாரம் 0! ✓",
    sub: "300T Rear Counterweight Balance",
    accent: "#fbbf24",
    anchor: () => [X_MACRO - 3.6, 3.7, 0.3],
    labelPos: [50, 77],
  },
  {
    id: "rocking_gear",
    start: 1875,
    end: 2070,
    tamil: "தாத்தா சாய்வு நாற்காலி = வளைவான பற்சக்கரம்! 🪑",
    sub: "Scherzer Curved Rolling Quadrant (81°)",
    accent: "#4ade80",
    anchor: () => [X_MACRO + 2.05, 4.0, 0.85],
    labelPos: [50, 81],
  },
  {
    id: "center_lock",
    start: 2145,
    end: 2236,
    tamil: "பெரிய இரும்புத் தாழ்ப்பாள் பூட்டு! 🔒✓",
    sub: "Center Steel Shear Lock Engaged",
    accent: "#4ade80",
    anchor: () => [0.0, 3.4, 0.4],
    labelPos: [50, 76],
  },
  {
    id: "train_jammunu",
    start: 2248,
    end: 2362,
    tamil: "மேல ரயில் ஜம்முனு போகுது! 🚂✓",
    sub: "Safe & Solid Express Crossing",
    accent: "#38bdf8",
    anchor: (st) => [clamp(st.mainTrainX, -7, 7), 4.0, 0.3],
    labelPos: [50, 23],
  },
  {
    id: "couch_remote",
    start: 2510,
    end: 2635,
    tamil: "டிவி ரிமோட்டுக்கு கால் விரல் நீட்டுறோம்! 😅",
    sub: "Maximum Lazy Toe Extension!",
    accent: "#ffd54f",
    anchor: () => [X_COUCH + 1.15, 0.78, 0.16],
    labelPos: [50, 21],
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
