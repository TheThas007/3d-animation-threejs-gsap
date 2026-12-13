// Complete 3D Mechanical & Civil Cutaway World for the 74.5s Tamil Iranaimadu Tank Short (Kilinochchi, 1902):
// - Stage 1 (X=0): Iranaimadu 3km Earthen Bund Cross-Section, 36ft Turquoise Reservoir, Clay Core Wall, Granite Riprap,
//   Shot 3 Plain-Mud Seepage Breach Demo, and Sunlit Kilinochchi Valley
// - Stage 2 (X=45): Macro Bay A - Dark Studio Cutaway Concrete Sluice Tower, Spinning Iron Handwheel, Threaded Screw-Spindle,
//   Sliding Iron Sluice Gate, Pressure-Dissipating Chamber (Bisokotuwa Valve Well) & Controlled Culvert Outflow
// - Stage 3 (X=90): Sunlit Kilinochchi 30km Left Bank & Right Bank Main Canals, Head Regulator Gates & Terraced Paddy Fields
// - Stage 4 (X=135): Macro Bay B - 14 Curved Steel Radial Spillway Gates (Tainter Gates), Hoist Winches, Monsoon Rain & Flood Discharge
import * as THREE from "three";
import {
  TankState,
  X_CANAL,
  X_SLUICE,
  X_SPILL,
  camAt,
  clamp,
  lerp,
} from "./timeline";
import {
  clayCoreTex,
  concreteDamTex,
  earthSoilTex,
  graniteRiprapTex,
  paddyGrassTex,
} from "./textures";

/** Create a clean 3D trapezoidal extruded dam prism centered in X, extruded along Z */
function makeTrapezoidPrism(botW: number, topW: number, height: number, depth: number, mat: THREE.Material): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(-botW / 2, 0);
  s.lineTo(botW / 2, 0);
  s.lineTo(topW / 2, height);
  s.lineTo(-topW / 2, height);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** 3D horizontal red/cyan flow arrow pointing +X */
function makeFlowArrow(length: number, color: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.75, roughness: 0.25 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, length, 10), mat);
  shaft.rotation.z = -Math.PI / 2;
  shaft.position.x = length / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 10), mat);
  head.rotation.z = -Math.PI / 2;
  head.position.x = length + 0.18;
  g.add(shaft, head);
  return g;
}

export class IranaimaduWorld {
  readonly root = new THREE.Group();

  // Stage 1: Main Iranaimadu Tank Cross-Section (X=0)
  private earthFrontMat!: THREE.MeshStandardMaterial;
  private grassSlopeMat!: THREE.MeshStandardMaterial;
  private reservoirMesh!: THREE.Mesh;
  private waterWaveRings: THREE.Mesh[] = [];
  private clayCoreGroup = new THREE.Group();
  private riprapStones: THREE.Mesh[] = [];
  private breachGroup = new THREE.Group();
  private breachJet!: THREE.Mesh;
  private breachBubbles: THREE.Mesh[] = [];
  private breachMudBlocks: Array<{ mesh: THREE.Mesh; base: THREE.Vector3; vx: number; vy: number }> = [];
  private seepageArrowsGroup = new THREE.Group();
  private safeHaloMat!: THREE.MeshBasicMaterial;
  private baseCulvertGroup = new THREE.Group();

  // Stage 2: Macro Bay A - Sluice Valve Tower & Pressure Chamber (X=45)
  private handwheelGroup = new THREE.Group();
  private spindleMesh!: THREE.Mesh;
  private ironGateMesh!: THREE.Mesh;
  private chamberWaterMesh!: THREE.Mesh;
  private chamberSwirlBubbles: THREE.Mesh[] = [];
  private culvertStreamMesh!: THREE.Mesh;
  private culvertDrops: THREE.Mesh[] = [];

  // Stage 3: Kilinochchi Left & Right Bank Canals + Paddy Fields (X=90)
  private canalGateL!: THREE.Mesh;
  private canalGateR!: THREE.Mesh;
  private canalWaterL!: THREE.Mesh;
  private canalWaterR!: THREE.Mesh;
  private canalPulsesL: THREE.Mesh[] = [];
  private canalPulsesR: THREE.Mesh[] = [];
  private paddyPlots: THREE.MeshStandardMaterial[] = [];

  // Stage 4: Macro Bay B - 14 Curved Steel Radial Spillway Gates (X=135)
  private spillResWater!: THREE.Mesh;
  private radialGates: THREE.Group[] = [];
  private hoistDrums: THREE.Mesh[] = [];
  private spillJets: THREE.Mesh[] = [];
  private spillFoamBalls: THREE.Mesh[] = [];
  private rainDrops: THREE.Mesh[] = [];

  constructor() {
    this.buildLightsAndEnvironment();
    this.buildMainTankStage();
    this.buildSluiceMacroBay();
    this.buildCanalStage();
    this.buildSpillwayMacroBay();
  }

  private buildLightsAndEnvironment() {
    // Crisp bright sunlit sky dome
    const skyGeo = new THREE.SphereGeometry(320, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topC: { value: new THREE.Color("#1d4ed8") },
        midC: { value: new THREE.Color("#60a5fa") },
        horC: { value: new THREE.Color("#e0f2fe") },
      },
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 topC; uniform vec3 midC; uniform vec3 horC; varying vec3 vP;
        void main(){ float h = clamp(normalize(vP).y,0.0,1.0);
          vec3 c = mix(horC, midC, smoothstep(0.0,0.22,h)); c = mix(c, topC, smoothstep(0.22,0.78,h));
          gl_FragColor = vec4(c,1.0); }`,
    });
    this.root.add(new THREE.Mesh(skyGeo, skyMat));

    this.root.add(new THREE.HemisphereLight("#e0f2fe", "#4d7c3f", 1.25));
    const sun = new THREE.DirectionalLight("#fff8e1", 2.2);
    sun.position.set(22, 38, 26);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 110;
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -12;
    sun.shadow.bias = -0.0005;
    this.root.add(sun);

    const rim = new THREE.DirectionalLight("#bae6fd", 0.85);
    rim.position.set(-16, 14, -14);
    this.root.add(rim);

    // Wide lush Kilinochchi tropical valley floor under Stage 1 (X=0) and Stage 3 (X=90)
    const groundMat = new THREE.MeshStandardMaterial({ map: paddyGrassTex(), roughness: 0.92 });
    const g1 = new THREE.Mesh(new THREE.PlaneGeometry(54, 90), groundMat);
    g1.rotation.x = -Math.PI / 2;
    g1.position.set(0, 0, 0);
    g1.receiveShadow = true;
    this.root.add(g1);

    const g3 = new THREE.Mesh(new THREE.PlaneGeometry(54, 90), groundMat);
    g3.rotation.x = -Math.PI / 2;
    g3.position.set(X_CANAL, 0, 0);
    g3.receiveShadow = true;
    this.root.add(g3);

    // Fluffy tropical clouds above Stage 1 & Stage 3
    const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });
    for (const [cx, cy, cz, sc] of [
      [-12, 12, -22, 1.5], [10, 14, -24, 1.8], [0, 16, -30, 1.9],
      [X_CANAL - 10, 14, -22, 1.6], [X_CANAL + 12, 13, -24, 1.7],
    ]) {
      const cl = new THREE.Group();
      for (const [ox, oy, r] of [[0, 0, 1.5], [1.4, -0.2, 1.15], [-1.3, -0.3, 1.1]]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
        puff.position.set(ox, oy, 0);
        cl.add(puff);
      }
      cl.position.set(cx, cy, cz);
      cl.scale.setScalar(sc);
      this.root.add(cl);
    }

    // Dark engineering studio enclosures behind Macro Bay A (X_SLUICE=45) and Macro Bay B (X_SPILL=135)
    // Large floor bench (28 x 26 at z=4) prevents any sky/grass bleed at bottom of 9:16 portrait frames!
    const bayBackMat = new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.85, metalness: 0.1 });
    const bayBenchMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.65, metalness: 0.22 });
    for (const bx of [X_SLUICE, X_SPILL]) {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(34, 30), bayBackMat);
      wall.position.set(bx, 6.0, -4.5);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(34, 0.4, 28), bayBenchMat);
      bench.position.set(bx, 0.0, 4.5);
      const spot = new THREE.PointLight("#fff8eb", 22, 24, 1.3);
      spot.position.set(bx + 1.5, 8.2, 6.5);
      const fill = new THREE.PointLight("#7dd3fc", 10, 22, 1.3);
      fill.position.set(bx - 3.0, 5.2, 5.0);
      this.root.add(wall, bench, spot, fill);
    }
  }

  private buildMainTankStage() {
    // Stage 1 (X=0): Textbook 3D Engineering Cross-Section of the 1902 Iranaimadu 3km Earthen Bund!
    // Left (x < -1.5): Sparkling 36-ft Kanakarayan Aru Reservoir | Center (x=-3..+3): Earthen Dam Bund | Right (x > +3): Kilinochchi Paddy Valley
    const earthTex = earthSoilTex();
    const concreteMat = new THREE.MeshStandardMaterial({ map: concreteDamTex(), roughness: 0.65 });
    const clayMat = new THREE.MeshStandardMaterial({ map: clayCoreTex(), roughness: 0.72 });
    const riprapMat = new THREE.MeshStandardMaterial({ map: graniteRiprapTex(), roughness: 0.8 });

    // Weathered bedrock foundation under bund + lush paddy meadow right up to toe
    const bedrockMat = new THREE.MeshStandardMaterial({ color: "#786c5e", roughness: 0.92 });
    const bed = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.35, 16), bedrockMat);
    bed.position.set(-0.6, 0.175, -1.5);
    bed.receiveShadow = true;
    this.root.add(bed);

    // Back solid half of the 3 km earthen bund (always visible behind cutaway plane so it looks massive & grand!)
    const backBundMat = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.9 });
    const backBund = makeTrapezoidPrism(6.8, 1.7, 4.5, 11.0, backBundMat);
    backBund.position.set(0, 0.35, -6.2);
    this.root.add(backBund);

    // Green grass crest road running along top of the 3 km bund
    const roadMat = new THREE.MeshStandardMaterial({ color: "#b49a74", roughness: 0.85 });
    const crestRoad = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 13.8), roadMat);
    crestRoad.position.set(0, 4.9, -5.0);
    this.root.add(crestRoad);

    // Front cutaway shell of the earthen bund (permanently transparent=true so opacity smoothly transitions 1.0 -> 0.22!)
    this.earthFrontMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.88,
      transparent: true,
      opacity: 1.0,
      depthWrite: true,
    });
    const frontBund = makeTrapezoidPrism(6.8, 1.7, 4.5, 2.8, this.earthFrontMat);
    frontBund.position.set(0, 0.35, 0.7);
    this.root.add(frontBund);

    // Grass turf dressing on downstream right slope
    this.grassSlopeMat = new THREE.MeshStandardMaterial({
      color: "#4da33c",
      roughness: 0.85,
      transparent: true,
      opacity: 1.0,
      depthWrite: true,
    });
    const rightTurf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.15, 13.6), this.grassSlopeMat);
    rightTurf.position.set(2.15, 2.55, -4.8);
    rightTurf.rotation.z = 0.52;
    this.root.add(rightTurf);

    // Deep Turquoise 36-ft Iranaimadu Reservoir on the LEFT side (x = -12 .. -1.2)
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: "#0284c7",
      emissive: "#0369a1",
      emissiveIntensity: 0.22,
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.78,
    });
    this.reservoirMesh = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.6, 13.6), waterMat);
    this.reservoirMesh.position.set(-7.1, 2.15, -4.8);
    this.root.add(this.reservoirMesh);

    // Sparkling surface wave highlight strips on reservoir
    const waveMat = new THREE.MeshBasicMaterial({ color: "#bae6fd", transparent: true, opacity: 0.65 });
    for (let i = 0; i < 4; i++) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.05, 0.24), waveMat);
      w.position.set(-4.8 - i * 1.4, 3.98, 0.6 - i * 2.2);
      this.root.add(w);
      this.waterWaveRings.push(w);
    }

    // Scenic mini sluice tower house perched near upstream water in Shots 1 & 8
    const miniTower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.4, 1.1), concreteMat);
    miniTower.position.set(-2.6, 3.0, -4.8);
    const miniRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.65, 4), new THREE.MeshStandardMaterial({ color: "#b91c1c", roughness: 0.6 }));
    miniRoof.position.set(-2.6, 6.02, -4.8);
    miniRoof.rotation.y = Math.PI / 4;
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.55), concreteMat);
    walkway.position.set(-1.3, 5.05, -4.8);
    this.root.add(miniTower, miniRoof, walkway);

    // Impermeable Compacted Clay Core Wall right down center of X-ray bund (Shot 4!)
    const coreWall = makeTrapezoidPrism(1.6, 0.75, 4.15, 2.5, clayMat);
    coreWall.position.set(0.0, 0.35, 0.75);
    const coreOutlineMat = new THREE.MeshBasicMaterial({ color: "#fbbf24", transparent: true, opacity: 0.65 });
    const coreEdgeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.15, 0.08), coreOutlineMat);
    coreEdgeL.position.set(-0.62, 2.42, 2.02);
    coreEdgeL.rotation.z = -0.10;
    const coreEdgeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.15, 0.08), coreOutlineMat);
    coreEdgeR.position.set(0.62, 2.42, 2.02);
    coreEdgeR.rotation.z = 0.10;
    this.clayCoreGroup.add(coreWall, coreEdgeL, coreEdgeR);
    this.root.add(this.clayCoreGroup);

    // Interlocking Granite Riprap Wave-Armor lining the ENTIRE upstream slope (Shot 4!)
    const riprapBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.95, 13.5), riprapMat);
    riprapBlanket.position.set(-2.15, 2.52, -4.75);
    riprapBlanket.rotation.z = -0.52;
    riprapBlanket.receiveShadow = true;
    this.root.add(riprapBlanket);
    this.riprapStones.push(riprapBlanket);
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const sx = lerp(-3.18, -1.18, t);
      const sy = lerp(0.65, 4.35, t);
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), riprapMat);
      stone.scale.set(0.95, 0.72, 0.95);
      stone.position.set(sx, sy, 2.05);
      stone.rotation.z = -0.52;
      stone.castShadow = true;
      this.root.add(stone);
      this.riprapStones.push(stone);
    }

    // Reinforced Concrete Base Sluice Culvert running cleanly through bottom of bund (visible in Shots 4 & 8)
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 6.8, 16), concreteMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0.0, 0.85, 0.85);
    this.baseCulvertGroup.add(pipe);
    this.root.add(this.baseCulvertGroup);

    // Shot 3 Fail: Unlined Mud Breach Water Jet, Red Seepage Arrows, and Crumbling Mud Blocks!
    const jetMat = new THREE.MeshPhysicalMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.35, transparent: true, opacity: 0.88, roughness: 0.15 });
    this.breachJet = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 3.6, 16), jetMat);
    this.breachJet.rotation.z = -Math.PI / 2 - 0.16;
    this.breachJet.position.set(2.15, 1.05, 1.35);
    this.breachGroup.add(this.breachJet);

    const foamMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe" });
    for (let i = 0; i < 10; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.18 + (i % 3) * 0.06, 10, 8), foamMat);
      this.breachGroup.add(b);
      this.breachBubbles.push(b);
    }

    const mudChunkMat = new THREE.MeshStandardMaterial({ color: "#784921", roughness: 0.95 });
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26 + (i % 3) * 0.07, 0), mudChunkMat);
      const base = new THREE.Vector3(0.75 + (i % 4) * 0.42, 1.15 + Math.floor(i / 4) * 0.58, 1.6 + (i % 2) * 0.35);
      m.position.copy(base);
      this.breachGroup.add(m);
      this.breachMudBlocks.push({ mesh: m, base, vx: 1.2 + (i % 4) * 0.45, vy: 0.65 + (i % 3) * 0.35 });
    }
    this.root.add(this.breachGroup);

    // Red Seepage Pressure Arrows punching right through unlined earth bund in Shot 3
    for (let i = 0; i < 3; i++) {
      const arr = makeFlowArrow(1.75, "#ef4444");
      arr.position.set(-2.3 + i * 1.45, 1.35 + (i % 2) * 0.45, 2.25);
      this.seepageArrowsGroup.add(arr);
    }
    this.root.add(this.seepageArrowsGroup);

    // Downstream Kilinochchi Terraced Green Paddy Plots on the RIGHT side (x = +4.2 .. +10.5)
    const fieldMat = new THREE.MeshStandardMaterial({ color: "#4d9e36", roughness: 0.88 });
    const ridgeMat = new THREE.MeshStandardMaterial({ color: "#8b6944", roughness: 0.92 });
    for (let r = 0; r < 3; r++) {
      const plot = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 11.0), fieldMat);
      plot.position.set(4.8 + r * 2.25, 0.08, -4.2);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 11.2), ridgeMat);
      ridge.position.set(3.75 + r * 2.25, 0.12, -4.2);
      this.root.add(plot, ridge);
    }

    // Tropical palm/shade trees along far edges (out of hero sightline!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#6b4226", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#3d8b35", roughness: 0.82, flatShading: true });
    for (const [tx, tz] of [[9.8, -11.5], [11.5, -5.0], [-13.0, -13.0], [10.8, 2.0]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.0, 8), trunkMat);
      tr.position.set(tx, 1.5, tz);
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), leafMat);
      cr.position.set(tx, 3.7, tz);
      this.root.add(tr, cr);
    }

    // Victory emerald halo in Shot 8
    this.safeHaloMat = new THREE.MeshBasicMaterial({ color: "#22c55e", transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.08, 10, 48), this.safeHaloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0.0, 0.55, 0.0);
    this.root.add(halo);
  }

  private buildSluiceMacroBay() {
    // Stage 2 (X_SLUICE = 45): Dark Studio Cutaway Sluice Valve Tower (Bisokotuwa Pressure Chamber) + Handwheel + Iron Gate!
    const g = new THREE.Group();
    g.position.set(X_SLUICE, 0.2, 0);
    this.root.add(g);

    const concMat = new THREE.MeshStandardMaterial({ map: concreteDamTex(), roughness: 0.6 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false });
    const ironMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.82, roughness: 0.28 });
    const brassMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", metalness: 0.85, roughness: 0.22 });
    const redWheelMat = new THREE.MeshStandardMaterial({ color: "#dc2626", metalness: 0.45, roughness: 0.35 });

    // Concrete tower walls (back, left, right, base) with front cutaway glass!
    const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.5, 2.2), concMat);
    baseSlab.position.set(0.2, 0.25, 0);
    const towerBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.9, 0.3), concMat);
    towerBack.position.set(-0.35, 2.75, -0.8);
    const towerLeftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 1.8), concMat);
    towerLeftUpper.position.set(-1.35, 3.6, 0);
    const towerRightUpper = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 1.8), concMat);
    towerRightUpper.position.set(0.65, 3.6, 0);
    const towerCap = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.36, 2.0), concMat);
    towerCap.position.set(-0.35, 5.2, 0);
    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.6), glassMat);
    frontGlass.position.set(-0.35, 2.75, 0.88);
    g.add(baseSlab, towerBack, towerLeftUpper, towerRightUpper, towerCap, frontGlass);

    // High-Pressure Deep-Blue Reservoir Water Tank on LEFT entering intake (x = -3.4 .. -1.45)
    const highWaterMat = new THREE.MeshPhysicalMaterial({
      color: "#0369a1",
      emissive: "#0284c7",
      emissiveIntensity: 0.28,
      roughness: 0.15,
      transparent: true,
      opacity: 0.82,
    });
    const highWater = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.8, 1.6), highWaterMat);
    highWater.position.set(-2.55, 2.4, 0);
    g.add(highWater);

    // Heavy Sliding Cast-Iron Sluice Gate clearly visible INSIDE the glass-fronted tower shaft (x = -0.82)
    this.ironGateMesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.5, 1.32), ironMat);
    this.ironGateMesh.position.set(-0.82, 1.25, 0.05);
    const gateTrim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 1.38), brassMat);
    gateTrim.position.y = 0.66;
    const gateRib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 1.38), brassMat);
    gateRib.position.y = -0.2;
    this.ironGateMesh.add(gateTrim, gateRib);
    g.add(this.ironGateMesh);

    // Gleaming Vertical Brass Threaded Screw-Spindle visible in full view inside shaft -> through cap -> top Handwheel!
    this.spindleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 4.5, 16), brassMat);
    this.spindleMesh.position.set(-0.82, 3.8, 0.05);
    g.add(this.spindleMesh);

    // Top Red Cast-Iron Handwheel clearly centered & prominent above tower cap!
    this.handwheelGroup.position.set(-0.82, 5.75, 0.05);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.095, 12, 28), redWheelMat);
    rim.rotation.x = Math.PI / 2;
    this.handwheelGroup.add(rim);
    for (let i = 0; i < 4; i++) {
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), redWheelMat);
      spk.rotation.z = Math.PI / 2;
      spk.rotation.y = (i * Math.PI) / 4;
      this.handwheelGroup.add(spk);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 14), brassMat);
    this.handwheelGroup.add(hub);
    g.add(this.handwheelGroup);

    // Swirling Pressure-Dissipating Chamber Water inside the Sluice Tower (x = -1.15 .. +0.48)
    const calmWaterMat = new THREE.MeshPhysicalMaterial({
      color: "#38bdf8",
      emissive: "#0284c7",
      emissiveIntensity: 0.35,
      roughness: 0.18,
      transparent: true,
      opacity: 0.78,
    });
    this.chamberWaterMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.2, 1.45), calmWaterMat);
    this.chamberWaterMesh.position.set(-0.35, 1.6, 0);
    g.add(this.chamberWaterMesh);

    // Animated white swirl bubbles inside pressure-breaking chamber
    const bubMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe" });
    for (let i = 0; i < 12; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 2) * 0.04, 8, 8), bubMat);
      g.add(b);
      this.chamberSwirlBubbles.push(b);
    }

    // Reinforced Concrete Outlet Culvert Pipe extending cleanly to the RIGHT (x = +0.7 .. +3.4)
    const pipeTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.26, 1.55), concMat);
    pipeTop.position.set(2.05, 1.92, 0);
    const pipeBack = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.35, 0.22), concMat);
    pipeBack.position.set(2.05, 1.15, -0.68);
    g.add(pipeTop, pipeBack);

    // Controlled Smooth Blue Water Stream flowing calmly out of culvert pipe!
    this.culvertStreamMesh = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.92, 1.15), calmWaterMat);
    this.culvertStreamMesh.position.set(2.15, 1.0, 0);
    g.add(this.culvertStreamMesh);

    for (let i = 0; i < 6; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), bubMat);
      g.add(d);
      this.culvertDrops.push(d);
    }
  }

  private buildCanalStage() {
    // Stage 3 (X_CANAL = 90): Sunlit Kilinochchi 30 km Left Bank & Right Bank Main Canals feeding Terraced Green Paddy Fields!
    const g = new THREE.Group();
    g.position.set(X_CANAL, 0, 0);
    this.root.add(g);

    const concMat = new THREE.MeshStandardMaterial({ map: concreteDamTex(), roughness: 0.7 });
    const steelMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", metalness: 0.7, roughness: 0.3 });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: "#0ea5e9",
      emissive: "#0284c7",
      emissiveIntensity: 0.32,
      roughness: 0.14,
      transparent: true,
      opacity: 0.88,
    });

    // Upstream Head Reservoir & Concrete Bifurcation Regulator Junction at back (z = -5.5)
    const headWater = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.75, 4.5), waterMat);
    headWater.position.set(0, 0.45, -7.0);
    const regWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.35, 0.7), concMat);
    regWall.position.set(0, 0.68, -4.5);
    g.add(headWater, regWall);

    // Two Steel Regulator Gates (Left Bank Gate & Right Bank Gate)
    this.canalGateL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 0.18), steelMat);
    this.canalGateL.position.set(-2.2, 0.75, -4.1);
    this.canalGateR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 0.18), steelMat);
    this.canalGateR.position.set(2.2, 0.75, -4.1);
    g.add(this.canalGateL, this.canalGateR);

    // Left Bank Canal & Right Bank Canal concrete channels sweeping forward toward viewer!
    for (const sx of [-2.2, 2.2]) {
      const bankA = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 12.5), concMat);
      bankA.position.set(sx - 0.85, 0.31, 2.0);
      const bankB = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 12.5), concMat);
      bankB.position.set(sx + 0.85, 0.31, 2.0);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 12.5), concMat);
      bed.position.set(sx, 0.08, 2.0);
      g.add(bankA, bankB, bed);
    }

    // Animated Blue Water Ribbons advancing down Left & Right Bank Canals!
    this.canalWaterL = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 12.4), waterMat);
    this.canalWaterL.position.set(-2.2, 0.34, 2.0);
    this.canalWaterR = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 12.4), waterMat);
    this.canalWaterR.position.set(2.2, 0.34, 2.0);
    g.add(this.canalWaterL, this.canalWaterR);

    // Shimmering white flow pulses rushing down both canals
    const pulseMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe" });
    for (let i = 0; i < 6; i++) {
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.45), pulseMat);
      const pR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.45), pulseMat);
      g.add(pL, pR);
      this.canalPulsesL.push(pL);
      this.canalPulsesR.push(pR);
    }

    // Terraced Kilinochchi Paddy Field Plots on outer & center strips (transform dry tan -> lush emerald green!)
    const ridgeMat = new THREE.MeshStandardMaterial({ color: "#8c6d46", roughness: 0.92 });
    const plotCoords: Array<[number, number, number, number]> = [
      [-5.2, -1.5, 3.6, 3.2], [-5.2, 2.2, 3.6, 3.2], [-5.2, 5.9, 3.6, 3.2],
      [0.0, -1.5, 2.2, 3.2], [0.0, 2.2, 2.2, 3.2], [0.0, 5.9, 2.2, 3.2],
      [5.2, -1.5, 3.6, 3.2], [5.2, 2.2, 3.6, 3.2], [5.2, 5.9, 3.6, 3.2],
    ];
    for (const [px, pz, pw, pd] of plotCoords) {
      const mat = new THREE.MeshStandardMaterial({ color: "#b6986c", roughness: 0.88 });
      const plot = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.16, pd), mat);
      plot.position.set(px, 0.09, pz);
      const border = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.2, 0.22, 0.18), ridgeMat);
      border.position.set(px, 0.12, pz + pd / 2);
      g.add(plot, border);
      this.paddyPlots.push(mat);
    }
  }

  private buildSpillwayMacroBay() {
    // Stage 4 (X_SPILL = 135): Macro Bay B - Curved Steel Radial Spillway Gates (14 வான் கதவுகள்) + Motorized Hoists + Flood Discharge!
    const g = new THREE.Group();
    g.position.set(X_SPILL, 0.2, 0);
    this.root.add(g);

    const concMat = new THREE.MeshStandardMaterial({ map: concreteDamTex(), roughness: 0.62 });
    const gateSteelMat = new THREE.MeshStandardMaterial({ color: "#2563eb", metalness: 0.65, roughness: 0.26, side: THREE.DoubleSide });
    const gateRibMat = new THREE.MeshStandardMaterial({ color: "#1e3a8a", metalness: 0.72, roughness: 0.3 });
    const armSteelMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", metalness: 0.78, roughness: 0.25 });
    const cableMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.85, roughness: 0.25 });
    const hoistMat = new THREE.MeshStandardMaterial({ color: "#dc2626", metalness: 0.55, roughness: 0.35 });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: "#0284c7",
      emissive: "#0369a1",
      emissiveIntensity: 0.3,
      roughness: 0.12,
      transparent: true,
      opacity: 0.84,
    });

    // Concrete Ogee Spillway Crest & Downward Chute Apron
    const crest = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.1, 2.8), concMat);
    crest.position.set(0, 1.05, -0.4);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.36, 4.2), concMat);
    chute.position.set(0, 0.9, 2.1);
    chute.rotation.x = 0.42;
    g.add(crest, chute);

    // 4 Concrete Spillway Piers framing 3 Hero Radial Gate Bays (representing the 14 radial spillway gates!)
    for (let i = 0; i < 4; i++) {
      const px = -3.3 + i * 2.2;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.4, 3.6), concMat);
      pier.position.set(px, 2.7, 0.0);
      g.add(pier);
    }

    // Overhead Concrete Hoist Bridge spanning all bays
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 1.5), concMat);
    bridge.position.set(0, 5.45, -0.35);
    g.add(bridge);

    // Rising Flood Reservoir behind the Spillway Gates (z = -3.6 .. -1.2)
    this.spillResWater = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 2.8), waterMat);
    this.spillResWater.position.set(0, 2.1, -2.5);
    g.add(this.spillResWater);

    // 3 Hero Curved Steel Radial Tainter Gates + Pivoting Trunnion Arms + Overhead Motorized Hoist Drums!
    const jetMat = new THREE.MeshPhysicalMaterial({
      color: "#7dd3fc",
      emissive: "#38bdf8",
      emissiveIntensity: 0.45,
      roughness: 0.15,
      transparent: true,
      opacity: 0.86,
    });
    for (let b = 0; b < 3; b++) {
      const bx = -2.2 + b * 2.2;

      // Radial gate pivots around trunnion axle at (bx, 3.1, 0.85)
      const gatePivot = new THREE.Group();
      gatePivot.position.set(bx, 3.1, 0.85);
      // Curved steel skin plate (DoubleSide curved blue steel shield + horizontal dark-blue stiffener ribs!)
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 1.66, 16, 1, true, -0.52, 1.04), gateSteelMat);
      plate.rotation.z = Math.PI / 2;
      plate.rotation.y = Math.PI;
      plate.position.set(0, -0.35, -0.05);
      for (const ry of [-0.75, -0.25, 0.22]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 0.14), gateRibMat);
        rib.position.set(0, ry, -1.68);
        gatePivot.add(rib);
      }
      // Two golden steel trunnion struts connecting curved steel shield to pivot axle
      for (const ox of [-0.65, 0.65]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.72), armSteelMat);
        strut.position.set(ox, -0.35, -0.86);
        gatePivot.add(strut);
      }
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.82, 12), armSteelMat);
      axle.rotation.z = Math.PI / 2;
      gatePivot.add(plate, axle);
      g.add(gatePivot);
      this.radialGates.push(gatePivot);

      // Vertical Steel Hoist Cables connecting bridge winch down to curved gate bay
      for (const cx of [-0.62, 0.62]) {
        const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.2, 8), cableMat);
        cab.position.set(bx + cx, 4.3, -0.55);
        g.add(cab);
      }

      // Motorized Hoist Winch Drum on top bridge
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 14), hoistMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(bx, 5.95, -0.45);
      g.add(drum);
      this.hoistDrums.push(drum);

      // Roaring Spillway Flood Discharge Water Sheet cascading down chute!
      const jet = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.45, 4.4), jetMat);
      jet.position.set(bx, 1.15, 2.0);
      jet.rotation.x = 0.42;
      g.add(jet);
      this.spillJets.push(jet);
    }

    // White foam spray balls churning at foot of spillway apron
    const foamMat = new THREE.MeshBasicMaterial({ color: "#f0f9ff" });
    for (let i = 0; i < 15; i++) {
      const fb = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (i % 3) * 0.08, 8, 8), foamMat);
      g.add(fb);
      this.spillFoamBalls.push(fb);
    }

    // Slanted Monsoon Rain Streaks falling across Macro Bay B
    const rainMat = new THREE.MeshBasicMaterial({ color: "#bae6fd", transparent: true, opacity: 0.65 });
    for (let i = 0; i < 28; i++) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 4), rainMat);
      r.rotation.z = 0.16;
      r.position.set(-4.2 + (i % 7) * 1.4, 2.0 + Math.floor(i / 7) * 1.8, 2.2 + (i % 3) * 0.8);
      g.add(r);
      this.rainDrops.push(r);
    }
  }

  /** Deterministically poses all 4 stages for frame `f` */
  update(f: number, st: TankState, camera: THREE.PerspectiveCamera) {
    // 1. Camera
    const pose = camAt(f);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();

    // 2. Stage 1: Main Iranaimadu Tank Cross-Section
    // Keep transparent=true permanently; only adjust opacity & depthWrite so X-Ray dissolves smoothly across frames!
    const shellOp = st.cutaway < 0.04 ? 1.0 : lerp(1.0, 0.24, st.cutaway);
    this.earthFrontMat.opacity = shellOp;
    this.earthFrontMat.depthWrite = shellOp > 0.65;
    this.grassSlopeMat.opacity = shellOp;
    this.grassSlopeMat.depthWrite = shellOp > 0.65;

    const resH = clamp((st.waterLevelFt - 14) / 24, 0.45, 1.12);
    this.reservoirMesh.scale.y = resH;
    this.reservoirMesh.position.y = 0.35 + (3.6 * resH) / 2;
    for (let i = 0; i < this.waterWaveRings.length; i++) {
      this.waterWaveRings[i].position.y = 0.38 + 3.6 * resH;
      this.waterWaveRings[i].position.x = -4.2 - i * 1.4 + Math.sin(f * 0.1 + i * 1.3) * 0.35;
    }

    // Clay Core & Granite Riprap build-in
    this.clayCoreGroup.visible = st.clayCoreBuild > 0.02;
    this.clayCoreGroup.scale.set(1, Math.max(0.04, st.clayCoreBuild), 1);
    const blanket = this.riprapStones[0];
    blanket.visible = st.riprapBuild > 0.02;
    blanket.scale.set(1, Math.max(0.04, st.riprapBuild), 1);
    for (let i = 1; i < this.riprapStones.length; i++) {
      const u = clamp(st.riprapBuild * (this.riprapStones.length - 1) - (i - 1), 0, 1);
      this.riprapStones[i].visible = u > 0.02;
      this.riprapStones[i].scale.set(0.95 * u, 0.72 * u, 0.95 * u);
    }
    this.baseCulvertGroup.visible = st.clayCoreBuild > 0.35 || st.shotId === 1 || st.shotId === 8;

    // Shot 3 Plain-Mud Breach Demo
    this.breachGroup.visible = st.breachProgress > 0.02;
    if (this.breachGroup.visible) {
      const bp = st.breachProgress;
      this.breachJet.scale.set(0.35 + bp * 0.9, 0.2 + bp * 1.0, 0.35 + bp * 0.9);
      for (let i = 0; i < this.breachBubbles.length; i++) {
        const cyc = (f * 0.075 + i * 0.1) % 1;
        this.breachBubbles[i].position.set(1.0 + cyc * 4.5, 1.35 - cyc * cyc * 0.95 + Math.sin(i * 2 + f * 0.2) * 0.12, 1.15 + (i % 3 - 1) * 0.25);
      }
      for (const blk of this.breachMudBlocks) {
        const t = bp;
        blk.mesh.position.set(
          blk.base.x + blk.vx * t * 1.5,
          Math.max(0.45, blk.base.y + blk.vy * t - 2.6 * t * t),
          blk.base.z + t * 0.4
        );
        blk.mesh.rotation.set(t * 4.0, t * 2.5, t * 3.0);
      }
    }
    this.seepageArrowsGroup.visible = st.seepageArrows > 0.02;
    if (this.seepageArrowsGroup.visible) {
      this.seepageArrowsGroup.position.x = Math.sin(f * 0.22) * 0.22;
    }
    this.safeHaloMat.opacity = st.safeGlow * 0.85;

    // 3. Stage 2: Macro Bay A - Sluice Tower, Handwheel, Screw-Spindle & Pressure Chamber
    this.handwheelGroup.rotation.y = st.wheelAngle;
    const liftY = st.sluiceGateLift * 1.15;
    this.ironGateMesh.position.y = 1.25 + liftY;
    this.spindleMesh.position.y = 3.7 + liftY * 0.5;
    this.chamberWaterMesh.scale.y = 0.32 + st.sluiceFlow * 0.72;
    this.chamberWaterMesh.position.y = 0.5 + (2.2 * this.chamberWaterMesh.scale.y) / 2;
    for (let i = 0; i < this.chamberSwirlBubbles.length; i++) {
      this.chamberSwirlBubbles[i].visible = st.sluiceFlow > 0.08;
      if (this.chamberSwirlBubbles[i].visible) {
        const a = f * 0.16 + i * 0.55;
        const r = 0.25 + (i % 3) * 0.18;
        this.chamberSwirlBubbles[i].position.set(-0.35 + Math.cos(a) * r, 1.05 + ((f * 0.04 + i * 0.13) % 1) * 1.35, Math.sin(a) * r * 0.7);
      }
    }
    this.culvertStreamMesh.visible = st.sluiceFlow > 0.05;
    this.culvertStreamMesh.scale.set(Math.max(0.05, st.sluiceFlow), 0.35 + st.sluiceFlow * 0.65, 1);
    this.culvertStreamMesh.position.x = 0.7 + (2.9 * this.culvertStreamMesh.scale.x) / 2;
    for (let i = 0; i < this.culvertDrops.length; i++) {
      this.culvertDrops[i].visible = st.sluiceFlow > 0.15;
      if (this.culvertDrops[i].visible) {
        const cyc = (f * 0.05 + i * 0.17) % 1;
        this.culvertDrops[i].position.set(0.85 + cyc * 2.8, 0.95 + Math.sin(cyc * 10 + i) * 0.12, (i % 3 - 1) * 0.28);
      }
    }

    // 4. Stage 3: Kilinochchi Left & Right Bank Canals + Paddy Fields
    this.canalGateL.position.y = 0.75 + st.canalGateOpen * 0.85;
    this.canalGateR.position.y = 0.75 + st.canalGateOpen * 0.85;
    const cf = Math.max(0.04, st.canalFlow);
    this.canalWaterL.visible = st.canalFlow > 0.02;
    this.canalWaterR.visible = st.canalFlow > 0.02;
    this.canalWaterL.scale.z = cf;
    this.canalWaterR.scale.z = cf;
    this.canalWaterL.position.z = -4.2 + (12.4 * cf) / 2;
    this.canalWaterR.position.z = -4.2 + (12.4 * cf) / 2;
    for (let i = 0; i < this.canalPulsesL.length; i++) {
      const show = st.canalFlow > 0.15;
      this.canalPulsesL[i].visible = show;
      this.canalPulsesR[i].visible = show;
      if (show) {
        const cyc = (f * 0.032 + i * 0.17) % 1;
        const pz = -3.8 + cyc * 11.4 * cf;
        this.canalPulsesL[i].position.set(-2.2, 0.58, pz);
        this.canalPulsesR[i].position.set(2.2, 0.58, pz);
      }
    }
    const dryCol = new THREE.Color("#b6986c");
    const greenCol = new THREE.Color("#22c55e");
    for (let i = 0; i < this.paddyPlots.length; i++) {
      const u = clamp(st.paddyGreen * 1.4 - (i % 3) * 0.2, 0, 1);
      this.paddyPlots[i].color.copy(dryCol).lerp(greenCol, u);
    }

    // 5. Stage 4: Macro Bay B - 14 Curved Steel Radial Spillway Gates + Flood Discharge
    const floodScale = clamp((st.waterLevelFt - 26) / 14, 0.65, 1.15);
    this.spillResWater.scale.y = floodScale;
    this.spillResWater.position.y = (4.2 * floodScale) / 2;

    for (let b = 0; b < 3; b++) {
      // Radial gate swings smoothly UPWARD (+X rotation around trunnion!)
      this.radialGates[b].rotation.x = st.radialGateOpen * 0.78;
      this.hoistDrums[b].rotation.x = st.radialGateOpen * Math.PI * 5;
      this.spillJets[b].visible = st.spillJetPower > 0.04;
      this.spillJets[b].scale.set(1, 0.25 + st.spillJetPower * 0.85, Math.max(0.08, st.spillJetPower));
    }
    for (let i = 0; i < this.spillFoamBalls.length; i++) {
      this.spillFoamBalls[i].visible = st.spillJetPower > 0.1;
      if (this.spillFoamBalls[i].visible) {
        const cyc = (f * 0.07 + i * 0.09) % 1;
        this.spillFoamBalls[i].position.set(-2.8 + (i % 5) * 1.4 + Math.sin(f * 0.2 + i) * 0.2, 0.55 + Math.abs(Math.sin(f * 0.25 + i)) * 0.65, 3.2 + cyc * 1.4);
      }
    }
    for (let i = 0; i < this.rainDrops.length; i++) {
      this.rainDrops[i].visible = st.rainIntensity > 0.05;
      if (this.rainDrops[i].visible) {
        const cyc = (f * 0.11 + i * 0.13) % 1;
        this.rainDrops[i].position.y = 7.5 - cyc * 7.2;
      }
    }
  }
}
