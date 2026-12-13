// Complete 6-Stage 3D World for the 91.5s Tamil Pamban Sea Bridge Comedy & Engineering Short:
// - Stage 1 (X_PAMBAN = 0): Sunlit Palk Strait Ocean, 14 Heritage Coral-Stone Piers, Double-Leaf Crimson Scherzer
//   Rolling-Lift Bascule Bridge, Center Shear Lock, 4 Manual Hand-Crank Workers, Indian Express Train & Ocean Ship
// - Stage 2 (X_GATE = 55): Funny Tamil Home Compound & Crooked Rusty Iron Gate with 2 Sweating Cartoon Pushers
// - Stage 3 (X_PROBLEM = 110): Steep Mountain Ramp Train Slip vs Low Flat Bridge Ship Collision
// - Stage 4 (X_MACRO = 165): Macro Engineering Cutaway Bay (Scissors Split, Red Door Hinge Snap + Ocean Splash,
//   300T Rear Counterweight, Curved Toothed Quadrant Gear & Grandpa Rocking Chair Sync)
// - Stage 5 (X_PARK = 220): Bright Green Playground Park See-Saw (Heavy Guy vs Skinny Guy Launch + Comic Stars)
// - Stage 6 (X_COUCH = 275): Cozy Living Room Sofa, Glowing TV, Coffee Table Remote & Bare-Toe Stretch!
import * as THREE from "three";
import {
  F_CTA_START,
  F_HINGE_SNAP,
  PambanState,
  X_COUCH,
  X_GATE,
  X_MACRO,
  X_PAMBAN,
  X_PARK,
  X_PROBLEM,
  camAt,
  clamp,
  lerp,
} from "./timeline";
import {
  counterweightTex,
  crimsonTrussTex,
  indianCoachTex,
  livingRugTex,
  oceanWaterTex,
  parkGrassTex,
  rustyIronTex,
  seaPierMasonryTex,
} from "./textures";
import {
  CartoonSprite,
  drawBridgeWorker,
  drawCouchHero,
  drawGatePusher,
  drawGrandpa,
  drawSeeSawGuy,
} from "./characters";

/** Builds a detailed Crimson 1914 Scherzer Steel Truss Leaf extending from x = 0 to +len (direction = +1 or -1) */
function makeBasculeTrussLeaf(
  len: number,
  dir: 1 | -1,
  trussMat: THREE.Material,
  darkSteelMat: THREE.Material,
  railMat: THREE.Material,
  cwMat: THREE.Material
): THREE.Group {
  const leaf = new THREE.Group();
  const s = dir; // +1 extends right from heel, -1 extends left from heel

  // Bottom deck girders + sleepers + rails (x = 0 .. s * len)
  for (const rz of [-0.68, 0.68]) {
    const chord = new THREE.Mesh(new THREE.BoxGeometry(len, 0.2, 0.16), trussMat);
    chord.position.set(s * len * 0.5, 0.1, rz);
    chord.castShadow = true;
    leaf.add(chord);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.07), railMat);
    rail.position.set(s * len * 0.5, 0.24, rz * 0.55);
    leaf.add(rail);
  }
  const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 1.3), darkSteelMat);
  deckPlate.position.set(s * len * 0.5, 0.12, 0);
  leaf.add(deckPlate);

  // Tapered top chords & Warren diagonal struts
  const segs = 4;
  const segW = len / segs;
  for (const rz of [-0.68, 0.68]) {
    for (let i = 0; i < segs; i++) {
      const x0 = s * i * segW;
      const x1 = s * (i + 1) * segW;
      const h0 = lerp(1.55, 0.85, i / segs);
      const h1 = lerp(1.55, 0.85, (i + 1) / segs);

      // Vertical post
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, h0, 0.11), trussMat);
      post.position.set(x0, h0 * 0.5 + 0.1, rz);
      post.castShadow = true;
      leaf.add(post);

      // Slanted top chord segment
      const dx = x1 - x0;
      const dy = h1 - h0;
      const topLen = Math.hypot(dx, dy);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(topLen + 0.06, 0.15, 0.15), trussMat);
      topBar.position.set((x0 + x1) * 0.5, (h0 + h1) * 0.5 + 0.1, rz);
      topBar.rotation.z = Math.atan2(dy, dx);
      topBar.castShadow = true;
      leaf.add(topBar);

      // Diagonal Warren brace
      const diagLen = Math.hypot(dx, h0);
      const diag = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.09, 0.09), trussMat);
      diag.position.set((x0 + x1) * 0.5, h0 * 0.5 + 0.1, rz);
      diag.rotation.z = Math.atan2(-h0, dx);
      leaf.add(diag);
    }
    // Overhead cross portals
    for (let i = 0; i < 3; i++) {
      const px = s * (i + 0.4) * segW;
      const py = lerp(1.55, 0.9, (i + 0.4) / segs) + 0.08;
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.44), trussMat);
      cross.position.set(px, py, 0);
      leaf.add(cross);
    }
  }

  // Rear Concrete Counterweight Tail extending behind heel (-s * 1.45)
  const tailArm = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.35, 1.4), trussMat);
  tailArm.position.set(-s * 0.72, 0.25, 0);
  const cwBlock = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 1.56), cwMat);
  cwBlock.position.set(-s * 1.25, 0.62, 0);
  cwBlock.castShadow = true;
  leaf.add(tailArm, cwBlock);

  // Curved Scherzer Quadrant Rocker Segment under heel
  for (const rz of [-0.68, 0.68]) {
    const quad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 0.16, 18, 1, false, s > 0 ? Math.PI : 0, Math.PI * 0.52),
      darkSteelMat
    );
    quad.rotation.x = Math.PI / 2;
    quad.position.set(-s * 0.1, 0.0, rz);
    leaf.add(quad);
  }

  return leaf;
}

/** Builds an iconic Indian Railways Express Train (Loco + 3 Blue ICF Coaches) */
function makeIndianTrain(coachTex: THREE.CanvasTexture): {
  group: THREE.Group;
  smokes: THREE.Mesh[];
} {
  const g = new THREE.Group();
  const locoRed = new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.38, metalness: 0.2 });
  const creamMat = new THREE.MeshStandardMaterial({ color: "#fef3c7", roughness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.6 });
  const coachMat = new THREE.MeshStandardMaterial({ map: coachTex, roughness: 0.45 });

  // Locomotive (front facing +X)
  const locoBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.96, 0.96), locoRed);
  locoBody.position.set(1.3, 0.62, 0);
  locoBody.castShadow = true;
  const locoStripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.18, 0.98), creamMat);
  locoStripe.position.set(1.3, 0.56, 0);
  const cabWind = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.86), new THREE.MeshStandardMaterial({ color: "#bae6fd", emissive: "#38bdf8", emissiveIntensity: 0.25 }));
  cabWind.position.set(2.38, 0.82, 0);
  const headLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), new THREE.MeshBasicMaterial({ color: "#fef08a" }));
  headLamp.rotation.z = Math.PI / 2;
  headLamp.position.set(2.62, 0.58, 0);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.36, 12), darkMat);
  stack.position.set(1.9, 1.24, 0);
  g.add(locoBody, locoStripe, cabWind, headLamp, stack);

  for (const wx of [0.35, 0.9, 1.75, 2.25]) {
    for (const wz of [-0.42, 0.42]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 12), darkMat);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.16, wz);
      g.add(wh);
    }
  }

  // 3 Blue ICF Sleeper Coaches trailing behind (-X)
  for (let c = 0; c < 3; c++) {
    const cx = -1.6 - c * 3.05;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.92, 0.94), coachMat);
    body.position.set(cx, 0.6, 0);
    body.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.12, 0.9), darkMat);
    roof.position.set(cx, 1.1, 0);
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.18, 0.72), darkMat);
    bogie.position.set(cx, 0.14, 0);
    g.add(body, roof, bogie);
  }

  // Animated steam/exhaust puff spheres above chimney
  const smokes: THREE.Mesh[] = [];
  const smMat = new THREE.MeshBasicMaterial({ color: "#f8fafc", transparent: true, opacity: 0.78 });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.18 + i * 0.04, 10, 8), smMat);
    g.add(s);
    smokes.push(s);
  }

  return { group: g, smokes };
}

/** Builds a Grand Ocean Cargo/Passenger Ship with tall mast */
function makeOceanShip(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const hullRed = new THREE.MeshStandardMaterial({ color: "#b91c1c", roughness: 0.55 });
  const hullDark = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.42 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.35 });

  // Pointed ship hull along -Z/+Z (prow facing -Z when sailing through bridge!)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 5.4), hullDark);
  hull.position.set(0, 0.55, 0);
  hull.castShadow = true;
  const keelRed = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.35, 5.45), hullRed);
  keelRed.position.set(0, 0.18, 0);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.12, 2.2, 4), hullDark);
  bow.rotation.x = -Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.scale.set(1.0, 1.0, 0.62);
  bow.position.set(0, 0.55, -3.7);

  // Multi-deck white bridge tower + smokestack
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.85, 2.0), whiteMat);
  deck1.position.set(0, 1.45, 1.1);
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 1.4), whiteMat);
  deck2.position.set(0, 2.22, 1.0);
  const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.24, 0.9), new THREE.MeshStandardMaterial({ color: "#0f172a", emissive: "#38bdf8", emissiveIntensity: 0.35 }));
  bridgeWin.position.set(0, 2.34, 0.65);

  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 1.1, 14), hullRed);
  funnel.position.set(0, 2.95, 1.45);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 3.4, 10), yellowMat);
  mast.position.set(0, 2.7, -1.2);
  const crossYard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 0.09), yellowMat);
  crossYard.position.set(0, 3.6, -1.2);

  // White bow wake foam
  const wakeMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.78 });
  const wakeL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 2.4), wakeMat);
  wakeL.position.set(-0.95, 0.06, -3.0);
  wakeL.rotation.y = -0.35;
  const wakeR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 2.4), wakeMat);
  wakeR.position.set(0.95, 0.06, -3.0);
  wakeR.rotation.y = 0.35;

  g.add(hull, keelRed, bow, deck1, deck2, bridgeWin, funnel, mast, crossYard, wakeL, wakeR);
  g.scale.setScalar(scale);
  return g;
}

export class PambanWorld {
  readonly root = new THREE.Group();

  // Environment
  private skyMesh!: THREE.Mesh;
  private skyUniforms!: { topC: { value: THREE.Color }; midC: { value: THREE.Color }; horC: { value: THREE.Color } };
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private clouds: THREE.Group[] = [];

  // Stage 1: Pamban Sea Bridge (X = 0)
  private mainWaves: THREE.Mesh[] = [];
  private leftLeafGroup = new THREE.Group();
  private rightLeafGroup = new THREE.Group();
  private shearLockBolt!: THREE.Mesh;
  private signalLampMat!: THREE.MeshBasicMaterial;
  private capstanWheels: THREE.Group[] = [];
  private mainWorkers: CartoonSprite[] = [];
  private mainTrain!: THREE.Group;
  private mainTrainSmokes: THREE.Mesh[] = [];
  private mainShip!: THREE.Group;

  // Stage 2: Rusty Home Gate (X = 55)
  private rustyGatePivot = new THREE.Group();
  private gatePushers: CartoonSprite[] = [];

  // Stage 3: Problem Bridge (X = 110)
  private probSteepGroup = new THREE.Group();
  private probLowGroup = new THREE.Group();
  private probTrain!: THREE.Group;
  private probTrainSmokes: THREE.Mesh[] = [];
  private probShip!: THREE.Group;
  private probDeckL!: THREE.Mesh;
  private probDeckR!: THREE.Mesh;
  private probSparks: Array<{ m: THREE.Mesh; vx: number; vy: number; vz: number }> = [];

  // Stage 4: Macro Engineering Bay (X = 165)
  private macroSplitGroup = new THREE.Group();
  private macroSplitL = new THREE.Group();
  private macroSplitR = new THREE.Group();
  private scissorBladeA = new THREE.Group();
  private scissorBladeB = new THREE.Group();

  private macroHingeGroup = new THREE.Group();
  private hingeLeafPivot = new THREE.Group();
  private doorHinges: THREE.Mesh[] = [];
  private hingeMat!: THREE.MeshStandardMaterial;
  private hingeSplashBalls: THREE.Mesh[] = [];

  private macroScherzerGroup = new THREE.Group();
  private scherzerRollGroup = new THREE.Group();
  private scherzerCwMat!: THREE.MeshStandardMaterial;
  private cwForceArrowUp!: THREE.Mesh;
  private cwForceArrowDown!: THREE.Mesh;
  private grandpaGroup = new THREE.Group();
  private grandpaSprite!: CartoonSprite;
  private macroShip!: THREE.Group;

  // Stage 5: Park See-Saw (X = 220)
  private seesawPlank = new THREE.Group();
  private heavyGuy!: CartoonSprite;
  private skinnyGuy!: CartoonSprite;
  private parkStars: THREE.Mesh[] = [];

  // Stage 6: Living Room Couch Remote (X = 275)
  private couchHero!: CartoonSprite;
  private tvScreenMat!: THREE.MeshBasicMaterial;
  private tvRemoteGroup = new THREE.Group();

  constructor() {
    this.buildEnvironment();
    this.buildStagePamban();
    this.buildStageGate();
    this.buildStageProblem();
    this.buildStageMacro();
    this.buildStagePark();
    this.buildStageCouch();
  }

  private buildEnvironment() {
    const skyGeo = new THREE.SphereGeometry(360, 28, 18);
    this.skyUniforms = {
      topC: { value: new THREE.Color("#1d4ed8") },
      midC: { value: new THREE.Color("#60a5fa") },
      horC: { value: new THREE.Color("#e0f2fe") },
    };
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 topC; uniform vec3 midC; uniform vec3 horC; varying vec3 vP;
        void main(){ float h = clamp(normalize(vP).y,0.0,1.0);
          vec3 c = mix(horC, midC, smoothstep(0.0,0.22,h)); c = mix(c, topC, smoothstep(0.22,0.78,h));
          gl_FragColor = vec4(c,1.0); }`,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.root.add(this.skyMesh);

    this.hemiLight = new THREE.HemisphereLight("#e0f2fe", "#0e7490", 1.25);
    this.root.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight("#fff8e1", 2.25);
    this.sunLight.position.set(18, 34, 24);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 110;
    this.sunLight.shadow.camera.left = -22;
    this.sunLight.shadow.camera.right = 22;
    this.sunLight.shadow.camera.top = 20;
    this.sunLight.shadow.camera.bottom = -12;
    this.sunLight.shadow.bias = -0.0005;
    this.root.add(this.sunLight);
    this.root.add(this.sunLight.target);

    const rim = new THREE.DirectionalLight("#bae6fd", 0.85);
    rim.position.set(-16, 14, -14);
    this.root.add(rim);

    // Clouds placed across outdoor stages
    const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });
    for (const bx of [X_PAMBAN, X_GATE, X_PROBLEM, X_PARK]) {
      for (const [ox, cy, cz, sc] of [
        [-10, 12.5, -24, 1.5],
        [9, 14.5, -28, 1.8],
        [0, 16, -34, 2.0],
      ]) {
        const cl = new THREE.Group();
        for (const [px, py, r] of [[0, 0, 1.4], [1.3, -0.2, 1.1], [-1.2, -0.25, 1.05]]) {
          const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
          m.position.set(px, py, 0);
          cl.add(m);
        }
        cl.position.set(bx + ox, cy, cz);
        cl.scale.setScalar(sc);
        this.root.add(cl);
        this.clouds.push(cl);
      }
    }
  }

  private buildStagePamban() {
    const g = new THREE.Group();
    g.position.set(X_PAMBAN, 0, 0);
    this.root.add(g);

    const oceanMat = new THREE.MeshStandardMaterial({ map: oceanWaterTex(), roughness: 0.25, metalness: 0.1 });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(82, 140), oceanMat);
    sea.rotation.x = -Math.PI / 2;
    sea.receiveShadow = true;
    g.add(sea);

    // Animated white ocean foam wave strips
    const waveMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.65 });
    for (let i = 0; i < 12; i++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(3.5 + (i % 3) * 1.4, 0.05, 0.22), waveMat);
      w.position.set(-22 + (i % 6) * 8.5, 0.04, -10 + Math.floor(i / 6) * 16);
      g.add(w);
      this.mainWaves.push(w);
    }

    const pierMat = new THREE.MeshStandardMaterial({ map: seaPierMasonryTex(), roughness: 0.85 });
    const trussMat = new THREE.MeshStandardMaterial({ map: crimsonTrussTex(), roughness: 0.45, metalness: 0.35 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.4, metalness: 0.72 });
    const railMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.25, metalness: 0.88 });
    const cwMat = new THREE.MeshStandardMaterial({ map: counterweightTex(), roughness: 0.65 });

    // Twin Massive Central Bascule Piers at x = -4.2 and +4.2 (height = 3.0m)
    for (const px of [-4.2, 4.2]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.1, 3.0), pierMat);
      pier.position.set(px, 1.5, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.28, 3.3), pierMat);
      cap.position.set(px, 3.02, 0);
      // Horizontal toothed rack rail on top of central pier!
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 1.5), darkSteelMat);
      rack.position.set(px, 3.18, 0);
      g.add(pier, cap, rack);
    }

    // Approach Viaduct Piers & Girder Spans stretching into the horizon!
    for (const side of [-1, 1]) {
      for (let i = 1; i <= 6; i++) {
        const px = side * (4.2 + i * 4.4);
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.0, 2.1), pierMat);
        pier.position.set(px, 1.5, 0);
        pier.castShadow = true;
        pier.receiveShadow = true;
        g.add(pier);
      }
      const viadDeck = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.5, 1.7), trussMat);
      viadDeck.position.set(side * 18.6, 2.95, 0);
      viadDeck.castShadow = true;
      g.add(viadDeck);
      for (const rz of [-0.38, 0.38]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.08, 0.07), railMat);
        rail.position.set(side * 18.6, 3.24, rz);
        g.add(rail);
      }
    }

    // Double-Leaf Crimson Scherzer Bascule Span (meeting cleanly at x = 0, y = 3.05!)
    this.leftLeafGroup = makeBasculeTrussLeaf(4.2, 1, trussMat, darkSteelMat, railMat, cwMat);
    this.leftLeafGroup.position.set(-4.2, 3.05, 0);
    this.rightLeafGroup = makeBasculeTrussLeaf(4.2, -1, trussMat, darkSteelMat, railMat, cwMat);
    this.rightLeafGroup.position.set(4.2, 3.05, 0);
    g.add(this.leftLeafGroup, this.rightLeafGroup);

    // Heavy Steel Center Shear Lock Bolt + Housing at center joint (x = 0, y = 3.18)
    const lockGuideL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.36), darkSteelMat);
    lockGuideL.position.set(-0.32, 3.18, 0.85);
    const lockGuideR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.36), darkSteelMat);
    lockGuideR.position.set(0.32, 3.18, 0.85);
    this.shearLockBolt = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.16, 0.22),
      new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.8, roughness: 0.2 })
    );
    this.shearLockBolt.position.set(-0.38, 3.18, 0.85);
    g.add(lockGuideL, lockGuideR, this.shearLockBolt);

    // Railway Signal Semaphore Pole on left pier
    const sigPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.2, 8), darkSteelMat);
    sigPole.position.set(-5.8, 4.1, 1.15);
    this.signalLampMat = new THREE.MeshBasicMaterial({ color: "#ef4444" });
    const sigHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), this.signalLampMat);
    sigHead.position.set(-5.8, 5.1, 1.15);
    g.add(sigPole, sigHead);

    // 2 Manual Geared Capstan Handwheels + 4 Tiny 1914 Workers on central left pier platform!
    const wheelMat = new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.75, roughness: 0.25 });
    for (const wx of [-5.2, -4.4]) {
      const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.9, 12), darkSteelMat);
      capBase.position.set(wx, 3.55, 1.25);
      const wheel = new THREE.Group();
      wheel.position.set(wx, 4.02, 1.25);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 22), wheelMat);
      rim.rotation.x = Math.PI / 2;
      wheel.add(rim);
      for (let s = 0; s < 4; s++) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.84, 6), wheelMat);
        sp.rotation.z = Math.PI / 2;
        sp.rotation.y = (s * Math.PI) / 4;
        wheel.add(sp);
      }
      g.add(capBase, wheel);
      this.capstanWheels.push(wheel);
    }

    const workerCoords: Array<[number, number]> = [
      [-5.65, 1.45],
      [-4.85, 1.45],
      [-4.65, 0.95],
      [-3.95, 1.35],
    ];
    for (let i = 0; i < 4; i++) {
      const w = new CartoonSprite(384, 512, 0.95, 1.25);
      w.mesh.position.set(workerCoords[i][0], 3.16, workerCoords[i][1]);
      g.add(w.mesh);
      this.mainWorkers.push(w);
    }

    // Indian Railways Express Train + Grand Ocean Ship
    const tr = makeIndianTrain(indianCoachTex());
    this.mainTrain = tr.group;
    this.mainTrainSmokes = tr.smokes;
    this.mainTrain.position.set(-16, 3.24, 0);
    g.add(this.mainTrain);

    this.mainShip = makeOceanShip(1.1);
    this.mainShip.position.set(0, 0.0, 10);
    g.add(this.mainShip);
  }

  private buildStageGate() {
    const g = new THREE.Group();
    g.position.set(X_GATE, 0, 0);
    this.root.add(g);

    // Sunny Home Driveway + Green Backyard Lawn (zero sea bleed!)
    const road = new THREE.Mesh(new THREE.PlaneGeometry(44, 24), new THREE.MeshStandardMaterial({ color: "#d6cfc2", roughness: 0.92 }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, 11.8);
    road.receiveShadow = true;
    const gardenLawn = new THREE.Mesh(new THREE.PlaneGeometry(44, 34), new THREE.MeshStandardMaterial({ map: parkGrassTex(), roughness: 0.88 }));
    gardenLawn.rotation.x = -Math.PI / 2;
    gardenLawn.position.set(0, 0, -17.2);
    gardenLawn.receiveShadow = true;
    g.add(road, gardenLawn);

    const wallMat = new THREE.MeshStandardMaterial({ color: "#fde68a", roughness: 0.85 });
    const trimMat = new THREE.MeshStandardMaterial({ color: "#b45309", roughness: 0.75 });
    for (const sx of [-4.6, 4.6]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 0.45), wallMat);
      wall.position.set(sx, 1.1, -0.2);
      wall.castShadow = true;
      wall.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.16, 0.58), trimMat);
      cap.position.set(sx, 2.26, -0.2);
      g.add(wall, cap);
    }
    for (const px of [-1.7, 1.7]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.7, 0.65), wallMat);
      pil.position.set(px, 1.35, -0.2);
      pil.castShadow = true;
      const pcap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.8), trimMat);
      pcap.position.set(px, 2.75, -0.2);
      g.add(pil, pcap);
    }

    // Background trees behind home wall
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#6b4226", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.8, flatShading: true });
    for (const [tx, tz] of [[-4.2, -3.5], [3.8, -4.2], [0.5, -6.0]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.6, 8), trunkMat);
      tr.position.set(tx, 1.3, tz);
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), leafMat);
      cr.position.set(tx, 3.3, tz);
      g.add(tr, cr);
    }

    // Crooked Rusty Iron Gate Wings (left wing pivots at x = -1.35!)
    const rustMat = new THREE.MeshStandardMaterial({ map: rustyIronTex(), roughness: 0.85, metalness: 0.45 });
    const makeGateWing = (dir: 1 | -1) => {
      const wg = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 0.1), rustMat);
      frame.position.set(dir * 0.66, 0.35, 0);
      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 0.1), rustMat);
      frameTop.position.set(dir * 0.66, 1.85, 0);
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.1), rustMat);
      sideBar.position.set(dir * 0.06, 1.0, 0);
      wg.add(frame, frameTop, sideBar);
      for (let b = 0; b < 5; b++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.72, 8), rustMat);
        bar.position.set(dir * (0.28 + b * 0.24), 1.1, 0);
        bar.castShadow = true;
        wg.add(bar);
      }
      return wg;
    };

    this.rustyGatePivot = makeGateWing(1);
    this.rustyGatePivot.position.set(-1.35, 0.05, -0.2);
    this.rustyGatePivot.rotation.z = -0.04; // slightly sagging crookedly!
    const fixedRightWing = makeGateWing(-1);
    fixedRightWing.position.set(1.35, 0.05, -0.2);
    g.add(this.rustyGatePivot, fixedRightWing);

    // 2 Expressive Sweating Cartoon Guys straining left->right against the rusty gate!
    for (let i = 0; i < 2; i++) {
      const p = new CartoonSprite(512, 640, 1.35, 1.72);
      p.mesh.position.set(-0.78 - i * 0.68, 0, 0.25 + i * 0.48);
      g.add(p.mesh);
      this.gatePushers.push(p);
    }
  }

  private buildStageProblem() {
    const g = new THREE.Group();
    g.position.set(X_PROBLEM, 0, 0);
    this.root.add(g);

    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ map: oceanWaterTex(), roughness: 0.25 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.receiveShadow = true;
    g.add(sea);

    const pierMat = new THREE.MeshStandardMaterial({ map: seaPierMasonryTex(), roughness: 0.85 });
    const trussMat = new THREE.MeshStandardMaterial({ map: crimsonTrussTex(), roughness: 0.45 });

    // Mode A: Steep Mountain Ramp Bridge (train climbs & slips backward!)
    const rampL = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.45, 1.8), trussMat);
    rampL.position.set(-4.2, 3.6, 0);
    rampL.rotation.z = 0.56;
    const rampR = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.45, 1.8), trussMat);
    rampR.position.set(4.2, 3.6, 0);
    rampR.rotation.z = -0.56;
    const tallPier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 6.2, 1.5), pierMat);
    tallPier.position.set(0, 3.1, -0.55);
    this.probSteepGroup.add(rampL, rampR, tallPier);

    const tr = makeIndianTrain(indianCoachTex());
    this.probTrain = tr.group;
    this.probTrainSmokes = tr.smokes;
    this.probSteepGroup.add(this.probTrain);
    g.add(this.probSteepGroup);

    // Mode B: Low Flat Bridge smashed by Tall Ocean Ship!
    this.probDeckL = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.55, 1.8), trussMat);
    this.probDeckL.position.set(-2.75, 1.75, 0);
    this.probDeckR = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.55, 1.8), trussMat);
    this.probDeckR.position.set(2.75, 1.75, 0);
    for (const px of [-5.2, 5.2]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 2.2), pierMat);
      p.position.set(px, 1.0, 0);
      this.probLowGroup.add(p);
    }
    this.probShip = makeOceanShip(1.0);
    this.probLowGroup.add(this.probDeckL, this.probDeckR, this.probShip);

    const spMat = new THREE.MeshBasicMaterial({ color: "#fbbf24" });
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), spMat);
      this.probLowGroup.add(sp);
      this.probSparks.push({
        m: sp,
        vx: Math.cos(i * 1.9) * (1.8 + (i % 3)),
        vy: 1.5 + (i % 4) * 0.9,
        vz: Math.sin(i * 2.3) * 1.8,
      });
    }
    g.add(this.probLowGroup);
  }

  private buildStageMacro() {
    const g = new THREE.Group();
    g.position.set(X_MACRO, 0, 0);
    this.root.add(g);

    // Clean Dark Engineering Cutaway Studio + Ocean Water Basin Below
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 26),
      new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.85 })
    );
    wall.position.set(0, 6.0, -4.5);
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.5, 24),
      new THREE.MeshStandardMaterial({ map: oceanWaterTex(), roughness: 0.25 })
    );
    pool.position.set(0, 0.25, 2.5);
    const spot = new THREE.PointLight("#fff8eb", 26, 26, 1.2);
    spot.position.set(1.5, 8.5, 7.5);
    const fill = new THREE.PointLight("#7dd3fc", 12, 24, 1.2);
    fill.position.set(-4.0, 5.5, 5.5);
    g.add(wall, pool, spot, fill);

    const pierMat = new THREE.MeshStandardMaterial({ map: seaPierMasonryTex(), roughness: 0.8 });
    const trussMat = new THREE.MeshStandardMaterial({ map: crimsonTrussTex(), roughness: 0.42, metalness: 0.35 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.38, metalness: 0.72 });
    const railMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.25, metalness: 0.85 });
    this.scherzerCwMat = new THREE.MeshStandardMaterial({ map: counterweightTex(), emissive: "#f59e0b", emissiveIntensity: 0.0, roughness: 0.6 });

    // --- Sub-mode A: Scissors Split ---
    this.macroSplitL = makeBasculeTrussLeaf(3.6, 1, trussMat, darkSteelMat, railMat, this.scherzerCwMat);
    this.macroSplitL.position.set(-3.6, 2.8, 0);
    this.macroSplitR = makeBasculeTrussLeaf(3.6, -1, trussMat, darkSteelMat, railMat, this.scherzerCwMat);
    this.macroSplitR.position.set(3.6, 2.8, 0);

    // Giant 3D Red-Handled Scissors
    const bladeMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.9, roughness: 0.15 });
    const handleMat = new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.35 });
    const buildScissorHalf = (flip: number) => {
      const h = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.08), bladeMat);
      blade.position.set(0, -1.0, flip * 0.04);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 10, 20), handleMat);
      ring.position.set(flip * 0.3, 0.75, flip * 0.04);
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.08), handleMat);
      stem.position.set(flip * 0.12, 0.3, flip * 0.04);
      h.add(blade, ring, stem);
      return h;
    };
    this.scissorBladeA = buildScissorHalf(1);
    this.scissorBladeB = buildScissorHalf(-1);
    const scPivot = new THREE.Group();
    scPivot.position.set(0, 4.7, 0.8);
    scPivot.add(this.scissorBladeA, this.scissorBladeB);
    this.macroSplitGroup.add(this.macroSplitL, this.macroSplitR, scPivot);
    g.add(this.macroSplitGroup);

    // --- Sub-mode B: Naive Red Door Hinge Failure ---
    const hingePier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 2.4), pierMat);
    hingePier.position.set(4.5, 1.5, 0);
    this.hingeLeafPivot.position.set(3.4, 3.0, 0);
    const hingeLeaf = makeBasculeTrussLeaf(4.2, -1, trussMat, darkSteelMat, railMat, this.scherzerCwMat);
    this.hingeLeafPivot.add(hingeLeaf);

    this.hingeMat = new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#dc2626", emissiveIntensity: 0.0, roughness: 0.3 });
    for (const hz of [-0.65, 0.65]) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.18), this.hingeMat);
      h.position.set(3.35, 3.1, hz);
      this.macroHingeGroup.add(h);
      this.doorHinges.push(h);
    }
    const splashMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe" });
    for (let i = 0; i < 12; i++) {
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (i % 3) * 0.08, 8, 8), splashMat);
      this.macroHingeGroup.add(sb);
      this.hingeSplashBalls.push(sb);
    }
    this.macroHingeGroup.add(hingePier, this.hingeLeafPivot);
    g.add(this.macroHingeGroup);

    // --- Sub-mode C: Scherzer Counterweight + Curved Rolling Quadrant + Grandpa Rocking Chair! ---
    const schPier = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 2.4), pierMat);
    schPier.position.set(-2.5, 1.3, 0);
    // Horizontal steel rack rail with visible teeth!
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.6), darkSteelMat);
    rackBase.position.set(-2.4, 2.71, 0);
    this.macroScherzerGroup.add(schPier, rackBase);

    const goldToothMat = new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.78, roughness: 0.22 });
    for (let t = 0; t < 11; t++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.5), goldToothMat);
      tooth.position.set(-4.2 + t * 0.36, 2.86, 0);
      this.macroScherzerGroup.add(tooth);
    }

    // Rolling Lift Truss Assembly (pivots around its curved quadrant rolling center!)
    const R = 1.45;
    this.scherzerRollGroup.position.set(-1.3, 2.92 + R, 0);
    const trussDeck = makeBasculeTrussLeaf(4.6, 1, trussMat, darkSteelMat, railMat, this.scherzerCwMat);
    trussDeck.position.set(0, -R + 0.1, 0);
    this.scherzerRollGroup.add(trussDeck);

    // Giant Glowing Curved Quadrant Gear Teeth around the heel circle!
    const quadDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, 1.45, 24, 1, false, Math.PI * 0.88, Math.PI * 0.65),
      darkSteelMat
    );
    quadDisc.rotation.x = Math.PI / 2;
    this.scherzerRollGroup.add(quadDisc);
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 0.92 + (i / 11) * Math.PI * 0.56;
      const gt = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 1.5), goldToothMat);
      gt.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
      gt.rotation.z = a;
      this.scherzerRollGroup.add(gt);
    }

    // Balance Force Arrows showing Counterweight Down == Span Up!
    const arrowMatUp = new THREE.MeshBasicMaterial({ color: "#4ade80" });
    const arrowMatDn = new THREE.MeshBasicMaterial({ color: "#facc15" });
    this.cwForceArrowDown = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 10), arrowMatDn);
    this.cwForceArrowDown.rotation.z = Math.PI;
    this.cwForceArrowDown.position.set(-3.4, 2.2, 1.1);
    this.cwForceArrowUp = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 10), arrowMatUp);
    this.cwForceArrowUp.position.set(1.2, 4.2, 1.1);
    this.macroScherzerGroup.add(this.scherzerRollGroup, this.cwForceArrowDown, this.cwForceArrowUp);

    // Showcase Platform + 3D Wooden Curved Rocking Chair + Grandpa (தாத்தா)!
    const plat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.26, 2.2), new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6 }));
    plat.position.set(2.05, 3.1, 0.85);
    this.macroScherzerGroup.add(plat);

    this.grandpaGroup.position.set(2.05, 3.65, 0.85);
    const woodMat = new THREE.MeshStandardMaterial({ color: "#92400e", roughness: 0.72 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 1.0), woodMat);
    seat.position.set(0, 0.25, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 1.0), woodMat);
    back.position.set(0.48, 0.85, 0);
    back.rotation.z = -0.18;
    for (const rz of [-0.45, 0.45]) {
      const rocker = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 8, 18, Math.PI * 0.55), woodMat);
      rocker.rotation.z = Math.PI * 1.22;
      rocker.position.set(0, 0.48, rz);
      this.grandpaGroup.add(rocker);
    }
    this.grandpaSprite = new CartoonSprite(512, 640, 1.45, 1.85);
    this.grandpaSprite.mesh.position.set(-0.08, 0.18, 0.05);
    this.grandpaGroup.add(seat, back, this.grandpaSprite.mesh);
    this.macroScherzerGroup.add(this.grandpaGroup);

    // Miniature ship gliding underneath lifted Scherzer leaf!
    this.macroShip = makeOceanShip(0.58);
    this.macroShip.position.set(1.25, 0.45, 6);
    this.macroScherzerGroup.add(this.macroShip);

    g.add(this.macroScherzerGroup);
  }

  private buildStagePark() {
    const g = new THREE.Group();
    g.position.set(X_PARK, 0, 0);
    this.root.add(g);

    const lawn = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ map: parkGrassTex(), roughness: 0.88 })
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.receiveShadow = true;
    g.add(lawn);

    // Park trees & colorful background slide
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#6b4226", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.8, flatShading: true });
    for (const [tx, tz] of [[-5.5, -5.0], [5.8, -4.5], [0, -8.5]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 2.8, 8), trunkMat);
      tr.position.set(tx, 1.4, tz);
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.65, 1), leafMat);
      cr.position.set(tx, 3.6, tz);
      g.add(tr, cr);
    }

    // Playground See-Saw Fulcrum & Plank
    const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 3), new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.45 }));
    fulcrum.position.set(0, 0.5, 0);
    fulcrum.rotation.y = Math.PI / 6;
    fulcrum.castShadow = true;
    g.add(fulcrum);

    this.seesawPlank.position.set(0, 1.0, 0);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.85), new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 }));
    plank.castShadow = true;
    const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 14), new THREE.MeshStandardMaterial({ color: "#dc2626" }));
    handleL.position.set(-1.55, 0.24, 0);
    const handleR = handleL.clone();
    handleR.position.set(1.55, 0.24, 0);
    this.seesawPlank.add(plank, handleL, handleR);

    this.heavyGuy = new CartoonSprite(512, 640, 1.65, 2.05);
    this.heavyGuy.mesh.position.set(-2.05, 0.06, 0.05);
    this.skinnyGuy = new CartoonSprite(512, 640, 1.35, 1.75);
    this.skinnyGuy.mesh.position.set(2.05, 0.06, 0.05);
    this.seesawPlank.add(this.heavyGuy.mesh, this.skinnyGuy.mesh);
    g.add(this.seesawPlank);

    // Comic launch stars around skinny guy
    const starMat = new THREE.MeshBasicMaterial({ color: "#fde047" });
    for (let i = 0; i < 5; i++) {
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), starMat);
      g.add(st);
      this.parkStars.push(st);
    }
  }

  private buildStageCouch() {
    const g = new THREE.Group();
    g.position.set(X_COUCH, 0, 0);
    this.root.add(g);

    // Living Room Floor & Rug & Cozy Wall
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshStandardMaterial({ color: "#e7d3b7", roughness: 0.8 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.04, 3.8),
      new THREE.MeshStandardMaterial({ map: livingRugTex(), roughness: 0.95 })
    );
    rug.position.set(0.2, 0.02, 0.0);
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 14),
      new THREE.MeshStandardMaterial({ color: "#fef3c7", roughness: 0.9 })
    );
    wall.position.set(0, 5.0, -3.2);
    g.add(floor, rug, wall);

    // Teal Plush Sofa
    const sofaMat = new THREE.MeshStandardMaterial({ color: "#0f766e", roughness: 0.85 });
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 1.25), sofaMat);
    sofaBase.position.set(-1.1, 0.35, -0.3);
    sofaBase.castShadow = true;
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 0.35), sofaMat);
    sofaBack.position.set(-1.1, 0.95, -0.82);
    const sofaArmL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.85, 1.25), sofaMat);
    sofaArmL.position.set(-2.55, 0.55, -0.3);
    g.add(sofaBase, sofaBack, sofaArmL);

    // Wooden Coffee Table + Black TV Remote just out of reach!
    const woodMat = new THREE.MeshStandardMaterial({ color: "#92400e", roughness: 0.65 });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.1), woodMat);
    tableTop.position.set(1.6, 0.58, 0.1);
    tableTop.castShadow = true;
    for (const [lx, lz] of [[1.0, -0.3], [2.2, -0.3], [1.0, 0.5], [2.2, 0.5]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.1), woodMat);
      leg.position.set(lx, 0.28, lz);
      g.add(leg);
    }
    g.add(tableTop);

    // Crisp 3D TV Remote with Red Power Button on table!
    this.tvRemoteGroup.position.set(1.36, 0.69, 0.16);
    this.tvRemoteGroup.rotation.y = 0.25;
    const remBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.16), new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.4 }));
    const pwrBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10), new THREE.MeshBasicMaterial({ color: "#ef4444" }));
    pwrBtn.position.set(-0.14, 0.05, 0);
    const okBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 10), new THREE.MeshBasicMaterial({ color: "#38bdf8" }));
    okBtn.position.set(0.04, 0.05, 0);
    this.tvRemoteGroup.add(remBody, pwrBtn, okBtn);
    g.add(this.tvRemoteGroup);

    // Glowing Smart TV in background right
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.7), woodMat);
    tvStand.position.set(2.3, 0.32, -2.0);
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.45, 0.12), new THREE.MeshStandardMaterial({ color: "#09090b" }));
    tvFrame.position.set(2.3, 1.45, -2.05);
    this.tvScreenMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.25), this.tvScreenMat);
    tvScreen.position.set(2.3, 1.45, -1.98);
    g.add(tvStand, tvFrame, tvScreen);

    // Couch Hero Cartoon Sprite stretched across sofa reaching toward coffee table!
    this.couchHero = new CartoonSprite(640, 512, 2.75, 2.15, false);
    this.couchHero.mesh.position.set(-0.28, 1.02, 0.36);
    g.add(this.couchHero.mesh);
  }

  /** Deterministically poses all 6 stages for frame `f` */
  update(f: number, st: PambanState, camera: THREE.PerspectiveCamera) {
    // 1. Camera + Sky Dome follow
    const pose = camAt(f);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();

    this.skyMesh.position.set(pose.pos[0], 0, pose.pos[2]);

    // Blend coastal day sky -> warm golden sunset sky on heritage praise & finale
    const gt = st.goldenT;
    this.skyUniforms.topC.value.set("#1d4ed8").lerp(new THREE.Color("#312e81"), gt);
    this.skyUniforms.midC.value.set("#60a5fa").lerp(new THREE.Color("#fb923c"), gt);
    this.skyUniforms.horC.value.set("#e0f2fe").lerp(new THREE.Color("#fde68a"), gt);

    // Move directional sun + shadow frustum smoothly to active stage
    this.sunLight.position.set(st.activeStageX + 18, lerp(34, 16, gt), lerp(24, -18, gt));
    this.sunLight.target.position.set(st.activeStageX, 1.0, 0);
    this.sunLight.target.updateMatrixWorld();
    this.sunLight.color.set("#fff8e1").lerp(new THREE.Color("#ffb36b"), gt);
    this.hemiLight.intensity = lerp(1.25, 0.95, gt);

    for (let i = 0; i < this.clouds.length; i++) {
      this.clouds[i].position.y += Math.sin(f * 0.02 + i) * 0.002;
    }

    // 2. Stage 1: Main Pamban Sea Bridge
    if (st.activeStageX === X_PAMBAN) {
      for (let i = 0; i < this.mainWaves.length; i++) {
        this.mainWaves[i].position.x = -22 + (i % 6) * 8.5 + Math.sin(f * 0.06 + i) * 0.65;
      }

      // Rolling Lift kinematics: rotates upward AND translates backward along rack!
      const angRad = (st.spanAngleDeg * Math.PI) / 180;
      const rollDist = 0.85 * angRad;
      this.leftLeafGroup.rotation.z = angRad;
      this.leftLeafGroup.position.x = -4.2 - rollDist;
      this.rightLeafGroup.rotation.z = -angRad;
      this.rightLeafGroup.position.x = 4.2 + rollDist;

      // Center Shear Lock Bolt & Signal
      this.shearLockBolt.position.x = lerp(-0.42, 0.0, st.shearLockPos);
      const locked = st.shearLockPos > 0.85 && st.spanAngleDeg < 2;
      this.signalLampMat.color.set(locked ? "#22c55e" : "#ef4444");

      // Capstan wheels + 4 Manual Operators
      for (const cw of this.capstanWheels) cw.rotation.y = st.crankAngle;
      for (let i = 0; i < this.mainWorkers.length; i++) {
        this.mainWorkers[i].mesh.visible = st.showWorkers;
        if (st.showWorkers) {
          const ph = Math.round((f * 0.25 + i * 1.1) * 8) / 8;
          this.mainWorkers[i].updateSprite(`wk_${i}_${ph.toFixed(2)}`, (g, w, h) => drawBridgeWorker(g, w, h, ph, i));
        }
      }

      // Indian Railways Train + Steam Puffs
      this.mainTrain.position.x = st.mainTrainX;
      for (let i = 0; i < this.mainTrainSmokes.length; i++) {
        const cyc = (f * 0.06 + i * 0.16) % 1;
        this.mainTrainSmokes[i].position.set(1.9 - cyc * 1.4, 1.4 + cyc * 1.1, Math.sin(i + f * 0.1) * 0.1);
        this.mainTrainSmokes[i].scale.setScalar(0.5 + cyc * 1.4);
      }

      // Ocean Ship
      this.mainShip.position.z = st.mainShipZ;
      this.mainShip.position.y = Math.sin(f * 0.08) * 0.08;
    }

    // 3. Stage 2: Rusty Home Gate (X = 55)
    if (st.activeStageX === X_GATE) {
      const vib = Math.sin(f * 0.85) * 0.025 * st.gateStrain;
      this.rustyGatePivot.rotation.y = (st.gateOpenDeg * Math.PI) / 180 + vib;
      for (let i = 0; i < this.gatePushers.length; i++) {
        const ph = Math.round(((f * 0.35 + i * 1.5) % (Math.PI * 2)) * 6) / 6;
        this.gatePushers[i].updateSprite(`gp_${i}_${ph.toFixed(2)}`, (g, w, h) => drawGatePusher(g, w, h, ph, i as 0 | 1));
      }
    }

    // 4. Stage 3: Problem Bridge (X = 110)
    if (st.activeStageX === X_PROBLEM) {
      this.probSteepGroup.visible = st.probMode === "steep";
      this.probLowGroup.visible = st.probMode === "low";
      if (this.probSteepGroup.visible) {
        const p = st.steepTrainProg;
        const tx = lerp(-7.8, -0.8, p);
        const ty = lerp(1.5, 5.75, p);
        this.probTrain.position.set(tx, ty, 0);
        this.probTrain.rotation.z = 0.56;
        for (let i = 0; i < this.probTrainSmokes.length; i++) {
          const cyc = (f * 0.09 + i * 0.16) % 1;
          this.probTrainSmokes[i].position.set(1.9 - cyc * 1.8, 1.4 + cyc * 1.5, 0);
          this.probTrainSmokes[i].scale.setScalar(0.7 + cyc * 1.9);
        }
      }
      if (this.probLowGroup.visible) {
        this.probShip.position.z = st.probShipZ;
        const cr = st.probCrash;
        this.probDeckL.rotation.z = cr * 0.55;
        this.probDeckL.position.set(-2.75 - cr * 0.8, 1.75 + cr * 0.6, -cr * 1.4);
        this.probDeckR.rotation.z = -cr * 0.62;
        this.probDeckR.position.set(2.75 + cr * 0.8, 1.75 + cr * 0.5, -cr * 1.6);
        for (const sp of this.probSparks) {
          sp.m.visible = cr > 0.02 && cr < 0.95;
          sp.m.position.set(sp.vx * cr * 1.4, 2.0 + sp.vy * cr - 3.5 * cr * cr, sp.vz * cr * 1.4);
        }
      }
    }

    // 5. Stage 4: Macro Engineering Bay (X = 165)
    if (st.activeStageX === X_MACRO) {
      this.macroSplitGroup.visible = st.macroMode === "split";
      this.macroHingeGroup.visible = st.macroMode === "hinge";
      this.macroScherzerGroup.visible = st.macroMode === "scherzer";

      if (this.macroSplitGroup.visible) {
        const sep = st.scissorCut * 0.85;
        this.macroSplitL.position.x = -3.6 - sep;
        this.macroSplitR.position.x = 3.6 + sep;
        const scOpen = (1 - Math.sin(st.scissorCut * Math.PI * 0.5)) * 0.52;
        this.scissorBladeA.rotation.z = scOpen;
        this.scissorBladeB.rotation.z = -scOpen;
      }

      if (this.macroHingeGroup.visible) {
        this.hingeMat.emissiveIntensity = st.hingeStrain * 1.4;
        const shake = st.hingeStrain * Math.sin(f * 1.1) * 0.04;
        if (st.hingeDrop <= 0.01) {
          this.hingeLeafPivot.rotation.z = -st.hingeStrain * 0.18 + shake;
          this.hingeLeafPivot.position.y = 3.0;
          for (const dh of this.doorHinges) dh.position.y = 3.1 + shake * 2;
        } else {
          // Hinges break off & leaf drops nose-first into ocean trough!
          this.hingeLeafPivot.rotation.z = st.hingeDrop * 1.15;
          this.hingeLeafPivot.position.y = 3.0 - st.hingeDrop * 2.2;
          for (const dh of this.doorHinges) dh.position.y = 3.1 - st.hingeDrop * 3.0;
        }
        const spT = clamp((st.hingeDrop - 0.52) / 0.45);
        for (let i = 0; i < this.hingeSplashBalls.length; i++) {
          this.hingeSplashBalls[i].visible = spT > 0.02;
          if (this.hingeSplashBalls[i].visible) {
            const ang = (i / 12) * Math.PI * 2;
            const r = spT * (1.2 + (i % 3) * 0.6);
            const h = Math.sin(spT * Math.PI) * (1.8 + (i % 2) * 0.7);
            this.hingeSplashBalls[i].position.set(1.2 + Math.cos(ang) * r, 0.55 + h, Math.sin(ang) * r * 0.7);
          }
        }
      }

      if (this.macroScherzerGroup.visible) {
        this.scherzerCwMat.emissiveIntensity = st.cwHighlight * 0.65;
        const bob = Math.sin(f * 0.14) * 0.12;
        this.cwForceArrowDown.position.y = 2.15 + bob;
        this.cwForceArrowUp.position.y = 4.25 - bob;

        const ang = (st.macroAngleDeg * Math.PI) / 180;
        const R = 1.45;
        this.scherzerRollGroup.rotation.z = ang;
        this.scherzerRollGroup.position.x = -1.3 - R * ang;

        this.grandpaGroup.visible = st.grandpaVisible;
        if (st.grandpaVisible) {
          // Rock backward in sync with the rolling bridge!
          const rockAngle = -ang * 0.36 + Math.sin(f * 0.09) * 0.06;
          this.grandpaGroup.rotation.z = rockAngle;
          const ph = Math.round(((f * 0.16) % (Math.PI * 2)) * 6) / 6;
          this.grandpaSprite.updateSprite(`gp_rock_${ph.toFixed(2)}`, (g, w, h) => drawGrandpa(g, w, h, ph));
        }
        this.macroShip.position.z = st.macroShipZ;
      }
    }

    // 6. Stage 5: Park See-Saw (X = 220)
    if (st.activeStageX === X_PARK) {
      this.seesawPlank.rotation.z = st.seesawTilt * 0.32;
      this.skinnyGuy.mesh.position.y = 0.06 + st.skinnyFlyY;

      const hPh = Math.round(((f * 0.15) % (Math.PI * 2)) * 4) / 4;
      const sPh = Math.round(((f * 0.32) % (Math.PI * 2)) * 6) / 6;
      this.heavyGuy.updateSprite(`heavy_${hPh.toFixed(2)}`, (g, w, h) => drawSeeSawGuy(g, w, h, "heavy", hPh));
      this.skinnyGuy.updateSprite(`skinny_${sPh.toFixed(2)}`, (g, w, h) => drawSeeSawGuy(g, w, h, "skinny", sPh));

      for (let i = 0; i < this.parkStars.length; i++) {
        this.parkStars[i].visible = st.skinnyFlyY > 0.25;
        if (this.parkStars[i].visible) {
          const a = f * 0.14 + (i * Math.PI * 2) / 5;
          this.parkStars[i].position.set(1.85 + Math.cos(a) * 1.1, 2.5 + st.skinnyFlyY + Math.sin(a) * 0.8, 0.25);
          this.parkStars[i].rotation.y = f * 0.2;
        }
      }
    }

    // 7. Stage 6: Cozy Living Room Couch & TV Remote Toe-Stretch (X = 275)
    if (st.activeStageX === X_COUCH) {
      const hue = 0.55 + Math.sin(f * 0.08) * 0.08;
      this.tvScreenMat.color.setHSL(hue, 0.85, 0.62);
      const stQ = Math.round(st.toeStretch * 16) / 16;
      const phQ = Math.round(((f * 0.28) % (Math.PI * 2)) * 6) / 6;
      this.couchHero.updateSprite(`ch_${stQ.toFixed(2)}_${phQ.toFixed(2)}`, (g, w, h) =>
        drawCouchHero(g, w, h, stQ, phQ)
      );
      this.tvRemoteGroup.rotation.z = Math.sin(f * 0.12) * 0.02;
    }

    // Subtle finale glow pulse on CTA
    if (f >= F_CTA_START) {
      this.signalLampMat.color.set("#22c55e");
    }
  }
}
