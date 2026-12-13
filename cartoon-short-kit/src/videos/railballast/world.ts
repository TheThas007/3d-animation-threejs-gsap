// Realistic PBR 6-Stage 3D World for the 92.40s Tamil Railway Track Ballast (Jallikkal) Short:
// - Stage 1 (X_TRAIN = 0): 4,000-Ton Indian Express Locomotive + Coach on Angular Crushed Granite Ballast Corridor
// - Stage 2 (X_CEMENT = 60): Rigid Concrete Slab Fracture & Buckling Steel Rails (0-3s Hook & Thermal Buckle) + Empty-Wallet Engineer Comedy
// - Stage 3 (X_MACRO = 120): Dark Studio X-Ray Cutaway (Steel Wheel -> Rail -> Concrete Sleepers -> Granite Force Fan & Golden Coil Springs)
// - Stage 4 (X_SKATE = 180): Glossy Smooth River Pebbles Rolling Like Marbles + Ice-Skating Locomotive Comedy
// - Stage 5 (X_MONSOON = 240): Heavy Monsoon Rain Percolating/Draining Through Ballast + Blocked Underground Weeds
// - Stage 6 (X_ROAD = 300): City Tar/Cement Highway (Car & Bus -> Swimming-Pool Pothole with Floating Rubber Ducky & Lifebuoy!)
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  EngineerActor,
  LocomotiveRig,
  makeCementStack,
  makeCityCar,
  makeIndianLocomotive,
  makeRailwayEngineer,
  makeRubberDuckAndBuoy,
  makeTownBus,
} from "./actors";
import { asphaltRoadTex, crackedCementTex, graniteTex, sleeperTex } from "./textures";
import {
  RailBallastState,
  X_CEMENT,
  X_MACRO,
  X_MONSOON,
  X_ROAD,
  X_SKATE,
  X_TRAIN,
  camAt,
  lerp,
} from "./timeline";

function makeForceArrow(dx: number, dy: number, color = "#fbbf24", len = 0.95): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, len, 12), mat);
  shaft.position.y = len * 0.5;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 12), mat);
  cone.position.y = len + 0.14;
  g.add(shaft, cone);
  g.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
  return g;
}

function makeCoilSpring(turns = 5, radius = 0.24, height = 0.95): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: "#facc15",
    emissive: "#ca8a04",
    emissiveIntensity: 0.35,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 0.8,
  });
  for (let i = 0; i < turns; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.048, 10, 22), mat);
    ring.rotation.x = Math.PI / 2 + 0.14;
    ring.position.y = (i + 0.5) * (height / turns);
    g.add(ring);
  }
  return g;
}

function makeInstancedGranite(
  count: number,
  seed0: number,
  box: { xMin: number; xMax: number; yMin: number; yMax: number; zMin: number; zMax: number },
  baseRadius = 0.16
): THREE.InstancedMesh {
  const geo = new THREE.DodecahedronGeometry(baseRadius, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: graniteTex(),
    roughness: 0.82,
    metalness: 0.08,
    flatShading: true,
  });
  const im = new THREE.InstancedMesh(geo, mat, count);
  im.castShadow = true;
  im.receiveShadow = true;
  let seed = seed0;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  const palette = ["#6b7280", "#4b5563", "#9ca3af", "#57534e", "#78716c"];
  for (let i = 0; i < count; i++) {
    dummy.position.set(
      lerp(box.xMin, box.xMax, rnd()),
      lerp(box.yMin, box.yMax, rnd()),
      lerp(box.zMin, box.zMax, rnd())
    );
    dummy.rotation.set(rnd() * Math.PI * 2, rnd() * Math.PI * 2, rnd() * Math.PI * 2);
    dummy.scale.set(0.75 + rnd() * 0.75, 0.65 + rnd() * 0.65, 0.75 + rnd() * 0.75);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
    c.set(palette[Math.floor(rnd() * palette.length)]);
    im.setColorAt(i, c);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  return im;
}

export class RailBallastWorld {
  readonly root = new THREE.Group();

  private skyUniforms!: { topC: { value: THREE.Color }; midC: { value: THREE.Color }; horC: { value: THREE.Color } };
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;

  // Stage 1: Indian Express Corridor (X = 0)
  private locoMain!: LocomotiveRig;
  private coachGroup = new THREE.Group();
  private coachWheels: THREE.Mesh[] = [];
  private seismicRings: THREE.Mesh[] = [];

  // Stage 2: Cracking Cement Track & Empty-Wallet Engineer (X = 60)
  private cementDisasterGroup = new THREE.Group();
  private cementSlabs: Array<{ mesh: THREE.Mesh; basePos: THREE.Vector3; side: number; idx: number }> = [];
  private buckleRailSegs: Array<{ mesh: THREE.Mesh; x: number; baseZ: number }> = [];
  private cementLocoFront!: LocomotiveRig;
  private heatSunOrb = new THREE.Group();
  private walletComedyGroup = new THREE.Group();
  private walletEngineer!: EngineerActor;
  private floatingRupee = new THREE.Group();

  // Stage 3: Dark Engineering X-Ray Cutaway (X = 120)
  private macroWheel!: THREE.Mesh;
  private macroRailGroup = new THREE.Group();
  private macroArrows: THREE.Group[] = [];
  private macroSprings: THREE.Group[] = [];
  private macroBallastMesh!: THREE.InstancedMesh;

  // Stage 4: Round Pebbles & Ice-Skating Train (X = 180)
  private roundPebbles: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; dir: number }> = [];
  private skateLoco!: LocomotiveRig;
  private iceSheet!: THREE.Mesh;

  // Stage 5: Monsoon Rain Drainage & Weed Shield (X = 240)
  private rainStreaks: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number }> = [];
  private drainDrops: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number }> = [];
  private weedSprouts: Array<{ group: THREE.Group; phase: number }> = [];

  // Stage 6: City Highway & Pothole Swimming Pool (X = 300)
  private highwayCleanGroup = new THREE.Group();
  private cleanCar!: THREE.Group;
  private cleanBus!: THREE.Group;
  private potholePoolGroup = new THREE.Group();
  private poolDuck!: THREE.Group;
  private poolBuoy!: THREE.Mesh;
  private poolRipples: THREE.Mesh[] = [];
  private potholeEngineer!: EngineerActor;

  constructor() {
    this.buildSkyAndLights();
    this.buildStageTrain();
    this.buildStageCement();
    this.buildStageMacro();
    this.buildStageSkate();
    this.buildStageMonsoon();
    this.buildStageRoad();
  }

  private buildSkyAndLights() {
    const skyGeo = new THREE.SphereGeometry(380, 28, 18);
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
          vec3 c = mix(horC, midC, smoothstep(0.0,0.24,h)); c = mix(c, topC, smoothstep(0.24,0.80,h));
          gl_FragColor = vec4(c,1.0); }`,
    });
    this.root.add(new THREE.Mesh(skyGeo, skyMat));

    this.hemiLight = new THREE.HemisphereLight("#f0f9ff", "#78716c", 0.92);
    this.root.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight("#fffbeb", 2.35);
    this.sunLight.position.set(16, 26, 18);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 90;
    const d = 22;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.root.add(this.sunLight);
    this.root.add(this.sunLight.target);
  }

  // ---------------- STAGE 1: 4,000-Ton Indian Express on Granite Ballast (X = 0) ----------------
  private buildStageTrain() {
    const st = new THREE.Group();
    st.position.x = X_TRAIN;
    this.root.add(st);

    // Green Tamil Nadu countryside ground
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ color: "#4d7c0f", roughness: 0.92 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    st.add(grass);

    // Trapezoidal Crushed Granite Ballast Bed + 420 Instanced Angular Granite Rocks
    const bedShape = new THREE.Shape();
    bedShape.moveTo(-2.7, 0);
    bedShape.lineTo(-1.85, 0.58);
    bedShape.lineTo(1.85, 0.58);
    bedShape.lineTo(2.7, 0);
    bedShape.closePath();
    const bedGeo = new THREE.ExtrudeGeometry(bedShape, { depth: 36, bevelEnabled: false });
    bedGeo.rotateY(Math.PI / 2);
    bedGeo.translate(-18, 0, 0);
    const bedMesh = new THREE.Mesh(
      bedGeo,
      new THREE.MeshStandardMaterial({ map: graniteTex(), roughness: 0.88, flatShading: true })
    );
    bedMesh.receiveShadow = true;
    st.add(bedMesh);

    st.add(makeInstancedGranite(420, 101, { xMin: -14, xMax: 14, yMin: 0.42, yMax: 0.62, zMin: -1.9, zMax: 1.9 }, 0.15));

    // Pre-stressed Concrete Sleepers & Brushed-Steel Rails
    const slMat = new THREE.MeshStandardMaterial({ map: sleeperTex(), roughness: 0.75 });
    const railMat = new THREE.MeshPhysicalMaterial({ color: "#e2e8f0", metalness: 0.92, roughness: 0.16, clearcoat: 0.7 });
    for (let x = -15; x <= 15; x += 0.72) {
      const sl = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.16, 2.65, 2, 0.03), slMat);
      sl.position.set(x, 0.64, 0);
      sl.castShadow = true;
      sl.receiveShadow = true;
      st.add(sl);
    }
    for (const rz of [-0.78, 0.78]) {
      const rail = new THREE.Mesh(new RoundedBoxGeometry(32, 0.16, 0.10, 2, 0.02), railMat);
      rail.position.set(0, 0.79, rz);
      rail.castShadow = true;
      st.add(rail);
    }

    // Overhead Electric Catenary Masts & Background Trees
    const mastMat = new THREE.MeshStandardMaterial({ color: "#64748b", metalness: 0.7, roughness: 0.35 });
    for (const mx of [-9, 0, 9]) {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.4, 0.18), mastMat);
      pole.position.set(mx, 2.7, -2.5);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.0), mastMat);
      arm.position.set(mx, 5.1, -1.1);
      st.add(pole, arm);
    }
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.75 });
    for (const [tx, tz, sc] of [[-11, -6.5, 1.2], [-5, -7.2, 1.0], [3, -6.8, 1.3], [10, -6.4, 1.1]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.26 * sc, 1.6 * sc, 10), trunkMat);
      tr.position.set(tx, 0.8 * sc, tz);
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * sc, 1), leafMat);
      cr.position.set(tx, 2.1 * sc, tz);
      st.add(tr, cr);
    }

    // Main 4,000-Ton Indian Express Locomotive + Linked Blue Express Coach
    this.locoMain = makeIndianLocomotive(1.0, false);
    this.locoMain.group.position.set(1.4, 0.87, 0);
    st.add(this.locoMain.group);

    const coachBlue = new THREE.MeshPhysicalMaterial({ color: "#1e40af", roughness: 0.26, clearcoat: 0.8 });
    const coachRoof = new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.4, metalness: 0.4 });
    const coachBody = new THREE.Mesh(new RoundedBoxGeometry(6.4, 1.85, 2.08, 3, 0.10), coachBlue);
    coachBody.position.y = 1.92;
    coachBody.castShadow = true;
    const cRoof = new THREE.Mesh(new RoundedBoxGeometry(6.36, 0.16, 2.0, 2, 0.05), coachRoof);
    cRoof.position.y = 2.88;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.44, 0.14, 2.10), new THREE.MeshBasicMaterial({ color: "#facc15" }));
    stripe.position.y = 1.46;
    this.coachGroup.add(coachBody, cRoof, stripe);
    for (let wx = -2.4; wx <= 2.4; wx += 0.95) {
      const win = new THREE.Mesh(
        new RoundedBoxGeometry(0.62, 0.44, 2.12, 2, 0.04),
        new THREE.MeshPhysicalMaterial({ color: "#0f172a", roughness: 0.08, clearcoat: 1.0 })
      );
      win.position.set(wx, 2.05, 0);
      this.coachGroup.add(win);
    }
    for (const bx of [-2.0, 2.0]) {
      for (const wz of [-0.78, 0.78]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.14, 20), railMat);
        wh.rotation.x = Math.PI / 2;
        wh.position.set(bx, 0.40, wz);
        this.coachGroup.add(wh);
        this.coachWheels.push(wh);
      }
    }
    this.coachGroup.position.set(-5.5, 0.87, 0);
    st.add(this.coachGroup);

    // Pulsing Golden Seismic Shockwave Rings for 100 km/h shot
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.2, 1.48, 36),
        new THREE.MeshBasicMaterial({ color: "#fbbf24", side: THREE.DoubleSide, transparent: true, opacity: 0 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0.8, 0.06, 0);
      st.add(ring);
      this.seismicRings.push(ring);
    }
  }

  // ---------------- STAGE 2: Cracking Cement Track & Wallet Comedy (X = 60) ----------------
  private buildStageCement() {
    const st = new THREE.Group();
    st.position.x = X_CEMENT;
    this.root.add(st);

    const earth = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 34),
      new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.95 })
    );
    earth.rotation.x = -Math.PI / 2;
    earth.receiveShadow = true;
    st.add(earth);

    // --- Sub-scene A: Rigid Concrete Road Slab Fracturing & Steel Rails Buckling ---
    st.add(this.cementDisasterGroup);
    const slabMat = new THREE.MeshStandardMaterial({ map: crackedCementTex(), roughness: 0.78 });
    const magmaCrack = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.12, 1.3),
      new THREE.MeshStandardMaterial({ color: "#1c1917", emissive: "#ea580c", emissiveIntensity: 0.9 })
    );
    magmaCrack.position.y = 0.08;
    this.cementDisasterGroup.add(magmaCrack);

    for (let idx = 0; idx < 8; idx++) {
      for (const side of [-1, 1]) {
        const x = -4.2 + idx * 1.2;
        const z = side * 0.92;
        const slab = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.34, 1.75, 2, 0.03), slabMat);
        const basePos = new THREE.Vector3(x, 0.18, z);
        slab.position.copy(basePos);
        slab.castShadow = true;
        slab.receiveShadow = true;
        this.cementDisasterGroup.add(slab);
        this.cementSlabs.push({ mesh: slab, basePos, side, idx });
      }
    }

    const railMat = new THREE.MeshPhysicalMaterial({ color: "#f1f5f9", metalness: 0.94, roughness: 0.14, clearcoat: 0.8 });
    for (let i = 0; i < 26; i++) {
      const x = -5.0 + i * 0.4;
      for (const baseZ of [-0.75, 0.75]) {
        const seg = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.16, 0.11, 2, 0.02), railMat);
        seg.position.set(x, 0.43, baseZ);
        seg.castShadow = true;
        this.cementDisasterGroup.add(seg);
        this.buckleRailSegs.push({ mesh: seg, x, baseZ });
      }
    }

    this.cementLocoFront = makeIndianLocomotive(0.92, false);
    this.cementLocoFront.group.position.set(-5.4, 0.50, 0);
    this.cementDisasterGroup.add(this.cementLocoFront.group);

    // Blazing 3D Heat Sun Orb above slab during heat_buckle
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 20, 16),
      new THREE.MeshStandardMaterial({ color: "#fde047", emissive: "#f97316", emissiveIntensity: 1.8 })
    );
    this.heatSunOrb.add(sunCore);
    this.heatSunOrb.position.set(1.6, 4.4, -2.2);
    this.cementDisasterGroup.add(this.heatSunOrb);

    // --- Sub-scene B: Empty-Wallet Railway Engineer Comedy ("சிமெண்ட் வாங்க காசு இல்லையா?") ---
    st.add(this.walletComedyGroup);
    const pad = new THREE.Mesh(
      new RoundedBoxGeometry(7.2, 0.14, 5.2, 2, 0.04),
      new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.7 })
    );
    pad.position.y = 0.07;
    pad.receiveShadow = true;
    this.walletComedyGroup.add(pad);

    this.walletEngineer = makeRailwayEngineer();
    this.walletEngineer.group.position.set(-0.65, 0.14, 0.25);
    this.walletComedyGroup.add(this.walletEngineer.group);

    const bags1 = makeCementStack();
    bags1.position.set(1.15, 0.14, -0.2);
    const bags2 = makeCementStack();
    bags2.position.set(2.05, 0.14, 0.15);
    this.walletComedyGroup.add(bags1, bags2);

    // Oversized Open Empty Brown Wallet + Crossed-Out Golden Coin
    const leather = new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.65 });
    const wLeft = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.30, 0.06, 2, 0.02), leather);
    wLeft.position.set(-0.20, 0, 0);
    wLeft.rotation.y = 0.35;
    const wRight = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.30, 0.06, 2, 0.02), leather);
    wRight.position.set(0.20, 0, 0);
    wRight.rotation.y = -0.35;
    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.05, 22),
      new THREE.MeshPhysicalMaterial({ color: "#facc15", metalness: 0.85, roughness: 0.2 })
    );
    coin.rotation.x = Math.PI / 2;
    coin.position.set(0, 0.45, 0);
    const slash = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.08, 0.08),
      new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#dc2626", emissiveIntensity: 0.6 })
    );
    slash.position.set(0, 0.45, 0.03);
    slash.rotation.z = 0.72;
    this.floatingRupee.add(wLeft, wRight, coin, slash);
    this.floatingRupee.position.set(0.22, 1.55, 0.55);
    this.walletComedyGroup.add(this.floatingRupee);
  }

  // ---------------- STAGE 3: Dark Studio X-Ray Engineering Cutaway (X = 120) ----------------
  private buildStageMacro() {
    const st = new THREE.Group();
    st.position.x = X_MACRO;
    this.root.add(st);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 32),
      new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.65, metalness: 0.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    st.add(floor);

    // Subsoil Earth Layer + Cutaway Glass Frame
    const soil = new THREE.Mesh(
      new RoundedBoxGeometry(6.8, 0.55, 3.2, 2, 0.05),
      new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 0.9 })
    );
    soil.position.y = 0.28;
    st.add(soil);

    // 380 Sharp Faceted Angular Granite Stones inside Cutaway Matrix
    this.macroBallastMesh = makeInstancedGranite(
      380,
      303,
      { xMin: -3.1, xMax: 3.1, yMin: 0.66, yMax: 1.82, zMin: -1.35, zMax: 1.35 },
      0.20
    );
    st.add(this.macroBallastMesh);

    // Transparent Glass Cutaway Front Window Rim
    const glassFront = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 1.45, 0.06),
      new THREE.MeshPhysicalMaterial({
        color: "#bae6fd",
        transparent: true,
        opacity: 0.16,
        roughness: 0.06,
        clearcoat: 1.0,
      })
    );
    glassFront.position.set(0, 1.25, 1.54);
    st.add(glassFront);

    // Concrete Sleepers + Brushed Steel Rail + Giant Steel Train Wheel on Top
    const slMat = new THREE.MeshStandardMaterial({ map: sleeperTex(), roughness: 0.7 });
    const railMat = new THREE.MeshPhysicalMaterial({ color: "#f1f5f9", metalness: 0.94, roughness: 0.14, clearcoat: 0.8 });
    for (const sx of [-2.2, -1.1, 0, 1.1, 2.2]) {
      const sl = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.26, 2.8, 2, 0.04), slMat);
      sl.position.set(sx, 2.02, 0);
      sl.castShadow = true;
      this.macroRailGroup.add(sl);
    }
    const railWeb = new THREE.Mesh(new RoundedBoxGeometry(6.4, 0.24, 0.14, 2, 0.02), railMat);
    railWeb.position.set(0, 2.27, 0.65);
    const railHead = new THREE.Mesh(new RoundedBoxGeometry(6.4, 0.10, 0.24, 2, 0.02), railMat);
    railHead.position.set(0, 2.38, 0.65);
    this.macroRailGroup.add(railWeb, railHead);

    this.macroWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.22, 32), railMat);
    this.macroWheel.rotation.x = Math.PI / 2;
    this.macroWheel.position.set(0, 3.18, 0.65);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.06, 32), railMat);
    flange.position.y = -0.11;
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.29, 24),
      new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.7, roughness: 0.3 })
    );
    const spoke = new THREE.Mesh(
      new RoundedBoxGeometry(1.24, 0.26, 0.15, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.35 })
    );
    const spoke2 = spoke.clone();
    spoke2.rotation.y = Math.PI / 2;
    this.macroWheel.add(flange, hub, spoke, spoke2);
    this.macroRailGroup.add(this.macroWheel);
    st.add(this.macroRailGroup);

    // 7 Fanning Golden Load-Distribution Force Arrows
    const angles = [-0.65, -0.42, -0.20, 0, 0.20, 0.42, 0.65];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const arr = makeForceArrow(Math.sin(a), -Math.cos(a), "#fbbf24", 1.05);
      arr.position.set(a * 2.1, 1.92, 1.62);
      st.add(arr);
      this.macroArrows.push(arr);
    }

    // 5 Golden 3D Helical Coil Springs inside the Ballast Mattress
    for (const sx of [-2.0, -1.0, 0, 1.0, 2.0]) {
      const sp = makeCoilSpring(5, 0.24, 1.05);
      sp.position.set(sx, 0.72, 1.42);
      st.add(sp);
      this.macroSprings.push(sp);
    }
  }

  // ---------------- STAGE 4: Smooth Round Pebbles & Ice-Skating Locomotive (X = 180) ----------------
  private buildStageSkate() {
    const st = new THREE.Group();
    st.position.x = X_SKATE;
    this.root.add(st);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 34),
      new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.75 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    st.add(ground);

    // Glossy Frozen Ice-Rink Sheen Strip for Comedy Ice-Skating!
    this.iceSheet = new THREE.Mesh(
      new RoundedBoxGeometry(14, 0.08, 5.4, 2, 0.03),
      new THREE.MeshPhysicalMaterial({
        color: "#bae6fd",
        roughness: 0.05,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      })
    );
    this.iceSheet.position.y = 0.04;
    st.add(this.iceSheet);

    // 95 Ultra-Glossy Wet Smooth Round River Pebbles (SphereGeometry -> Zero Grip!)
    const pebbleCols = ["#94a3b8", "#64748b", "#cbd5e1", "#a8a29e", "#78716c"];
    let seed = 707;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const pGeo = new THREE.SphereGeometry(0.22, 18, 14);
    for (let i = 0; i < 95; i++) {
      const pMat = new THREE.MeshPhysicalMaterial({
        color: pebbleCols[i % pebbleCols.length],
        roughness: 0.08,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });
      const m = new THREE.Mesh(pGeo, pMat);
      const bx = lerp(-4.5, 4.5, rnd());
      const by = 0.22 + rnd() * 0.42;
      const bz = lerp(-1.6, 1.6, rnd());
      m.position.set(bx, by, bz);
      m.scale.set(1.15, 0.82, 1.0);
      m.castShadow = true;
      st.add(m);
      this.roundPebbles.push({ mesh: m, baseX: bx, baseY: by, baseZ: bz, dir: bz >= 0 ? 1 : -1 });
    }

    // Mini Indian Express Locomotive Wearing Chrome Figure-Skate Blades!
    this.skateLoco = makeIndianLocomotive(0.78, true);
    this.skateLoco.group.position.set(0, 0.72, 0);
    st.add(this.skateLoco.group);
  }

  // ---------------- STAGE 5: Heavy Monsoon Rain Drainage & Blocked Weeds (X = 240) ----------------
  private buildStageMonsoon() {
    const st = new THREE.Group();
    st.position.x = X_MONSOON;
    this.root.add(st);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 32),
      new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    st.add(floor);

    // Rich Brown Earth Subsoil Base
    const soil = new THREE.Mesh(
      new RoundedBoxGeometry(7.2, 0.82, 3.4, 2, 0.05),
      new THREE.MeshStandardMaterial({ color: "#5c3a21", roughness: 0.92 })
    );
    soil.position.y = 0.41;
    st.add(soil);

    // Angular Crushed Granite Armor Bed Above Soil
    st.add(
      makeInstancedGranite(360, 505, { xMin: -3.2, xMax: 3.2, yMin: 0.92, yMax: 2.02, zMin: -1.4, zMax: 1.4 }, 0.19)
    );

    const slMat = new THREE.MeshStandardMaterial({ map: sleeperTex(), roughness: 0.72 });
    const railMat = new THREE.MeshPhysicalMaterial({ color: "#e2e8f0", metalness: 0.9, roughness: 0.18 });
    for (const sx of [-2.2, -1.1, 0, 1.1, 2.2]) {
      const sl = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.24, 2.7, 2, 0.04), slMat);
      sl.position.set(sx, 2.18, 0);
      st.add(sl);
    }
    for (const rz of [-0.75, 0.75]) {
      const r = new THREE.Mesh(new RoundedBoxGeometry(6.6, 0.18, 0.12, 2, 0.02), railMat);
      r.position.set(0, 2.38, rz);
      st.add(r);
    }

    // 60 Falling Monsoon Rain Streaks
    const rainMat = new THREE.MeshBasicMaterial({ color: "#bae6fd", transparent: true, opacity: 0.72 });
    const rainGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.58, 6);
    for (let i = 0; i < 60; i++) {
      const m = new THREE.Mesh(rainGeo, rainMat);
      const x = -4.2 + (i % 15) * 0.6;
      const z = -1.6 + Math.floor(i / 15) * 1.05;
      m.rotation.z = 0.12;
      st.add(m);
      this.rainStreaks.push({ mesh: m, x, z, phase: (i * 0.17) % 1 });
    }

    // 36 Glowing Cyan Water Droplets Percolating Straight Down & Out Sides!
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: "#38bdf8",
      emissive: "#0284c7",
      emissiveIntensity: 0.75,
      roughness: 0.1,
      clearcoat: 1.0,
    });
    const dropGeo = new THREE.SphereGeometry(0.085, 10, 10);
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(dropGeo, dropMat);
      const x = -2.8 + (i % 9) * 0.7;
      const z = 1.48;
      st.add(m);
      this.drainDrops.push({ mesh: m, x, z, phase: (i * 0.23) % 1 });
    }

    // 10 Underground Green Weed/Root Sprouts Blocked by Heavy Granite Ceiling!
    const weedMat = new THREE.MeshStandardMaterial({ color: "#22c55e", emissive: "#15803d", emissiveIntensity: 0.25, roughness: 0.5 });
    for (let i = 0; i < 10; i++) {
      const wg = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.52, 8), weedMat);
      stem.position.y = 0.26;
      const leafL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), weedMat);
      leafL.scale.set(1.6, 0.45, 0.8);
      leafL.position.set(-0.12, 0.46, 0);
      leafL.rotation.z = 0.4;
      const leafR = leafL.clone();
      leafR.position.x = 0.12;
      leafR.rotation.z = -0.4;
      wg.add(stem, leafL, leafR);
      wg.position.set(-2.5 + i * 0.56, 0.22, 1.56);
      st.add(wg);
      this.weedSprouts.push({ group: wg, phase: i * 0.4 });
    }
  }

  // ---------------- STAGE 6: City Highway & "Swimming Pool" Pothole Comedy (X = 300) ----------------
  private buildStageRoad() {
    const st = new THREE.Group();
    st.position.x = X_ROAD;
    this.root.add(st);

    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ color: "#65a30d", roughness: 0.9 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    st.add(grass);

    const road = new THREE.Mesh(
      new RoundedBoxGeometry(26, 0.12, 6.2, 2, 0.03),
      new THREE.MeshStandardMaterial({ map: asphaltRoadTex(), roughness: 0.82 })
    );
    road.position.y = 0.06;
    road.receiveShadow = true;
    st.add(road);

    // Concrete Sidewalk Curbs
    const curbMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.7 });
    for (const cz of [-3.35, 3.35]) {
      const curb = new THREE.Mesh(new RoundedBoxGeometry(26, 0.22, 0.55, 2, 0.03), curbMat);
      curb.position.set(0, 0.11, cz);
      st.add(curb);
    }

    // --- Sub-mode A: Clean Highway with Car & Tamil Nadu Bus ---
    st.add(this.highwayCleanGroup);
    this.cleanCar = makeCityCar("#ef4444");
    this.cleanCar.position.set(-2.0, 0.12, 1.45);
    this.cleanBus = makeTownBus();
    this.cleanBus.position.set(2.2, 0.12, -1.45);
    this.cleanBus.rotation.y = Math.PI;
    this.highwayCleanGroup.add(this.cleanCar, this.cleanBus);

    // --- Sub-mode B: Giant Water-Filled "Swimming Pool" Pothole! ---
    st.add(this.potholePoolGroup);
    // Cracked asphalt rim chunks around the pothole pool
    const chunkMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.9 });
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), chunkMat);
      ch.position.set(Math.cos(ang) * 2.15, 0.16, 0.25 + Math.sin(ang) * 1.65);
      ch.scale.set(1.3, 0.55, 1.1);
      this.potholePoolGroup.add(ch);
    }

    // Glossy Turquoise Swimming-Pool Water Disc inside Pothole!
    const poolWater = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.05, 0.08, 32),
      new THREE.MeshPhysicalMaterial({
        color: "#06b6d4",
        emissive: "#0891b2",
        emissiveIntensity: 0.28,
        roughness: 0.06,
        metalness: 0.12,
        clearcoat: 1.0,
      })
    );
    poolWater.scale.set(1.05, 1.0, 0.80);
    poolWater.position.set(0, 0.11, 0.25);
    this.potholePoolGroup.add(poolWater);

    const { duck, buoy } = makeRubberDuckAndBuoy();
    this.poolDuck = duck;
    this.poolBuoy = buoy;
    this.potholePoolGroup.add(this.poolDuck, this.poolBuoy);

    for (let i = 0; i < 3; i++) {
      const rip = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.53, 28),
        new THREE.MeshBasicMaterial({ color: "#e0f2fe", side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
      );
      rip.rotation.x = -Math.PI / 2;
      rip.position.set(0, 0.16, 0.25);
      this.potholePoolGroup.add(rip);
      this.poolRipples.push(rip);
    }

    const haltedCar = makeCityCar("#ef4444");
    haltedCar.position.set(-1.95, 0.12, -1.45);
    haltedCar.rotation.y = -0.22;
    this.potholeEngineer = makeRailwayEngineer();
    this.potholeEngineer.group.position.set(1.75, 0.12, -1.05);
    this.potholeEngineer.group.rotation.y = -0.30;
    this.potholePoolGroup.add(haltedCar, this.potholeEngineer.group);
  }

  // ---------------- Deterministic Per-Frame World & Camera Update ----------------
  update(frame: number, st: RailBallastState, camera: THREE.PerspectiveCamera) {
    // 1. Sky & Dynamic Sun Shadow Target centered on activeStageX
    if (st.skyMode === "sunset") {
      this.skyUniforms.topC.value.set("#312e81");
      this.skyUniforms.midC.value.set("#f97316");
      this.skyUniforms.horC.value.set("#fde047");
      this.sunLight.color.set("#fed7aa");
      this.sunLight.intensity = 2.5;
    } else if (st.skyMode === "storm") {
      this.skyUniforms.topC.value.set("#0f172a");
      this.skyUniforms.midC.value.set("#334155");
      this.skyUniforms.horC.value.set("#64748b");
      this.sunLight.color.set("#cbd5e1");
      this.sunLight.intensity = 1.45;
    } else if (st.skyMode === "dark") {
      this.skyUniforms.topC.value.set("#020617");
      this.skyUniforms.midC.value.set("#0f172a");
      this.skyUniforms.horC.value.set("#1e293b");
      this.sunLight.color.set("#f8fafc");
      this.sunLight.intensity = 2.3;
    } else if (st.skyMode === "heat") {
      this.skyUniforms.topC.value.set("#b45309");
      this.skyUniforms.midC.value.set("#f59e0b");
      this.skyUniforms.horC.value.set("#fef3c7");
      this.sunLight.color.set("#fff7ed");
      this.sunLight.intensity = 2.6;
    } else {
      this.skyUniforms.topC.value.set("#1d4ed8");
      this.skyUniforms.midC.value.set("#60a5fa");
      this.skyUniforms.horC.value.set("#e0f2fe");
      this.sunLight.color.set("#fffbeb");
      this.sunLight.intensity = 2.35;
    }

    this.sunLight.position.set(st.activeStageX + 14, 24, 16);
    this.sunLight.target.position.set(st.activeStageX, 1.2, 0);
    this.sunLight.target.updateMatrixWorld();

    // 2. Stage 1: Indian Express Train Motion & Seismic Rings
    const wheelSpin = -frame * (st.trainSpeedKmh / 85) * 0.24;
    for (const w of this.locoMain.wheels) w.rotation.z = wheelSpin;
    for (const w of this.coachWheels) w.rotation.z = wheelSpin;
    const trainCruiseX = Math.sin(frame * 0.025) * 1.1;
    this.locoMain.group.position.x = 1.6 + trainCruiseX;
    this.locoMain.group.position.y = 0.87 + Math.sin(frame * 0.45) * 0.012;
    this.coachGroup.position.x = -5.3 + trainCruiseX;

    for (let i = 0; i < this.seismicRings.length; i++) {
      const ring = this.seismicRings[i];
      if (st.seismicPulse > 0) {
        const p = ((frame * 0.04 + i * 0.25) % 1 + 1) % 1;
        ring.scale.setScalar(1 + p * 4.2);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.72;
      } else {
        (ring.material as THREE.MeshBasicMaterial).opacity = 0;
      }
    }

    // 3. Stage 2: Cement Crack & Buckling Rails vs Empty-Wallet Engineer
    const isWallet = st.cementMode === "no_money";
    this.walletComedyGroup.visible = isWallet;
    this.cementDisasterGroup.visible = !isWallet;
    this.heatSunOrb.visible = st.cementMode === "heat_buckle";
    this.heatSunOrb.scale.setScalar(1 + Math.sin(frame * 0.15) * 0.08);

    const cr = st.crackAmount;
    for (const sl of this.cementSlabs) {
      const wave = Math.sin(sl.idx * 1.2 + frame * 0.08);
      sl.mesh.position.x = sl.basePos.x;
      sl.mesh.position.z = sl.basePos.z + sl.side * cr * (0.28 + Math.abs(wave) * 0.14);
      sl.mesh.position.y = sl.basePos.y + cr * Math.abs(wave) * 0.22;
      sl.mesh.rotation.x = sl.side * cr * 0.24 * wave;
      sl.mesh.rotation.z = cr * 0.14 * wave;
    }
    for (const rs of this.buckleRailSegs) {
      const sWave = Math.sin(rs.x * 1.15 + frame * 0.05) * cr * 0.52;
      rs.mesh.position.z = rs.baseZ + sWave;
      rs.mesh.position.y = 0.43 + Math.abs(sWave) * 0.35;
      rs.mesh.rotation.y = -Math.cos(rs.x * 1.15 + frame * 0.05) * cr * 0.48;
    }
    this.cementLocoFront.group.position.x = -4.2 + Math.min(1.6, (frame % 140) * 0.014);
    for (const w of this.cementLocoFront.wheels) w.rotation.z = -frame * 0.18;

    if (isWallet) {
      const sh = Math.sin(frame * 0.16);
      this.walletEngineer.armL.rotation.z = -0.18 + sh * 0.16;
      this.walletEngineer.armR.rotation.z = 0.18 - sh * 0.16;
      this.walletEngineer.head.rotation.y = Math.sin(frame * 0.12) * 0.24;
      this.floatingRupee.position.y = 1.55 + Math.sin(frame * 0.14) * 0.10;
      this.floatingRupee.rotation.y = Math.sin(frame * 0.08) * 0.35;
    }

    // 4. Stage 3: X-Ray Engineering Cutaway (Load Arrows vs Spring Mattress)
    const isSpring = st.macroMode === "spring_lock";
    const bounce = isSpring ? st.springCompress * 0.16 : Math.sin(frame * 0.18) * 0.025;
    this.macroWheel.rotation.z = -frame * 0.18;
    this.macroRailGroup.position.y = -bounce;

    for (let i = 0; i < this.macroArrows.length; i++) {
      const arr = this.macroArrows[i];
      arr.visible = !isSpring;
      const pulse = 0.88 + 0.18 * Math.sin(frame * 0.20 - i * 0.35);
      arr.scale.setScalar(st.loadArrowGlow * pulse);
    }
    for (const sp of this.macroSprings) {
      sp.visible = isSpring;
      sp.scale.y = Math.max(0.55, 1.0 - bounce * 1.35);
    }

    // 5. Stage 4: Round Pebbles & Ice-Skating Locomotive Comedy
    const sk = st.skateActive;
    const sway = st.skateSway * sk;
    this.iceSheet.visible = sk > 0.05;
    this.skateLoco.group.visible = sk > 0.05;
    this.skateLoco.group.position.z = sway * 0.92;
    this.skateLoco.group.position.x = Math.sin(frame * 0.06) * 0.65;
    this.skateLoco.group.rotation.y = sway * 0.36;
    this.skateLoco.group.rotation.x = sway * 0.12;

    for (let i = 0; i < this.roundPebbles.length; i++) {
      const p = this.roundPebbles[i];
      const wob = Math.sin(frame * 0.12 + i) * 0.05;
      p.mesh.position.x = p.baseX + wob + sk * Math.sin(frame * 0.09 + i * 0.7) * 0.35;
      p.mesh.position.z = p.baseZ + sk * p.dir * (0.45 + 0.25 * Math.sin(frame * 0.11 + i));
      p.mesh.rotation.x = frame * 0.08 * p.dir;
      p.mesh.rotation.z = frame * 0.10;
    }

    // 6. Stage 5: Monsoon Rain Drainage & Blocked Weeds
    for (const r of this.rainStreaks) {
      r.mesh.visible = st.rainIntensity > 0.02;
      const u = ((frame * 0.075 + r.phase) % 1 + 1) % 1;
      r.mesh.position.set(r.x - u * 0.4, 4.6 - u * 3.8, r.z);
    }
    for (const d of this.drainDrops) {
      d.mesh.visible = st.rainIntensity > 0.02;
      const u = ((frame * 0.045 + d.phase) % 1 + 1) % 1;
      const spreadX = d.x * (1 + u * 0.22);
      d.mesh.position.set(spreadX, 2.15 - u * 1.65, d.z);
    }
    for (const w of this.weedSprouts) {
      const grow = st.weedAttempt * (0.72 + 0.25 * Math.sin(frame * 0.15 + w.phase));
      w.group.visible = st.weedAttempt > 0.02;
      // Grows up from soil y=0.22 and squashes flat against ballast ceiling y=0.86!
      w.group.scale.set(1 + grow * 0.35, Math.min(1.15, 0.2 + grow * 1.1), 1);
    }

    // 7. Stage 6: City Highway vs Swimming-Pool Pothole
    const isPool = st.roadMode === "pothole_pool";
    this.highwayCleanGroup.visible = !isPool;
    this.potholePoolGroup.visible = isPool;

    if (!isPool) {
      const t = (frame % 150) / 150;
      this.cleanCar.position.x = lerp(-3.6, 3.6, t);
      this.cleanBus.position.x = lerp(3.8, -3.8, t);
    } else {
      this.poolDuck.position.set(-0.45 + Math.sin(frame * 0.07) * 0.22, 0.24 + Math.sin(frame * 0.18) * 0.04, 0.25);
      this.poolDuck.rotation.y = Math.sin(frame * 0.05) * 0.45;
      this.poolBuoy.position.set(0.65, 0.19 + Math.cos(frame * 0.16) * 0.03, 0.35);
      this.poolBuoy.rotation.z = frame * 0.03;
      for (let i = 0; i < this.poolRipples.length; i++) {
        const rp = this.poolRipples[i];
        const p = ((frame * 0.03 + i * 0.33) % 1 + 1) % 1;
        rp.scale.setScalar(0.6 + p * 2.4);
        (rp.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.65;
      }
      const waveArm = Math.sin(frame * 0.22);
      this.potholeEngineer.armL.rotation.z = -0.55 + waveArm * 0.22;
      this.potholeEngineer.armR.rotation.z = 0.55 - waveArm * 0.22;
    }

    // 8. Apply Camera Choreography
    const pose = camAt(frame);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();
  }
}
