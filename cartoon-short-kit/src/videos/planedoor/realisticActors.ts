// Sculpted 3D Articulated PBR Cartoon/Realistic Characters for PlaneDoorShort.
// Replaces flat 2D cutouts with real 3D geometry (RoundedBox / Capsule / Sphere)
// that casts real 3D shadows and catches RoomEnvironment specular highlights.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export interface ArticulatedPuller {
  group: THREE.Group;
  torso: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  head: THREE.Group;
}

export function makeRealisticPuller(opts: {
  skin: string;
  shirt: string;
  pants: string;
  isHulk?: boolean;
}): ArticulatedPuller {
  const g = new THREE.Group();
  const s = opts.isHulk ? 1.24 : 1.0;

  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin, roughness: 0.55, metalness: 0.04 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirt, roughness: 0.72, metalness: 0.05 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pants, roughness: 0.82, metalness: 0.02 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: opts.isHulk ? opts.skin : "#f8fafc", roughness: 0.45 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.85 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.2 });
  const eyePupil = new THREE.MeshStandardMaterial({ color: "#09090b", roughness: 0.1 });

  // Pelvis / Hips
  const hips = new THREE.Mesh(new RoundedBoxGeometry(0.42 * s, 0.22 * s, 0.28 * s, 3, 0.06), pantsMat);
  hips.position.y = 0.82 * s;
  hips.castShadow = true;
  g.add(hips);

  // Legs
  const makeLeg = (zOff: number) => {
    const lg = new THREE.Group();
    lg.position.set(0, 0.76 * s, zOff * s);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095 * s, 0.34 * s, 6, 12), pantsMat);
    thigh.position.y = -0.22 * s;
    thigh.castShadow = true;
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.08 * s, 0.34 * s, 6, 12), opts.isHulk ? skinMat : pantsMat);
    calf.position.y = -0.54 * s;
    calf.castShadow = true;
    const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.24 * s, 0.11 * s, 0.14 * s, 2, 0.03), shoeMat);
    shoe.position.set(0.05 * s, -0.74 * s, 0);
    shoe.castShadow = true;
    lg.add(thigh, calf, shoe);
    g.add(lg);
    return lg;
  };
  const legL = makeLeg(-0.12);
  const legR = makeLeg(0.12);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 0.88 * s, 0);
  const chest = new THREE.Mesh(
    new RoundedBoxGeometry(0.38 * (opts.isHulk ? 1.25 : 1), 0.56 * s, 0.50 * (opts.isHulk ? 1.28 : 1), 4, 0.10),
    shirtMat
  );
  chest.position.y = 0.28 * s;
  chest.castShadow = true;
  torso.add(chest);
  g.add(torso);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.66 * s, 0);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 18, 16), skinMat);
  cranium.scale.set(1.0, 1.08, 0.95);
  cranium.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.185 * s, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.y = 0.03 * s;
  hair.rotation.z = 0.15;
  head.add(cranium, hair);

  // 3D Eyes & Angry/Shocked Brow + Mouth
  for (const ez of [-0.065, 0.065]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.038 * s, 10, 10), eyeWhite);
    ew.position.set(0.15 * s, 0.03 * s, ez * s);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.018 * s, 8, 8), eyePupil);
    ep.position.set(0.18 * s, 0.03 * s, ez * s);
    head.add(ew, ep);
  }
  const mouth = new THREE.Mesh(
    new RoundedBoxGeometry(0.06 * s, 0.055 * s, 0.12 * s, 2, 0.015),
    new THREE.MeshStandardMaterial({ color: "#7f1d1d", roughness: 0.7 })
  );
  mouth.position.set(0.15 * s, -0.07 * s, 0);
  head.add(mouth);

  if (opts.isHulk) {
    const brow = new THREE.Mesh(new RoundedBoxGeometry(0.06 * s, 0.035 * s, 0.22 * s, 2, 0.01), hairMat);
    brow.position.set(0.16 * s, 0.08 * s, 0);
    head.add(brow);
  }
  torso.add(head);

  // Articulated Arms
  const makeArm = (zOff: number) => {
    const ag = new THREE.Group();
    ag.position.set(0, 0.50 * s, zOff * s);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 * (opts.isHulk ? 1.35 : 1), 0.26 * s, 6, 12), opts.isHulk ? skinMat : shirtMat);
    upper.rotation.z = Math.PI / 2;
    upper.position.x = 0.16 * s;
    upper.castShadow = true;
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.068 * (opts.isHulk ? 1.3 : 1), 0.26 * s, 6, 12), skinMat);
    fore.rotation.z = Math.PI / 2;
    fore.position.x = 0.42 * s;
    fore.castShadow = true;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.085 * (opts.isHulk ? 1.35 : 1), 12, 10), skinMat);
    fist.position.x = 0.60 * s;
    fist.castShadow = true;
    ag.add(upper, fore, fist);
    torso.add(ag);
    return ag;
  };
  const armL = makeArm(-0.27 * (opts.isHulk ? 1.25 : 1));
  const armR = makeArm(0.27 * (opts.isHulk ? 1.25 : 1));

  return { group: g, torso, armL, armR, legL, legR, head };
}

export interface SeatedPair {
  group: THREE.Group;
  kickerLeg: THREE.Group;
  victimTorso: THREE.Group;
  victimHead: THREE.Group;
  impactBurst: THREE.Mesh;
}

export function makeRealisticSeatKickerPair(): SeatedPair {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: "#f1c29b", roughness: 0.55 });
  const kickerShirt = new THREE.MeshStandardMaterial({ color: "#dc2626", roughness: 0.72 });
  const victimShirt = new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.4 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.85 });

  // --- Kicker in 13A (x = -0.82) ---
  const kHips = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.2, 0.34, 2, 0.05), pantsMat);
  kHips.position.set(-0.78, 0.72, 0);
  const kTorso = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.50, 0.40, 3, 0.08), kickerShirt);
  kTorso.position.set(-0.82, 1.06, 0);
  kTorso.rotation.z = 0.08;
  kTorso.castShadow = true;
  const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), skinMat);
  kHead.position.set(-0.84, 1.46, 0);
  const kHair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
  kHair.position.set(-0.84, 1.49, 0);
  g.add(kHips, kTorso, kHead, kHair);

  // Kicking Leg (pivots at hip x = -0.68, y = 0.72)
  const kickerLeg = new THREE.Group();
  kickerLeg.position.set(-0.68, 0.72, 0.08);
  const kThigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 6, 10), pantsMat);
  kThigh.rotation.z = Math.PI / 2;
  kThigh.position.set(0.22, 0.02, 0);
  const kShoe = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.12, 0.14, 2, 0.03), shoeMat);
  kShoe.position.set(0.48, 0.02, 0);
  kickerLeg.add(kThigh, kShoe);
  g.add(kickerLeg);

  // --- Impact Burst on 12A Seat Back ---
  const impactBurst = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshBasicMaterial({ color: "#fde047" })
  );
  impactBurst.position.set(0.15, 0.92, 0.25);
  g.add(impactBurst);

  // --- Victim in 12A (x = +0.62) ---
  const vHips = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.2, 0.34, 2, 0.05), pantsMat);
  vHips.position.set(0.62, 0.72, 0);
  const victimTorso = new THREE.Group();
  victimTorso.position.set(0.62, 0.76, 0);
  const vChest = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.50, 0.42, 3, 0.08), victimShirt);
  vChest.position.set(0, 0.28, 0);
  vChest.castShadow = true;
  victimTorso.add(vChest);

  const victimHead = new THREE.Group();
  victimHead.position.set(0.02, 0.68, 0);
  const vHeadM = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), skinMat);
  const vHair = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
  vHair.position.y = 0.03;
  victimHead.add(vHeadM, vHair);
  for (const ez of [-0.06, 0.06]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshStandardMaterial({ color: "#ffffff" }));
    ew.position.set(0.14, 0.02, ez);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), new THREE.MeshStandardMaterial({ color: "#09090b" }));
    ep.position.set(0.17, 0.02, ez);
    victimHead.add(ew, ep);
  }
  victimTorso.add(victimHead);
  g.add(vHips, victimTorso);

  return { group: g, kickerLeg, victimTorso, victimHead, impactBurst };
}
