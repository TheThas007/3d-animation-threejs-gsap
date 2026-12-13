// Complete 3D Mechanical Cutaway World for "ATM மெஷின் ரெண்டு ₹500 நோட்டு ஒட்டிட்டு வந்தா என்ன பண்ணும்?"
// Left-to-right transport flow along +X, cutaway viewed cleanly from +Z with zero camera occlusion.
import * as THREE from "three";
import {
  AtmState,
  NotePose,
  X_CASSETTE,
  X_DIVERTER,
  X_LASER,
  X_REJECT,
  X_ROLLER,
  X_SENSOR,
  X_SHUTTER,
  Y_REJECT,
  Y_TRACK,
  camAt,
  clamp,
  lerp,
} from "./timeline";
import {
  atmKeypadTex,
  atmScreenTex,
  bankFloorTex,
  brushedMetalTex,
  note500Tex,
  rubberRollerTex,
} from "./textures";

/** Builds a horizontal 3D helical coil spring along the X axis from x=0 to x=length */
function makeSpringXGeo(radius: number, length: number, turns: number, wireRadius: number, segments = 120): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(t * length, Math.cos(ang) * radius, Math.sin(ang) * radius));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segments, wireRadius, 8, false);
}

/** Builds a crisp curved 3D directional rotation arrow in the XY plane */
function makeCurvedArrow(radius: number, startAng: number, arcLen: number, clockwise: boolean, color: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  const pts: THREE.Vector3[] = [];
  const steps = 24;
  const dir = clockwise ? -1 : 1;
  for (let i = 0; i <= steps; i++) {
    const a = startAng + dir * (i / steps) * arcLen;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 8, false), mat);
  const endAng = startAng + dir * arcLen;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.19, 8), mat);
  head.position.set(Math.cos(endAng) * radius, Math.sin(endAng) * radius, 0);
  // Tangent direction along circle
  const tx = -Math.sin(endAng) * dir;
  const ty = Math.cos(endAng) * dir;
  head.rotation.z = Math.atan2(ty, tx) - Math.PI / 2;
  g.add(tube, head);
  return g;
}

interface BanknoteUnit {
  group: THREE.Group;
  secondBill: THREE.Mesh;
  billMats: THREE.MeshStandardMaterial[];
}

function createBanknoteUnit(tex: THREE.CanvasTexture): BanknoteUnit {
  const group = new THREE.Group();
  const mat1 = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.52,
    metalness: 0.04,
    emissive: new THREE.Color("#000000"),
    emissiveIntensity: 0,
  });
  const mat2 = mat1.clone();
  const geo = new THREE.BoxGeometry(0.84, 0.014, 0.44);
  const bill1 = new THREE.Mesh(geo, mat1);
  bill1.castShadow = true;

  // Second stuck-together bill (slightly offset in Y, X, Z so double-thickness is unmistakably visible!)
  const secondBill = new THREE.Mesh(geo, mat2);
  secondBill.position.set(-0.045, -0.026, 0.028);
  secondBill.castShadow = true;
  secondBill.visible = false;

  group.add(bill1, secondBill);
  return { group, secondBill, billMats: [mat1, mat2] };
}

export class AtmWorld {
  readonly root = new THREE.Group();

  // Dynamic cutaway & mechanical refs
  private cutawayShellMats: THREE.MeshPhysicalMaterial[] = [];
  private cassetteSpring!: THREE.Mesh;
  private pusherPlate!: THREE.Mesh;
  private pickerRoller!: THREE.Mesh;
  private retardGroup = new THREE.Group();
  private retardRoller!: THREE.Mesh;
  private rollerArrowsGroup = new THREE.Group();
  private beltPulleys: THREE.Mesh[] = [];

  // Ultrasonic sensor
  private sensorRings: THREE.Mesh[] = [];
  private sensorRingMat!: THREE.MeshBasicMaterial;
  private sensorLedMat!: THREE.MeshBasicMaterial;

  // Diverter gate & Reject Tray
  private diverterPivot = new THREE.Group();
  private rejectBills: THREE.Mesh[] = [];
  private rejectGlowMat!: THREE.MeshBasicMaterial;

  // Laser counter & Dispense shutter
  private laserBeam!: THREE.Mesh;
  private laserMat!: THREE.MeshBasicMaterial;
  private shutterDoor!: THREE.Mesh;
  private safeHaloMat!: THREE.MeshBasicMaterial;

  // Animated hero banknotes
  private noteA!: BanknoteUnit;
  private noteB!: BanknoteUnit;

  constructor() {
    this.buildLightsAndBooth();
    this.buildAtmChassis();
    this.buildCashCassette();
    this.buildRollers();
    this.buildTransportAndSensor();
    this.buildDiverterAndRejectTray();
    this.buildLaserAndShutter();
    this.buildHeroNotes();
  }

  private buildLightsAndBooth() {
    // Bright modern Indian bank ATM interior backdrop
    const skyGeo = new THREE.SphereGeometry(90, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topC: { value: new THREE.Color("#dbeafe") },
        botC: { value: new THREE.Color("#f1f5f9") },
      },
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 topC; uniform vec3 botC; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(botC, topC, clamp(normalize(vP).y*0.8+0.3,0.0,1.0)), 1.0); }`,
    });
    this.root.add(new THREE.Mesh(skyGeo, skyMat));

    // Clean bright studio + bank lighting rig
    this.root.add(new THREE.HemisphereLight("#f0f9ff", "#94a3b8", 1.25));

    const key = new THREE.DirectionalLight("#fffbeb", 2.0);
    key.position.set(8, 12, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 40;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -4;
    key.shadow.bias = -0.0005;
    this.root.add(key);

    const fill = new THREE.DirectionalLight("#bae6fd", 0.9);
    fill.position.set(-7, 6, 8);
    this.root.add(fill);

    // Local precision interior lights so every roller, bill, wave, and gate gleams crisply
    const innerLightL = new THREE.PointLight("#ffffff", 9, 10, 1.5);
    innerLightL.position.set(-1.1, 2.35, 2.2);
    const innerLightR = new THREE.PointLight("#e0f2fe", 10, 10, 1.5);
    innerLightR.position.set(1.5, 2.3, 2.2);
    this.root.add(innerLightL, innerLightR);

    // Tiled bank booth floor & back accent wall
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ map: bankFloorTex(), roughness: 0.45, metalness: 0.08 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.root.add(floor);

    const bankWall = new THREE.Mesh(
      new THREE.BoxGeometry(24, 9, 0.4),
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.7 })
    );
    bankWall.position.set(0, 4.5, -3.4);
    bankWall.receiveShadow = true;
    // Signature royal-blue bank header stripe along back wall
    const wallStripe = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.95, 0.45),
      new THREE.MeshStandardMaterial({ color: "#1d4ed8", roughness: 0.45 })
    );
    wallStripe.position.set(0, 4.6, -3.38);
    this.root.add(bankWall, wallStripe);
  }

  private buildAtmChassis() {
    const steelMat = new THREE.MeshStandardMaterial({ map: brushedMetalTex(), metalness: 0.72, roughness: 0.28 });
    const blueBody = new THREE.MeshStandardMaterial({ color: "#1e3a8a", metalness: 0.42, roughness: 0.32 });
    const darkVault = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.65, roughness: 0.42 });

    // Solid internal base plinth & rear vault walls (leaving +Z completely open for unobstructed cutaway!)
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.26, 2.3), darkVault);
    basePlinth.position.set(0.05, 0.13, 0);
    basePlinth.receiveShadow = true;
    const backChassis = new THREE.Mesh(new THREE.BoxGeometry(6.3, 3.65, 0.16), darkVault);
    backChassis.position.set(0.05, 1.95, -1.06);
    backChassis.receiveShadow = true;
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.65, 2.2), blueBody);
    rearWall.position.set(-3.08, 1.95, 0);
    const topCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.45, 0.24, 2.32), blueBody);
    topCanopy.position.set(0.05, 3.88, 0);
    this.root.add(basePlinth, backChassis, rearWall, topCanopy);

    // Front ATM Faceplate at x = +3.02 (facing +X!) with Touchscreen, Keypad, Card Slot & Recessed Cash Slot!
    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 2.24), blueBody);
    frontLower.position.set(3.04, 0.75, 0);
    const frontUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.75, 2.24), blueBody);
    frontUpper.position.set(3.04, 2.95, 0);
    // Steel bezel framing the cash dispenser slot at y = Y_TRACK (1.65)
    const slotTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 1.15), steelMat);
    slotTop.position.set(3.08, Y_TRACK + 0.18, 0);
    const slotBot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 1.15), steelMat);
    slotBot.position.set(3.08, Y_TRACK - 0.18, 0);
    const slotSideL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.56), blueBody);
    slotSideL.position.set(3.04, Y_TRACK, -0.84);
    const slotSideR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.56), blueBody);
    slotSideR.position.set(3.04, Y_TRACK, 0.84);
    this.root.add(frontLower, frontUpper, slotTop, slotBot, slotSideL, slotSideR);

    // Glowing Interactive ATM Touchscreen on upper front fascia (facing +X)
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.06, 1.38), darkVault);
    screenFrame.position.set(3.14, 3.05, 0);
    const screenFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.26, 0.94),
      new THREE.MeshBasicMaterial({ map: atmScreenTex() })
    );
    screenFace.rotation.y = Math.PI / 2;
    screenFace.position.set(3.21, 3.05, 0);
    this.root.add(screenFrame, screenFace);

    // Angled Stainless Steel PIN Keypad shelf + Flush-Mounted Keypad + Glowing Green Card Reader
    const keypadGroup = new THREE.Group();
    keypadGroup.position.set(3.28, 2.26, 0);
    keypadGroup.rotation.z = -0.32;
    const keypadShelf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 1.32), steelMat);
    const keypadPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.03, 0.44),
      new THREE.MeshBasicMaterial({ map: atmKeypadTex() })
    );
    keypadPad.position.set(0.02, 0.055, -0.18);
    keypadGroup.add(keypadShelf, keypadPad);
    const cardReader = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.16, 0.34),
      new THREE.MeshStandardMaterial({ color: "#16a34a", emissive: "#22c55e", emissiveIntensity: 0.75 })
    );
    cardReader.position.set(3.16, 2.48, 0.55);
    this.root.add(keypadGroup, cardReader);

    // Cutaway Front Side Panel (z = +1.08) that smoothly dissolves into X-ray glass when cutaway = 1!
    const cutawayPanelMat = new THREE.MeshPhysicalMaterial({
      color: "#1e40af",
      metalness: 0.35,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92,
    });
    this.cutawayShellMats.push(cutawayPanelMat);
    const sideCover = new THREE.Mesh(new THREE.BoxGeometry(6.15, 3.55, 0.08), cutawayPanelMat);
    sideCover.position.set(0.05, 1.98, 1.08);
    this.root.add(sideCover);

    // Safe emerald finale border halo
    this.safeHaloMat = new THREE.MeshBasicMaterial({
      color: "#22c55e",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.09, 2.42), this.safeHaloMat);
    halo.position.set(0.05, 3.74, 0);
    this.root.add(halo);
  }

  private buildCashCassette() {
    // Module 1: Cutaway Cash Cassette Box at X_CASSETTE (-2.35) with 3D Helical Spring & Stack of ₹500 Bills!
    const cassMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.7, roughness: 0.35 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#bae6fd",
      transparent: true,
      opacity: 0.2,
      roughness: 0.1,
      depthWrite: false,
    });
    const cassFloor = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.09, 0.78), cassMat);
    cassFloor.position.set(X_CASSETTE, Y_TRACK - 0.34, 0);
    const cassRoof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.09, 0.78), cassMat);
    cassRoof.position.set(X_CASSETTE, Y_TRACK + 0.34, 0);
    const cassBack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.78), cassMat);
    cassBack.position.set(X_CASSETTE - 0.66, Y_TRACK, 0);
    const cassGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.62), glassMat);
    cassGlass.position.set(X_CASSETTE, Y_TRACK, 0.39);
    this.root.add(cassFloor, cassRoof, cassBack, cassGlass);

    // 3D Helical Steel Pusher Spring pushing the stack of ₹500 notes forward (+X)
    const springMat = new THREE.MeshStandardMaterial({ color: "#facc15", metalness: 0.85, roughness: 0.2 });
    this.cassetteSpring = new THREE.Mesh(makeSpringXGeo(0.14, 0.56, 7, 0.022, 110), springMat);
    this.cassetteSpring.position.set(X_CASSETTE - 0.6, Y_TRACK, 0);
    this.root.add(this.cassetteSpring);

    this.pusherPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.52, 0.54),
      new THREE.MeshStandardMaterial({ map: brushedMetalTex(), metalness: 0.8, roughness: 0.25 })
    );
    this.pusherPlate.position.set(X_CASSETTE - 0.02, Y_TRACK, 0);
    this.root.add(this.pusherPlate);

    // Thick Crisp Stack of 12 Indian ₹500 Banknotes inside the cassette!
    const billTex = note500Tex();
    const stackBillMat = new THREE.MeshStandardMaterial({ map: billTex, roughness: 0.52 });
    const stackGeo = new THREE.BoxGeometry(0.56, 0.028, 0.44);
    for (let i = 0; i < 12; i++) {
      const b = new THREE.Mesh(stackGeo, stackBillMat);
      b.position.set(X_CASSETTE + 0.34, Y_TRACK - 0.22 + i * 0.04, 0);
      this.root.add(b);
    }
  }

  private buildRollers() {
    // Module 2: Top Friction Picker Roller + Counter-Rotating Bottom Retard Roller at X_ROLLER (-1.15)
    const steelAxle = new THREE.MeshStandardMaterial({ map: brushedMetalTex(), metalness: 0.85, roughness: 0.22 });

    // Top rubber feed roller (vibrant teal-slate grip treads)
    const pickerMat = new THREE.MeshStandardMaterial({
      map: rubberRollerTex("#1e293b", "#38bdf8"),
      roughness: 0.72,
      metalness: 0.1,
    });
    this.pickerRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.58, 28), pickerMat);
    this.pickerRoller.rotation.x = Math.PI / 2;
    this.pickerRoller.position.set(X_ROLLER, Y_TRACK + 0.25, 0);
    const topAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 16), steelAxle);
    topAxle.rotation.x = Math.PI / 2;
    topAxle.position.set(X_ROLLER, Y_TRACK + 0.25, 0);
    this.root.add(this.pickerRoller, topAxle);

    // Bottom Counter-Rotating Retard Roller (bright golden-amber high-grip rubber treads!)
    const retardMat = new THREE.MeshStandardMaterial({
      map: rubberRollerTex("#b45309", "#facc15"),
      roughness: 0.68,
      metalness: 0.12,
    });
    this.retardRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.58, 28), retardMat);
    this.retardRoller.rotation.x = Math.PI / 2;
    const botAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 16), steelAxle);
    botAxle.rotation.x = Math.PI / 2;
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.76), new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.7, roughness: 0.35 }));
    bracket.position.y = -0.26;
    this.retardGroup.add(this.retardRoller, botAxle, bracket);
    this.retardGroup.position.set(X_ROLLER, Y_TRACK - 0.25, 0);
    this.root.add(this.retardGroup);

    // Bold 3D Curved Rotation Arrows showing opposite spin (Clockwise top = green, Counter-Clockwise bottom = gold!)
    const topArrow = makeCurvedArrow(0.35, Math.PI * 0.82, Math.PI * 0.65, true, "#22c55e");
    topArrow.position.set(X_ROLLER, Y_TRACK + 0.25, 0.38);
    const botArrow = makeCurvedArrow(0.35, -Math.PI * 0.18, Math.PI * 0.65, false, "#facc15");
    botArrow.position.set(X_ROLLER, Y_TRACK - 0.25, 0.38);
    this.rollerArrowsGroup.add(topArrow, botArrow);
    this.root.add(this.rollerArrowsGroup);
  }

  private buildTransportAndSensor() {
    const railMat = new THREE.MeshStandardMaterial({ color: "#475569", metalness: 0.75, roughness: 0.32 });
    const pulleyMat = new THREE.MeshStandardMaterial({ map: rubberRollerTex("#334155", "#94a3b8"), roughness: 0.6 });

    // Clean upper horizontal transport guide rails (gap at diverter & sensor so everything is visible)
    const trackUpperA = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 0.62), railMat);
    trackUpperA.position.set(-0.05, Y_TRACK - 0.08, 0);
    const trackUpperB = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 0.62), railMat);
    trackUpperB.position.set(2.1, Y_TRACK - 0.08, 0);
    this.root.add(trackUpperA, trackUpperB);

    // Small spinning transport belt pulleys along the track
    const pulleyXs = [-0.55, 0.55, 1.58, 2.52];
    for (const px of pulleyXs) {
      const pTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.54, 18), pulleyMat);
      pTop.rotation.x = Math.PI / 2;
      pTop.position.set(px, Y_TRACK + 0.12, 0);
      const pBot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.54, 18), pulleyMat);
      pBot.rotation.x = Math.PI / 2;
      pBot.position.set(px, Y_TRACK - 0.14, 0);
      this.beltPulleys.push(pTop, pBot);
      this.root.add(pTop, pBot);
    }

    // Module 3: ULTRASONIC THICKNESS SENSOR at X_SENSOR (0.05)
    const housingMat = new THREE.MeshStandardMaterial({ color: "#1e3a8a", metalness: 0.62, roughness: 0.3 });
    const emitterMat = new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.6, metalness: 0.75, roughness: 0.2 });

    const topPod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.52), housingMat);
    topPod.position.set(X_SENSOR, Y_TRACK + 0.44, 0);
    const topTransducer = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 24), emitterMat);
    topTransducer.position.set(X_SENSOR, Y_TRACK + 0.29, 0);

    const botPod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.52), housingMat);
    botPod.position.set(X_SENSOR, Y_TRACK - 0.44, 0);
    const botTransducer = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 24), emitterMat);
    botTransducer.position.set(X_SENSOR, Y_TRACK - 0.29, 0);
    this.root.add(topPod, topTransducer, botPod, botTransducer);

    // Status LED beacon on top of Ultrasonic Sensor (Cyan -> Red Alert on double bill!)
    this.sensorLedMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), this.sensorLedMat);
    led.position.set(X_SENSOR, Y_TRACK + 0.62, 0.14);
    this.root.add(led);

    // 5 Pulsing 3D Ultrasonic Sound Wave Rings traversing between top & bottom transducers
    this.sensorRingMat = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    for (let i = 0; i < 5; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 10, 28), this.sensorRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(X_SENSOR, Y_TRACK, 0);
      this.sensorRings.push(ring);
      this.root.add(ring);
    }
  }

  private buildDiverterAndRejectTray() {
    // Module 4: Motorized Solenoid Diverter Gate at X_DIVERTER (1.05) + Lower Reject Tray at (X_REJECT, Y_REJECT)
    const brassMat = new THREE.MeshStandardMaterial({ color: "#f59e0b", metalness: 0.8, roughness: 0.24, emissive: "#92400e", emissiveIntensity: 0.25 });
    const chuteMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.7, roughness: 0.35 });

    // Hinged Diverter Flapper Gate
    this.diverterPivot.position.set(X_DIVERTER - 0.16, Y_TRACK - 0.05, 0);
    const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.64, 16), new THREE.MeshStandardMaterial({ map: brushedMetalTex(), metalness: 0.85, roughness: 0.2 }));
    hingePin.rotation.x = Math.PI / 2;
    const flapper = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.055, 0.56), brassMat);
    flapper.position.set(0.28, 0, 0);
    this.diverterPivot.add(hingePin, flapper);
    this.root.add(this.diverterPivot);

    // Angled lower reject guide chute down to Reject Bin
    const rejectChute = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.58), chuteMat);
    rejectChute.position.set(1.24, 1.15, 0);
    rejectChute.rotation.z = -0.68;
    this.root.add(rejectChute);

    // Crimson-Accented Cutaway Reject Tray Bin (open acrylic front so rejected notes are clearly visible!)
    const rejectBinMat = new THREE.MeshStandardMaterial({ color: "#991b1b", metalness: 0.5, roughness: 0.38 });
    const binBottom = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.09, 0.72), rejectBinMat);
    binBottom.position.set(X_REJECT, Y_REJECT - 0.12, 0);
    const binLeft = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.58, 0.72), rejectBinMat);
    binLeft.position.set(X_REJECT - 0.56, Y_REJECT + 0.14, 0);
    const binRight = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.58, 0.72), rejectBinMat);
    binRight.position.set(X_REJECT + 0.56, Y_REJECT + 0.14, 0);
    const binBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.58, 0.09), rejectBinMat);
    binBack.position.set(X_REJECT, Y_REJECT + 0.14, -0.34);
    this.root.add(binBottom, binLeft, binRight, binBack);

    this.rejectGlowMat = new THREE.MeshBasicMaterial({
      color: "#ef4444",
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
    });
    const binRim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.74), this.rejectGlowMat);
    binRim.position.set(X_REJECT, Y_REJECT + 0.44, 0);
    this.root.add(binRim);

    // Rejected double ₹500 notes that appear inside the Reject Tray after drop!
    const billMat = new THREE.MeshStandardMaterial({ map: note500Tex(), roughness: 0.55 });
    for (let i = 0; i < 2; i++) {
      const rb = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.015, 0.44), billMat);
      rb.position.set(X_REJECT + (i === 0 ? 0 : -0.04), Y_REJECT - 0.04 + i * 0.025, i * 0.02);
      rb.visible = false;
      this.rejectBills.push(rb);
      this.root.add(rb);
    }
  }

  private buildLaserAndShutter() {
    // Module 5: Optical Emerald-Green Laser Counter at X_LASER (2.05) + Sliding Metal Shutter at X_SHUTTER (2.92)
    const podMat = new THREE.MeshStandardMaterial({ color: "#0f172a", metalness: 0.78, roughness: 0.25 });
    const diodeMat = new THREE.MeshBasicMaterial({ color: "#4ade80" });

    const topLaserPod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.46), podMat);
    topLaserPod.position.set(X_LASER, Y_TRACK + 0.46, 0);
    const topLens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), diodeMat);
    topLens.position.set(X_LASER, Y_TRACK + 0.33, 0);

    const botLaserPod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.46), podMat);
    botLaserPod.position.set(X_LASER, Y_TRACK - 0.46, 0);
    const botLens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), diodeMat);
    botLens.position.set(X_LASER, Y_TRACK - 0.33, 0);
    this.root.add(topLaserPod, topLens, botLaserPod, botLens);

    this.laserMat = new THREE.MeshBasicMaterial({
      color: "#22c55e",
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    this.laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.66, 12), this.laserMat);
    this.laserBeam.position.set(X_LASER, Y_TRACK, 0);
    this.root.add(this.laserBeam);

    // Motorized Brushed Steel Front Dispense Shutter Gate at X_SHUTTER
    this.shutterDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.32, 0.88),
      new THREE.MeshStandardMaterial({ map: brushedMetalTex(), color: "#e2e8f0", metalness: 0.82, roughness: 0.24 })
    );
    this.shutterDoor.position.set(X_SHUTTER, Y_TRACK, 0);
    this.root.add(this.shutterDoor);
  }

  private buildHeroNotes() {
    const tex = note500Tex();
    this.noteA = createBanknoteUnit(tex);
    this.noteB = createBanknoteUnit(tex);
    this.root.add(this.noteA.group, this.noteB.group);
  }

  private applyNotePose(unit: BanknoteUnit, pose: NotePose) {
    unit.group.visible = pose.visible;
    if (!pose.visible) return;
    unit.group.position.set(pose.x, pose.y, pose.z);
    unit.group.rotation.set(0, 0, pose.rotZ);
    unit.secondBill.visible = pose.isDouble;
    for (const m of unit.billMats) {
      if (pose.redTint > 0.02) {
        m.emissive.set("#dc2626");
        m.emissiveIntensity = pose.redTint * 0.48;
      } else {
        m.emissive.set("#000000");
        m.emissiveIntensity = 0;
      }
    }
  }

  /** Deterministically poses every part and camera for frame `f` */
  update(f: number, st: AtmState, camera: THREE.PerspectiveCamera) {
    // 1. Camera
    const pose = camAt(f);
    camera.fov = pose.fov;
    camera.position.set(...pose.pos);
    camera.lookAt(...pose.look);
    camera.updateProjectionMatrix();

    // 2. Cutaway ATM outer wall opacity & safe finale glow
    const shellOp = lerp(0.94, 0.04, st.cutaway);
    for (const m of this.cutawayShellMats) {
      m.opacity = shellOp;
      m.depthWrite = shellOp > 0.65;
    }
    this.safeHaloMat.opacity = st.safeGlow * 0.85;

    // 3. Cassette pusher spring gentle breathing as notes feed
    const spPulse = 1 + Math.sin(f * 0.1) * 0.04;
    this.cassetteSpring.scale.set(spPulse, 1, 1);
    this.pusherPlate.position.x = X_CASSETTE - 0.6 + 0.56 * spPulse;

    // 4. Picker roller & drop-in counter-rotating Retard Roller + curved arrows
    this.pickerRoller.rotation.y = -st.pickerAngle;
    this.retardGroup.visible = st.retardInstalled > 0.01;
    this.retardGroup.position.y = lerp(Y_TRACK - 1.15, Y_TRACK - 0.25, st.retardInstalled);
    this.retardRoller.rotation.y = -st.retardAngle;
    this.rollerArrowsGroup.visible = st.showRollerArrows > 0.02;
    for (let i = 0; i < this.beltPulleys.length; i++) {
      this.beltPulleys[i].rotation.y = (i % 2 === 0 ? -1 : 1) * f * 0.16;
    }

    // 5. Ultrasonic thickness sensor waves (Cyan -> Red Alert on double bill!)
    const isAlert = st.sensorAlert > 0.35;
    this.sensorRingMat.color.set(isAlert ? "#ef4444" : "#38bdf8");
    this.sensorLedMat.color.set(isAlert ? "#ef4444" : "#38bdf8");
    this.sensorRingMat.opacity = clamp(st.sensorPulse * (isAlert ? 0.95 : 0.72));
    for (let i = 0; i < this.sensorRings.length; i++) {
      const cyc = ((f * 0.055 + i * 0.2) % 1);
      this.sensorRings[i].position.y = lerp(Y_TRACK + 0.27, Y_TRACK - 0.27, cyc);
      const sc = 0.7 + Math.sin(cyc * Math.PI) * 0.45 + (isAlert ? 0.2 : 0);
      this.sensorRings[i].scale.setScalar(sc);
    }

    // 6. Diverter gate pivot & Reject Tray contents
    this.diverterPivot.rotation.z = st.diverterAngle;
    this.rejectGlowMat.opacity = 0.2 + (st.rejectStackCount > 0 ? 0.55 : 0) + (st.diverterAngle < -0.1 ? 0.35 : 0);
    for (let i = 0; i < this.rejectBills.length; i++) {
      this.rejectBills[i].visible = i < st.rejectStackCount;
    }

    // 7. Optical emerald laser beam & sliding front dispense shutter
    this.laserMat.opacity = clamp(st.laserActive * (0.72 + st.laserPulse * 0.28));
    this.laserMat.color.set(st.laserPulse > 0.2 ? "#bbf7d0" : "#22c55e");
    const beamRadius = 1 + st.laserPulse * 1.45;
    this.laserBeam.scale.set(beamRadius, 1, beamRadius);
    this.shutterDoor.position.y = Y_TRACK + st.shutterOpen * 0.32;

    // 8. Hero animated ₹500 banknotes
    this.applyNotePose(this.noteA, st.activeNoteA);
    this.applyNotePose(this.noteB, st.activeNoteB);
  }
}
