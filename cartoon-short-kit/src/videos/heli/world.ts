// Complete 3D Mechanical Cutaway World for the 54.5s Tamil Helicopter Tail Rotor Short:
// - Main Sunlit Sky + Helipad Stage (X=0): Sleek Red/White Rescue Helicopter, X-Ray Tail Drive Shaft,
//   90° Bevel Gearbox, Anti-Torque Tail Rotor + Cyan Air Thrust Rings, Newton 3rd Law Red Torque Arrows
// - Macro Bay A (X=36): Cutaway 90° Bevel Gearbox + Brass Pitch Slider + Twisting Tail Blades + Foot Pedals
// - Macro Bay B (X=72): Cutaway One-Way Sprag Freewheel Autorotation Clutch (Engine Stops -> Outer Hub Free!)
import * as THREE from "three";
import {
  HeliState,
  X_CLUTCH,
  X_TAIL,
  camAt,
  clamp,
  lerp,
} from "./timeline";
import {
  aeroSteelTex,
  heliLiveryTex,
  helipadTex,
  valleyGrassTex,
} from "./textures";

/** Curved 3D circular arrow in XZ plane (around Y axis) for cabin torque / yaw visualization */
function makeCurvedArrowXZ(radius: number, startA: number, arc: number, ccw: boolean, color: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.85, roughness: 0.25 });
  const pts: THREE.Vector3[] = [];
  const dir = ccw ? 1 : -1;
  for (let i = 0; i <= 28; i++) {
    const a = startA + dir * (i / 28) * arc;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.11, 8, false), mat);
  const endA = startA + dir * arc;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 10), mat);
  head.position.set(Math.cos(endA) * radius, 0, Math.sin(endA) * radius);
  const tx = -Math.sin(endA) * dir;
  const tz = Math.cos(endA) * dir;
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(tx, 0, tz).normalize());
  g.add(tube, head);
  return g;
}

/** Curved 3D arrow in XY plane (around Z axis) for clutch rotation */
function makeCurvedArrowXY(radius: number, startA: number, arc: number, ccw: boolean, color: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.85, roughness: 0.25 });
  const pts: THREE.Vector3[] = [];
  const dir = ccw ? 1 : -1;
  for (let i = 0; i <= 24; i++) {
    const a = startA + dir * (i / 24) * arc;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.055, 8, false), mat);
  const endA = startA + dir * arc;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 10), mat);
  head.position.set(Math.cos(endA) * radius, Math.sin(endA) * radius, 0);
  const tx = -Math.sin(endA) * dir;
  const ty = Math.cos(endA) * dir;
  head.rotation.z = Math.atan2(ty, tx) - Math.PI / 2;
  g.add(tube, head);
  return g;
}

/** Machined conical bevel gear with discrete teeth along its tapered rim (axis along Y) */
function makeBevelGear(rBase: number, rTop: number, height: number, teeth: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBase, height, 28), mat);
  g.add(cone);
  const tGeo = new THREE.BoxGeometry((2 * Math.PI * rBase) / (teeth * 2.1), height * 0.9, rBase * 0.2);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const midR = (rBase + rTop) * 0.52;
    const t = new THREE.Mesh(tGeo, mat);
    t.position.set(Math.cos(a) * midR, 0, Math.sin(a) * midR);
    t.rotation.y = -a + Math.PI / 2;
    t.rotation.x = 0.32;
    g.add(t);
  }
  return g;
}

/** Bold 3D straight force arrow pointing along +Z */
function makeArrowZ(color: string, emissive: string, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.85, roughness: 0.25 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.85, 12), mat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.42;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 12), mat);
  head.rotation.x = Math.PI / 2;
  head.position.z = 1.05;
  g.add(shaft, head);
  g.scale.setScalar(scale);
  return g;
}

export class HeliWorld {
  readonly root = new THREE.Group();

  // Main Helicopter refs
  private heliRoot = new THREE.Group();
  private fuselageMats: THREE.MeshPhysicalMaterial[] = [];
  private mainRotorHub = new THREE.Group();
  private tailBoomGroup = new THREE.Group();
  private tailShaft!: THREE.Mesh;
  private tailRotorGroup = new THREE.Group();
  private tailRotorHub = new THREE.Group();
  private redTorqueGroup = new THREE.Group();
  private greenThrustArrow!: THREE.Group;
  private tailAirRings: THREE.Mesh[] = [];
  private tailAirMat!: THREE.MeshBasicMaterial;
  private safeHaloMat!: THREE.MeshBasicMaterial;

  // Macro Bay A: 90° Bevel Gearbox + Brass Pitch Slider + Twisting Tail Blades + Foot Pedals
  private macroShaftGear!: THREE.Group;
  private macroRotorGear!: THREE.Group;
  private macroRotorHub = new THREE.Group();
  private macroBlades: THREE.Group[] = [];
  private macroPitchCollar!: THREE.Mesh;
  private macroPedalL!: THREE.Mesh;
  private macroPedalR!: THREE.Mesh;
  private macroAirRings: THREE.Mesh[] = [];

  // Macro Bay B: One-Way Sprag Freewheel Autorotation Clutch
  private clutchInnerHub = new THREE.Group();
  private clutchOuterRing = new THREE.Group();
  private clutchSprags: THREE.Mesh[] = [];
  private clutchFreeArrows = new THREE.Group();
  private clutchInnerMat!: THREE.MeshStandardMaterial;

  constructor() {
    this.buildLightsAndSky();
    this.buildMainHelicopter();
    this.buildTailMacroBay();
    this.buildClutchMacroBay();
  }

  private buildLightsAndSky() {
    // Crisp bright sunlit sky dome
    const skyGeo = new THREE.SphereGeometry(260, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topC: { value: new THREE.Color("#2563eb") },
        midC: { value: new THREE.Color("#7dd3fc") },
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
    const sun = new THREE.DirectionalLight("#fff9e6", 2.25);
    sun.position.set(18, 36, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 90;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -10;
    sun.shadow.bias = -0.0005;
    this.root.add(sun);

    const rim = new THREE.DirectionalLight("#bae6fd", 0.9);
    rim.position.set(-14, 14, -14);
    this.root.add(rim);

    // Lush green valley + Concrete Helipad ("H") beneath Main Helicopter
    const valley = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({ map: valleyGrassTex(), roughness: 0.92 })
    );
    valley.rotation.x = -Math.PI / 2;
    valley.position.set(0, 0, 0);
    valley.receiveShadow = true;
    this.root.add(valley);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.8, 0.24, 36),
      new THREE.MeshStandardMaterial({ map: helipadTex(), roughness: 0.72 })
    );
    pad.position.set(0.5, 0.12, 0);
    pad.receiveShadow = true;
    this.root.add(pad);

    // Stylized fluffy white clouds & hillside green trees for scale & depth
    const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 });
    for (const [cx, cy, cz, sc] of [[-12, 11, -18, 1.4], [14, 13, -22, 1.8], [2, 15, -28, 2.0], [-20, 9, -12, 1.2]]) {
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

    const trunkMat = new THREE.MeshStandardMaterial({ color: "#6b4226", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#4d9a3e", roughness: 0.8, flatShading: true });
    for (const [tx, tz] of [[-16, -12], [16, -12], [-20, 2], [20, 2], [-13, -20], [14, -20]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.8, 8), trunkMat);
      tr.position.set(tx, 1.4, tz);
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.85, 1), leafMat);
      cr.position.set(tx, 3.8, tz);
      this.root.add(tr, cr);
    }

    // Dark engineering studio backdrops behind Macro Bays A & B (X_TAIL=36, X_CLUTCH=72)
    const bayBackMat = new THREE.MeshStandardMaterial({ color: "#121c2d", roughness: 0.8, metalness: 0.1 });
    const bayBenchMat = new THREE.MeshStandardMaterial({ color: "#253348", roughness: 0.6, metalness: 0.25 });
    for (const bx of [X_TAIL, X_CLUTCH]) {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 22), bayBackMat);
      wall.position.set(bx, 3.2, -2.5);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(24, 0.36, 20), bayBenchMat);
      bench.position.set(bx, 0.18, 4.5);
      const spot = new THREE.PointLight("#fff9eb", 16, 16, 1.4);
      spot.position.set(bx + 0.5, 4.4, 4.0);
      this.root.add(wall, bench, spot);
    }
  }

  private buildMainHelicopter() {
    this.root.add(this.heliRoot);

    const steelMat = new THREE.MeshStandardMaterial({ map: aeroSteelTex(), metalness: 0.85, roughness: 0.22 });
    const goldShaftMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", emissive: "#b45309", emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.72, roughness: 0.35 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: "#18181b", metalness: 0.45, roughness: 0.4 });
    const tipMat = new THREE.MeshBasicMaterial({ color: "#facc15" });

    // Cutaway-capable vibrant red-and-white fuselage shell
    const bodyMat = new THREE.MeshPhysicalMaterial({
      map: heliLiveryTex(),
      roughness: 0.28,
      metalness: 0.25,
      transparent: true,
      opacity: 0.96,
    });
    const redMat = new THREE.MeshPhysicalMaterial({
      color: "#dc2626",
      roughness: 0.28,
      metalness: 0.25,
      transparent: true,
      opacity: 0.96,
    });
    this.fuselageMats.push(bodyMat, redMat);

    // Aerodynamic Rescue Cabin Body (nose facing -X, tail extending +X!)
    const cabinMain = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.48, 1.56), bodyMat);
    cabinMain.position.set(-0.2, 0.1, 0);
    cabinMain.castShadow = true;
    const noseCone = new THREE.Mesh(new THREE.SphereGeometry(0.84, 22, 16), redMat);
    noseCone.scale.set(1.25, 0.86, 0.92);
    noseCone.position.set(-1.45, -0.02, 0);
    // Sleek panoramic tinted cockpit canopy glass
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 22, 16),
      new THREE.MeshPhysicalMaterial({ color: "#38bdf8", transparent: true, opacity: 0.45, roughness: 0.08, metalness: 0.2 })
    );
    canopy.scale.set(1.3, 0.75, 0.88);
    canopy.position.set(-1.28, 0.32, 0);
    // Rooftop engine turbine cowling
    const cowling = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.56, 1.05), redMat);
    cowling.position.set(0.05, 1.02, 0);
    this.heliRoot.add(cabinMain, noseCone, canopy, cowling);

    // Tubular Steel Landing Skids
    for (const sz of [-0.88, 0.88]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 12), darkMat);
      skid.rotation.z = Math.PI / 2;
      skid.position.set(-0.35, -1.18, sz);
      for (const sx of [-1.0, 0.45]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), darkMat);
        strut.position.set(sx, -0.86, sz * 0.82);
        strut.rotation.x = sz > 0 ? -0.34 : 0.34;
        this.heliRoot.add(strut);
      }
      this.heliRoot.add(skid);
    }

    // Internal X-Ray Turbine Engine + Main Gearbox + Vertical Mast (gleams when cutaway rises!)
    const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.15, 20), steelMat);
    turbine.rotation.z = Math.PI / 2;
    turbine.position.set(0.35, 0.92, 0);
    const mainGearbox = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.52, 20), goldShaftMat);
    mainGearbox.position.set(-0.22, 0.95, 0);
    const rotorMast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.1, 16), steelMat);
    rotorMast.position.set(-0.22, 1.65, 0);
    const swashplate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 20), goldShaftMat);
    swashplate.position.set(-0.22, 1.72, 0);
    this.heliRoot.add(turbine, mainGearbox, rotorMast, swashplate);

    // 4-Blade Main Rotor Assembly
    this.mainRotorHub.position.set(-0.22, 2.15, 0);
    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 18), darkMat);
    this.mainRotorHub.add(hubCap);
    for (let i = 0; i < 4; i++) {
      const bWrap = new THREE.Group();
      bWrap.rotation.y = (i * Math.PI) / 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.045, 0.26), bladeMat);
      blade.position.x = 2.0;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.27), tipMat);
      tip.position.x = 3.78;
      bWrap.add(blade, tip);
      this.mainRotorHub.add(bWrap);
    }
    // Subtle translucent motion-blur rotor disc
    const rotorDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(3.95, 3.95, 0.015, 40),
      new THREE.MeshBasicMaterial({ color: "#cbd5e1", transparent: true, opacity: 0.14, depthWrite: false })
    );
    this.mainRotorHub.add(rotorDisc);
    this.heliRoot.add(this.mainRotorHub);

    // ---- HOLLOW CUTAWAY TAIL BOOM + GOLDEN STEEL DRIVE SHAFT + 90° TAIL GEARBOX ----
    this.heliRoot.add(this.tailBoomGroup);
    const boomShell = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.44, 3.6, 20), redMat);
    boomShell.rotation.z = Math.PI / 2;
    boomShell.position.set(2.55, 0.44, 0);
    // Gleaming Golden Horizontal Steel Drive Shaft visible straight through the cutaway tail boom!
    this.tailShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 3.95, 14), goldShaftMat);
    this.tailShaft.rotation.z = Math.PI / 2;
    this.tailShaft.position.set(2.25, 0.52, 0);
    // Red vertical tail stabilizer fin + horizontal stabilizer winglet
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.55, 0.18), redMat);
    tailFin.position.set(4.32, 0.72, 0);
    tailFin.rotation.z = -0.26;
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 1.55), redMat);
    hStab.position.set(3.45, 0.44, 0);
    // Mini 90° Bevel Gearbox pod at the tail fin
    const tailBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.42), steelMat);
    tailBox.position.set(4.18, 0.56, 0);
    this.tailBoomGroup.add(boomShell, this.tailShaft, tailFin, hStab, tailBox);

    // ---- 4-BLADE ANTI-TORQUE TAIL ROTOR + PULSING CYAN AIR THRUST RINGS ----
    this.tailRotorGroup.position.set(4.18, 0.56, 0.28);
    this.tailBoomGroup.add(this.tailRotorGroup);
    this.tailRotorGroup.add(this.tailRotorHub);
    const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 16), goldShaftMat);
    tHub.rotation.x = Math.PI / 2;
    this.tailRotorHub.add(tHub);
    for (let i = 0; i < 4; i++) {
      const tbWrap = new THREE.Group();
      tbWrap.rotation.z = (i * Math.PI) / 2;
      const tb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.03), bladeMat);
      tb.position.y = 0.46;
      const ttip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.035), tipMat);
      ttip.position.y = 0.82;
      tbWrap.add(tb, ttip);
      this.tailRotorHub.add(tbWrap);
    }

    // 5 Pulsing Glowing Cyan Air Thrust Rings streaming sideways (+Z) out of the Tail Rotor!
    this.tailAirMat = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    for (let i = 0; i < 5; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 10, 28), this.tailAirMat);
      this.tailAirRings.push(ring);
      this.tailRotorGroup.add(ring);
    }

    // Bold Emerald Green Anti-Torque Thrust Arrow pushing sideways from tail
    this.greenThrustArrow = makeArrowZ("#22c55e", "#16a34a", 1.15);
    this.greenThrustArrow.position.set(0, 0, 0.35);
    this.tailRotorGroup.add(this.greenThrustArrow);

    // Bold Crimson Red Newton 3rd Law Reaction Torque Spin Arrows orbiting cabin (Shot 3 fail)
    const redA = makeCurvedArrowXZ(2.45, 0.2, Math.PI * 0.72, true, "#ef4444");
    const redB = makeCurvedArrowXZ(2.45, Math.PI + 0.2, Math.PI * 0.72, true, "#ef4444");
    this.redTorqueGroup.add(redA, redB);
    this.redTorqueGroup.position.set(-0.2, 0.2, 0);
    this.heliRoot.add(this.redTorqueGroup);

    // Safe emerald victory halo around helicopter in Shot 8
    this.safeHaloMat = new THREE.MeshBasicMaterial({ color: "#22c55e", transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    const safeRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.065, 10, 48), this.safeHaloMat);
    safeRing.rotation.x = Math.PI / 2;
    safeRing.position.set(0.6, -1.1, 0);
    this.heliRoot.add(safeRing);
  }

  private buildTailMacroBay() {
    // Macro Bay A (X_TAIL = 36): Cutaway 90° Meshing Bevel Gearbox + Brass Pitch Slider + Twisting Tail Blades + Pilot Foot Pedals!
    const g = new THREE.Group();
    g.position.set(X_TAIL, 2.25, 0);
    this.root.add(g);

    const steelMat = new THREE.MeshStandardMaterial({ map: aeroSteelTex(), metalness: 0.85, roughness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", emissive: "#92400e", emissiveIntensity: 0.25, metalness: 0.82, roughness: 0.22 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false });
    const bladeMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.5, roughness: 0.35 });
    const tipMat = new THREE.MeshBasicMaterial({ color: "#facc15" });

    // Transparent cutaway 90° gearbox casing
    const boxGlass = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.35, 1.15), glassMat);
    boxGlass.position.set(-0.55, 0, 0);
    g.add(boxGlass);

    // Incoming horizontal golden Tail Drive Shaft + Bevel Gear #1
    const inShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 18), goldMat);
    inShaft.rotation.z = Math.PI / 2;
    inShaft.position.set(-1.6, 0, 0);
    this.macroShaftGear = makeBevelGear(0.45, 0.28, 0.28, 14, goldMat);
    this.macroShaftGear.rotation.z = -Math.PI / 2;
    this.macroShaftGear.position.set(-0.88, 0, 0);
    g.add(inShaft, this.macroShaftGear);

    // Output 90° Meshing Steel Bevel Gear #2 + Transverse Tail Rotor Axle
    this.macroRotorGear = makeBevelGear(0.45, 0.28, 0.28, 14, steelMat);
    this.macroRotorGear.rotation.x = Math.PI / 2;
    this.macroRotorGear.position.set(-0.42, 0, 0.36);
    const outAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.65, 18), steelMat);
    outAxle.rotation.z = Math.PI / 2;
    outAxle.position.set(0.48, 0, 0);
    g.add(this.macroRotorGear, outAxle);

    // Sliding Brass Pitch Control Collar pushing in/out along the rotor axle!
    this.macroPitchCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 22), goldMat);
    this.macroPitchCollar.rotation.z = Math.PI / 2;
    this.macroPitchCollar.position.set(0.42, 0, 0);
    g.add(this.macroPitchCollar);

    // 4 Individually Pitch-Twisting Tail Rotor Blades mounted at x = +1.15!
    this.macroRotorHub.position.set(1.15, 0, 0);
    const mHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 18), steelMat);
    mHub.rotation.z = Math.PI / 2;
    this.macroRotorHub.add(mHub);
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.x = (i * Math.PI) / 2;
      const bladePivot = new THREE.Group();
      bladePivot.position.y = 0.24;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.045), bladeMat);
      b.position.y = 0.45;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.18, 0.05), tipMat);
      tip.position.y = 0.88;
      bladePivot.add(b, tip);
      arm.add(bladePivot);
      this.macroBlades.push(bladePivot);
      this.macroRotorHub.add(arm);
    }
    g.add(this.macroRotorHub);

    // Pulsing Cyan Thrust Rings streaming rightward (+X) from macro blades!
    const airMat = new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending });
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.036, 10, 28), airMat);
      r.rotation.y = Math.PI / 2;
      this.macroAirRings.push(r);
      g.add(r);
    }

    // Pilot Foot Pedals (Left & Right) below the gearbox linked to pitch slider!
    const pedMat = new THREE.MeshStandardMaterial({ color: "#22c55e", emissive: "#15803d", emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.35 });
    const pedBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.12), steelMat);
    pedBar.position.set(0.1, -1.25, 0.4);
    this.macroPedalL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.12), pedMat);
    this.macroPedalL.position.set(-0.45, -1.1, 0.48);
    this.macroPedalR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.12), pedMat);
    this.macroPedalR.position.set(0.65, -1.1, 0.48);
    g.add(pedBar, this.macroPedalL, this.macroPedalR);
  }

  private buildClutchMacroBay() {
    // Macro Bay B (X_CLUTCH = 72): Cutaway One-Way Sprag Freewheel Autorotation Clutch!
    const g = new THREE.Group();
    g.position.set(X_CLUTCH, 2.15, 0);
    this.root.add(g);

    const blueOuterMat = new THREE.MeshStandardMaterial({ color: "#2563eb", metalness: 0.65, roughness: 0.25 });
    const spragGoldMat = new THREE.MeshStandardMaterial({ color: "#facc15", emissive: "#ca8a04", emissiveIntensity: 0.3, metalness: 0.85, roughness: 0.2 });
    const steelMat = new THREE.MeshStandardMaterial({ map: aeroSteelTex(), metalness: 0.85, roughness: 0.22 });

    // Outer Royal-Blue Rotor Output Ring (keeps spinning freely in autorotation!)
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.18, 16, 44), blueOuterMat);
    this.clutchOuterRing.add(outerRim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.3), steelMat);
      lug.position.set(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0);
      lug.rotation.z = a;
      this.clutchOuterRing.add(lug);
    }
    g.add(this.clutchOuterRing);

    // Inner Engine Input Shaft Hub (turns RED & STOPS DEAD on engine cut!)
    this.clutchInnerMat = new THREE.MeshStandardMaterial({ color: "#f97316", emissive: "#9a3412", emissiveIntensity: 0.3, metalness: 0.72, roughness: 0.28 });
    const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.42, 28), this.clutchInnerMat);
    innerCore.rotation.x = Math.PI / 2;
    const keyBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.48), steelMat);
    this.clutchInnerHub.add(innerCore, keyBar);
    g.add(this.clutchInnerHub);

    // 10 Gleaming Golden One-Way Sprag Rollers between inner & outer races!
    const spragGeo = new THREE.BoxGeometry(0.18, 0.34, 0.3);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const s = new THREE.Mesh(spragGeo, spragGoldMat);
      s.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.04);
      s.rotation.z = a + 0.45;
      this.clutchSprags.push(s);
      this.clutchOuterRing.add(s);
    }

    // Glowing Emerald Free-Spin Momentum Arrows orbiting outer ring when engine stops!
    const arrA = makeCurvedArrowXY(1.56, 0.3, Math.PI * 0.7, true, "#22c55e");
    const arrB = makeCurvedArrowXY(1.56, Math.PI + 0.3, Math.PI * 0.7, true, "#22c55e");
    this.clutchFreeArrows.add(arrA, arrB);
    this.clutchFreeArrows.position.z = 0.22;
    g.add(this.clutchFreeArrows);
  }

  /** Deterministically poses Helicopter, rotors, thrust rings, macro gearbox, and freewheel clutch */
  update(f: number, st: HeliState, camera: THREE.PerspectiveCamera) {
    // 1. Camera
    const pose = camAt(f, st);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();

    // 2. Main Helicopter pose, X-Ray opacity, rotors, boom, thrust rings & red torque arrows
    this.heliRoot.position.set(0, st.heliY, 0);
    this.heliRoot.rotation.set(0, st.heliYaw, st.heliTiltZ);

    const shellOp = st.cutaway < 0.04 ? 1.0 : lerp(1.0, 0.24, st.cutaway);
    for (const m of this.fuselageMats) {
      m.opacity = shellOp;
      m.depthWrite = shellOp > 0.65;
    }

    this.mainRotorHub.rotation.y = -st.mainRotorAngle;
    this.tailShaft.rotation.x = st.mainRotorAngle * 2.2;
    this.tailRotorHub.rotation.z = st.tailRotorAngle;

    this.tailBoomGroup.visible = st.tailBoomVisible > 0.02;
    this.tailBoomGroup.scale.set(Math.max(0.05, st.tailBoomVisible), 1, 1);
    this.tailRotorGroup.visible = st.tailRotorInstalled > 0.02;
    this.tailRotorGroup.scale.setScalar(Math.max(0.05, st.tailRotorInstalled));

    this.redTorqueGroup.visible = st.torqueArrowsRed > 0.02;
    if (this.redTorqueGroup.visible) {
      this.redTorqueGroup.rotation.y = f * 0.14;
    }
    this.greenThrustArrow.visible = st.thrustArrowGreen > 0.02;
    if (this.greenThrustArrow.visible) {
      this.greenThrustArrow.position.z = 0.35 + Math.sin(f * 0.3) * 0.12;
    }

    this.tailAirMat.opacity = clamp(st.cyanThrustPower * 0.85);
    for (let i = 0; i < this.tailAirRings.length; i++) {
      this.tailAirRings[i].visible = st.cyanThrustPower > 0.05;
      if (this.tailAirRings[i].visible) {
        const cyc = (f * 0.055 + i * 0.2) % 1;
        this.tailAirRings[i].position.set(0, 0, 0.25 + cyc * 2.2);
        this.tailAirRings[i].scale.setScalar(0.65 + cyc * 0.85);
      }
    }
    this.safeHaloMat.opacity = st.safeGlow * 0.85;

    // 3. Macro Bay A: 90° Bevel Gearbox + Pitch Slider + Twisting Tail Blades + Pedals
    this.macroShaftGear.rotation.x = f * 0.22;
    this.macroRotorGear.rotation.y = -f * 0.22;
    this.macroRotorHub.rotation.x = f * 0.26;
    this.macroPitchCollar.position.x = 0.42 + st.pedalShift * 0.26;
    for (const bp of this.macroBlades) {
      bp.rotation.y = st.tailBladePitch;
    }
    this.macroPedalL.position.y = -1.1 + st.pedalShift * 0.22;
    this.macroPedalR.position.y = -1.1 - st.pedalShift * 0.22;
    for (let i = 0; i < this.macroAirRings.length; i++) {
      const cyc = (f * 0.06 + i * 0.25) % 1;
      const thrustScale = 0.8 + Math.abs(st.pedalShift) * 0.45;
      this.macroAirRings[i].position.set(1.35 + cyc * 1.9, 0, 0);
      this.macroAirRings[i].scale.setScalar((0.6 + cyc * 0.7) * thrustScale);
    }

    // 4. Macro Bay B: One-Way Sprag Freewheel Autorotation Clutch
    this.clutchInnerHub.rotation.z = -st.engineShaftAngle;
    this.clutchOuterRing.rotation.z = -st.outerRotorAngle;
    this.clutchInnerMat.color.set(st.engineOff ? "#dc2626" : "#f97316");
    this.clutchInnerMat.emissive.set(st.engineOff ? "#991b1b" : "#9a3412");
    this.clutchInnerMat.emissiveIntensity = st.engineOff ? 0.65 : 0.28;
    for (let i = 0; i < this.clutchSprags.length; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = lerp(0.76, 0.85, st.spragDisengaged);
      this.clutchSprags[i].position.set(Math.cos(a) * r, Math.sin(a) * r, 0.04);
      this.clutchSprags[i].rotation.z = a + lerp(0.42, 0.95, st.spragDisengaged);
    }
    this.clutchFreeArrows.visible = st.spragDisengaged > 0.1;
    this.clutchFreeArrows.rotation.z = -f * 0.14;
  }
}
