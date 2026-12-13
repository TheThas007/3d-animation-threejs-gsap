// Deterministic timeline, railway ballast physics, camera choreography, and 3D Tamil+English callout anchors
// for the 92.40s Tamil Realistic 3D Short: "டிரெயின் தண்டவாளத்துல ஏன் ஜல்லிக்கல் கொட்டுறாங்க?"
// Synced directly to out/railballast/voice_48k.wav (92.108s -> 2772 frames @ 30 fps = 92.40s).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 2772; // 92.40 s

export type V3 = [number, number, number];

// Exact narrative beat frames mapped 1:1 to voice_48k.wav speech segments
export const F_HOOK_IMPACT = 3;       // 0.10s: "வெயிட்!" -> instant horn + flash + cracking cement rails!
export const F_CITY_ROAD = 132;       // 4.40s: "ஊரு முழுக்க கார், பஸ் போக தார் ரோடும் சிமெண்ட் ரோடும் போடுறாங்க..."
export const F_HEAVY_TRAIN = 266;     // 8.87s: "ஆனா நாலாயிரம் டன் எடை கொண்ட ட்ரெயின் போற பாதையில மட்டும்..."
export const F_NO_MONEY = 460;        // 15.33s: "ரயில்வே கிட்ட சிமெண்ட் வாங்க காசு இல்லையா? அதான் இல்ல!"
export const F_HEAT_BUCKLE = 572;     // 19.07s: "அங்க சிமெண்ட் ரோடு போட்டா, வெயிலுக்கும் அதிர்வுக்கும் ரோடு வெடிச்சு தண்டவாளமே நெளிஞ்சு போயிடும்!"
export const F_HOW_WORKS = 746;       // 24.87s: "வாங்க! எப்படி இது ஒர்க் ஆகுதுன்னு பார்ப்போம்!"

export const F_SPEED_100 = 816;       // 27.20s: "ஒரு ட்ரெயின் நூறு கிலோமீட்டர் வேகத்துல வரும்போது..."
export const F_LOAD_SPREAD = 1034;    // 34.47s: "தண்டவாளத்துக்கு அடியில இருக்குற கான்கிரீட் கட்டைங்க அந்த பாரத்தை வாங்கி..."
export const F_CHECK1_DONE = 1242;    // 41.40s: ✓ 1. 4,000 டன் பாரம் பிரிப்பு

export const F_ROUND_INTRO = 1252;    // 41.73s: "ஆனா கவனிச்சீங்களா? அங்க கூழாங்கல் மாதிரி வழுவழுன்னு உருண்டையான கல்லைப் போடவே மாட்டாங்க!"
export const F_ICE_SKATE = 1426;      // 47.53s: "ஒருவேளை உருண்டைக் கல்லைப் போட்டா... ட்ரெயினே ஐஸ் ஸ்கேட்டிங் ஆடிடும்!"

export const F_SHARP_LOCK = 1618;     // 53.93s: "அதுக்குதான் கூர்மையான ஜல்லிக்கல்லைப் போடுறாங்க..."
export const F_SPRING_BED = 1712;     // 57.07s: "...பல்லு மாதிரி இறுக்கி லாக் ஆகி, ஒரு ஸ்பிரிங் மெத்தை மாதிரி அதிர்வைத் தாங்கிக்குது!"
export const F_CHECK2_DONE = 1875;    // 62.50s: ✓ 2. பல்லு மாதிரி கல் லாக்

export const F_MONSOON = 1888;        // 62.93s: "அதுமட்டுமில்ல! பேய் மழை பெஞ்சாலும் தண்ணி தேங்காம..."
export const F_WEED_BLOCK = 2068;     // 68.93s: "கூடவே, தண்டவாளத்துக்கு அடியில செடி கொடி முளைச்சு மண்ணை லூசாக்காமலும் இது தடுத்துடும்!"
export const F_CHECK3_DONE = 2218;    // 73.93s: ✓ 3. மழை நீர் & செடி தடுப்பு

export const F_POTHOLE_POOL = 2226;   // 74.20s: "நம்ம ஊர் தார் ரோட்டுல ஒரே ஒரு மழை பெஞ்சாலே நீச்சல் குளம் மாதிரி குழி விழுந்துடுது..."
export const F_HERO_FINALE = 2388;    // 79.60s: "ஆனா நூறு வருஷமா வெயில், மழைன்னு எல்லாத்தையும் தாங்குற ரயில்வேயோட ரகசிய ஹீரோ இந்த ஜல்லிக்கல்தான்!"
export const F_CTA_START = 2604;      // 86.80s: "வீடியோ பிடிச்சிருந்தா உடனே சப்ஸ்கிரைப் அண்ட் ஃபாலோ பண்ணிட்டு..."

// 6 Non-Overlapping Realistic 3D Studio Stages along X (zero camera occlusion)
export const X_TRAIN = 0;      // Stage 1: 4,000-Ton Realistic Indian Express Train on Crushed Granite Ballast
export const X_CEMENT = 60;    // Stage 2: Rigid Cement Track Cracking & Rail Buckling + Empty-Wallet Engineer Comedy
export const X_MACRO = 120;    // Stage 3: Dark X-Ray Engineering Cutaway (Load Distribution + Sharp Teeth Lock + Coil Springs)
export const X_SKATE = 180;    // Stage 4: Smooth Round River Pebbles Rolling + Ice-Skating Locomotive Comedy
export const X_MONSOON = 240;  // Stage 5: Heavy Monsoon Rain Drainage Through Ballast + Blocked Underground Weeds
export const X_ROAD = 300;     // Stage 6: City Tar/Cement Highway (Car & Bus -> Swimming-Pool Pothole with Rubber Ducky!)

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));

export type CheckStatus = "hidden" | "pending" | "done";

export interface RailBallastState {
  shotId: number;
  activeStageX: number;
  skyMode: "day" | "heat" | "dark" | "storm" | "sunset";

  // Stage 1: Train Corridor
  trainSpeedKmh: number;
  seismicPulse: number;

  // Stage 2: Cement Crack & Wallet Comedy
  cementMode: "hook_crack" | "no_money" | "heat_buckle";
  crackAmount: number;     // 0..1 concrete slab split & rail S-buckle
  shrugPhase: number;      // 0..1 engineer wallet shrug

  // Stage 3: X-Ray Macro Cutaway
  macroMode: "load_spread" | "spring_lock";
  loadArrowGlow: number;   // 0..1 downward force cone arrows
  springCompress: number;  // 0..1 rhythmic spring mattress compression

  // Stage 4: Round Pebbles & Ice-Skating Train
  skateActive: number;     // 0 = close-up pebbles, 1 = ice-skating locomotive swaying!
  skateSway: number;       // -1..1 comedic figure-skating sway

  // Stage 5: Monsoon Drainage & Weed Shield
  rainIntensity: number;   // 0..1 falling rain + draining cyan droplets
  weedAttempt: number;     // 0..1 underground green shoots pushing up & blocked

  // Stage 6: City Road vs Pothole Swimming Pool
  roadMode: "clean_highway" | "pothole_pool";

  // HUD state
  checklist: {
    visible: boolean;
    load: CheckStatus;
    lock: CheckStatus;
    drain: CheckStatus;
  };
  showSpeedGauge: boolean;
  show4000TonBadge: boolean;
  show100YrBadge: boolean;
  showFinaleBanner: boolean;
  showSubscribeCta: boolean;
}

export function railBallastStateAt(f: number): RailBallastState {
  let shotId = 1;
  let activeStageX = X_CEMENT;
  let skyMode: "day" | "heat" | "dark" | "storm" | "sunset" = "day";
  let cementMode: "hook_crack" | "no_money" | "heat_buckle" = "hook_crack";
  let macroMode: "load_spread" | "spring_lock" = "load_spread";
  let roadMode: "clean_highway" | "pothole_pool" = "clean_highway";

  if (f < F_CITY_ROAD) {
    shotId = 1;
    activeStageX = X_CEMENT;
    cementMode = "hook_crack";
    skyMode = "heat";
  } else if (f < F_HEAVY_TRAIN) {
    shotId = 2;
    activeStageX = X_ROAD;
    roadMode = "clean_highway";
    skyMode = "day";
  } else if (f < F_NO_MONEY) {
    shotId = 3;
    activeStageX = X_TRAIN;
    skyMode = "day";
  } else if (f < F_HEAT_BUCKLE) {
    shotId = 4;
    activeStageX = X_CEMENT;
    cementMode = "no_money";
    skyMode = "day";
  } else if (f < F_HOW_WORKS) {
    shotId = 5;
    activeStageX = X_CEMENT;
    cementMode = "heat_buckle";
    skyMode = "heat";
  } else if (f < F_SPEED_100) {
    shotId = 6;
    activeStageX = X_MACRO;
    macroMode = "load_spread";
    skyMode = "dark";
  } else if (f < F_LOAD_SPREAD) {
    shotId = 7;
    activeStageX = X_TRAIN;
    skyMode = "day";
  } else if (f < F_ROUND_INTRO) {
    shotId = 8;
    activeStageX = X_MACRO;
    macroMode = "load_spread";
    skyMode = "dark";
  } else if (f < F_SHARP_LOCK) {
    shotId = 9;
    activeStageX = X_SKATE;
    skyMode = "day";
  } else if (f < F_MONSOON) {
    shotId = 10;
    activeStageX = X_MACRO;
    macroMode = "spring_lock";
    skyMode = "dark";
  } else if (f < F_POTHOLE_POOL) {
    shotId = 11;
    activeStageX = X_MONSOON;
    skyMode = "storm";
  } else if (f < F_HERO_FINALE) {
    shotId = 12;
    activeStageX = X_ROAD;
    roadMode = "pothole_pool";
    skyMode = "day";
  } else if (f < F_CTA_START) {
    shotId = 13;
    activeStageX = X_TRAIN;
    skyMode = "sunset";
  } else {
    shotId = 14;
    activeStageX = X_TRAIN;
    skyMode = "sunset";
  }

  let crackAmount = 0;
  if (f < F_CITY_ROAD) {
    crackAmount = ramp(f, 10, 95);
  } else if (f >= F_HEAT_BUCKLE && f < F_HOW_WORKS) {
    crackAmount = ramp(f, F_HEAT_BUCKLE + 18, F_HEAT_BUCKLE + 110);
  }

  let trainSpeedKmh = 85;
  if (f >= F_SPEED_100 && f < F_LOAD_SPREAD) {
    trainSpeedKmh = Math.round(lerp(45, 105, ramp(f, F_SPEED_100, F_SPEED_100 + 80)));
  } else if (f >= F_HERO_FINALE) {
    trainSpeedKmh = 100;
  }

  const seismicPulse = f >= F_SPEED_100 && f < F_LOAD_SPREAD ? 1 : 0;
  const shrugPhase = Math.sin(f * 0.16) * 0.5 + 0.5;
  const loadArrowGlow = f >= F_LOAD_SPREAD ? ramp(f, F_LOAD_SPREAD + 12, F_LOAD_SPREAD + 55) : 0.35;
  const springCompress = f >= F_SHARP_LOCK ? Math.sin((f - F_SHARP_LOCK) * 0.22) * 0.5 + 0.5 : 0;
  const skateActive = f >= F_ICE_SKATE ? ramp(f, F_ICE_SKATE, F_ICE_SKATE + 18) : 0;
  const skateSway = f >= F_ICE_SKATE ? Math.sin((f - F_ICE_SKATE) * 0.17) : 0;
  const rainIntensity = f >= F_MONSOON && f < F_POTHOLE_POOL ? ramp(f, F_MONSOON, F_MONSOON + 20) : 0;
  const weedAttempt = f >= F_WEED_BLOCK && f < F_POTHOLE_POOL ? ramp(f, F_WEED_BLOCK + 8, F_WEED_BLOCK + 65) : 0;

  const clVis = f >= F_HOW_WORKS && f < F_POTHOLE_POOL;
  const checklist = {
    visible: clVis,
    load: (!clVis ? "hidden" : f >= F_CHECK1_DONE ? "done" : f >= F_SPEED_100 ? "pending" : "hidden") as CheckStatus,
    lock: (!clVis ? "hidden" : f >= F_CHECK2_DONE ? "done" : f >= F_ROUND_INTRO ? "pending" : "hidden") as CheckStatus,
    drain: (!clVis ? "hidden" : f >= F_CHECK3_DONE ? "done" : f >= F_MONSOON ? "pending" : "hidden") as CheckStatus,
  };

  return {
    shotId,
    activeStageX,
    skyMode,
    trainSpeedKmh,
    seismicPulse,
    cementMode,
    crackAmount,
    shrugPhase,
    macroMode,
    loadArrowGlow,
    springCompress,
    skateActive,
    skateSway,
    rainIntensity,
    weedAttempt,
    roadMode,
    checklist,
    showSpeedGauge: f >= F_SPEED_100 && f < F_LOAD_SPREAD,
    show4000TonBadge: (f >= F_HEAVY_TRAIN + 12 && f < F_NO_MONEY) || (f >= F_LOAD_SPREAD + 15 && f < F_ROUND_INTRO),
    show100YrBadge: f >= F_HERO_FINALE + 12 && f < F_CTA_START,
    showFinaleBanner: f >= F_CTA_START - 4,
    showSubscribeCta: f >= F_CTA_START + 10,
  };
}

// ---------------- Camera Choreography (Continuous drift on every shot -> zero frozen spans) ----------------
export interface CamPose {
  pos: V3;
  look: V3;
  fov: number;
}

const IMPACT_KICKS: Array<[number, number]> = [
  [F_HOOK_IMPACT, 0.24],         // 0.10s "வெயிட்!" instant hook punch
  [F_HOOK_IMPACT + 45, 0.20],    // Concrete crack snap
  [F_HEAT_BUCKLE + 50, 0.22],    // Heat + vibration slab shatter
  [F_POTHOLE_POOL + 25, 0.15],   // Pothole splash
];

const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function camAt(f: number): CamPose {
  let pos: V3;
  let look: V3;
  let fov = 43;

  if (f < F_CITY_ROAD) {
    // Shot 1 (0-4.4s): 0-3s Hook! Dramatic push-in on cracking cement road & buckling steel rails in front of locomotive!
    const u = clamp(f / F_CITY_ROAD);
    pos = lerpV3([X_CEMENT + 2.6, 3.8, 10.6], [X_CEMENT - 0.8, 2.9, 8.2], u);
    look = lerpV3([X_CEMENT, 1.0, -0.5], [X_CEMENT, 0.8, 0.4], u);
    fov = lerp(45, 42, u);
  } else if (f < F_HEAVY_TRAIN) {
    // Shot 2 (4.4-8.87s): City tar & cement highway with car & Tamil Nadu town bus!
    const u = clamp((f - F_CITY_ROAD) / (F_HEAVY_TRAIN - F_CITY_ROAD));
    pos = lerpV3([X_ROAD - 3.2, 4.2, 12.2], [X_ROAD + 2.6, 3.4, 10.4], u);
    look = lerpV3([X_ROAD - 0.5, 1.1, 0.0], [X_ROAD + 0.5, 1.1, 0.0], u);
    fov = 44;
  } else if (f < F_NO_MONEY) {
    // Shot 3 (8.87-15.33s): 4,000-Ton Indian Express Train thundering over crushed granite jallikkal!
    const u = clamp((f - F_HEAVY_TRAIN) / (F_NO_MONEY - F_HEAVY_TRAIN));
    pos = lerpV3([X_TRAIN + 5.2, 3.2, 13.5], [X_TRAIN - 3.4, 2.4, 10.8], u);
    look = lerpV3([X_TRAIN + 0.4, 1.8, 0.0], [X_TRAIN - 0.6, 1.5, 0.0], u);
    fov = 45;
  } else if (f < F_HEAT_BUCKLE) {
    // Shot 4 (15.33-19.07s): Comedy #1 - Railway Engineer shrugging with empty pockets next to Cement sacks!
    const u = clamp((f - F_NO_MONEY) / (F_HEAT_BUCKLE - F_NO_MONEY));
    pos = lerpV3([X_CEMENT - 1.2, 2.3, 7.4], [X_CEMENT + 1.0, 2.1, 6.4], u);
    look = [X_CEMENT, 1.45, 0.0];
    fov = 41;
  } else if (f < F_HOW_WORKS) {
    // Shot 5 (19.07-24.87s): Blazing Sun + Vibration violently cracking concrete slab & warping rails!
    const u = clamp((f - F_HEAT_BUCKLE) / (F_HOW_WORKS - F_HEAT_BUCKLE));
    pos = lerpV3([X_CEMENT - 2.4, 4.5, 10.8], [X_CEMENT + 2.2, 3.3, 8.6], u);
    look = [X_CEMENT, 1.0, 0.0];
    fov = 44;
  } else if (f < F_SPEED_100) {
    // Shot 6 (24.87-27.20s): "வாங்க! எப்படி இது ஒர்க் ஆகுதுன்னு பார்ப்போம்!" X-Ray Cutaway reveal!
    const u = clamp((f - F_HOW_WORKS) / (F_SPEED_100 - F_HOW_WORKS));
    pos = lerpV3([X_MACRO - 2.2, 3.6, 11.4], [X_MACRO + 0.6, 2.9, 9.6], u);
    look = [X_MACRO, 1.8, 0.0];
    fov = 43;
  } else if (f < F_LOAD_SPREAD) {
    // Shot 7 (27.20-34.47s): 100 km/h Express speeding with earth-shaking seismic shockwave rings!
    const u = clamp((f - F_SPEED_100) / (F_LOAD_SPREAD - F_SPEED_100));
    pos = lerpV3([X_TRAIN - 4.8, 2.2, 11.2], [X_TRAIN + 4.4, 3.5, 12.8], u);
    look = [X_TRAIN, 1.6, 0.0];
    fov = 46;
  } else if (f < F_ROUND_INTRO) {
    // Shot 8 (34.47-41.73s): Concrete sleepers receiving load & fanning golden force arrows across ballast stones!
    const u = clamp((f - F_LOAD_SPREAD) / (F_ROUND_INTRO - F_LOAD_SPREAD));
    pos = lerpV3([X_MACRO - 1.5, 2.8, 9.8], [X_MACRO + 1.5, 2.4, 8.6], u);
    look = [X_MACRO, 1.65, 0.0];
    fov = 42;
  } else if (f < F_ICE_SKATE) {
    // Shot 9A (41.73-47.53s): Close-up of glossy smooth round river pebbles (கூழாங்கல் ❌)
    const u = clamp((f - F_ROUND_INTRO) / (F_ICE_SKATE - F_ROUND_INTRO));
    pos = lerpV3([X_SKATE - 1.6, 2.3, 7.6], [X_SKATE + 1.4, 2.6, 8.4], u);
    look = [X_SKATE, 1.1, 0.0];
    fov = 41;
  } else if (f < F_SHARP_LOCK) {
    // Shot 9B (47.53-53.93s): Comedy #2 - Rolling pebbles + Locomotive wearing Ice-Skates swaying comically!
    const u = clamp((f - F_ICE_SKATE) / (F_SHARP_LOCK - F_ICE_SKATE));
    pos = lerpV3([X_SKATE + 2.2, 3.2, 13.4], [X_SKATE - 2.2, 2.8, 12.2], u);
    look = [X_SKATE, 1.55, 0.0];
    fov = 45;
  } else if (f < F_MONSOON) {
    // Shot 10 (53.93-62.93s): Sharp angular granite teeth locking tight + golden Spring Mattress compression!
    const u = clamp((f - F_SHARP_LOCK) / (F_MONSOON - F_SHARP_LOCK));
    pos = lerpV3([X_MACRO + 1.8, 2.6, 9.2], [X_MACRO - 1.6, 2.3, 8.2], u);
    look = [X_MACRO, 1.55, 0.0];
    fov = 42;
  } else if (f < F_WEED_BLOCK) {
    // Shot 11A (62.93-68.93s): Heavy Monsoon Rain pouring & draining straight down through ballast gaps!
    const u = clamp((f - F_MONSOON) / (F_WEED_BLOCK - F_MONSOON));
    pos = lerpV3([X_MONSOON - 2.2, 3.5, 10.6], [X_MONSOON + 1.8, 2.9, 9.4], u);
    look = [X_MONSOON, 1.7, 0.0];
    fov = 43;
  } else if (f < F_POTHOLE_POOL) {
    // Shot 11B (68.93-74.20s): Low cutaway showing underground weeds/roots blocked by crushed stone armor!
    const u = clamp((f - F_WEED_BLOCK) / (F_POTHOLE_POOL - F_WEED_BLOCK));
    pos = lerpV3([X_MONSOON + 1.6, 2.0, 8.8], [X_MONSOON - 1.4, 1.8, 8.0], u);
    look = [X_MONSOON, 1.15, 0.0];
    fov = 41;
  } else if (f < F_HERO_FINALE) {
    // Shot 12 (74.20-79.60s): Comedy #3 - Tar road giant "Swimming Pool" pothole with rubber ducky & lifebuoy!
    const u = clamp((f - F_POTHOLE_POOL) / (F_HERO_FINALE - F_POTHOLE_POOL));
    pos = lerpV3([X_ROAD - 2.4, 4.1, 11.6], [X_ROAD + 2.2, 3.4, 10.4], u);
    look = [X_ROAD, 0.85, 0.0];
    fov = 44;
  } else if (f < F_CTA_START) {
    // Shot 13 (79.60-86.80s): 100-Year Secret Hero - Golden Hour Indian Express cruising proudly on granite ballast!
    const u = clamp((f - F_HERO_FINALE) / (F_CTA_START - F_HERO_FINALE));
    pos = lerpV3([X_TRAIN - 5.2, 2.8, 12.6], [X_TRAIN + 4.0, 3.6, 13.4], u);
    look = [X_TRAIN, 1.8, 0.0];
    fov = 45;
  } else {
    // Shot 14 (86.80-92.40s): Golden Sunset Wide Hero Orbit + Subscribe, Follow & Share CTA!
    const u = clamp((f - F_CTA_START) / (TOTAL_FRAMES - F_CTA_START));
    pos = lerpV3([X_TRAIN + 4.0, 3.8, 13.8], [X_TRAIN - 3.8, 4.4, 15.0], u);
    look = [X_TRAIN, 1.9, 0.0];
    fov = 46;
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
  anchor: (st: RailBallastState) => V3;
  labelPos: [number, number];
}

export const CALLOUTS: CalloutDef[] = [
  {
    id: "hook_crack",
    start: 10,
    end: 126,
    tamil: "சிமெண்ட் ரோடு = வெடிச்சு நெளிஞ்சிடும்! 💥",
    sub: "Rigid Concrete Cracks Under 4,000T Rail Load",
    accent: "#fbbf24",
    anchor: () => [X_CEMENT, 0.85, 0.6],
    labelPos: [50, 79],
  },
  {
    id: "city_roads",
    start: 142,
    end: 258,
    tamil: "கார், பஸ் போக தார் & சிமெண்ட் ரோடு! 🚗🚌",
    sub: "Light Road Vehicles: 1 to 15 Tons",
    accent: "#38bdf8",
    anchor: () => [X_ROAD, 1.2, 0.2],
    labelPos: [50, 22],
  },
  {
    id: "jallikkal_why",
    start: 278,
    end: 450,
    tamil: "4,000 டன் டிரெயினுக்கு ஏன் ஜல்லிக்கல்?! 🤔🪨",
    sub: "Crushed Granite Track Ballast Mystery",
    accent: "#fde047",
    anchor: () => [X_TRAIN, 0.9, 1.1],
    labelPos: [50, 79],
  },
  {
    id: "no_money_joke",
    start: 468,
    end: 564,
    tamil: "சிமெண்ட் வாங்க காசு இல்லையா?! 😂💸",
    sub: "அதான் இல்ல! காரணம் பியூர் சயின்ஸ்!",
    accent: "#f97316",
    anchor: () => [X_CEMENT - 0.3, 1.55, 0.2],
    labelPos: [50, 22],
  },
  {
    id: "heat_buckle",
    start: 584,
    end: 736,
    tamil: "வெயில் + அதிர்வு = தண்டவாளம் நெளிஞ்சிடும்! ☀️⚡",
    sub: "Thermal Expansion Buckles Rigid Slabs",
    accent: "#ef4444",
    anchor: () => [X_CEMENT, 0.95, 0.4],
    labelPos: [50, 78],
  },
  {
    id: "load_spread",
    start: 1044,
    end: 1244,
    tamil: "கான்கிரீட் கட்டை → பாரத்தை சமமா பிரிக்கும்! ✓",
    sub: "Sleepers Spread 4,000T Load Across Stones",
    accent: "#4ade80",
    anchor: () => [X_MACRO, 1.55, 0.5],
    labelPos: [50, 79],
  },
  {
    id: "no_round_stones",
    start: 1264,
    end: 1418,
    tamil: "வழுவழு கூழாங்கல் போடவே மாட்டாங்க! ❌",
    sub: "Smooth Round Pebbles Have Zero Grip",
    accent: "#f87171",
    anchor: () => [X_SKATE, 1.0, 0.5],
    labelPos: [50, 78],
  },
  {
    id: "ice_skating",
    start: 1436,
    end: 1608,
    tamil: "கல் உருண்டு டிரெயினே ஐஸ் ஸ்கேட்டிங் ஆடிடும்! ⛸️😂",
    sub: "Rolling Marbles = Sliding Derailment!",
    accent: "#38bdf8",
    anchor: (st) => [X_SKATE + st.skateSway * 0.7, 1.9, 0.3],
    labelPos: [50, 79],
  },
  {
    id: "sharp_spring",
    start: 1630,
    end: 1878,
    tamil: "பல்லு மாதிரி லாக் = ஸ்பிரிங் மெத்தை! 🪨✓",
    sub: "Angular Granite Interlocks & Absorbs Shock",
    accent: "#4ade80",
    anchor: () => [X_MACRO, 1.4, 0.5],
    labelPos: [50, 79],
  },
  {
    id: "rain_drain",
    start: 1900,
    end: 2060,
    tamil: "பேய் மழை தண்ணியும் உடனே கீழ வடிஞ்சிடும்! 🌧️💧",
    sub: "Instant Zero-Flood Water Drainage",
    accent: "#38bdf8",
    anchor: () => [X_MONSOON, 1.5, 0.5],
    labelPos: [50, 78],
  },
  {
    id: "weed_shield",
    start: 2076,
    end: 2218,
    tamil: "செடி கொடி முளைக்காம தடுக்கும் கவசம்! 🌿🚫",
    sub: "Stops Roots From Loosening Track Soil ✓",
    accent: "#4ade80",
    anchor: () => [X_MONSOON, 0.85, 0.5],
    labelPos: [50, 79],
  },
  {
    id: "pothole_pool",
    start: 2236,
    end: 2380,
    tamil: "நம்ம ஊர் தார் ரோடு = ஒரே மழைக்கு நீச்சல் குளம்! 🏊😂",
    sub: "One Rain & Tar Roads Become Pothole Pools!",
    accent: "#fbbf24",
    anchor: () => [X_ROAD, 0.75, 0.4],
    labelPos: [50, 22],
  },
];

const _cam = new THREE.PerspectiveCamera(43, 1080 / 1920, 0.1, 480);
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
