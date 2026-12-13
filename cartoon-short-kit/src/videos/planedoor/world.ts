// Realistic PBR 5-Stage 3D World for the 79.5s Airplane Plug-Door Short:
// - Stage 1 (X_PLANE = 0): Detailed PBR Commercial Jet (aerodynamic nose, swept wings, chrome-ringed turbofans, clouds)
// - Stage 2 (X_CABIN = 55): Realistic Aircraft Cabin Interior (overhead bins, LED ceiling strip, leather seats, chrome EXIT lever)
//   with Sculpted 3D Articulated Passengers (Yanker, Hulk in ripped purple shorts, 13A Seat-Kicker!)
// - Stage 3 (X_SODA = 110): Glossy Metallic "SKY SODA" Can with wings, pull-tab & pressurized bubbles
// - Stage 4 (X_MACRO = 165): Dark Engineering Studio (6 Clearcoat SUVs, Bedroom Door Blowout, Brushed-Steel Plug Door Cutaway)
// - Stage 5 (X_TUB = 220): Glossy Porcelain Bathtub Cutaway + Chrome Faucet + Rubber Stopper + Rubber Ducky
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  PlaneDoorState,
  X_CABIN,
  X_MACRO,
  X_PLANE,
  X_SODA,
  X_TUB,
  camAt,
  clamp,
  lerp,
} from "./timeline";
import {
  bathroomTileTex,
  exitDoorTex,
  fuselageTex,
  sodaCanTex,
  woodDoorTex,
} from "./textures";
import {
  ArticulatedPuller,
  SeatedPair,
  makeRealisticPuller,
  makeRealisticSeatKickerPair,
} from "./realisticActors";

function makeSuv(color: string): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.18,
    metalness: 0.25,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const winMat = new THREE.MeshPhysicalMaterial({ color: "#1e293b", roughness: 0.08, metalness: 0.4, clearcoat: 1.0 });
  const tireMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.88, roughness: 0.2 });

  const lower = new THREE.Mesh(new RoundedBoxGeometry(1.96, 0.46, 0.98, 3, 0.08), bodyMat);
  lower.position.y = 0.35;
  lower.castShadow = true;
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.40, 0.90, 3, 0.08), bodyMat);
  cab.position.set(-0.08, 0.72, 0);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.26, 0.84, 2, 0.04), winMat);
  glass.position.set(-0.08, 0.72, 0);
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.16), new THREE.MeshBasicMaterial({ color: "#fef08a" }));
  headL.position.set(0.98, 0.36, 0.32);
  const headR = headL.clone();
  headR.position.z = -0.32;
  g.add(lower, cab, glass, headL, headR);

  for (const wx of [-0.56, 0.56]) {
    for (const wz of [-0.46, 0.46]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 18), tireMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.19, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.15, 12), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, 0.19, wz);
      g.add(w, rim);
    }
  }
  return g;
}

function makeArrow(dirX: number, dirY: number, color: string, len = 1.0): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.72, roughness: 0.22 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 12), mat);
  shaft.position.y = len * 0.5;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 12), mat);
  head.position.y = len + 0.18;
  g.add(shaft, head);
  g.rotation.z = Math.atan2(dirY, dirX) - Math.PI / 2;
  return g;
}

export class PlaneDoorWorld {
  readonly root = new THREE.Group();

  private skyMesh!: THREE.Mesh;
  private skyUniforms!: { topC: { value: THREE.Color }; midC: { value: THREE.Color }; horC: { value: THREE.Color } };
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private clouds: THREE.Group[] = [];

  // Stage 1: Realistic Airliner (X = 0)
  private planeGroup = new THREE.Group();
  private fanBlades: THREE.Mesh[] = [];
  private snowflakes: THREE.Mesh[] = [];

  // Stage 2: Realistic Cabin Interior & 3D Articulated Cast (X = 55)
  private yanker!: ArticulatedPuller;
  private hulk!: ArticulatedPuller;
  private seatKickerPair!: SeatedPair;
  private cabinExitDoor = new THREE.Group();
  private cabinHandle = new THREE.Mesh();
  private cabinSeatsGroup = new THREE.Group();
  private cabinKickerSeats = new THREE.Group();
  private cabinCloudStrips: THREE.Mesh[] = [];

  // Stage 3: Glossy Metallic Sky Soda Can (X = 110)
  private sodaGroup = new THREE.Group();
  private sodaBubbles: THREE.Mesh[] = [];

  // Stage 4: Macro Engineering Bay (X = 165)
  private macroSuvGroup = new THREE.Group();
  private suvs: THREE.Group[] = [];
  private suvPlatform = new THREE.Group();

  private macroBedroomGroup = new THREE.Group();
  private bedroomDoorPivot = new THREE.Group();
  private bedroomSparks: Array<{ m: THREE.Mesh; vx: number; vy: number; vz: number }> = [];

  private macroPlugGroup = new THREE.Group();
  private plugWedgeMesh!: THREE.Mesh;
  private plugArrowsOut: THREE.Group[] = [];
  private plugArrowIn!: THREE.Group;

  // Stage 5: Glossy Porcelain Bathtub (X = 220)
  private tubStopper = new THREE.Group();
  private tubDuck = new THREE.Group();
  private tubWaterArrows: THREE.Group[] = [];

  constructor() {
    this.buildEnvironment();
    this.buildStagePlane();
    this.buildStageCabin();
    this.buildStageSoda();
    this.buildStageMacro();
    this.buildStageTub();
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

    this.hemiLight = new THREE.HemisphereLight("#e0f2fe", "#334155", 1.25);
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

    const rim = new THREE.DirectionalLight("#bae6fd", 0.9);
    rim.position.set(-16, 14, -14);
    this.root.add(rim);

    const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.96, metalness: 0.0 });
    for (const bx of [X_PLANE, X_SODA]) {
      for (let i = 0; i < 9; i++) {
        const cl = new THREE.Group();
        for (const [ox, oy, r] of [[0, 0, 1.4], [1.3, -0.2, 1.1], [-1.2, -0.25, 1.05], [0.5, 0.45, 0.95]]) {
          const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
          m.position.set(ox, oy, 0);
          cl.add(m);
        }
        cl.position.set(bx - 16 + (i % 5) * 8, -2.6 + (i % 2) * 1.4, -4 - Math.floor(i / 5) * 12);
        cl.scale.setScalar(1.3 + (i % 3) * 0.4);
        this.root.add(cl);
        this.clouds.push(cl);
      }
    }
  }

  private buildStagePlane() {
    const g = new THREE.Group();
    g.position.set(X_PLANE, 0, 0);
    this.root.add(g);

    const fuseMat = new THREE.MeshPhysicalMaterial({ map: fuselageTex(), roughness: 0.24, metalness: 0.25, clearcoat: 0.75 });
    const whiteMat = new THREE.MeshPhysicalMaterial({ color: "#f8fafc", roughness: 0.22, metalness: 0.2, clearcoat: 0.7 });
    const blueMat = new THREE.MeshPhysicalMaterial({ color: "#1e3a8a", roughness: 0.28, metalness: 0.3, clearcoat: 0.6 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.92, roughness: 0.14 });
    const exitMat = new THREE.MeshStandardMaterial({ map: exitDoorTex(), roughness: 0.28, metalness: 0.2 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 8.6, 32), fuseMat);
    body.rotation.z = Math.PI / 2;
    body.castShadow = true;

    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), whiteMat);
    nose.scale.set(1.9, 1.0, 1.0);
    nose.position.set(4.3, 0, 0);

    const cockpit = new THREE.Mesh(
      new RoundedBoxGeometry(0.92, 0.42, 1.12, 2, 0.08),
      new THREE.MeshPhysicalMaterial({ color: "#0f172a", roughness: 0.08, metalness: 0.5, clearcoat: 1.0 })
    );
    cockpit.position.set(5.1, 0.38, 0);

    const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.9, 24), whiteMat);
    tailCone.rotation.z = Math.PI / 2;
    tailCone.position.set(-5.75, 0.15, 0);

    const vFin = new THREE.Mesh(new RoundedBoxGeometry(1.65, 2.35, 0.14, 2, 0.04), blueMat);
    vFin.position.set(-4.95, 1.5, 0);
    vFin.rotation.z = 0.28;
    const hStab = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.10, 3.6, 2, 0.03), whiteMat);
    hStab.position.set(-5.3, 0.3, 0);

    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.14, 5.4, 2, 0.04), whiteMat);
      wing.position.set(-0.2, -0.35, side * 3.15);
      wing.rotation.y = side * -0.26;
      wing.castShadow = true;
      const winglet = new THREE.Mesh(new RoundedBoxGeometry(0.65, 0.68, 0.1, 2, 0.03), blueMat);
      winglet.position.set(-0.88, -0.04, side * 5.7);

      const engPod = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.40, 1.55, 22), blueMat);
      engPod.rotation.z = Math.PI / 2;
      engPod.position.set(0.35, -0.78, side * 2.1);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 24), chromeMat);
      lip.rotation.y = Math.PI / 2;
      lip.position.set(1.12, -0.78, side * 2.1);
      const fan = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.12), chromeMat);
      fan.position.set(1.06, -0.78, side * 2.1);
      this.planeGroup.add(wing, winglet, engPod, lip, fan);
      this.fanBlades.push(fan);
    }

    const doorPatch = new THREE.Mesh(new RoundedBoxGeometry(0.84, 1.36, 0.12, 2, 0.03), exitMat);
    doorPatch.position.set(2.3, 0.05, 1.13);

    this.planeGroup.add(body, nose, cockpit, tailCone, vFin, hStab, doorPatch);
    this.planeGroup.position.set(0, 2.2, 0);
    g.add(this.planeGroup);

    const snowMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe" });
    for (let i = 0; i < 24; i++) {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), snowMat);
      s.position.set(-9 + (i % 6) * 3.6, 0.8 + Math.floor(i / 6) * 1.4, -2 + (i % 3) * 2);
      g.add(s);
      this.snowflakes.push(s);
    }
  }

  private buildStageCabin() {
    const g = new THREE.Group();
    g.position.set(X_CABIN, 0, 0);
    this.root.add(g);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 6), new THREE.MeshStandardMaterial({ color: "#172554", roughness: 0.92 }));
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.6, 0.25), new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.55 }));
    backWall.position.set(0, 2.3, -1.6);
    backWall.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 6), new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.6 }));
    roof.position.set(0, 4.4, 0);
    // Overhead luggage bins + warm LED cabin ceiling strip!
    const ohBin = new THREE.Mesh(new RoundedBoxGeometry(9.6, 0.65, 1.1, 3, 0.1), new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.45 }));
    ohBin.position.set(0, 3.65, -1.1);
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.08, 0.14), new THREE.MeshBasicMaterial({ color: "#fef3c7" }));
    ledStrip.position.set(0, 3.28, -0.56);
    g.add(floor, backWall, roof, ohBin, ledStrip);

    // Recessed Cabin Windows
    for (const wx of [-2.4, -0.8, 2.4]) {
      const frame = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.96, 0.14, 2, 0.16), new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.4 }));
      frame.position.set(wx, 2.05, -1.46);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.74), new THREE.MeshBasicMaterial({ color: "#7dd3fc" }));
      pane.position.set(wx, 2.05, -1.38);
      const cl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.02), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
      cl.position.set(wx, 1.95, -1.36);
      g.add(frame, pane, cl);
      this.cabinCloudStrips.push(cl);
    }

    // Realistic Recessed Emergency Exit Plug Door + Chrome Handle
    this.cabinExitDoor.position.set(1.05, 1.48, -1.32);
    const doorMesh = new THREE.Mesh(
      new RoundedBoxGeometry(1.22, 2.38, 0.18, 3, 0.06),
      new THREE.MeshPhysicalMaterial({ map: exitDoorTex(), roughness: 0.25, metalness: 0.2, clearcoat: 0.5 })
    );
    this.cabinHandle = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.12, 0.18, 2, 0.03),
      new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.85, roughness: 0.18 })
    );
    this.cabinHandle.position.set(-0.34, -0.05, 0.13);
    this.cabinExitDoor.add(doorMesh, this.cabinHandle);
    g.add(this.cabinExitDoor);

    // Realistic Leather Airline Seats with Headrests
    const seatMat = new THREE.MeshPhysicalMaterial({ color: "#1e40af", roughness: 0.45, clearcoat: 0.25 });
    const headMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.85 });
    const makeSeat = (sx: number, sz: number) => {
      const sg = new THREE.Group();
      const base = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.26, 0.68, 2, 0.05), seatMat);
      base.position.set(0, 0.56, 0);
      base.castShadow = true;
      const back = new THREE.Mesh(new RoundedBoxGeometry(0.20, 1.18, 0.68, 2, 0.05), seatMat);
      back.position.set(-0.26, 1.05, 0);
      back.rotation.z = 0.10;
      back.castShadow = true;
      const cover = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.28, 0.52, 2, 0.04), headMat);
      cover.position.set(-0.31, 1.48, 0);
      cover.rotation.z = 0.10;
      sg.add(base, back, cover);
      sg.position.set(sx, 0.12, sz);
      return sg;
    };
    this.cabinSeatsGroup.add(makeSeat(-1.6, -0.45));
    g.add(this.cabinSeatsGroup);

    this.cabinKickerSeats.add(makeSeat(-0.85, -0.05), makeSeat(0.65, -0.05));
    g.add(this.cabinKickerSeats);

    // Realistic 3D Articulated Passengers!
    this.yanker = makeRealisticPuller({ skin: "#f1c29b", shirt: "#f97316", pants: "#1e293b" });
    this.yanker.group.position.set(-0.22, 0.12, -0.78);
    this.hulk = makeRealisticPuller({ skin: "#22c55e", shirt: "#16a34a", pants: "#7e22ce", isHulk: true });
    this.hulk.group.position.set(-0.34, 0.12, -0.76);
    this.seatKickerPair = makeRealisticSeatKickerPair();
    this.seatKickerPair.group.position.set(0, 0.12, 0.02);

    g.add(this.yanker.group, this.hulk.group, this.seatKickerPair.group);
  }

  private buildStageSoda() {
    const g = new THREE.Group();
    g.position.set(X_SODA, 0, 0);
    this.root.add(g);

    const canMat = new THREE.MeshPhysicalMaterial({ map: sodaCanTex(), roughness: 0.18, metalness: 0.72, clearcoat: 0.65 });
    const alumMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.92, roughness: 0.16 });
    const blueMat = new THREE.MeshPhysicalMaterial({ color: "#1e3a8a", roughness: 0.3, clearcoat: 0.5 });
    const whiteMat = new THREE.MeshPhysicalMaterial({ color: "#f8fafc", roughness: 0.25, clearcoat: 0.5 });

    const can = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 3.6, 32), canMat);
    can.rotation.z = Math.PI / 2;
    can.rotation.x = Math.PI;
    const capL = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 0.28, 32), alumMat);
    capL.rotation.z = Math.PI / 2;
    capL.position.x = -1.94;
    const capR = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.05, 0.28, 32), alumMat);
    capR.rotation.z = Math.PI / 2;
    capR.position.x = 1.94;
    const wing = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.12, 4.4, 2, 0.03), whiteMat);
    wing.position.set(0, -0.35, 0);
    const fin = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.5, 0.12, 2, 0.03), blueMat);
    fin.position.set(-1.35, 1.5, 0);
    fin.rotation.z = 0.25;

    this.sodaGroup.add(can, capL, capR, wing, fin);
    this.sodaGroup.position.set(0, 2.2, 0);
    g.add(this.sodaGroup);

    const bubMat = new THREE.MeshPhysicalMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.72, roughness: 0.1, clearcoat: 1.0 });
    for (let i = 0; i < 16; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.14 + (i % 3) * 0.05, 12, 10), bubMat);
      g.add(b);
      this.sodaBubbles.push(b);
    }
  }

  private buildStageMacro() {
    const g = new THREE.Group();
    g.position.set(X_MACRO, 0, 0);
    this.root.add(g);

    const wall = new THREE.Mesh(new THREE.PlaneGeometry(32, 26), new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.85 }));
    wall.position.set(0, 5.5, -4.0);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 20), new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.55, metalness: 0.2 }));
    bench.position.set(0, 0.2, 2.0);
    const spot = new THREE.PointLight("#fff8eb", 24, 24, 1.2);
    spot.position.set(1.5, 8.0, 7.0);
    g.add(wall, bench, spot);

    // --- Mode A: 6 Clearcoat SUVs ---
    const handleBar = new THREE.Mesh(
      new RoundedBoxGeometry(3.0, 0.24, 1.2, 2, 0.05),
      new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.8, roughness: 0.2 })
    );
    handleBar.position.set(0, 1.45, 0);
    const fulcrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.75, 1.1, 18),
      new THREE.MeshStandardMaterial({ color: "#475569", metalness: 0.7, roughness: 0.3 })
    );
    fulcrum.position.set(0, 0.85, 0);
    this.suvPlatform.add(handleBar, fulcrum);
    this.macroSuvGroup.add(this.suvPlatform);

    const suvColors = ["#ef4444", "#3b82f6", "#facc15", "#22c55e", "#f97316", "#a855f7"];
    for (let i = 0; i < 6; i++) {
      const suv = makeSuv(suvColors[i]);
      suv.position.set(0, 1.65 + i * 0.92, 0);
      this.macroSuvGroup.add(suv);
      this.suvs.push(suv);
    }
    g.add(this.macroSuvGroup);

    // --- Mode B: Bedroom Hinged Door ---
    const frameMat = new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.45, metalness: 0.3 });
    const wallL = new THREE.Mesh(new RoundedBoxGeometry(2.2, 4.4, 0.5, 2, 0.04), frameMat);
    wallL.position.set(-2.0, 2.4, 0);
    const wallR = new THREE.Mesh(new RoundedBoxGeometry(2.2, 4.4, 0.5, 2, 0.04), frameMat);
    wallR.position.set(2.0, 2.4, 0);
    this.bedroomDoorPivot.position.set(-0.9, 2.35, 0);
    const woodDoor = new THREE.Mesh(
      new RoundedBoxGeometry(1.8, 3.4, 0.16, 2, 0.03),
      new THREE.MeshStandardMaterial({ map: woodDoorTex(), roughness: 0.65 })
    );
    woodDoor.position.set(0.9, 0, 0);
    this.bedroomDoorPivot.add(woodDoor);
    this.macroBedroomGroup.add(wallL, wallR, this.bedroomDoorPivot);

    const spMat = new THREE.MeshBasicMaterial({ color: "#fbbf24" });
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), spMat);
      this.macroBedroomGroup.add(sp);
      this.bedroomSparks.push({ m: sp, vx: Math.cos(i * 1.4) * 2.2, vy: 1.5 + (i % 3), vz: 2.0 + (i % 4) });
    }
    g.add(this.macroBedroomGroup);

    // --- Mode C: Brushed-Steel Tapered Plug Door Vertical Cross-Section ---
    const steelMat = new THREE.MeshStandardMaterial({ color: "#94a3b8", metalness: 0.85, roughness: 0.22 });
    const wallLeft = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.72, 1.25, 2, 0.04), steelMat);
    wallLeft.position.set(-2.65, 3.85, 0);
    const wallRight = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.72, 1.25, 2, 0.04), steelMat);
    wallRight.position.set(2.65, 3.85, 0);

    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(-1.62, -0.45);
    wedgeShape.lineTo(1.62, -0.45);
    wedgeShape.lineTo(0.98, 0.45);
    wedgeShape.lineTo(-0.98, 0.45);
    wedgeShape.closePath();
    const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 1.15, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
    wedgeGeo.translate(0, 0, -0.575);
    this.plugWedgeMesh = new THREE.Mesh(
      wedgeGeo,
      new THREE.MeshPhysicalMaterial({ color: "#dc2626", roughness: 0.26, metalness: 0.35, clearcoat: 0.6 })
    );
    this.plugWedgeMesh.position.set(0, 3.04, 0.05);

    for (const ax of [-0.9, 0.0, 0.9]) {
      const arr = makeArrow(0, 1, "#38bdf8", 1.15);
      arr.position.set(ax, 1.35, 0.15);
      this.macroPlugGroup.add(arr);
      this.plugArrowsOut.push(arr);
    }

    this.plugArrowIn = makeArrow(0, -1, "#ef4444", 0.95);
    this.plugArrowIn.position.set(0, 4.95, 0.15);
    this.macroPlugGroup.add(wallLeft, wallRight, this.plugWedgeMesh, this.plugArrowIn);
    g.add(this.macroPlugGroup);
  }

  private buildStageTub() {
    const g = new THREE.Group();
    g.position.set(X_TUB, 0, 0);
    this.root.add(g);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: bathroomTileTex(), roughness: 0.35 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshStandardMaterial({ map: bathroomTileTex(), roughness: 0.45 }));
    backWall.position.set(0, 7, -4.5);
    g.add(floor, backWall);

    const porcMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.10, clearcoat: 0.95, clearcoatRoughness: 0.08 });
    const tubL = new THREE.Mesh(new RoundedBoxGeometry(0.45, 1.85, 2.2, 3, 0.08), porcMat);
    tubL.position.set(-2.1, 1.35, 0);
    const tubR = new THREE.Mesh(new RoundedBoxGeometry(0.45, 1.85, 2.2, 3, 0.08), porcMat);
    tubR.position.set(2.1, 1.35, 0);
    const tubBack = new THREE.Mesh(new RoundedBoxGeometry(4.6, 1.85, 0.35, 3, 0.08), porcMat);
    tubBack.position.set(0, 1.35, -1.0);
    const floorL = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.35, 2.2, 2, 0.05), porcMat);
    floorL.position.set(-1.3, 0.6, 0);
    const floorR = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.35, 2.2, 2, 0.05), porcMat);
    floorR.position.set(1.3, 0.6, 0);
    g.add(tubL, tubR, tubBack, floorL, floorR);

    const water = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.1, 1.85),
      new THREE.MeshPhysicalMaterial({ color: "#38bdf8", transparent: true, opacity: 0.58, roughness: 0.06, clearcoat: 0.9 })
    );
    water.position.set(0, 1.35, 0);
    g.add(water);

    const duckMat = new THREE.MeshPhysicalMaterial({ color: "#facc15", roughness: 0.25, clearcoat: 0.6 });
    const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), duckMat);
    dBody.scale.set(1.25, 0.85, 0.95);
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), duckMat);
    dHead.position.set(0.25, 0.32, 0);
    const dBill = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 10), new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.3 }));
    dBill.rotation.z = -Math.PI / 2;
    dBill.position.set(0.46, 0.3, 0);
    this.tubDuck.add(dBody, dHead, dBill);
    this.tubDuck.position.set(-1.05, 1.95, 0.15);
    g.add(this.tubDuck);

    const stopMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.45 });
    const plugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.38, 0.42, 24), stopMat);
    const pullRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 10, 20), new THREE.MeshStandardMaterial({ color: "#ef4444", metalness: 0.75, roughness: 0.2 }));
    pullRing.position.y = 0.34;
    this.tubStopper.add(plugBody, pullRing);
    this.tubStopper.position.set(0, 0.72, 0.1);
    g.add(this.tubStopper);

    for (const ax of [-0.55, 0.55]) {
      const a = makeArrow(0, -1, "#0284c7", 0.75);
      a.position.set(ax, 2.35, 0.15);
      g.add(a);
      this.tubWaterArrows.push(a);
    }
  }

  /** Deterministically poses all 5 stages for frame `f` */
  update(f: number, st: PlaneDoorState, camera: THREE.PerspectiveCamera) {
    const pose = camAt(f);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();

    this.skyMesh.position.set(pose.pos[0], 0, pose.pos[2]);

    if (st.skyMode === "high") {
      this.skyUniforms.topC.value.set("#0f172a");
      this.skyUniforms.midC.value.set("#1e3a8a");
      this.skyUniforms.horC.value.set("#7dd3fc");
    } else if (st.skyMode === "sunset") {
      this.skyUniforms.topC.value.set("#312e81");
      this.skyUniforms.midC.value.set("#fb923c");
      this.skyUniforms.horC.value.set("#fde68a");
    } else {
      this.skyUniforms.topC.value.set("#1d4ed8");
      this.skyUniforms.midC.value.set("#60a5fa");
      this.skyUniforms.horC.value.set("#e0f2fe");
    }

    this.sunLight.position.set(st.activeStageX + 18, 34, 24);
    this.sunLight.target.position.set(st.activeStageX, 1.5, 0);
    this.sunLight.target.updateMatrixWorld();

    for (let i = 0; i < this.clouds.length; i++) {
      this.clouds[i].position.y += Math.sin(f * 0.03 + i) * 0.002;
    }

    // 1. Stage Plane
    if (st.activeStageX === X_PLANE) {
      this.planeGroup.position.y = 2.2 + Math.sin(f * 0.06) * 0.16;
      this.planeGroup.rotation.z = Math.sin(f * 0.04) * 0.04;
      for (const fb of this.fanBlades) fb.rotation.x = f * 0.55;
      for (let i = 0; i < this.snowflakes.length; i++) {
        this.snowflakes[i].visible = st.skyMode === "high";
        this.snowflakes[i].position.x = -9 + ((i * 1.5 - f * 0.28) % 18 + 18) % 18;
      }
    }

    // 2. Stage Cabin (Articulated 3D Cast!)
    if (st.activeStageX === X_CABIN) {
      for (let i = 0; i < this.cabinCloudStrips.length; i++) {
        const wx = [-2.4, -0.8, 2.4][i];
        this.cabinCloudStrips[i].position.x = wx + Math.sin(f * 0.15 + i) * 0.12;
      }
      this.yanker.group.visible = st.cabinMode === "yanker";
      this.hulk.group.visible = st.cabinMode === "hulk";
      this.seatKickerPair.group.visible = st.cabinMode === "kicker";
      this.cabinSeatsGroup.visible = st.cabinMode !== "kicker";
      this.cabinKickerSeats.visible = st.cabinMode === "kicker";
      this.cabinExitDoor.visible = st.cabinMode !== "kicker";

      const handleShake = st.cabinMode !== "kicker" ? Math.sin(f * 0.7) * 0.08 : 0;
      this.cabinHandle.rotation.z = handleShake;

      if (st.cabinMode === "yanker") {
        const pull = Math.sin(f * 0.45);
        this.yanker.torso.rotation.z = 0.22 + pull * 0.08;
        this.yanker.armL.rotation.z = -0.15 - pull * 0.06;
        this.yanker.armR.rotation.z = -0.15 - pull * 0.06;
        this.yanker.legL.rotation.z = 0.26;
        this.yanker.legR.rotation.z = -0.22;
      } else if (st.cabinMode === "hulk") {
        const strain = Math.sin(f * 0.55);
        this.hulk.torso.rotation.z = 0.26 + strain * 0.07;
        this.hulk.armL.rotation.z = -0.18 - strain * 0.05;
        this.hulk.armR.rotation.z = -0.18 - strain * 0.05;
        this.hulk.head.rotation.z = -0.12 + strain * 0.05;
        this.hulk.legL.rotation.z = 0.28;
        this.hulk.legR.rotation.z = -0.24;
      } else {
        const k = st.kickPhase;
        this.seatKickerPair.kickerLeg.rotation.z = -0.35 + k * 0.55;
        const hit = k > 0.58;
        this.seatKickerPair.impactBurst.visible = hit;
        this.seatKickerPair.victimTorso.rotation.z = hit ? -0.18 : Math.sin(f * 0.5) * 0.04;
        this.seatKickerPair.victimHead.rotation.z = hit ? -0.16 : 0;
      }
    }

    // 3. Stage Soda Can
    if (st.activeStageX === X_SODA) {
      this.sodaGroup.position.y = 2.2 + Math.sin(f * 0.18) * 0.1 + Math.sin(f * 0.8) * 0.04 * st.sodaShake;
      this.sodaGroup.rotation.z = Math.sin(f * 0.6) * 0.04 * st.sodaShake;
      for (let i = 0; i < this.sodaBubbles.length; i++) {
        const cyc = (f * 0.06 + i * 0.08) % 1;
        this.sodaBubbles[i].position.set(-1.5 + (i % 5) * 0.75, 2.2 + cyc * 2.2, (i % 3 - 1) * 0.9);
      }
    }

    // 4. Stage Macro Bay
    if (st.activeStageX === X_MACRO) {
      this.macroSuvGroup.visible = st.macroMode === "suv";
      this.macroBedroomGroup.visible = st.macroMode === "bedroom";
      this.macroPlugGroup.visible = st.macroMode === "plug";

      if (this.macroSuvGroup.visible) {
        for (let i = 0; i < 6; i++) {
          const dropT = clamp((st.suvCount - i) * 1.4);
          this.suvs[i].visible = dropT > 0.02;
          this.suvs[i].position.y = lerp(6.8, 1.68 + i * 0.94, dropT);
        }
      }

      if (this.macroBedroomGroup.visible) {
        const bf = st.bedroomFly;
        const rattle = bf <= 0.01 ? Math.sin(f * 0.72) * 0.025 : 0;
        this.bedroomDoorPivot.position.set(-0.9 + bf * 2.4, 2.35 + bf * 1.6, bf * 4.5 + rattle * 1.5);
        this.bedroomDoorPivot.rotation.set(bf * 0.8, bf * 1.4 + rattle, bf * 0.6);
        for (const sp of this.bedroomSparks) {
          sp.m.visible = bf > 0.02 && bf < 0.85;
          sp.m.position.set(sp.vx * bf, 2.4 + sp.vy * bf - 2.5 * bf * bf, sp.vz * bf);
        }
      }

      if (this.macroPlugGroup.visible) {
        const tug = st.plugPullAttempt * 0.14;
        this.plugWedgeMesh.position.y = 3.04 - tug;
        for (let i = 0; i < this.plugArrowsOut.length; i++) {
          this.plugArrowsOut[i].position.y = 1.25 + Math.sin(f * 0.22 + i) * 0.14;
        }
        this.plugArrowIn.visible = st.plugPullAttempt > 0.05;
        this.plugArrowIn.position.y = 4.95 - tug * 1.3;
      }
    }

    // 5. Stage Bathtub
    if (st.activeStageX === X_TUB) {
      this.tubStopper.position.y = lerp(2.6, 0.72, st.stopperDrop);
      this.tubDuck.position.y = 1.95 + Math.sin(f * 0.14) * 0.07;
      this.tubDuck.rotation.z = Math.sin(f * 0.1) * 0.08;
      for (let i = 0; i < this.tubWaterArrows.length; i++) {
        this.tubWaterArrows[i].position.y = 2.25 - Math.abs(Math.sin(f * 0.15 + i)) * 0.22;
      }
    }
  }
}
