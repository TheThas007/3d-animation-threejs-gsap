// Sculpted Realistic 3D PBR Vehicles, Indian Express Locomotive, Articulated Railway Engineer,
// Chrome Ice-Skate Blades, Tamil Nadu Town Bus, Sedan Car & Pothole Pool Props!
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cementBagTex, locoSideTex } from "./textures";

export interface LocomotiveRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  skateBlades?: THREE.Group;
}

export function makeIndianLocomotive(scale = 1.0, withIceSkates = false): LocomotiveRig {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const sideMat = new THREE.MeshPhysicalMaterial({
    map: locoSideTex(),
    roughness: 0.24,
    metalness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const blueMat = new THREE.MeshPhysicalMaterial({
    color: "#1d4ed8",
    roughness: 0.24,
    metalness: 0.22,
    clearcoat: 0.85,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.45, metalness: 0.45 });
  const bogieMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.6, metalness: 0.4 });
  const steelMat = new THREE.MeshPhysicalMaterial({ color: "#e2e8f0", metalness: 0.92, roughness: 0.16, clearcoat: 0.6 });
  const redBeamMat = new THREE.MeshPhysicalMaterial({ color: "#dc2626", roughness: 0.28, clearcoat: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: "#0f172a", roughness: 0.06, metalness: 0.35, clearcoat: 1.0 });
  const glowMat = new THREE.MeshStandardMaterial({ color: "#fef9c3", emissive: "#fde047", emissiveIntensity: 2.2 });

  // Underframe chassis
  const frame = new THREE.Mesh(new RoundedBoxGeometry(6.8, 0.32, 2.18, 3, 0.05), bogieMat);
  frame.position.y = 0.86;
  frame.castShadow = true;
  g.add(frame);

  // Main locomotive body shell
  const body = new THREE.Mesh(new RoundedBoxGeometry(6.5, 1.92, 2.12, 4, 0.12), [
    blueMat,
    blueMat,
    roofMat,
    bogieMat,
    sideMat,
    sideMat,
  ]);
  body.position.y = 1.94;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Front & rear windshields + twin headlights + red buffer beams + cowcatcher
  for (const dir of [1, -1]) {
    const winL = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.56, 0.78, 2, 0.03), glassMat);
    winL.position.set(dir * 3.24, 2.34, 0.48);
    const winR = winL.clone();
    winR.position.z = -0.48;
    g.add(winL, winR);

    // Twin LED headlight cluster
    const lampBox = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.26, 0.52, 2, 0.04), steelMat);
    lampBox.position.set(dir * 3.26, 1.54, 0);
    const bulb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 14), glowMat);
    bulb1.rotation.z = Math.PI / 2;
    bulb1.position.set(dir * 3.28, 1.54, 0.12);
    const bulb2 = bulb1.clone();
    bulb2.position.z = -0.12;
    const topLight = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 14), glowMat);
    topLight.rotation.z = Math.PI / 2;
    topLight.position.set(dir * 3.25, 2.78, 0);
    g.add(lampBox, bulb1, bulb2, topLight);

    // Red buffer beam + cowcatcher + steel buffers
    const beam = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.34, 2.18, 2, 0.04), redBeamMat);
    beam.position.set(dir * 3.36, 0.78, 0);
    const plow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 1.94), new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 }));
    plow.position.set(dir * 3.32, 0.46, 0);
    plow.rotation.z = dir * -0.22;
    g.add(beam, plow);

    for (const bz of [-0.72, 0.72]) {
      const buf = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), bogieMat);
      buf.rotation.z = Math.PI / 2;
      buf.position.set(dir * 3.52, 0.78, bz);
      g.add(buf);
    }
  }

  // Roof equipment & pantograph arms
  for (const rx of [-1.4, 0.0, 1.4]) {
    const unit = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.18, 1.35, 2, 0.04), roofMat);
    unit.position.set(rx, 2.98, 0);
    g.add(unit);
  }
  for (const px of [-2.1, 2.1]) {
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.8), redBeamMat);
    pBase.position.set(px, 2.96, 0);
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), redBeamMat);
    arm1.position.set(px - 0.15, 3.25, 0);
    arm1.rotation.z = -0.45;
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), redBeamMat);
    arm2.position.set(px - 0.12, 3.68, 0);
    arm2.rotation.z = 0.45;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 8), steelMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(px + 0.05, 3.95, 0);
    g.add(pBase, arm1, arm2, bar);
  }

  // Twin 3-Axle Bogies & Flanged Steel Wheels
  const wheels: THREE.Mesh[] = [];
  for (const bx of [-2.05, 2.05]) {
    const sideFrameL = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.28, 0.16, 2, 0.04), bogieMat);
    sideFrameL.position.set(bx, 0.48, 0.92);
    const sideFrameR = sideFrameL.clone();
    sideFrameR.position.z = -0.92;
    g.add(sideFrameL, sideFrameR);

    for (const dx of [-0.74, 0, 0.74]) {
      for (const wz of [-0.78, 0.78]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 24), steelMat);
        wh.rotation.x = Math.PI / 2;
        wh.position.set(bx + dx, 0.42, wz);
        wh.castShadow = true;
        // Spoke bar so wheel rotation is visibly crisp!
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.08), bogieMat);
        wh.add(spoke);
        g.add(wh);
        wheels.push(wh);
      }
    }
  }

  let skateBlades: THREE.Group | undefined;
  if (withIceSkates) {
    skateBlades = new THREE.Group();
    const chrome = new THREE.MeshPhysicalMaterial({ color: "#ffffff", metalness: 0.96, roughness: 0.06, clearcoat: 1.0 });
    const bootRed = new THREE.MeshPhysicalMaterial({ color: "#ef4444", roughness: 0.25, clearcoat: 0.85 });
    for (const wz of [-0.82, 0.82]) {
      const blade = new THREE.Mesh(new RoundedBoxGeometry(7.5, 0.22, 0.10, 2, 0.03), chrome);
      blade.position.set(0, 0.02, wz);
      // Bold curved front figure-skate tip!
      const tip = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.065, 10, 20, Math.PI * 0.8), chrome);
      tip.position.set(3.72, 0.36, wz);
      tip.rotation.z = -Math.PI * 0.45;
      skateBlades.add(blade, tip);
      for (const sx of [-2.4, -0.8, 0.8, 2.4]) {
        const strut = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.32, 0.16, 2, 0.03), bootRed);
        strut.position.set(sx, 0.22, wz);
        skateBlades.add(strut);
      }
    }
    g.add(skateBlades);
  }

  return { group: g, wheels, skateBlades };
}

export interface EngineerActor {
  group: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  head: THREE.Group;
}

export function makeRailwayEngineer(): EngineerActor {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: "#d99b72", roughness: 0.55 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: "#1e3a8a", roughness: 0.7 });
  const vestMat = new THREE.MeshPhysicalMaterial({ color: "#f97316", roughness: 0.4, clearcoat: 0.3 });
  const stripMat = new THREE.MeshStandardMaterial({ color: "#fef08a", emissive: "#fde047", emissiveIntensity: 0.45 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.8 });
  const helmetMat = new THREE.MeshPhysicalMaterial({ color: "#facc15", roughness: 0.22, clearcoat: 0.9 });
  const pocketMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.65 });

  // Boots & Legs
  for (const lx of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.55, 6, 12), pantsMat);
    leg.position.set(lx, 0.44, 0);
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.11, 0.25, 2, 0.03), new THREE.MeshStandardMaterial({ color: "#18181b" }));
    shoe.position.set(lx, 0.06, 0.05);
    g.add(leg, shoe);

    // Turned-out empty white pockets!
    const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.18, 0.06, 2, 0.02), pocketMat);
    pocket.position.set(lx * 1.95, 0.74, 0.08);
    pocket.rotation.z = lx < 0 ? 0.42 : -0.42;
    g.add(pocket);
  }

  // Torso + Hi-Vis Orange Railway Safety Vest
  const torso = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.58, 0.30, 3, 0.08), shirtMat);
  torso.position.y = 1.06;
  torso.castShadow = true;
  const vest = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.52, 0.32, 3, 0.07), vestMat);
  vest.position.y = 1.06;
  const refBand = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.07, 0.33), stripMat);
  refBand.position.y = 0.98;
  g.add(torso, vest, refBand);

  // Head + Yellow Safety Hard-Hat
  const head = new THREE.Group();
  head.position.set(0, 1.54, 0);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 16), skinMat);
  face.castShadow = true;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
  dome.position.y = 0.04;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.03, 20), helmetMat);
  brim.position.set(0, 0.05, 0.02);
  head.add(face, dome, brim);

  const eyeW = new THREE.MeshStandardMaterial({ color: "#ffffff" });
  const eyeP = new THREE.MeshStandardMaterial({ color: "#09090b" });
  for (const ex of [-0.065, 0.065]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), eyeW);
    ew.position.set(ex, 0.0, 0.155);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), eyeP);
    ep.position.set(ex, 0.0, 0.185);
    head.add(ew, ep);
  }
  // Mustache + Expressive O-mouth
  const stache = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.035, 0.04, 2, 0.01), new THREE.MeshStandardMaterial({ color: "#18181b" }));
  stache.position.set(0, -0.055, 0.165);
  const mouth = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.045, 0.04, 2, 0.01), new THREE.MeshStandardMaterial({ color: "#7f1d1d" }));
  mouth.position.set(0, -0.095, 0.155);
  head.add(stache, mouth);
  g.add(head);

  // Connected Sculpted Shrugging Arms (shoulder -> upper -> elbow -> forearm -> open palm)
  const makeArm = (side: number) => {
    const ag = new THREE.Group();
    ag.position.set(side * 0.25, 1.28, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), shirtMat);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.20, 6, 10), shirtMat);
    upper.position.set(side * 0.10, -0.10, 0);
    upper.rotation.z = side * 0.72;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), skinMat);
    elbow.position.set(side * 0.20, -0.18, 0.02);
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.20, 6, 10), skinMat);
    fore.position.set(side * 0.31, -0.10, 0.06);
    fore.rotation.z = side * -0.85;
    const palm = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.055, 0.11, 2, 0.02), skinMat);
    palm.position.set(side * 0.41, -0.01, 0.09);
    palm.rotation.z = side * 0.25;
    ag.add(shoulder, upper, elbow, fore, palm);
    g.add(ag);
    return ag;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  return { group: g, armL, armR, head };
}

export function makeCementStack(): THREE.Group {
  const g = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ map: cementBagTex(), roughness: 0.85 });
  const spots: Array<[number, number, number, number]> = [
    [0, 0.18, 0, 0.05],
    [0.02, 0.50, -0.02, -0.06],
    [-0.03, 0.82, 0.02, 0.04],
  ];
  for (const [x, y, z, ry] of spots) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.30, 0.56, 3, 0.08), bagMat);
    b.position.set(x, y, z);
    b.rotation.y = ry;
    b.castShadow = true;
    g.add(b);
  }
  return g;
}

export function makeCityCar(color = "#ef4444"): THREE.Group {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, metalness: 0.25, clearcoat: 0.95 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#0f172a", roughness: 0.08, clearcoat: 1.0 });
  const tire = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.85 });
  const rim = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.9, roughness: 0.2 });

  const low = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.46, 1.04, 3, 0.09), paint);
  low.position.y = 0.36;
  low.castShadow = true;
  const top = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.40, 0.92, 3, 0.09), paint);
  top.position.set(-0.08, 0.72, 0);
  const win = new THREE.Mesh(new RoundedBoxGeometry(1.28, 0.27, 0.86, 2, 0.04), glass);
  win.position.set(-0.08, 0.73, 0);
  g.add(low, top, win);

  for (const wx of [-0.64, 0.64]) {
    for (const wz of [-0.50, 0.50]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.14, 16), tire);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.20, wz);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.15, 12), rim);
      r.rotation.x = Math.PI / 2;
      r.position.set(wx, 0.20, wz);
      g.add(w, r);
    }
  }
  return g;
}

export function makeTownBus(): THREE.Group {
  const g = new THREE.Group();
  const greenMat = new THREE.MeshPhysicalMaterial({ color: "#15803d", roughness: 0.25, clearcoat: 0.75 });
  const creamMat = new THREE.MeshPhysicalMaterial({ color: "#fef3c7", roughness: 0.3, clearcoat: 0.6 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#1e293b", roughness: 0.08, clearcoat: 1.0 });
  const tire = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.85 });

  const lower = new THREE.Mesh(new RoundedBoxGeometry(4.3, 0.82, 1.38, 3, 0.08), greenMat);
  lower.position.y = 0.68;
  lower.castShadow = true;
  const upper = new THREE.Mesh(new RoundedBoxGeometry(4.26, 0.78, 1.36, 3, 0.08), creamMat);
  upper.position.y = 1.40;
  upper.castShadow = true;
  const wins = new THREE.Mesh(new RoundedBoxGeometry(4.30, 0.46, 1.30, 2, 0.04), glass);
  wins.position.y = 1.42;
  g.add(lower, upper, wins);

  for (const wx of [-1.35, 1.35]) {
    for (const wz of [-0.66, 0.66]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 18), tire);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.28, wz);
      g.add(w);
    }
  }
  return g;
}

export function makeRubberDuckAndBuoy(): { duck: THREE.Group; buoy: THREE.Mesh } {
  const duck = new THREE.Group();
  const yellow = new THREE.MeshPhysicalMaterial({ color: "#facc15", roughness: 0.22, clearcoat: 0.85 });
  const orange = new THREE.MeshPhysicalMaterial({ color: "#f97316", roughness: 0.28, clearcoat: 0.7 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), yellow);
  body.scale.set(1.25, 0.9, 0.95);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), yellow);
  head.position.set(0.18, 0.24, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 12), orange);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.36, 0.22, 0);
  duck.add(body, head, beak);

  const buoy = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.11, 14, 24),
    new THREE.MeshPhysicalMaterial({ color: "#ef4444", roughness: 0.26, clearcoat: 0.8 })
  );
  buoy.rotation.x = Math.PI / 2;
  return { duck, buoy };
}
