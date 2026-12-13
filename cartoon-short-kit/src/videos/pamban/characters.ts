// Expressive Canvas2D-on-3D Cartoon Comedy Cast for the Pamban Sea Bridge Short.
// Each actor reuses a single persistent HTMLCanvasElement + CanvasTexture + MeshDepthMaterial
// so characters receive 3D sunlight, cast crisp real-time shadows, and stay zero-allocation per frame.
import * as THREE from "three";

const INK = "#241726";
const SKIN = "#f4c79c";
const SKIN_SHADE = "#d9a273";

export class CartoonSprite {
  readonly mesh: THREE.Mesh;
  private readonly cv: HTMLCanvasElement;
  private readonly g: CanvasRenderingContext2D;
  private readonly tex: THREE.CanvasTexture;
  private lastKey = "";

  constructor(cw: number, ch: number, worldW: number, worldH: number, anchorBottom = true) {
    this.cv = document.createElement("canvas");
    this.cv.width = cw;
    this.cv.height = ch;
    this.g = this.cv.getContext("2d")!;

    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;

    const geo = new THREE.PlaneGeometry(worldW, worldH);
    if (anchorBottom) geo.translate(0, worldH * 0.5, 0);

    const mat = new THREE.MeshStandardMaterial({
      map: this.tex,
      alphaTest: 0.45,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const dmat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.tex,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.customDepthMaterial = dmat;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  updateSprite(key: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
    if (key === this.lastKey) return;
    this.lastKey = key;
    const { cv, g } = this;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    draw(g, cv.width, cv.height);
    this.tex.needsUpdate = true;
  }
}

function drawLimb(
  g: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  color: string,
  width: number,
  inkW = 7
) {
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.strokeStyle = INK;
  g.lineWidth = width + inkW * 2;
  g.stroke();

  g.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

function drawSweatDrop(g: CanvasRenderingContext2D, x: number, y: number, r = 10, ang = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.beginPath();
  g.moveTo(0, -r * 1.5);
  g.quadraticCurveTo(r * 1.1, 0, 0, r * 1.1);
  g.quadraticCurveTo(-r * 1.1, 0, 0, -r * 1.5);
  g.closePath();
  g.fillStyle = "#38bdf8";
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = INK;
  g.stroke();
  g.restore();
}

function drawBeanHead(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  skin = SKIN
) {
  const gr = g.createRadialGradient(cx - rx * 0.28, cy - ry * 0.25, rx * 0.15, cx, cy, ry * 1.15);
  gr.addColorStop(0, skin);
  gr.addColorStop(0.75, skin);
  gr.addColorStop(1, SKIN_SHADE);

  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = INK;
  g.stroke();
}

/** 1. Two straining Tamil guys pushing the crooked rusty iron gate */
export function drawGatePusher(g: CanvasRenderingContext2D, w: number, h: number, phase: number, variant: 0 | 1) {
  const push = Math.sin(phase) * 9;
  const shirt = variant === 0 ? "#facc15" : "#22c55e";
  const pants = variant === 0 ? "#1d4ed8" : "#334155";
  const hair = "#18181b";

  // Ground anchor at y = h - 25
  const gy = h - 25;
  const hipX = w * 0.34 + push * 0.5;
  const hipY = gy - 170;
  const shX = w * 0.53 + push;
  const shY = gy - 320;

  // Back leg & Front braced leg
  drawLimb(g, [[hipX - 10, hipY], [hipX - 70, gy - 85], [hipX - 115, gy - 14]], pants, 26);
  drawLimb(g, [[hipX + 12, hipY], [hipX + 65, gy - 75], [hipX + 42, gy - 12]], pants, 26);

  // Shoes/chappals
  for (const fx of [hipX - 115, hipX + 42]) {
    g.beginPath();
    g.ellipse(fx + 14, gy - 10, 26, 12, 0, 0, Math.PI * 2);
    g.fillStyle = "#57534e";
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.stroke();
  }

  // Torso (leaning hard!)
  drawLimb(g, [[hipX, hipY], [shX, shY]], shirt, 76, 8);

  // Back arm + Front arm pushing forward right
  const handX = w * 0.84 + push * 0.4;
  drawLimb(g, [[shX - 10, shY + 12], [shX + 55, shY + 28], [handX - 12, shY + 16]], SKIN, 18);
  drawLimb(g, [[shX + 10, shY + 26], [shX + 75, shY + 50], [handX, shY + 46]], SKIN, 18);

  // Straining Head
  const hx = shX + 32;
  const hy = shY - 78;
  drawBeanHead(g, hx, hy, 62, 58, variant === 0 ? SKIN : "#e9b384");

  // Messy black hair
  g.beginPath();
  g.ellipse(hx - 6, hy - 44, 58, 22, -0.15, Math.PI, Math.PI * 2);
  g.fillStyle = hair;
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = INK;
  g.stroke();

  // Squeezed > < eyes
  g.lineCap = "round";
  g.lineWidth = 6;
  g.strokeStyle = INK;
  for (const [ex, dir] of [[hx + 4, 1], [hx + 34, -1]] as Array<[number, number]>) {
    g.beginPath();
    g.moveTo(ex - 10 * dir, hy - 18);
    g.lineTo(ex + 8 * dir, hy - 10);
    g.lineTo(ex - 10 * dir, hy - 2);
    g.stroke();
  }

  // Gritted teeth mouth
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(hx - 2, hy + 14, 42, 18, 7);
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
  for (let tx = 10; tx <= 30; tx += 10) {
    g.beginPath();
    g.moveTo(hx - 2 + tx, hy + 14);
    g.lineTo(hx - 2 + tx, hy + 32);
    g.lineWidth = 3;
    g.stroke();
  }

  // Flying sweat drops!
  const dropOff = (Math.abs(Math.sin(phase * 0.8)) * 24) | 0;
  drawSweatDrop(g, hx - 58 - dropOff * 0.4, hy - 40 - dropOff, 11, -0.5);
  drawSweatDrop(g, hx - 74 - dropOff * 0.6, hy - 5 - dropOff * 0.5, 9, -0.8);
}

/** 2. 1914 Bridge Operator happily turning manual capstan handwheel */
export function drawBridgeWorker(g: CanvasRenderingContext2D, w: number, h: number, phase: number, variant: number) {
  const shirt = variant % 2 === 0 ? "#fef3c7" : "#dbeafe";
  const dhoti = "#f8fafc";
  const gy = h - 25;
  const cx = w * 0.5;
  const bob = Math.sin(phase * 2) * 5;

  // Legs
  drawLimb(g, [[cx - 20, gy - 155], [cx - 26, gy - 14]], dhoti, 24);
  drawLimb(g, [[cx + 20, gy - 155], [cx + 26, gy - 14]], dhoti, 24);

  // Torso
  drawLimb(g, [[cx, gy - 150], [cx, gy - 290 + bob]], shirt, 70, 8);

  // Rotating crank arms!
  const ax = Math.cos(phase) * 42;
  const ay = Math.sin(phase) * 42;
  drawLimb(g, [[cx - 34, gy - 270 + bob], [cx - 48 + ax * 0.5, gy - 220 + ay * 0.5], [cx - 25 + ax, gy - 195 + ay]], SKIN, 16);
  drawLimb(g, [[cx + 34, gy - 270 + bob], [cx + 48 + ax * 0.5, gy - 220 - ay * 0.5], [cx + 25 + ax, gy - 195 - ay]], SKIN, 16);

  // Head + 1914 Turban/Cap
  const hy = gy - 365 + bob;
  drawBeanHead(g, cx, hy, 58, 54);
  g.beginPath();
  g.ellipse(cx, hy - 44, 58, 22, 0, Math.PI, Math.PI * 2);
  g.fillStyle = variant % 2 === 0 ? "#dc2626" : "#f59e0b";
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = INK;
  g.stroke();

  // Happy eyes + moustache + big smile!
  for (const ex of [cx - 18, cx + 18]) {
    g.beginPath();
    g.arc(ex, hy - 8, 9, Math.PI, Math.PI * 2);
    g.lineWidth = 5;
    g.strokeStyle = INK;
    g.stroke();
  }
  g.beginPath();
  g.arc(cx, hy + 12, 22, 0.15, Math.PI - 0.15);
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
}

/** 3. Park See-Saw Comedy Duo: Heavy Guy vs Skinny Flying Guy */
export function drawSeeSawGuy(g: CanvasRenderingContext2D, w: number, h: number, kind: "heavy" | "skinny", phase: number) {
  const gy = h - 30;
  const cx = w * 0.5;

  if (kind === "heavy") {
    // Jolly big-bellied heavy guy sitting firmly!
    const bounce = Math.sin(phase) * 4;
    drawLimb(g, [[cx - 35, gy - 75], [cx - 55, gy - 15]], "#334155", 32);
    drawLimb(g, [[cx + 35, gy - 75], [cx + 55, gy - 15]], "#334155", 32);

    // Huge round orange shirt belly
    g.beginPath();
    g.ellipse(cx, gy - 175 + bounce, 118, 108, 0, 0, Math.PI * 2);
    g.fillStyle = "#f97316";
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = INK;
    g.stroke();

    // Crossed confident arms
    drawLimb(g, [[cx - 95, gy - 200 + bounce], [cx, gy - 165 + bounce], [cx + 95, gy - 200 + bounce]], SKIN, 22);

    // Smug happy head + shades
    const hy = gy - 325 + bounce;
    drawBeanHead(g, cx, hy, 64, 58);
    g.fillStyle = "#18181b";
    g.fillRect(cx - 46, hy - 22, 38, 22);
    g.fillRect(cx + 8, hy - 22, 38, 22);
    g.fillRect(cx - 8, hy - 14, 16, 6);
    g.beginPath();
    g.arc(cx, hy + 12, 26, 0.2, Math.PI - 0.2);
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.stroke();
  } else {
    // Skinny guy launched high into the air with shocked O mouth & waving arms!
    const flail = Math.sin(phase * 1.4) * 28;
    drawLimb(g, [[cx - 12, gy - 135], [cx - 32, gy - 20]], "#1e293b", 16);
    drawLimb(g, [[cx + 12, gy - 135], [cx + 38, gy - 35]], "#1e293b", 16);
    drawLimb(g, [[cx, gy - 135], [cx, gy - 275]], "#38bdf8", 38, 7);

    // Arms flailing sky-high!
    drawLimb(g, [[cx - 18, gy - 265], [cx - 65, gy - 340 + flail]], SKIN, 14);
    drawLimb(g, [[cx + 18, gy - 265], [cx + 68, gy - 340 - flail]], SKIN, 14);

    // Shocked head
    const hy = gy - 338;
    drawBeanHead(g, cx, hy, 52, 50);
    // Hair spiked up from air rush!
    g.beginPath();
    g.moveTo(cx - 35, hy - 42);
    g.lineTo(cx - 18, hy - 80);
    g.lineTo(cx, hy - 55);
    g.lineTo(cx + 22, hy - 84);
    g.lineTo(cx + 36, hy - 40);
    g.closePath();
    g.fillStyle = "#18181b";
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.stroke();

    // Big shock eyes & O mouth
    for (const ex of [cx - 18, cx + 18]) {
      g.beginPath();
      g.arc(ex, hy - 8, 12, 0, Math.PI * 2);
      g.fillStyle = "#ffffff";
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = INK;
      g.stroke();
      g.beginPath();
      g.arc(ex, hy - 8, 4, 0, Math.PI * 2);
      g.fillStyle = INK;
      g.fill();
    }
    g.beginPath();
    g.ellipse(cx, hy + 20, 14, 18, 0, 0, Math.PI * 2);
    g.fillStyle = "#7f1d1d";
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = INK;
    g.stroke();
  }
}

/** 4. Cute Smiling Tamil Grandpa (தாத்தா) happily sitting in the Rocking Chair */
export function drawGrandpa(g: CanvasRenderingContext2D, w: number, h: number, phase: number) {
  const gy = h - 30;
  const cx = w * 0.48;

  // Sitting legs in white veshti/dhoti + sandals
  drawLimb(g, [[cx - 15, gy - 125], [cx + 65, gy - 115], [cx + 72, gy - 25]], "#f8fafc", 34, 7);
  // Torso in cream shirt + maroon shawl stripe
  drawLimb(g, [[cx - 18, gy - 120], [cx - 26, gy - 270]], "#fef3c7", 68, 8);
  drawLimb(g, [[cx - 42, gy - 280], [cx + 8, gy - 170]], "#b91c1c", 16, 4);

  // Relaxed arm resting / waving happily
  const wave = Math.sin(phase) * 14;
  drawLimb(g, [[cx - 14, gy - 250], [cx + 42, gy - 220], [cx + 76, gy - 255 + wave]], SKIN, 16);

  // Grandpa Head (white hair, round glasses, white handlebar moustache!)
  const hx = cx - 22;
  const hy = gy - 345;
  drawBeanHead(g, hx, hy, 58, 56, "#e8ba90");

  // White tuft hair on top & sides
  for (const [tx, ty, r] of [[hx - 48, hy - 22, 18], [hx + 44, hy - 22, 18], [hx, hy - 55, 22]]) {
    g.beginPath();
    g.arc(tx, ty, r, 0, Math.PI * 2);
    g.fillStyle = "#f8fafc";
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.stroke();
  }

  // Round spectacles + happy curved eyes
  for (const ex of [hx - 14, hx + 22]) {
    g.beginPath();
    g.arc(ex, hy - 6, 15, 0, Math.PI * 2);
    g.fillStyle = "rgba(224,242,254,0.65)";
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = INK;
    g.stroke();
    g.beginPath();
    g.arc(ex, hy - 4, 7, Math.PI, Math.PI * 2);
    g.lineWidth = 4;
    g.stroke();
  }
  g.beginPath();
  g.moveTo(hx + 1, hy - 6);
  g.lineTo(hx + 7, hy - 6);
  g.lineWidth = 4;
  g.stroke();

  // Fluffy white handlebar moustache + cheerful grin
  g.beginPath();
  g.moveTo(hx + 4, hy + 14);
  g.quadraticCurveTo(hx - 24, hy + 8, hx - 34, hy + 24);
  g.quadraticCurveTo(hx - 10, hy + 28, hx + 4, hy + 18);
  g.quadraticCurveTo(hx + 24, hy + 28, hx + 40, hy + 22);
  g.quadraticCurveTo(hx + 28, hy + 8, hx + 4, hy + 14);
  g.fillStyle = "#ffffff";
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = INK;
  g.stroke();

  g.beginPath();
  g.arc(hx + 4, hy + 26, 16, 0.2, Math.PI - 0.2);
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
}

/** 5. Lazy Living Room Couch Hero stretching absurdly long bare leg & wiggling toes toward TV remote! */
export function drawCouchHero(g: CanvasRenderingContext2D, w: number, h: number, stretch: number, phase: number) {
  // Wide canvas (640 x 512): head slumped left, super-long leg & bare toes stretching right!
  const hipX = w * 0.34;
  const hipY = h * 0.68;
  const shX = w * 0.19;
  const shY = h * 0.56;

  // One bent lazy leg resting down
  drawLimb(g, [[hipX, hipY], [hipX - 18, hipY + 78], [hipX - 28, hipY + 125]], "#1d4ed8", 24);

  // Ridiculously stretched right leg + bare foot + wiggling toes!
  const reachX = w * (0.68 + stretch * 0.23);
  const footY = hipY - 26 + Math.sin(phase * 0.9) * 5;
  drawLimb(g, [[hipX, hipY], [w * 0.52, hipY - 12], [reachX - 24, footY]], "#1d4ed8", 24);

  // Bare foot + 5 wiggling toes!
  g.beginPath();
  g.ellipse(reachX, footY, 26, 15, -0.15, 0, Math.PI * 2);
  g.fillStyle = SKIN;
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();
  for (let i = 0; i < 4; i++) {
    const wig = Math.sin(phase * 2.4 + i * 1.1) * 5;
    g.beginPath();
    g.arc(reachX + 24 + (i === 0 ? 5 : 0), footY - 12 + i * 8 + wig, i === 0 ? 7 : 5, 0, Math.PI * 2);
    g.fillStyle = SKIN;
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
  }

  // Torso slumped sideways in bright teal tee
  drawLimb(g, [[hipX, hipY], [shX, shY]], "#0d9488", 68, 8);

  // Hand holding popcorn bowl lazily on belly
  drawLimb(g, [[shX + 12, shY + 18], [hipX - 35, hipY - 45]], SKIN, 16);
  g.beginPath();
  g.arc(hipX - 36, hipY - 62, 24, 0, Math.PI);
  g.fillStyle = "#ef4444";
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();

  // Head tilted focusing intensely on toes/remote!
  const hx = shX - 18;
  const hy = shY - 58;
  drawBeanHead(g, hx, hy, 56, 52);

  // Messy hair
  g.beginPath();
  g.ellipse(hx - 10, hy - 42, 52, 20, -0.3, Math.PI, Math.PI * 2);
  g.fillStyle = "#18181b";
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();

  // Laser-focused squinted eyes looking right at toes!
  for (const ex of [hx + 4, hx + 30]) {
    g.beginPath();
    g.ellipse(ex, hy - 6, 11, 7, 0, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    g.beginPath();
    g.arc(ex + 5, hy - 6, 4, 0, Math.PI * 2);
    g.fillStyle = INK;
    g.fill();
  }

  // Tongue poking out in intense effort + sweat drop!
  g.beginPath();
  g.moveTo(hx + 2, hy + 18);
  g.lineTo(hx + 34, hy + 18);
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
  g.beginPath();
  g.ellipse(hx + 24, hy + 26, 9, 11, 0.2, 0, Math.PI);
  g.fillStyle = "#fb7185";
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = INK;
  g.stroke();

  drawSweatDrop(g, hx - 42, hy - 34, 10, -0.4);
}
