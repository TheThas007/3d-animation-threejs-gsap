// Complete 3D Mechanical Cutaway World for the 60s Tamil JCB Hydraulic Arm Short:
// - Main Sunlit Construction Stage (X=0): Articulating Yellow JCB Excavator + 3 Dynamic Glass Hydraulic Cylinders + 10-Ton Boulder
// - Macro Bay A (X=28): Naive Electric Motor + Breaking Steel Spur Gears + Flying Teeth + Sparks
// - Macro Bay B (X=56): Cutaway Oil Reservoir Tank + Counter-Rotating High-Pressure Twin-Gear Pump
// - Macro Bay C (X=84): Glass U-Tube Pascal's Law 1x -> 10x Force Multiplier Press lifting a Rock Slab
// - Macro Bay D (X=112): Cutaway Spool Control Valve + Driver Joystick + Switching Amber/Cyan Oil Streams
// - Macro Bay E (X=140): Spring-Loaded Pressure Relief Valve (3D Helical Spring + Poppet Ball Bypass)
import * as THREE from "three";
import {
  JcbState,
  X_GEAR,
  X_PASCAL,
  X_PUMP,
  X_RELIEF,
  X_SPOOL,
  camAt,
  clamp,
  lerp,
} from "./timeline";
import {
  brushedSteelTex,
  constructionEarthTex,
  graniteRockTex,
  jcbBodyTex,
  trackTreadTex,
} from "./textures";

function makeHelixY(radius: number, height: number, turns: number, wireR: number, segs = 120): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, t * height, Math.sin(a) * radius));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, wireR, 8, false);
}

/** Builds a clean bold 3D directional force arrow pointing along +Y */
function makeArrowY(color: string, emissive: string, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.8, roughness: 0.25 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.72, 12), mat);
  shaft.position.y = -0.36;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 12), mat);
  head.position.y = 0.2;
  g.add(shaft, head);
  g.scale.setScalar(scale);
  return g;
}

/** Builds a machined steel spur gear with discrete teeth in the XY plane */
function makeSpurGear(radius: number, teeth: number, thickness: number, mat: THREE.Material, skipTeeth: number[] = []): THREE.Group {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 32), mat);
  disc.rotation.x = Math.PI / 2;
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, thickness + 0.08, 18),
    new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.85, roughness: 0.25 })
  );
  hub.rotation.x = Math.PI / 2;
  g.add(disc, hub);

  const toothW = (2 * Math.PI * radius) / (teeth * 2.1);
  const toothGeo = new THREE.BoxGeometry(toothW, radius * 0.22, thickness * 0.94);
  for (let i = 0; i < teeth; i++) {
    if (skipTeeth.includes(i)) continue;
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(toothGeo, mat);
    t.position.set(Math.cos(a) * (radius + radius * 0.08), Math.sin(a) * (radius + radius * 0.08), 0);
    t.rotation.z = a - Math.PI / 2;
    g.add(t);
  }
  return g;
}

/** Dynamic 2-point hydraulic cylinder (transparent glass cutaway barrel + glowing golden oil + chrome rod!) */
interface DynCylinder {
  group: THREE.Group;
  barrel: THREE.Mesh;
  oil: THREE.Mesh;
  rod: THREE.Mesh;
  clevisA: THREE.Mesh;
  clevisB: THREE.Mesh;
  barrelLen: number;
}

function createDynCylinder(barrelLen: number, radius: number): DynCylinder {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.88, roughness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#18181b", metalness: 0.72, roughness: 0.35 });
  const glassBarrelMat = new THREE.MeshPhysicalMaterial({
    color: "#fef08a",
    transparent: true,
    opacity: 0.34,
    roughness: 0.12,
    metalness: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const oilMat = new THREE.MeshBasicMaterial({ color: "#f59e0b", transparent: true, opacity: 0.88 });

  // Cylinder runs along local +Y from 0 to dist
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, barrelLen, 20), glassBarrelMat);
  barrel.position.y = barrelLen / 2;
  const capA = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.15, radius * 1.15, 0.14, 18), darkMat);
  capA.position.y = 0.07;
  const capB = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.15, radius * 1.15, 0.14, 18), darkMat);
  capB.position.y = barrelLen;

  const oil = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, barrelLen * 0.85, 18), oilMat);
  oil.position.y = barrelLen * 0.45;

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.46, radius * 0.46, 1.0, 16), steelMat);
  const clevisA = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, 0.24, 14), darkMat);
  clevisA.rotation.x = Math.PI / 2;
  const clevisB = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, 0.24, 14), darkMat);
  clevisB.rotation.x = Math.PI / 2;

  group.add(barrel, capA, capB, oil, rod, clevisA, clevisB);
  return { group, barrel, oil, rod, clevisA, clevisB, barrelLen };
}

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function orientCylinder(cyl: DynCylinder, aWorld: THREE.Vector3, bWorld: THREE.Vector3) {
  _dir.subVectors(bWorld, aWorld);
  const dist = Math.max(0.4, _dir.length());
  _dir.normalize();
  cyl.group.position.copy(aWorld);
  cyl.group.quaternion.setFromUnitVectors(_up, _dir);
  const rodLen = Math.max(0.2, dist - cyl.barrelLen * 0.35);
  cyl.rod.scale.set(1, rodLen, 1);
  cyl.rod.position.y = dist - rodLen / 2;
  const oilFrac = clamp((dist - cyl.barrelLen * 0.75) / (cyl.barrelLen * 0.9), 0.25, 0.92);
  cyl.oil.scale.set(1, oilFrac, 1);
  cyl.oil.position.y = 0.08 + (cyl.barrelLen * 0.85 * oilFrac) / 2;
  cyl.clevisB.position.y = dist;
}

export class JcbWorld {
  readonly root = new THREE.Group();

  // Main JCB Excavator refs
  private jcbHoodMats: THREE.MeshPhysicalMaterial[] = [];
  private boomPivot = new THREE.Group();
  private dipperPivot = new THREE.Group();
  private bucketPivot = new THREE.Group();
  private boulderMesh!: THREE.Mesh;
  private boomCyl!: DynCylinder;
  private dipperCyl!: DynCylinder;
  private bucketCyl!: DynCylinder;
  private boomPinA!: THREE.Object3D;
  private boomPinB!: THREE.Object3D;
  private dipperPinA!: THREE.Object3D;
  private dipperPinB!: THREE.Object3D;
  private bucketPinA!: THREE.Object3D;
  private bucketPinB!: THREE.Object3D;
  private safeGlowMat!: THREE.MeshBasicMaterial;

  // Macro Bay A: Breaking Spur Gears
  private gearDrive!: THREE.Group;
  private gearDriven!: THREE.Group;
  private gearMat!: THREE.MeshStandardMaterial;
  private brokenTeeth: THREE.Mesh[] = [];
  private gearSparkMeshes: Array<{ m: THREE.Mesh; vx: number; vy: number; vz: number; s: number }> = [];
  private gearSparkMat!: THREE.MeshBasicMaterial;

  // Macro Bay B: High-Pressure Twin-Gear Pump
  private pumpGearTop!: THREE.Group;
  private pumpGearBot!: THREE.Group;
  private pumpDrops: Array<{ m: THREE.Mesh; phase: number }> = [];
  private pumpDropMat!: THREE.MeshBasicMaterial;

  // Macro Bay C: Pascal's Law 1x -> 10x Force Multiplier
  private pascalSmallPiston = new THREE.Group();
  private pascalBigPiston = new THREE.Group();
  private pascalSmallOil!: THREE.Mesh;
  private pascalBigOil!: THREE.Mesh;
  private pascalArrowIn!: THREE.Group;
  private pascalArrowOut!: THREE.Group;
  private pascalDrops: Array<{ m: THREE.Mesh; phase: number }> = [];

  // Macro Bay D: Spool Control Valve + Driver Joystick
  private joystickPivot = new THREE.Group();
  private spoolShaft = new THREE.Group();
  private spoolAmberDrops: Array<{ m: THREE.Mesh; phase: number }> = [];
  private spoolCyanDrops: Array<{ m: THREE.Mesh; phase: number }> = [];

  // Macro Bay E: Spring-Loaded Pressure Relief Valve
  private reliefSpring!: THREE.Mesh;
  private reliefBall!: THREE.Mesh;
  private reliefMainOilMat!: THREE.MeshBasicMaterial;
  private reliefBypassDrops: Array<{ m: THREE.Mesh; phase: number }> = [];
  private reliefBypassMat!: THREE.MeshBasicMaterial;

  constructor() {
    this.buildLightsAndEnvironment();
    this.buildMainJcb();
    this.buildGearBreakBay();
    this.buildPumpBay();
    this.buildPascalBay();
    this.buildSpoolBay();
    this.buildReliefBay();
  }

  private buildLightsAndEnvironment() {
    // Vibrant sunlit sky dome spanning all bays
    const skyGeo = new THREE.SphereGeometry(320, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topC: { value: new THREE.Color("#3b82f6") },
        midC: { value: new THREE.Color("#93c5fd") },
        horC: { value: new THREE.Color("#fef3c7") },
      },
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 topC; uniform vec3 midC; uniform vec3 horC; varying vec3 vP;
        void main(){ float h = clamp(normalize(vP).y,0.0,1.0);
          vec3 c = mix(horC, midC, smoothstep(0.0,0.2,h)); c = mix(c, topC, smoothstep(0.2,0.75,h));
          gl_FragColor = vec4(c,1.0); }`,
    });
    this.root.add(new THREE.Mesh(skyGeo, skyMat));

    this.root.add(new THREE.HemisphereLight("#e0f2fe", "#7c4734", 1.2));
    const sun = new THREE.DirectionalLight("#fff7e0", 2.2);
    sun.position.set(16, 32, 22);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 90;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -8;
    sun.shadow.bias = -0.0005;
    this.root.add(sun);

    const rim = new THREE.DirectionalLight("#bae6fd", 0.9);
    rim.position.set(-14, 18, -14);
    this.root.add(rim);

    // Sunlit red-ochre construction site earth around Main Stage
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 120),
      new THREE.MeshStandardMaterial({ map: constructionEarthTex(), roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(70, -0.01, 0);
    ground.receiveShadow = true;
    this.root.add(ground);

    // Stylized sunlit trees & distant construction piles around Main JCB Stage (x = 0)
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#6b4226", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#52a840", roughness: 0.78, flatShading: true });
    for (const [tx, tz] of [[-8, -7], [-12, -3], [11, -8], [14, -4], [-5, -14], [7, -15]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 3.2, 8), trunkMat);
      tr.position.set(tx, 1.6, tz);
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), leafMat);
      cr.position.set(tx, 4.1, tz);
      this.root.add(tr, cr);
    }

    // Clean dark-slate engineering studio backdrops behind each Macro Cutaway Bay (X_GEAR..X_RELIEF)
    const bayBackMat = new THREE.MeshStandardMaterial({ color: "#151e2e", roughness: 0.78, metalness: 0.12 });
    const bayBenchMat = new THREE.MeshStandardMaterial({ color: "#273449", roughness: 0.6, metalness: 0.25 });
    for (const bx of [X_GEAR, X_PUMP, X_PASCAL, X_SPOOL, X_RELIEF]) {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 11), bayBackMat);
      wall.position.set(bx, 4.2, -2.4);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(10, 0.36, 4.2), bayBenchMat);
      bench.position.set(bx, 0.18, -0.3);
      const spot = new THREE.PointLight("#fff8e7", 14, 14, 1.4);
      spot.position.set(bx + 0.8, 4.2, 3.8);
      this.root.add(wall, bench, spot);
    }
  }

  private buildMainJcb() {
    const jcbYellow = new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.34, metalness: 0.25 });
    const jcbBlack = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.5, metalness: 0.65 });
    const steelMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.82, roughness: 0.25 });
    const treadMat = new THREE.MeshStandardMaterial({ map: trackTreadTex(), roughness: 0.85 });

    // 1. Heavy Tracked Undercarriage
    for (const tz of [-1.05, 1.05]) {
      const track = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 0.56), treadMat);
      track.position.set(-0.2, 0.38, tz);
      track.castShadow = true;
      for (const wx of [-1.85, 1.45]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.58, 18), jcbBlack);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.38, tz);
        this.root.add(wheel);
      }
      this.root.add(track);
    }
    const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.34, 24), jcbBlack);
    slewRing.position.set(-0.2, 0.88, 0);
    this.root.add(slewRing);

    // 2. Industrial Yellow JCB House / Engine Bay (with X-ray cutaway hood showing glowing hydraulic pump inside!)
    const hoodMat = new THREE.MeshPhysicalMaterial({
      map: jcbBodyTex(),
      roughness: 0.32,
      metalness: 0.22,
      transparent: true,
      opacity: 0.95,
    });
    this.jcbHoodMats.push(hoodMat);
    const engineHouse = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.38, 2.15), hoodMat);
    engineHouse.position.set(-0.45, 1.72, 0);
    engineHouse.castShadow = true;
    this.root.add(engineHouse);

    // Internal glowing amber hydraulic tank & pump visible when hood dissolves to X-ray!
    const innerTank = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.78, 0.9),
      new THREE.MeshBasicMaterial({ color: "#f59e0b", transparent: true, opacity: 0.85 })
    );
    innerTank.position.set(-1.1, 1.68, 0);
    const innerPump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.6, 18), steelMat);
    innerPump.rotation.z = Math.PI / 2;
    innerPump.position.set(0.1, 1.65, 0);
    this.root.add(innerTank, innerPump);

    // Operator Glass Cab + Yellow Roll Cage + Warning Beacon
    const cabGlass = new THREE.MeshPhysicalMaterial({ color: "#38bdf8", transparent: true, opacity: 0.38, roughness: 0.1 });
    const cabBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.48, 1.15), cabGlass);
    cabBox.position.set(0.25, 2.85, 0.42);
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 1.24), jcbYellow);
    cabRoof.position.set(0.25, 3.62, 0.42);
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.22, 14),
      new THREE.MeshBasicMaterial({ color: "#f97316" })
    );
    beacon.position.set(0.15, 3.8, 0.42);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 12), jcbBlack);
    exhaust.position.set(-1.45, 2.85, -0.55);
    this.root.add(cabBox, cabRoof, beacon, exhaust);

    // Safe emerald finale glow ring under excavator
    this.safeGlowMat = new THREE.MeshBasicMaterial({ color: "#22c55e", transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    const safeHalo = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.75, 40), this.safeGlowMat);
    safeHalo.rotation.x = -Math.PI / 2;
    safeHalo.position.set(0.5, 0.06, 0);
    this.root.add(safeHalo);

    // 3. Articulated 3-Stage Excavator Arm Hierarchy (Boom -> Dipper -> Bucket + 10-Ton Boulder)
    this.boomPivot.position.set(1.15, 1.65, -0.2);
    this.root.add(this.boomPivot);

    // Boom arm (angled heavy yellow steel beam 3.55m long)
    const boomSeg1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.44), jcbYellow);
    boomSeg1.position.set(1.0, 0.22, 0);
    boomSeg1.rotation.z = 0.22;
    boomSeg1.castShadow = true;
    const boomSeg2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.4, 0.42), jcbYellow);
    boomSeg2.position.set(2.75, 0.26, 0);
    boomSeg2.rotation.z = -0.2;
    boomSeg2.castShadow = true;
    const shoulderPin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 16), jcbBlack);
    shoulderPin.rotation.x = Math.PI / 2;
    this.boomPivot.add(boomSeg1, boomSeg2, shoulderPin);

    // Cylinder pin anchors on Chassis & Boom
    this.boomPinA = new THREE.Object3D();
    this.boomPinA.position.set(0.85, 1.05, -0.2);
    this.root.add(this.boomPinA);
    this.boomPinB = new THREE.Object3D();
    this.boomPinB.position.set(1.75, 0.12, 0);
    this.boomPivot.add(this.boomPinB);

    this.dipperPinA = new THREE.Object3D();
    this.dipperPinA.position.set(1.65, 0.72, 0);
    this.boomPivot.add(this.dipperPinA);

    // Dipper (Stick) Arm pivoted at boom tip (3.55, 0.05, 0)
    this.dipperPivot.position.set(3.55, 0.05, 0);
    this.boomPivot.add(this.dipperPivot);
    const dipperBeam = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.34, 0.36), jcbYellow);
    dipperBeam.position.set(1.1, 0, 0);
    dipperBeam.castShadow = true;
    const dipperTopHorn = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.36, 0.36), jcbYellow);
    dipperTopHorn.position.set(-0.22, 0.16, 0);
    const elbowPin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 16), jcbBlack);
    elbowPin.rotation.x = Math.PI / 2;
    this.dipperPivot.add(dipperBeam, dipperTopHorn, elbowPin);

    this.dipperPinB = new THREE.Object3D();
    this.dipperPinB.position.set(-0.42, 0.28, 0);
    this.dipperPivot.add(this.dipperPinB);
    this.bucketPinA = new THREE.Object3D();
    this.bucketPinA.position.set(0.32, 0.34, 0);
    this.dipperPivot.add(this.bucketPinA);

    // Rugged Steel Excavator Bucket + 4 Teeth pivoted at dipper tip (2.3, 0, 0)
    this.bucketPivot.position.set(2.3, 0, 0);
    this.dipperPivot.add(this.bucketPivot);
    const bBack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 1.18), jcbBlack);
    bBack.position.set(0.45, -0.42, 0);
    const bBottom = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 1.18), jcbBlack);
    bBottom.position.set(0.92, -0.02, 0);
    const bSideL = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.1), jcbBlack);
    bSideL.position.set(0.48, -0.02, 0.56);
    const bSideR = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.1), jcbBlack);
    bSideR.position.set(0.48, -0.02, -0.56);
    this.bucketPivot.add(bBack, bBottom, bSideL, bSideR);
    for (let t = 0; t < 4; t++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), steelMat);
      tooth.rotation.z = -Math.PI / 2;
      tooth.position.set(1.12, 0.32, -0.4 + t * 0.27);
      this.bucketPivot.add(tooth);
    }
    this.bucketPinB = new THREE.Object3D();
    this.bucketPinB.position.set(0.12, 0.38, 0);
    this.bucketPivot.add(this.bucketPinB);

    // Massive Craggy 10-Ton Granite Boulder seated cleanly inside the bucket scoop!
    const rockGeo = new THREE.DodecahedronGeometry(0.86, 1);
    const posAttr = rockGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i), vy = posAttr.getY(i), vz = posAttr.getZ(i);
      const n = 0.84 + 0.28 * Math.abs(Math.sin(vx * 3.1 + vy * 2.3 + vz * 1.9));
      posAttr.setXYZ(i, vx * n * 1.12, vy * n * 0.94, vz * n * 1.05);
    }
    rockGeo.computeVertexNormals();
    this.boulderMesh = new THREE.Mesh(
      rockGeo,
      new THREE.MeshStandardMaterial({ map: graniteRockTex(), roughness: 0.9, flatShading: true })
    );
    this.boulderMesh.position.set(0.55, 0.25, 0);
    this.boulderMesh.castShadow = true;
    this.bucketPivot.add(this.boulderMesh);

    // 3 Dynamic Glass-Cutaway Glowing Hydraulic Cylinders (Boom, Dipper, Bucket)!
    this.boomCyl = createDynCylinder(1.25, 0.18);
    this.dipperCyl = createDynCylinder(1.15, 0.15);
    this.bucketCyl = createDynCylinder(1.05, 0.13);
    this.root.add(this.boomCyl.group, this.dipperCyl.group, this.bucketCyl.group);
  }

  private buildGearBreakBay() {
    // Macro Bay A (X_GEAR = 28): Electric Motor + Meshed Spur Gears where 3 teeth snap off violently!
    const g = new THREE.Group();
    g.position.set(X_GEAR, 2.05, 0);
    this.root.add(g);

    this.gearMat = new THREE.MeshStandardMaterial({
      map: brushedSteelTex(),
      color: "#cbd5e1",
      emissive: new THREE.Color("#dc2626"),
      emissiveIntensity: 0,
      metalness: 0.85,
      roughness: 0.24,
    });
    const motorMat = new THREE.MeshStandardMaterial({ color: "#2563eb", metalness: 0.55, roughness: 0.35 });

    // Motor housing behind left drive pinion
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.95, 22), motorMat);
    motor.rotation.x = Math.PI / 2;
    motor.position.set(-0.78, 0, -0.65);
    g.add(motor);

    this.gearDrive = makeSpurGear(0.62, 12, 0.24, this.gearMat);
    this.gearDrive.position.set(-0.78, 0, 0);
    // Driven large gear missing 3 teeth at the mesh point (replaced with flying snapping teeth!)
    this.gearDriven = makeSpurGear(0.95, 16, 0.24, this.gearMat, [7, 8, 9]);
    this.gearDriven.position.set(0.95, 0, 0);
    g.add(this.gearDrive, this.gearDriven);

    // 3 Snapping Metal Gear Teeth that stay seated until F_GEAR_SNAP then fly out with sparks!
    const toothGeo = new THREE.BoxGeometry(0.18, 0.24, 0.23);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(toothGeo, this.gearMat);
      this.brokenTeeth.push(m);
      g.add(m);
    }

    // Fiery metal fracture sparks
    this.gearSparkMat = new THREE.MeshBasicMaterial({ color: "#ff9f1c", transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    const spGeo = new THREE.BoxGeometry(0.025, 0.16, 0.025);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const m = new THREE.Mesh(spGeo, this.gearSparkMat);
      this.gearSparkMeshes.push({ m, vx: Math.cos(a) * (0.6 + (i % 4) * 0.35), vy: Math.sin(a) * (0.6 + (i % 5) * 0.3), vz: 0.3 + (i % 3) * 0.2, s: i * 1.9 });
      g.add(m);
    }
  }

  private buildPumpBay() {
    // Macro Bay B (X_PUMP = 56): Transparent Cutaway Oil Reservoir Tank + Meshing Twin-Gear High-Pressure Pump!
    const g = new THREE.Group();
    g.position.set(X_PUMP, 2.0, 0);
    this.root.add(g);

    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.24, roughness: 0.1, depthWrite: false });
    const oilMat = new THREE.MeshPhysicalMaterial({ color: "#f59e0b", emissive: "#d97706", emissiveIntensity: 0.5, transparent: true, opacity: 0.78, roughness: 0.12 });
    const steelMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.85, roughness: 0.22 });
    const pumpBodyMat = new THREE.MeshStandardMaterial({ color: "#1e3a8a", metalness: 0.55, roughness: 0.35 });

    // Left Cutaway Hydraulic Oil Reservoir Tank
    const tankBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.55, 0.86), glassMat);
    tankBox.position.set(-1.2, 0, 0);
    const tankOil = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.18, 0.76), oilMat);
    tankOil.position.set(-1.2, -0.14, 0);
    const tankTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.92), pumpBodyMat);
    tankTop.position.set(-1.2, 0.8, 0);
    g.add(tankBox, tankOil, tankTop);

    // Suction Pipe Tank -> Pump & High-Pressure Discharge Pipe Pump -> Right
    const suctionPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.95, 16), glassMat);
    suctionPipe.rotation.z = Math.PI / 2;
    suctionPipe.position.set(-0.22, 0, 0);
    const outPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.35, 16), glassMat);
    outPipe.rotation.z = Math.PI / 2;
    outPipe.position.set(1.55, 0, 0);
    g.add(suctionPipe, outPipe);

    // Cutaway Twin-Gear Hydraulic Pump Housing (back plate + open front glass so both meshing gears gleam!)
    const pumpBack = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.95, 0.14), pumpBodyMat);
    pumpBack.position.set(0.55, 0, -0.22);
    const pumpGlass = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.95, 0.06), glassMat);
    pumpGlass.position.set(0.55, 0, 0.24);
    g.add(pumpBack, pumpGlass);

    this.pumpGearTop = makeSpurGear(0.42, 10, 0.26, steelMat);
    this.pumpGearTop.position.set(0.55, 0.45, 0);
    this.pumpGearBot = makeSpurGear(0.42, 10, 0.26, steelMat);
    this.pumpGearBot.position.set(0.55, -0.45, 0);
    g.add(this.pumpGearTop, this.pumpGearBot);

    // 28 Animated Glowing Golden Oil Flow Particles shooting through tank -> pump -> high-pressure discharge!
    this.pumpDropMat = new THREE.MeshBasicMaterial({ color: "#fbbf24", transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending });
    const dGeo = new THREE.SphereGeometry(0.065, 10, 10);
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(dGeo, this.pumpDropMat);
      this.pumpDrops.push({ m, phase: i / 28 });
      g.add(m);
    }
  }

  private buildPascalBay() {
    // Macro Bay C (X_PASCAL = 84): Iconic Transparent Glass U-Tube Pascal's Law 1x -> 10x Force Multiplier Press!
    const g = new THREE.Group();
    g.position.set(X_PASCAL, 0.42, 0);
    this.root.add(g);

    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.24, roughness: 0.08, side: THREE.DoubleSide, depthWrite: false });
    const oilMat = new THREE.MeshPhysicalMaterial({ color: "#f59e0b", emissive: "#d97706", emissiveIntensity: 0.52, transparent: true, opacity: 0.82, roughness: 0.1 });
    const chromeMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.9, roughness: 0.16 });
    const darkMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.72, roughness: 0.35 });

    // Bottom horizontal connecting manifold tube filled with incompressible golden oil
    const baseManifold = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.46, 0.7), glassMat);
    baseManifold.position.set(0, 0.28, 0);
    const baseOil = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.36, 0.58), oilMat);
    baseOil.position.set(0, 0.28, 0);
    g.add(baseManifold, baseOil);

    // Left Narrow Input Cylinder (A1 = 1x, radius 0.26)
    const leftBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.35, 24, 1, true), glassMat);
    leftBarrel.position.set(-1.05, 1.55, 0);
    this.pascalSmallOil = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.9, 20), oilMat);
    this.pascalSmallOil.position.set(-1.05, 1.35, 0);
    const smHead = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 20), darkMat);
    const smRod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 16), chromeMat);
    smRod.position.y = 0.5;
    const smPad = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 20), new THREE.MeshStandardMaterial({ color: "#0284c7", metalness: 0.5, roughness: 0.3 }));
    smPad.position.y = 0.98;
    this.pascalSmallPiston.add(smHead, smRod, smPad);
    this.pascalSmallPiston.position.set(-1.05, 2.25, 0);
    g.add(leftBarrel, this.pascalSmallOil, this.pascalSmallPiston);

    // Right GIANT Wide Output Cylinder (A2 = 10x, radius 0.76) lifting a 10-Ton Granite Slab!
    const rightBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 2.15, 28, 1, true), glassMat);
    rightBarrel.position.set(0.95, 1.45, 0);
    this.pascalBigOil = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.15, 24), oilMat);
    this.pascalBigOil.position.set(0.95, 1.0, 0);
    const bigHead = new THREE.Mesh(new THREE.CylinderGeometry(0.73, 0.73, 0.18, 24), darkMat);
    const bigRod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.95, 20), chromeMat);
    bigRod.position.y = 0.52;
    const bigPlaten = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.14, 24), new THREE.MeshStandardMaterial({ color: "#f59e0b", metalness: 0.7, roughness: 0.28 }));
    bigPlaten.position.y = 1.02;
    const loadBoulder = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.68, 1),
      new THREE.MeshStandardMaterial({ map: graniteRockTex(), roughness: 0.88, flatShading: true })
    );
    loadBoulder.position.y = 1.62;
    this.pascalBigPiston.add(bigHead, bigRod, bigPlaten, loadBoulder);
    this.pascalBigPiston.position.set(0.95, 1.5, 0);
    g.add(rightBarrel, this.pascalBigOil, this.pascalBigPiston);

    // Bold Force Multiplier Arrows: Small Cyan Down Arrow (1x) & MASSIVE Golden Up Arrow (10x!)
    this.pascalArrowIn = makeArrowY("#38bdf8", "#0284c7", 0.85);
    this.pascalArrowIn.rotation.z = Math.PI; // points down
    this.pascalArrowIn.position.set(-1.05, 3.65, 0.35);
    this.pascalArrowOut = makeArrowY("#facc15", "#f59e0b", 1.75);
    this.pascalArrowOut.position.set(0.95, 2.65, 0.88);
    g.add(this.pascalArrowIn, this.pascalArrowOut);

    // Animated pressure transfer bubbles streaming from narrow tube across bottom manifold up into wide cylinder!
    const pMat = new THREE.MeshBasicMaterial({ color: "#fef08a", transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
    const pGeo = new THREE.SphereGeometry(0.06, 10, 10);
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(pGeo, pMat);
      this.pascalDrops.push({ m, phase: i / 20 });
      g.add(m);
    }
  }

  private buildSpoolBay() {
    // Macro Bay D (X_SPOOL = 112): Cutaway Spool Control Valve + Animated Driver Joystick!
    const g = new THREE.Group();
    g.position.set(X_SPOOL, 2.0, 0);
    this.root.add(g);

    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false });
    const housingMat = new THREE.MeshStandardMaterial({ color: "#1e3a8a", metalness: 0.6, roughness: 0.32 });
    const chromeMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.9, roughness: 0.16 });
    const darkMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.45 });

    // Transparent Cutaway Valve Body Block with 3 vertical oil ports (Port A left, Supply P bottom-center, Port B right)
    const bodyBack = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.05, 0.18), housingMat);
    bodyBack.position.set(0, 0, -0.34);
    const bodyGlass = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.05, 0.56), glassMat);
    g.add(bodyBack, bodyGlass);

    // Top work ports A (left) and B (right) + bottom supply port P (center)
    const portA = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 18), glassMat);
    portA.position.set(-0.72, 0.85, 0);
    const portB = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 18), glassMat);
    portB.position.set(0.72, 0.85, 0);
    const portP = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.75, 18), glassMat);
    portP.position.set(0, -0.85, 0);
    g.add(portA, portB, portP);

    // Sliding Stepped Chrome Spool Shaft (central rod + 3 precision lands that block/open ports!)
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.1, 18), chromeMat);
    rod.rotation.z = Math.PI / 2;
    this.spoolShaft.add(rod);
    for (const lx of [-0.72, 0, 0.72]) {
      const land = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 22), chromeMat);
      land.rotation.z = Math.PI / 2;
      land.position.x = lx;
      this.spoolShaft.add(land);
    }
    g.add(this.spoolShaft);

    // Driver Operator Joystick mounted cleanly above the valve!
    this.joystickPivot.position.set(0, 1.15, 0.3);
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.22, 16), darkMat);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.85, 14), chromeMat);
    stick.position.y = 0.45;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 16), new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.3 }));
    knob.position.y = 0.92;
    this.joystickPivot.add(boot, stick, knob);
    g.add(this.joystickPivot);

    // Glowing High-Pressure Amber Oil Particles & Cool Cyan Return Oil Particles!
    const amberMat = new THREE.MeshBasicMaterial({ color: "#fbbf24", transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending });
    const cyanMat = new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
    const dGeo = new THREE.SphereGeometry(0.062, 10, 10);
    for (let i = 0; i < 16; i++) {
      const ma = new THREE.Mesh(dGeo, amberMat);
      this.spoolAmberDrops.push({ m: ma, phase: i / 16 });
      const mc = new THREE.Mesh(dGeo, cyanMat);
      this.spoolCyanDrops.push({ m: mc, phase: i / 16 });
      g.add(ma, mc);
    }
  }

  private buildReliefBay() {
    // Macro Bay E (X_RELIEF = 140): Cutaway Spring-Loaded Pressure Relief Valve (Helical Spring + Red Poppet Ball!)
    const g = new THREE.Group();
    g.position.set(X_RELIEF, 2.0, 0);
    this.root.add(g);

    const glassMat = new THREE.MeshPhysicalMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.26, roughness: 0.08, side: THREE.DoubleSide, depthWrite: false });
    const housingMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.72, roughness: 0.35 });
    const springMat = new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.85, roughness: 0.2 });

    // Main horizontal high-pressure line (glows amber -> red on 360 BAR spike!)
    const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.2, 20), glassMat);
    mainPipe.rotation.z = Math.PI / 2;
    mainPipe.position.set(0, -0.58, 0);
    this.reliefMainOilMat = new THREE.MeshBasicMaterial({ color: "#f59e0b", transparent: true, opacity: 0.85 });
    const mainOil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.1, 18), this.reliefMainOilMat);
    mainOil.rotation.z = Math.PI / 2;
    mainOil.position.set(0, -0.58, 0);
    g.add(mainPipe, mainOil);

    // Vertical transparent relief valve tower + top adjustment screw cap
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.75, 24, 1, true), glassMat);
    tower.position.set(0, 0.42, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 22), housingMat);
    cap.position.set(0, 1.34, 0);
    const bypassPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 16), glassMat);
    bypassPipe.rotation.z = Math.PI / 2;
    bypassPipe.position.set(0.95, 0.08, 0);
    g.add(tower, cap, bypassPipe);

    // Real 3D Golden Helical Spring pushing down on the Red Steel Poppet Ball!
    this.reliefSpring = new THREE.Mesh(makeHelixY(0.2, 1.15, 7, 0.034, 120), springMat);
    this.reliefSpring.position.set(0, 1.25, 0);
    this.reliefSpring.rotation.x = Math.PI; // grows downward from top cap!
    this.reliefBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 20, 18),
      new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#b91c1c", emissiveIntensity: 0.35, metalness: 0.78, roughness: 0.2 })
    );
    this.reliefBall.position.set(0, -0.14, 0);
    g.add(this.reliefSpring, this.reliefBall);

    // Glowing Bypass Relief Oil Particles streaming safely out the side return channel when spring opens!
    this.reliefBypassMat = new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    const dGeo = new THREE.SphereGeometry(0.065, 10, 10);
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(dGeo, this.reliefBypassMat);
      this.reliefBypassDrops.push({ m, phase: i / 20 });
      g.add(m);
    }
  }

  /** Deterministically poses the entire JCB Excavator, 3 dynamic hydraulic cylinders, and all 5 macro cutaway bays */
  update(f: number, st: JcbState, camera: THREE.PerspectiveCamera) {
    // 1. Camera
    const pose = camAt(f);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();

    // 2. Main JCB Articulated Arm + Dynamic 2-Point Hydraulic Cylinders!
    this.boomPivot.rotation.z = st.boomAngle;
    this.dipperPivot.rotation.z = st.dipperAngle;
    this.bucketPivot.rotation.z = st.bucketAngle;
    this.boulderMesh.visible = st.boulderInBucket;

    const hoodOp = lerp(0.96, 0.28, st.jcbCutaway);
    for (const m of this.jcbHoodMats) {
      m.opacity = hoodOp;
      m.depthWrite = hoodOp > 0.65;
    }
    this.safeGlowMat.opacity = st.safeGlow * 0.85;

    // Update world matrices before reading dynamic cylinder attachment pins
    this.root.updateMatrixWorld(true);
    this.boomPinA.getWorldPosition(_vA);
    this.boomPinB.getWorldPosition(_vB);
    orientCylinder(this.boomCyl, _vA, _vB);

    this.dipperPinA.getWorldPosition(_vA);
    this.dipperPinB.getWorldPosition(_vB);
    orientCylinder(this.dipperCyl, _vA, _vB);

    this.bucketPinA.getWorldPosition(_vA);
    this.bucketPinB.getWorldPosition(_vB);
    orientCylinder(this.bucketCyl, _vA, _vB);

    // 3. Macro Bay A: Breaking Spur Gears + Flying Teeth + Sparks
    this.gearDrive.rotation.z = -st.gearAngle * 1.4;
    this.gearDriven.rotation.z = st.gearAngle;
    this.gearMat.emissiveIntensity = st.gearStrain * 0.72;

    for (let i = 0; i < 3; i++) {
      const m = this.brokenTeeth[i];
      if (st.gearBroken < 0.01) {
        const a = ((7 + i) / 16) * Math.PI * 2 + st.gearAngle;
        m.position.set(0.95 + Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0);
        m.rotation.set(0, 0, a - Math.PI / 2);
      } else {
        const t = st.gearBroken;
        m.position.set(-0.08 + (i - 1) * 0.65 * t, 0.25 + (1.2 + i * 0.35) * t - 1.9 * t * t, 0.35 * t);
        m.rotation.set(t * 7 * (i + 1), t * 5, t * 9);
      }
    }
    this.gearSparkMat.opacity = st.gearSparks;
    for (const sp of this.gearSparkMeshes) {
      sp.m.visible = st.gearSparks > 0.02;
      if (sp.m.visible) {
        const t = 1 - st.gearSparks;
        sp.m.position.set(-0.08 + sp.vx * t * 1.8, sp.vy * t * 1.7 - 1.2 * t * t, sp.vz * t * 1.5);
        sp.m.rotation.set(sp.s + t * 8, sp.s, t * 6);
      }
    }

    // 4. Macro Bay B: Counter-Rotating High-Pressure Gear Pump + Oil Stream
    this.pumpGearTop.rotation.z = -st.pumpAngle;
    this.pumpGearBot.rotation.z = st.pumpAngle + Math.PI / 10;
    this.pumpDropMat.opacity = st.pumpFlow * 0.95;
    for (const d of this.pumpDrops) {
      const u = (d.phase + f * 0.032) % 1;
      if (u < 0.35) {
        // Suction from oil tank into pump inlet
        const t = u / 0.35;
        d.m.position.set(lerp(-0.95, 0.15, t), Math.sin(u * 25) * 0.08, 0.04);
      } else if (u < 0.65) {
        // Swept cleanly around outer perimeter of meshing pump gears!
        const t = (u - 0.35) / 0.3;
        const top = d.phase < 0.5;
        const ang = top ? lerp(Math.PI, 0, t) : lerp(Math.PI, Math.PI * 2, t);
        d.m.position.set(0.55 + Math.cos(ang) * 0.5, (top ? 0.45 : -0.45) + Math.sin(ang) * 0.45, 0.06);
      } else {
        // Blasting out high-pressure discharge pipe!
        const t = (u - 0.65) / 0.35;
        d.m.position.set(lerp(0.95, 2.35, t), Math.sin(u * 40) * 0.05, 0.04);
      }
    }

    // 5. Macro Bay C: Pascal's Law 1x -> 10x Force Multiplier Press
    const smY = lerp(2.28, 1.15, st.pascalPush);
    const bigY = lerp(1.38, 2.15, st.pascalPush);
    this.pascalSmallPiston.position.y = smY;
    this.pascalBigPiston.position.y = bigY;
    const smOilH = Math.max(0.35, smY - 0.4);
    this.pascalSmallOil.scale.set(1, smOilH / 1.9, 1);
    this.pascalSmallOil.position.y = 0.42 + smOilH / 2;
    const bigOilH = Math.max(0.45, bigY - 0.4);
    this.pascalBigOil.scale.set(1, bigOilH / 1.15, 1);
    this.pascalBigOil.position.y = 0.42 + bigOilH / 2;

    this.pascalArrowIn.position.y = smY + 1.48 + Math.sin(f * 0.25) * 0.06;
    this.pascalArrowOut.position.y = bigY + 1.18 + Math.sin(f * 0.25) * 0.08;
    const outScale = lerp(1.15, 1.85, st.pascalPush);
    this.pascalArrowOut.scale.setScalar(outScale);

    for (const d of this.pascalDrops) {
      const u = (d.phase + f * 0.025) % 1;
      if (u < 0.3) {
        const t = u / 0.3;
        d.m.position.set(-1.05, lerp(smY - 0.15, 0.28, t), 0.12);
      } else if (u < 0.7) {
        const t = (u - 0.3) / 0.4;
        d.m.position.set(lerp(-1.05, 0.95, t), 0.28, 0.14);
      } else {
        const t = (u - 0.7) / 0.3;
        d.m.position.set(0.95 + Math.cos(d.phase * 18) * 0.35, lerp(0.32, bigY - 0.12, t), 0.18);
      }
    }

    // 6. Macro Bay D: Spool Control Valve + Driver Joystick + Switching Amber/Cyan Streams
    this.joystickPivot.rotation.z = -st.joystickTilt * 0.42;
    this.spoolShaft.position.x = st.spoolPos * 0.46;
    const activePortX = st.spoolPos >= 0 ? -0.72 : 0.72;
    const returnPortX = -activePortX;
    for (const d of this.spoolAmberDrops) {
      const u = (d.phase + f * 0.032) % 1;
      if (u < 0.4) {
        const t = u / 0.4;
        d.m.position.set(0, lerp(-1.2, 0, t), 0.16);
      } else if (u < 0.7) {
        const t = (u - 0.4) / 0.3;
        d.m.position.set(lerp(0, activePortX, t), 0.08, 0.16);
      } else {
        const t = (u - 0.7) / 0.3;
        d.m.position.set(activePortX, lerp(0.08, 1.35, t), 0.16);
      }
    }
    for (const d of this.spoolCyanDrops) {
      const u = (d.phase + f * 0.028) % 1;
      d.m.position.set(returnPortX, lerp(1.3, 0.05, u), 0.16);
    }

    // 7. Macro Bay E: Spring-Loaded Pressure Relief Valve
    const lift = st.reliefOpen * 0.42;
    this.reliefBall.position.y = -0.14 + lift;
    const spScale = clamp(1 - lift / 1.15, 0.45, 1);
    this.reliefSpring.scale.set(1, spScale, 1);
    const over = st.pressureBar > 310;
    this.reliefMainOilMat.color.set(over ? "#ef4444" : "#f59e0b");
    this.reliefBypassMat.opacity = st.reliefOpen * 0.95;
    for (const d of this.reliefBypassDrops) {
      d.m.visible = st.reliefOpen > 0.08;
      if (d.m.visible) {
        const u = (d.phase + f * 0.038) % 1;
        if (u < 0.35) {
          d.m.position.set(0, lerp(-0.55, 0.08, u / 0.35), 0.12);
        } else {
          d.m.position.set(lerp(0.05, 1.65, (u - 0.35) / 0.65), 0.08 + Math.sin(u * 28) * 0.04, 0.12);
        }
      }
    }
  }
}
