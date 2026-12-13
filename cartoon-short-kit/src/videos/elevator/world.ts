// Complete 3D Mechanical Cutaway World for "லிஃப்ட் கயிறு அறுந்தால் கீழே விழாது!"
// Built in pure Three.js with procedural PBR textures, X-ray cutaways, helical springs,
// centrifugal flyweights, T-profile guide rails, serrated wedge brakes, and hydraulic pit buffers.
import * as THREE from "three";
import {
  CAR_D,
  CAR_H,
  CAR_W,
  ElevatorState,
  GOV_Y,
  RAIL_X,
  SHAFT_H,
  camAt,
  clamp,
  lerp,
} from "./timeline";
import {
  brushedSteelTex,
  buildingFacadeTex,
  courtyardGroundTex,
  floorDisplayTex,
  hazardStripeTex,
  shaftBackWallTex,
  wireRopeTex,
} from "./textures";

/** Builds a real 3D helical coil spring geometry along the Y axis from y=0 to y=height */
function makeHelixGeo(radius: number, height: number, turns: number, wireRadius: number, segments = 140): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, t * height, Math.sin(ang) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments, wireRadius, 8, false);
}

/** Builds a T-profile steel elevator guide rail extruded along Y */
function makeTRailGeo(height: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Flange along Z/X facing inward toward cabin
  s.moveTo(-0.04, -0.14);
  s.lineTo(0.04, -0.14);
  s.lineTo(0.04, 0.14);
  s.lineTo(-0.04, 0.14);
  s.lineTo(-0.04, 0.032);
  s.lineTo(-0.18, 0.032);
  s.lineTo(-0.18, -0.032);
  s.lineTo(-0.04, -0.032);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false, steps: 1 });
  // Rotate so extrusion runs vertically along +Y
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** Builds a serrated steel wedge block profile */
function makeWedgeGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.26, 0);
  s.lineTo(0.11, 0.56);
  s.lineTo(0, 0.56);
  // Subtle serrated gripping teeth along the rail-facing edge (x = 0)
  for (let i = 6; i >= 1; i--) {
    const y = (i / 7) * 0.52;
    s.lineTo(-0.025, y + 0.02);
    s.lineTo(0, y - 0.02);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  geo.translate(0, -0.28, -0.12);
  return geo;
}

/** Bold 3D mechanical force arrow pointing along +X */
function makeArrowMesh(color: string, emissive: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: 0.85,
    roughness: 0.3,
    metalness: 0.2,
  });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.14), mat);
  shaft.position.x = -0.34;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 4), mat);
  head.rotation.z = -Math.PI / 2;
  head.rotation.x = Math.PI / 4;
  head.position.x = 0.18;
  g.add(shaft, head);
  return g;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  seed: number;
}

export class ElevatorWorld {
  readonly root = new THREE.Group();

  // Dynamic animated references
  private carGroup = new THREE.Group();
  private carShellMats: THREE.MeshPhysicalMaterial[] = [];
  private leftDoor!: THREE.Mesh;
  private rightDoor!: THREE.Mesh;
  private counterweightGroup = new THREE.Group();

  // Cables
  private intactCables: THREE.Mesh[] = [];
  private upperWhipCables: THREE.Mesh[] = [];
  private lowerStubCables: THREE.Mesh[] = [];
  private snapSparks: SparkParticle[] = [];
  private snapSparkGroup = new THREE.Group();
  private snapSparkMat!: THREE.MeshBasicMaterial;

  // Overspeed Governor
  private govWheelGroup = new THREE.Group();
  private flyweightA = new THREE.Group();
  private flyweightB = new THREE.Group();
  private govSpringA!: THREE.Mesh;
  private govSpringB!: THREE.Mesh;
  private govLockGlowMat!: THREE.MeshBasicMaterial;
  private govRopeLeft!: THREE.Mesh;
  private govRopeRight!: THREE.Mesh;
  private tractionSheave!: THREE.Mesh;

  // Under-car Wedge Safety Brake (left + right rails)
  private wedgeUnits: Array<{
    innerWedge: THREE.Mesh;
    outerWedge: THREE.Mesh;
    liftBar: THREE.Mesh;
    wedgeMat: THREE.MeshStandardMaterial;
  }> = [];
  private railHeatMat!: THREE.MeshBasicMaterial;
  private railHeatLeft!: THREE.Mesh;
  private railHeatRight!: THREE.Mesh;
  private wedgeSparks: SparkParticle[] = [];
  private wedgeSparkGroup = new THREE.Group();
  private wedgeSparkMat!: THREE.MeshBasicMaterial;
  private clampArrowGroup = new THREE.Group();

  // Twin Hydraulic Pit Buffers
  private bufferPlungers: THREE.Group[] = [];
  private bufferSprings: THREE.Mesh[] = [];
  private bufferOilColumns: THREE.Mesh[] = [];
  private oilParticles: Array<{ mesh: THREE.Mesh; bufIdx: number; ang: number; phase: number }> = [];
  private oilParticleMat!: THREE.MeshBasicMaterial;

  // Story arrows & safe glow
  private dangerArrowGroup = new THREE.Group();
  private safeRingMat!: THREE.MeshBasicMaterial;
  private shaftGlassMat!: THREE.MeshPhysicalMaterial;

  constructor() {
    this.buildLightsAndSky();
    this.buildEnvironment();
    this.buildTowerAndShaft();
    this.buildMachineRoomAndGovernor();
    this.buildElevatorCarAndWedges();
    this.buildHoistCables();
    this.buildHydraulicBuffers();
    this.buildStoryOverlays();
  }

  private buildLightsAndSky() {
    // Bright sunlit sky dome (clear top blue -> warm cream horizon, matching ref_1 & ref_2)
    const skyGeo = new THREE.SphereGeometry(260, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color("#4f91dc") },
        midColor: { value: new THREE.Color("#9ec7ee") },
        horColor: { value: new THREE.Color("#e8eff7") },
      },
      vertexShader: /* glsl */ `
        varying vec3 vPos;
        void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 topColor; uniform vec3 midColor; uniform vec3 horColor;
        varying vec3 vPos;
        void main() {
          float h = clamp(normalize(vPos).y, 0.0, 1.0);
          vec3 col = mix(horColor, midColor, smoothstep(0.0, 0.22, h));
          col = mix(col, topColor, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.root.add(new THREE.Mesh(skyGeo, skyMat));

    // Crisp sunlit engineering rig: warm sun key + sky/ground hemisphere + cool mechanical rim
    const hemi = new THREE.HemisphereLight("#d8ecff", "#7a5440", 1.15);
    this.root.add(hemi);

    const sun = new THREE.DirectionalLight("#fff5e2", 2.25);
    sun.position.set(28, 72, 36);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 160;
    sun.shadow.camera.left = -28;
    sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 75;
    sun.shadow.camera.bottom = -15;
    sun.shadow.bias = -0.0005;
    this.root.add(sun);

    const rim = new THREE.DirectionalLight("#93c5fd", 0.9);
    rim.position.set(-22, 30, -18);
    this.root.add(rim);

    // Local warm machine-room & pit inspection fill lights so macro cutaways read brilliantly
    const govLight = new THREE.PointLight("#fff8e7", 14, 14, 1.6);
    govLight.position.set(2.5, GOV_Y + 1.4, 3.2);
    this.root.add(govLight);

    const pitLight = new THREE.PointLight("#e0f2fe", 16, 14, 1.5);
    pitLight.position.set(0.4, 3.6, 3.6);
    this.root.add(pitLight);
  }

  private buildEnvironment() {
    // Sunlit red-soil Indian courtyard + road (matching GMG Creations look!)
    const groundMat = new THREE.MeshStandardMaterial({
      map: courtyardGroundTex(),
      roughness: 0.92,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    this.root.add(ground);

    // Neighboring low-poly apartment buildings & bright green trees for scale & depth
    const sideFac = new THREE.MeshStandardMaterial({ map: buildingFacadeTex(), roughness: 0.85 });
    const neighbors: Array<[number, number, number, number, number, number]> = [
      [-22, 16, -18, 14, 32, 12],
      [24, 14, -20, 15, 28, 12],
      [-32, 10, 6, 12, 20, 14],
      [34, 12, 8, 13, 24, 13],
      [0, 11, -34, 24, 22, 12],
    ];
    for (const [x, y, z, w, h, d] of neighbors) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), sideFac);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.root.add(m);
    }

    // Stylized vibrant green trees (exact low-poly icosahedron foliage vibe from ref_2!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#71492f", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#58b044", roughness: 0.75, flatShading: true });
    const trees: Array<[number, number, number]> = [
      [-14, 0, 10], [-19, 0, 16], [15, 0, 12], [20, 0, 5], [-13, 0, -10], [16, 0, -11],
    ];
    for (const [tx, , tz] of trees) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 4.0, 8), trunkMat);
      trunk.position.set(tx, 2.0, tz);
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.35, 1), leafMat);
      crown.position.set(tx, 5.1, tz);
      crown.castShadow = true;
      this.root.add(trunk, crown);
    }
  }

  private buildTowerAndShaft() {
    const facadeMat = new THREE.MeshStandardMaterial({ map: buildingFacadeTex(), roughness: 0.8 });
    const concreteDark = new THREE.MeshStandardMaterial({ color: "#47505c", roughness: 0.85, metalness: 0.08 });
    const trimMat = new THREE.MeshStandardMaterial({ color: "#b56947", roughness: 0.72 });

    // Left & Right 20-story cutaway building wings flanking the open central elevator shaft
    // Positioned at x = ±2.35 and recessed slightly in Z so macro in-shaft cameras have 100% clear sightlines
    const wingW = 7.4;
    const wingD = 5.4;
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(wingW, SHAFT_H, wingD), facadeMat);
    leftWing.position.set(-2.35 - wingW / 2, SHAFT_H / 2, -1.25);
    leftWing.castShadow = true;
    leftWing.receiveShadow = true;

    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(wingW, SHAFT_H, wingD), facadeMat);
    rightWing.position.set(2.35 + wingW / 2, SHAFT_H / 2, -1.25);
    rightWing.castShadow = true;
    rightWing.receiveShadow = true;
    this.root.add(leftWing, rightWing);

    // Cutaway cross-section concrete edges framing the shaft opening
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.28, SHAFT_H + 0.5, 4.2), concreteDark);
    frameL.position.set(-2.32, SHAFT_H / 2, -0.8);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.28, SHAFT_H + 0.5, 4.2), concreteDark);
    frameR.position.set(2.32, SHAFT_H / 2, -0.8);
    this.root.add(frameL, frameR);

    // Concrete elevator shaft back wall with floor markers 1F..20F
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(4.1, SHAFT_H),
      new THREE.MeshStandardMaterial({ map: shaftBackWallTex(), roughness: 0.85 })
    );
    backWall.position.set(0, SHAFT_H / 2, -2.35);
    backWall.receiveShadow = true;
    this.root.add(backWall);

    // Subtle cutaway front glass panel (fades cleanly when shaftCutaway rises)
    this.shaftGlassMat = new THREE.MeshPhysicalMaterial({
      color: "#bae6fd",
      transparent: true,
      opacity: 0.14,
      roughness: 0.1,
      metalness: 0.1,
      depthWrite: false,
    });
    const shaftGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.8, SHAFT_H), this.shaftGlassMat);
    shaftGlass.position.set(0, SHAFT_H / 2, 1.98);
    this.root.add(shaftGlass);

    // Elevator pit floor with hazard safety border
    const pitBase = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.5, 4.8),
      new THREE.MeshStandardMaterial({ color: "#272e38", roughness: 0.85 })
    );
    pitBase.position.set(0, -0.25, -0.1);
    pitBase.receiveShadow = true;
    const hazardStrip = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.14, 0.36),
      new THREE.MeshStandardMaterial({ map: hazardStripeTex(), roughness: 0.5 })
    );
    hazardStrip.position.set(0, 0.06, 1.95);
    this.root.add(pitBase, hazardStrip);

    // Roof parapet & machine-room slab (cut cleanly open in front so Overspeed Governor has full sky visibility!)
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(20.2, 0.7, 5.6), concreteDark);
    roofSlab.position.set(0, SHAFT_H + 0.35, -1.2);
    const roofTrimL = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 5.8), trimMat);
    roofTrimL.position.set(-6.2, SHAFT_H + 0.85, -1.2);
    const roofTrimR = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 5.8), trimMat);
    roofTrimR.position.set(6.2, SHAFT_H + 0.85, -1.2);
    this.root.add(roofSlab, roofTrimL, roofTrimR);

    // Full-height Twin Machined Steel T-Profile Guide Rails (left & right!)
    const railMat = new THREE.MeshStandardMaterial({
      map: brushedSteelTex(),
      color: "#cbd5e1",
      metalness: 0.85,
      roughness: 0.25,
    });
    const railGeo = makeTRailGeo(SHAFT_H);
    const rightRail = new THREE.Mesh(railGeo, railMat);
    rightRail.position.set(RAIL_X + 0.18, 0, 0);
    const leftRail = new THREE.Mesh(railGeo, railMat);
    leftRail.rotation.y = Math.PI;
    leftRail.position.set(-RAIL_X - 0.18, 0, 0);
    this.root.add(leftRail, rightRail);

    // Steel rail mounting brackets every 3m
    const bracketMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.65, roughness: 0.4 });
    const bracketGeo = new THREE.BoxGeometry(0.45, 0.14, 0.32);
    for (let y = 1.5; y < SHAFT_H; y += 3.0) {
      const bL = new THREE.Mesh(bracketGeo, bracketMat);
      bL.position.set(-RAIL_X - 0.38, y, 0);
      const bR = new THREE.Mesh(bracketGeo, bracketMat);
      bR.position.set(RAIL_X + 0.38, y, 0);
      this.root.add(bL, bR);
    }

    // Glowing orange friction heat strips on the guide rails during wedge braking
    this.railHeatMat = new THREE.MeshBasicMaterial({
      color: "#ff6b00",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.railHeatLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.16), this.railHeatMat);
    this.railHeatRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.16), this.railHeatMat);
    this.root.add(this.railHeatLeft, this.railHeatRight);

    // Counterweight assembly riding along the rear shaft wall
    const cwFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 3.4, 0.34),
      new THREE.MeshStandardMaterial({ color: "#3b4452", metalness: 0.7, roughness: 0.45 })
    );
    this.counterweightGroup.add(cwFrame);
    for (let i = 0; i < 6; i++) {
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.36, 0.4),
        new THREE.MeshStandardMaterial({ color: i % 2 ? "#64748b" : "#475569", metalness: 0.75, roughness: 0.4 })
      );
      plate.position.y = -1.15 + i * 0.46;
      this.counterweightGroup.add(plate);
    }
    this.counterweightGroup.position.set(0, 12, -1.88);
    this.root.add(this.counterweightGroup);
  }

  private buildMachineRoomAndGovernor() {
    const steelMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.8, roughness: 0.3 });
    const housingBlue = new THREE.MeshStandardMaterial({ color: "#1d4ed8", metalness: 0.55, roughness: 0.35 });
    const brassMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", metalness: 0.85, roughness: 0.22, emissive: "#78350f", emissiveIntensity: 0.2 });
    const darkIron = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.75, roughness: 0.4 });

    // Open cutaway machine-room support pedestal on the roof (aligned directly under GOV_Y)
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 3.0), darkIron);
    pedestal.position.set(0.4, GOV_Y - 1.28, -0.3);
    const riser = new THREE.Mesh(new THREE.BoxGeometry(4.6, GOV_Y - 1.4 - SHAFT_H, 2.8), darkIron);
    riser.position.set(0.4, SHAFT_H + (GOV_Y - 1.4 - SHAFT_H) / 2, -0.3);
    this.root.add(pedestal, riser);

    // Main Traction Motor + Grooved Drive Sheave (left-center at x = -0.35)
    const motorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.25, 24), housingBlue);
    motorBody.rotation.z = Math.PI / 2;
    motorBody.position.set(-1.15, GOV_Y + 0.2, -0.3);
    this.root.add(motorBody);

    this.tractionSheave = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.42, 32), steelMat);
    this.tractionSheave.rotation.z = Math.PI / 2;
    this.tractionSheave.position.set(-0.05, GOV_Y + 0.2, -0.3);
    this.root.add(this.tractionSheave);

    // ---- HERO MECHANISM 1: OVERSPEED GOVERNOR ASSEMBLY (x = 1.45, y = GOV_Y, z = 0) ----
    const govRoot = new THREE.Group();
    govRoot.position.set(1.45, GOV_Y, 0.0);
    this.root.add(govRoot);

    // Heavy A-frame cast-iron mounting bracket
    const mountBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.72), darkIron);
    mountBase.position.set(0, -1.05, 0);
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.18), darkIron);
    legA.position.set(-0.32, -0.52, -0.26);
    legA.rotation.z = -0.22;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.18), darkIron);
    legB.position.set(0.32, -0.52, -0.26);
    legB.rotation.z = 0.22;
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 20), steelMat);
    axle.rotation.x = Math.PI / 2;
    govRoot.add(mountBase, legA, legB, axle);

    // Stationary Outer Toothed Ratchet Ring (24 machined internal/outer locking teeth)
    const ratchetRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.055, 12, 48), darkIron);
    ratchetRing.position.z = 0.06;
    govRoot.add(ratchetRing);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.13, 0.14), steelMat);
      tooth.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0.06);
      tooth.rotation.z = a + 0.35;
      govRoot.add(tooth);
    }

    // Glowing green-gold ring that illuminates when the governor locks!
    this.govLockGlowMat = new THREE.MeshBasicMaterial({
      color: "#22c55e",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const lockRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 10, 48), this.govLockGlowMat);
    lockRing.position.z = 0.1;
    govRoot.add(lockRing);

    // Rotating Spoked Blue Governor Flywheel
    govRoot.add(this.govWheelGroup);
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 16, 40), housingBlue);
    const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 24), brassMat);
    centerHub.rotation.x = Math.PI / 2;
    this.govWheelGroup.add(wheelRim, centerHub);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.18, 0.09), housingBlue);
      spoke.rotation.z = (i * Math.PI) / 3;
      this.govWheelGroup.add(spoke);
    }

    // TWO Articulated Golden-Brass Centrifugal Flyweight Arms + Real 3D Helical Springs!
    const buildFlyweight = (sign: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(sign * 0.36, 0, 0.12);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 14), steelMat);
      pin.rotation.x = Math.PI / 2;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.12), brassMat);
      arm.position.set(0, sign * 0.2, 0);
      // Heavy curved brass weight tip + ratchet catch claw
      const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 18), brassMat);
      weight.rotation.x = Math.PI / 2;
      weight.position.set(sign * 0.04, sign * 0.42, 0);
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.13), new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#991b1b", emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.3 }));
      claw.position.set(sign * 0.14, sign * 0.44, 0);
      pivot.add(pin, arm, weight, claw);
      return pivot;
    };
    this.flyweightA = buildFlyweight(1);
    this.flyweightB = buildFlyweight(-1);
    this.govWheelGroup.add(this.flyweightA, this.flyweightB);

    const springMat = new THREE.MeshStandardMaterial({ color: "#fbbf24", metalness: 0.85, roughness: 0.2 });
    const govSpringGeo = makeHelixGeo(0.055, 0.36, 6, 0.014, 84);
    this.govSpringA = new THREE.Mesh(govSpringGeo, springMat);
    this.govSpringA.position.set(0.18, 0.16, 0.13);
    this.govSpringA.rotation.z = -Math.PI / 2.2;
    this.govSpringB = new THREE.Mesh(govSpringGeo, springMat);
    this.govSpringB.position.set(-0.18, -0.16, 0.13);
    this.govSpringB.rotation.z = Math.PI / 2.2;
    this.govWheelGroup.add(this.govSpringA, this.govSpringB);

    // Governor tension rope loop running down the right side of the shaft
    const govRopeMat = new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.5, roughness: 0.4 });
    this.govRopeLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, SHAFT_H, 10), govRopeMat);
    this.govRopeLeft.position.set(1.45 - 0.58, SHAFT_H / 2, -0.05);
    this.govRopeRight = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, SHAFT_H, 10), govRopeMat);
    this.govRopeRight.position.set(1.45 + 0.58, SHAFT_H / 2, -0.05);
    this.root.add(this.govRopeLeft, this.govRopeRight);
  }

  private buildElevatorCarAndWedges() {
    this.root.add(this.carGroup);

    const steelMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.78, roughness: 0.28 });
    const slingMat = new THREE.MeshStandardMaterial({ color: "#1e3a5f", metalness: 0.65, roughness: 0.35 });
    const floorMat = new THREE.MeshStandardMaterial({ color: "#a16207", roughness: 0.7 });

    // Heavy structural steel sling frame (crosshead beam, side stiles, safety plank under floor)
    const crosshead = new THREE.Mesh(new THREE.BoxGeometry(CAR_W + 0.55, 0.28, 0.45), slingMat);
    crosshead.position.set(0, CAR_H + 0.22, 0);
    const hitchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.42), steelMat);
    hitchPlate.position.set(0, CAR_H + 0.44, 0);
    const safetyPlank = new THREE.Mesh(new THREE.BoxGeometry(CAR_W + 0.62, 0.26, 0.58), slingMat);
    safetyPlank.position.set(0, -0.18, 0);
    const stileL = new THREE.Mesh(new THREE.BoxGeometry(0.16, CAR_H + 0.5, 0.22), slingMat);
    stileL.position.set(-CAR_W / 2 - 0.14, CAR_H / 2, 0);
    const stileR = new THREE.Mesh(new THREE.BoxGeometry(0.16, CAR_H + 0.5, 0.22), slingMat);
    stileR.position.set(CAR_W / 2 + 0.14, CAR_H / 2, 0);
    this.carGroup.add(crosshead, hitchPlate, safetyPlank, stileL, stileR);

    // Cabin interior floor, bright warm LED ceiling, handrail, digital "20" display
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(CAR_W, 0.14, CAR_D), floorMat);
    cabinFloor.position.set(0, 0.04, 0);
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(CAR_W, 0.14, CAR_D), steelMat);
    cabinRoof.position.set(0, CAR_H, 0);
    const ledPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(CAR_W * 0.72, CAR_D * 0.68),
      new THREE.MeshBasicMaterial({ color: "#fef3c7" })
    );
    ledPanel.rotation.x = Math.PI / 2;
    ledPanel.position.set(0, CAR_H - 0.08, 0);
    const displayMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.26),
      new THREE.MeshBasicMaterial({ map: floorDisplayTex() })
    );
    displayMesh.position.set(0, CAR_H - 0.18, CAR_D / 2 + 0.06);
    this.carGroup.add(cabinFloor, cabinRoof, ledPanel, displayMesh);

    // X-ray cutaway-capable cabin walls & sliding stainless doors
    const makeShellMat = (col: string) => {
      const m = new THREE.MeshPhysicalMaterial({
        color: col,
        map: brushedSteelTex(),
        metalness: 0.45,
        roughness: 0.25,
        transparent: true,
        opacity: 0.9,
      });
      this.carShellMats.push(m);
      return m;
    };
    const wallMat = makeShellMat("#cbd5e1");
    const doorMat = makeShellMat("#94a3b8");

    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(CAR_W, CAR_H, 0.08), wallMat);
    backPanel.position.set(0, CAR_H / 2, -CAR_D / 2);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, CAR_H, CAR_D), wallMat);
    sideL.position.set(-CAR_W / 2, CAR_H / 2, 0);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.08, CAR_H, CAR_D), wallMat);
    sideR.position.set(CAR_W / 2, CAR_H / 2, 0);

    this.leftDoor = new THREE.Mesh(new THREE.BoxGeometry(CAR_W / 2 - 0.03, CAR_H - 0.42, 0.07), doorMat);
    this.leftDoor.position.set(-CAR_W / 4, (CAR_H - 0.35) / 2, CAR_D / 2);
    this.rightDoor = new THREE.Mesh(new THREE.BoxGeometry(CAR_W / 2 - 0.03, CAR_H - 0.42, 0.07), doorMat);
    this.rightDoor.position.set(CAR_W / 4, (CAR_H - 0.35) / 2, CAR_D / 2);
    this.carGroup.add(backPanel, sideL, sideR, this.leftDoor, this.rightDoor);

    // Minimal clean stylized passenger figure standing safely inside cabin
    const person = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.65 });
    const skinMat = new THREE.MeshStandardMaterial({ color: "#f1c29b", roughness: 0.6 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.7 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 16), skinMat);
    head.position.y = 1.62;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.46, 8, 14), shirtMat);
    torso.position.y = 1.1;
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.72, 12), pantsMat);
    leg1.position.set(-0.1, 0.44, 0);
    const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.72, 12), pantsMat);
    leg2.position.set(0.1, 0.44, 0);
    person.add(head, torso, leg1, leg2);
    person.position.set(0, 0.08, -0.15);
    this.carGroup.add(person);

    // Safe emerald highlight border around cabin for the finale payoff
    this.safeRingMat = new THREE.MeshBasicMaterial({
      color: "#22c55e",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const safeHalo = new THREE.Mesh(new THREE.BoxGeometry(CAR_W + 0.35, 0.08, CAR_D + 0.35), this.safeRingMat);
    safeHalo.position.set(0, CAR_H + 0.08, 0);
    this.carGroup.add(safeHalo);

    // ---- HERO MECHANISM 2: UNDER-CAR WEDGE SAFETY BRAKE BLOCKS (both rails) ----
    const blockMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.78, roughness: 0.35 });
    const liftBarMat = new THREE.MeshStandardMaterial({ color: "#38bdf8", metalness: 0.6, roughness: 0.35 });
    const wedgeGeo = makeWedgeGeo();

    for (const sign of [-1, 1]) {
      const unit = new THREE.Group();
      unit.position.set(sign * RAIL_X, -0.34, 0);
      this.carGroup.add(unit);

      // Cutaway open-front heavy steel tapered housing (back wall + angled side jaws so wedges are crystal clear!)
      const backBlock = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.78, 0.14), blockMat);
      backBlock.position.set(0, 0, -0.2);
      const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.44), blockMat);
      jawL.position.set(-0.36, 0, -0.02);
      jawL.rotation.z = -0.24;
      const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.44), blockMat);
      jawR.position.set(0.36, 0, -0.02);
      jawR.rotation.z = 0.24;
      unit.add(backBlock, jawL, jawR);

      // Paired serrated golden-amber tapered steel wedges flanking the steel T-rail web!
      const wedgeMat = new THREE.MeshStandardMaterial({
        color: "#f59e0b",
        emissive: "#ea580c",
        emissiveIntensity: 0.2,
        metalness: 0.82,
        roughness: 0.24,
      });
      const innerWedge = new THREE.Mesh(wedgeGeo, wedgeMat);
      innerWedge.rotation.y = Math.PI;
      innerWedge.position.set(-0.18, -0.18, 0.02);

      const outerWedge = new THREE.Mesh(wedgeGeo, wedgeMat);
      outerWedge.position.set(0.18, -0.18, 0.02);

      // Vertical governor lift linkage bar driving the wedges up
      const liftBar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.76, 12), liftBarMat);
      liftBar.position.set(-sign * 0.44, 0.1, 0.06);

      unit.add(innerWedge, outerWedge, liftBar);
      this.wedgeUnits.push({ innerWedge, outerWedge, liftBar, wedgeMat });
    }

    // Braking spark particle pool attached to right T-rail wedge contact point (fine needle sparks)
    this.wedgeSparkMat = new THREE.MeshBasicMaterial({
      color: "#ff9f1c",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const sparkGeo = new THREE.BoxGeometry(0.016, 0.12, 0.016);
    for (let i = 0; i < 32; i++) {
      const m = new THREE.Mesh(sparkGeo, this.wedgeSparkMat);
      const a = (i / 32) * Math.PI * 2;
      this.wedgeSparks.push({
        mesh: m,
        vx: Math.cos(a) * (0.4 + (i % 5) * 0.22),
        vy: 0.7 + (i % 7) * 0.35,
        vz: Math.sin(a) * 0.5 + 0.35,
        seed: i * 1.37,
      });
      this.wedgeSparkGroup.add(m);
    }
    this.root.add(this.wedgeSparkGroup);
  }

  private buildHoistCables() {
    const ropeMat = new THREE.MeshStandardMaterial({
      map: wireRopeTex(),
      metalness: 0.78,
      roughness: 0.38,
    });
    const snappedMat = new THREE.MeshStandardMaterial({
      map: wireRopeTex(),
      color: "#cbd5e1",
      emissive: "#ea580c",
      emissiveIntensity: 0.35,
      metalness: 0.82,
      roughness: 0.32,
    });

    const offsets = [-0.24, 0, 0.24];
    for (const ox of offsets) {
      // Intact taut cable (scaled dynamically from hitch up to rooftop traction sheave)
      const intact = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.0, 12), ropeMat);
      intact.position.set(ox, 0, 0);
      this.intactCables.push(intact);
      this.root.add(intact);

      // Upper snapped whipping end
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.025, 2.2, 10), snappedMat);
      upper.visible = false;
      this.upperWhipCables.push(upper);
      this.root.add(upper);

      // Lower snapped frayed stub above hitch
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.038, 0.65, 10), snappedMat);
      lower.visible = false;
      this.lowerStubCables.push(lower);
      this.root.add(lower);
    }

    // Sleek fiery HDR Spark burst at cable snap hitch
    this.snapSparkMat = new THREE.MeshBasicMaterial({
      color: "#ff9f1c",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const spGeo = new THREE.BoxGeometry(0.014, 0.11, 0.014);
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(spGeo, this.snapSparkMat);
      const ang = (i / 28) * Math.PI * 2;
      this.snapSparks.push({
        mesh: m,
        vx: Math.cos(ang) * (0.6 + (i % 4) * 0.32),
        vy: 0.3 + ((i * 7) % 5) * 0.28,
        vz: Math.sin(ang) * (0.5 + (i % 3) * 0.3),
        seed: i * 2.13,
      });
      this.snapSparkGroup.add(m);
    }
    this.root.add(this.snapSparkGroup);
  }

  private buildHydraulicBuffers() {
    // ---- HERO MECHANISM 3: TWIN CROSS-SECTION HYDRAULIC PIT BUFFERS (x = ±0.68, y = 0..3.1m) ----
    const steelMat = new THREE.MeshStandardMaterial({ map: brushedSteelTex(), metalness: 0.85, roughness: 0.2 });
    const darkBaseMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.72, roughness: 0.4 });
    const glassCylinderMat = new THREE.MeshPhysicalMaterial({
      color: "#e0f2fe",
      transparent: true,
      opacity: 0.26,
      roughness: 0.08,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const oilMat = new THREE.MeshPhysicalMaterial({
      color: "#f59e0b",
      emissive: "#d97706",
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.72,
      roughness: 0.12,
    });
    const springMat = new THREE.MeshStandardMaterial({
      color: "#facc15",
      metalness: 0.82,
      roughness: 0.22,
    });
    const padMat = new THREE.MeshStandardMaterial({ map: hazardStripeTex(), roughness: 0.55 });

    const bufXs = [-0.68, 0.68];
    const springGeo = makeHelixGeo(0.25, 1.55, 8, 0.036, 140);

    for (const bx of bufXs) {
      const g = new THREE.Group();
      g.position.set(bx, 0, 0);
      this.root.add(g);

      // Heavy bolted base flange
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.22, 24), darkBaseMat);
      base.position.y = 0.11;
      g.add(base);

      // Transparent cutaway outer hydraulic pressure barrel (reveals oil, spring, and metering pin!)
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.75, 28, 1, true), glassCylinderMat);
      barrel.position.y = 1.08;
      g.add(barrel);

      // Top steel collar ring around barrel
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 12, 32), darkBaseMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.95;
      g.add(collar);

      // Glowing golden-amber hydraulic fluid column inside barrel
      const oilCol = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 1.55, 24), oilMat);
      oilCol.position.y = 0.98;
      this.bufferOilColumns.push(oilCol);
      g.add(oilCol);

      // Precision tapered inner steel metering pin (controls fluid damping rate!)
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.11, 1.45, 16), steelMat);
      pin.position.y = 0.92;
      g.add(pin);

      // Genuine 3D Helical Return Coil Spring inside cylinder
      const spring = new THREE.Mesh(springGeo, springMat);
      spring.position.y = 0.24;
      this.bufferSprings.push(spring);
      g.add(spring);

      // Moving Chrome Plunger + Orifice Piston Head + Top Hazard Impact Pad
      const plunger = new THREE.Group();
      const pistonHead = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 24), darkBaseMat);
      pistonHead.position.y = 1.68;
      const chromeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 20), steelMat);
      chromeRod.position.y = 2.3;
      const bumperPad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.22, 24), padMat);
      bumperPad.position.y = 2.98;
      plunger.add(pistonHead, chromeRod, bumperPad);
      this.bufferPlungers.push(plunger);
      g.add(plunger);
    }

    // Glowing cyan-gold hydraulic oil orifice flow particles (animated during buffer compression!)
    this.oilParticleMat = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const dropGeo = new THREE.SphereGeometry(0.048, 10, 10);
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(dropGeo, this.oilParticleMat);
      this.oilParticles.push({
        mesh: m,
        bufIdx: i % 2,
        ang: ((i / 2) / 18) * Math.PI * 2,
        phase: (i * 0.17) % 1,
      });
      this.root.add(m);
    }
  }

  private buildStoryOverlays() {
    // 3 bold red downward free-fall arrows cascading along the open cutaway shaft during Shot 2
    for (let i = 0; i < 4; i++) {
      const a = makeArrowMesh("#ef4444", "#dc2626");
      a.rotation.z = -Math.PI / 2;
      a.scale.setScalar(2.4);
      a.position.set(0, 52.0 - i * 5.8, 2.2);
      this.dangerArrowGroup.add(a);
    }
    this.root.add(this.dangerArrowGroup);

    // Pair of bold golden-green inward clamping force arrows flanking the right steel T-rail during Shot 6
    const leftIn = makeArrowMesh("#22c55e", "#16a34a");
    leftIn.position.set(-0.85, 0, 0.35);
    leftIn.scale.setScalar(0.75);
    const rightIn = makeArrowMesh("#22c55e", "#16a34a");
    rightIn.rotation.y = Math.PI;
    rightIn.position.set(0.85, 0, 0.35);
    rightIn.scale.setScalar(0.75);
    this.clampArrowGroup.add(leftIn, rightIn);
    this.root.add(this.clampArrowGroup);
  }

  /** Poses the entire 3D mechanical world & camera deterministically for frame `f` */
  update(f: number, st: ElevatorState, camera: THREE.PerspectiveCamera) {
    // 1. Camera pose
    const pose = camAt(f, st);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();

    // 2. Elevator cabin, counterweight, cutaway opacity, sliding doors
    this.carGroup.position.set(0, st.carY, 0);
    this.counterweightGroup.position.y = st.counterweightY;
    this.shaftGlassMat.opacity = lerp(0.18, 0.03, st.shaftCutaway);

    const shellOp = lerp(0.92, 0.24, st.cutaway);
    for (const m of this.carShellMats) {
      m.opacity = shellOp;
      m.depthWrite = shellOp > 0.65;
    }

    const slide = st.doorsOpen * (CAR_W * 0.42);
    this.leftDoor.position.x = -CAR_W / 4 - slide;
    this.rightDoor.position.x = CAR_W / 4 + slide;
    this.safeRingMat.opacity = st.safeGlow * 0.9;

    // 3. Hoist cables & sequential snap whip + HDR spark burst
    const hitchY = st.carY + CAR_H + 0.52;
    const sheaveY = GOV_Y + 0.2;
    const offsets = [-0.24, 0, 0.24];

    for (let i = 0; i < 3; i++) {
      const snapAge = st.cablesSnapped[i];
      if (snapAge <= 0) {
        const len = Math.max(0.5, sheaveY - hitchY);
        this.intactCables[i].visible = true;
        this.intactCables[i].scale.set(1, len, 1);
        this.intactCables[i].position.set(offsets[i], hitchY + len / 2, 0);
        this.upperWhipCables[i].visible = false;
        this.lowerStubCables[i].visible = false;
      } else if (st.shotId === 8) {
        // Finale showcases the safe rebuilt/stabilized elevator cleanly without frayed spikes
        this.intactCables[i].visible = true;
        const len = Math.max(0.5, sheaveY - hitchY);
        this.intactCables[i].scale.set(1, len, 1);
        this.intactCables[i].position.set(offsets[i], hitchY + len / 2, 0);
        this.upperWhipCables[i].visible = false;
        this.lowerStubCables[i].visible = false;
      } else {
        this.intactCables[i].visible = false;
        const recoil = clamp(snapAge / 18);
        this.upperWhipCables[i].visible = true;
        this.upperWhipCables[i].position.set(
          offsets[i] + Math.sin(snapAge * 0.7 + i) * 0.24 * recoil,
          hitchY + 1.4 + recoil * 5.2,
          Math.cos(snapAge * 0.6 + i) * 0.16 * recoil
        );
        this.upperWhipCables[i].rotation.z = (i - 1) * 0.55 * recoil + Math.sin(snapAge * 0.9) * 0.25;
        this.lowerStubCables[i].visible = true;
        this.lowerStubCables[i].position.set(offsets[i] * 1.4, hitchY + 0.18, 0.08 * recoil);
        this.lowerStubCables[i].rotation.z = (i - 1) * 0.95 * recoil;
      }
    }

    // Snap sparks
    this.snapSparkGroup.position.set(0, hitchY + 0.2, 0.08);
    this.snapSparkGroup.visible = st.snapSpark > 0.01;
    this.snapSparkMat.opacity = st.snapSpark;
    if (st.snapSpark > 0.01) {
      const t = 1 - st.snapSpark;
      for (const sp of this.snapSparks) {
        sp.mesh.position.set(sp.vx * t * 1.9, sp.vy * t * 1.8 - 1.4 * t * t, sp.vz * t * 1.9);
        sp.mesh.rotation.set(sp.seed + t * 8, sp.seed, t * 6);
        sp.mesh.scale.setScalar(1.2 - t * 0.8);
      }
    }

    // 4. Overspeed Governor flywheel, flying brass weights, springs, ratchet lock!
    this.tractionSheave.rotation.x = st.govAngle * 0.6;
    this.govWheelGroup.rotation.z = -st.govAngle;
    const openRad = lerp(0.05, 0.66, st.flyweightOpen);
    this.flyweightA.rotation.z = -openRad;
    this.flyweightB.rotation.z = -openRad;
    const springStretch = lerp(1.0, 1.55, st.flyweightOpen);
    this.govSpringA.scale.set(1, springStretch, 1);
    this.govSpringB.scale.set(1, springStretch, 1);
    this.govLockGlowMat.opacity = st.govLocked * (0.65 + 0.25 * Math.sin(f * 0.4));

    // 5. Under-Car Wedge Safety Brake clamping onto both T-rails + sparks + heat!
    const wedgeRise = st.wedgeEngaged * 0.34;
    const wedgePinch = st.wedgeEngaged * 0.075;
    for (const u of this.wedgeUnits) {
      u.innerWedge.position.set(-0.18 + wedgePinch, -0.18 + wedgeRise, 0.02);
      u.outerWedge.position.set(0.18 - wedgePinch, -0.18 + wedgeRise, 0.02);
      u.liftBar.position.y = 0.1 + wedgeRise * 0.9;
      u.wedgeMat.emissiveIntensity = 0.2 + st.wedgeEngaged * 0.65;
    }

    // Guide rail friction heat glow
    this.railHeatMat.opacity = st.railHeat * 0.78;
    this.railHeatLeft.position.set(-RAIL_X, st.carY - 0.1, 0.02);
    this.railHeatRight.position.set(RAIL_X, st.carY - 0.1, 0.02);

    // Braking sparks streaming upward off right T-rail
    this.wedgeSparkGroup.position.set(RAIL_X, st.carY - 0.22, 0.12);
    this.wedgeSparkGroup.visible = st.wedgeSparks > 0.01;
    this.wedgeSparkMat.opacity = st.wedgeSparks;
    if (st.wedgeSparks > 0.01) {
      for (const sp of this.wedgeSparks) {
        const cycle = ((f * 0.09 + sp.seed) % 1);
        sp.mesh.position.set(sp.vx * cycle * 0.95, sp.vy * cycle * 1.45, sp.vz * cycle * 0.9);
        sp.mesh.rotation.set(sp.seed + cycle * 6, sp.seed, cycle * 5);
        sp.mesh.scale.setScalar(1.15 - cycle * 0.75);
      }
    }

    // Clamp force arrows flanking right T-rail
    this.clampArrowGroup.visible = st.clampArrows > 0.01;
    if (st.clampArrows > 0.01) {
      const pulse = Math.sin(f * 0.35) * 0.07;
      this.clampArrowGroup.position.set(RAIL_X, st.carY - 0.24, 0.25);
      this.clampArrowGroup.children[0].position.x = -0.78 + st.wedgeEngaged * 0.18 + pulse;
      this.clampArrowGroup.children[1].position.x = 0.78 - st.wedgeEngaged * 0.18 - pulse;
    }

    // 6. Twin Hydraulic Pit Buffers compressing & streaming golden-cyan oil jets!
    const stroke = st.bufferCompress * 1.05;
    for (let i = 0; i < 2; i++) {
      this.bufferPlungers[i].position.y = -stroke;
      const springScale = clamp(1 - stroke / 1.55, 0.3, 1);
      this.bufferSprings[i].scale.set(1, springScale, 1);
      this.bufferOilColumns[i].scale.set(1, clamp(1 - stroke * 0.45, 0.48, 1), 1);
      this.bufferOilColumns[i].position.y = 0.22 + (1.55 * this.bufferOilColumns[i].scale.y) / 2;
    }

    this.oilParticleMat.opacity = st.oilFlow * 0.95;
    for (const op of this.oilParticles) {
      op.mesh.visible = st.oilFlow > 0.02;
      if (op.mesh.visible) {
        const bx = op.bufIdx === 0 ? -0.68 : 0.68;
        const cycle = (op.phase + f * 0.048) % 1;
        const r = 0.12 + cycle * 0.21;
        const y = 0.55 + cycle * 1.15 - stroke * 0.35;
        op.mesh.position.set(bx + Math.cos(op.ang + f * 0.06) * r, y, Math.sin(op.ang + f * 0.06) * r);
        op.mesh.scale.setScalar(1.25 - cycle * 0.65);
      }
    }

    // 7. Story danger arrows (Shot 2)
    this.dangerArrowGroup.visible = st.dangerArrows > 0.01;
    if (st.dangerArrows > 0.01) {
      const bob = (f * 0.22) % 5.8;
      for (let i = 0; i < this.dangerArrowGroup.children.length; i++) {
        this.dangerArrowGroup.children[i].position.y = 54.0 - ((i * 5.8 + bob) % 23.2);
      }
    }
  }
}
