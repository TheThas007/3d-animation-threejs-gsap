// Expressive Canvas2D-on-3D Cartoon Comedy Cast for the Airplane Door Short:
// - Weird panicked passenger yanking the exit door handle
// - Giant Green Cartoon Hulk straining & turning purple-red pulling with every muscle
// - Miserable economy traveler in 12A getting his seat kicked by obnoxious passenger in 13A!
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

function drawSweatDrop(g: CanvasRenderingContext2D, x: number, y: number, r = 11, ang = 0) {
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

function drawBeanHead(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, base = SKIN, shade = SKIN_SHADE) {
  const gr = g.createRadialGradient(cx - rx * 0.28, cy - ry * 0.25, rx * 0.15, cx, cy, ry * 1.15);
  gr.addColorStop(0, base);
  gr.addColorStop(0.76, base);
  gr.addColorStop(1, shade);
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = INK;
  g.stroke();
}

/** 1. Panicked passenger yanking the airplane exit handle (leans BACKWARD left pulling handle at right!) */
export function drawDoorYanker(g: CanvasRenderingContext2D, w: number, h: number, phase: number) {
  const tug = Math.sin(phase) * 14;
  const gy = h - 25;
  const hipX = w * 0.36 - tug * 0.5;
  const hipY = gy - 170;
  const shX = w * 0.26 - tug;
  const shY = gy - 315;

  drawLimb(g, [[hipX - 10, hipY], [hipX - 45, gy - 85], [hipX - 65, gy - 14]], "#334155", 26);
  drawLimb(g, [[hipX + 18, hipY], [hipX + 85, gy - 80], [hipX + 95, gy - 14]], "#334155", 26);
  drawLimb(g, [[hipX, hipY], [shX, shY]], "#f97316", 74, 8);

  // Arms pulling hard LEFT from right handle
  const handX = w * 0.84;
  drawLimb(g, [[shX + 10, shY + 14], [w * 0.56, shY + 26], [handX, shY + 12]], SKIN, 18);
  drawLimb(g, [[shX + 18, shY + 32], [w * 0.58, shY + 48], [handX, shY + 34]], SKIN, 18);

  const hx = shX - 8;
  const hy = shY - 76;
  drawBeanHead(g, hx, hy, 58, 54);

  // Wild spiked hair
  g.beginPath();
  g.moveTo(hx - 48, hy - 34);
  g.lineTo(hx - 30, hy - 74);
  g.lineTo(hx - 5, hy - 48);
  g.lineTo(hx + 22, hy - 78);
  g.lineTo(hx + 48, hy - 34);
  g.closePath();
  g.fillStyle = "#18181b";
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();

  // Wide crazy eyes & gritted mouth
  for (const ex of [hx + 6, hx + 32]) {
    g.beginPath();
    g.arc(ex, hy - 10, 12, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    g.beginPath();
    g.arc(ex + 3, hy - 10, 4, 0, Math.PI * 2);
    g.fillStyle = INK;
    g.fill();
  }
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(hx - 2, hy + 12, 38, 18, 6);
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
  drawSweatDrop(g, hx - 54, hy - 28, 11, -0.5);
}

/** 2. Giant Muscular Green Cartoon Hulk pulling the airplane door with every muscle! */
export function drawHulkPuller(g: CanvasRenderingContext2D, w: number, h: number, phase: number) {
  const tug = Math.sin(phase) * 12;
  const gy = h - 20;
  const hipX = w * 0.36 - tug * 0.4;
  const hipY = gy - 175;
  const shX = w * 0.24 - tug * 0.8;
  const shY = gy - 345;

  // Massive green legs + unmistakable ripped purple Hulk shorts!
  drawLimb(g, [[hipX - 24, hipY + 12], [hipX - 65, gy - 85], [hipX - 88, gy - 18]], "#16a34a", 44, 8);
  drawLimb(g, [[hipX + 24, hipY + 12], [hipX + 95, gy - 78], [hipX + 108, gy - 18]], "#16a34a", 44, 8);

  // Huge muscular chest & shoulders
  drawLimb(g, [[hipX, hipY - 22], [shX, shY]], "#22c55e", 132, 9);

  // Ripped purple shorts drawn cleanly ON TOP of waist/hips!
  g.fillStyle = "#7e22ce";
  g.strokeStyle = INK;
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(hipX - 68, hipY - 40);
  g.lineTo(hipX + 64, hipY - 40);
  g.lineTo(hipX + 76, hipY + 26);
  g.lineTo(hipX + 12, hipY + 14);
  g.lineTo(hipX - 6, hipY + 34);
  g.lineTo(hipX - 72, hipY + 24);
  g.closePath();
  g.fill();
  g.stroke();

  // Giant bulging green biceps pulling handle at right!
  const handX = w * 0.85;
  drawLimb(g, [[shX + 16, shY + 10], [w * 0.56, shY - 12], [handX, shY + 12]], "#22c55e", 38, 8);
  drawLimb(g, [[shX + 28, shY + 42], [w * 0.58, shY + 58], [handX, shY + 38]], "#16a34a", 36, 8);

  // Huge roaring green head
  const hx = shX + 10;
  const hy = shY - 82;
  drawBeanHead(g, hx, hy, 68, 62, "#4ade80", "#15803d");

  // Thick messy black hair
  g.beginPath();
  g.ellipse(hx - 4, hy - 48, 64, 24, -0.1, Math.PI, Math.PI * 2);
  g.fillStyle = "#18181b";
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = INK;
  g.stroke();

  // Angry furrowed brows + squeezed eyes + giant roaring mouth
  g.beginPath();
  g.moveTo(hx - 12, hy - 28);
  g.lineTo(hx + 22, hy - 14);
  g.lineTo(hx + 52, hy - 28);
  g.lineWidth = 9;
  g.strokeStyle = INK;
  g.stroke();

  for (const ex of [hx + 6, hx + 38]) {
    g.beginPath();
    g.ellipse(ex, hy - 6, 10, 7, 0, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    g.beginPath();
    g.arc(ex + 2, hy - 6, 3.5, 0, Math.PI * 2);
    g.fillStyle = INK;
    g.fill();
  }

  g.fillStyle = "#7f1d1d";
  g.beginPath();
  g.roundRect(hx - 4, hy + 14, 52, 26, 8);
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = "#ffffff";
  g.fillRect(hx + 2, hy + 16, 40, 8);
  drawSweatDrop(g, hx - 66, hy - 34, 13, -0.6);
  drawSweatDrop(g, hx - 74, hy + 2, 10, -0.9);
}

/** 3. Miserable Passenger in 12A vs Obnoxious Seat-Kicker behind him in 13A! */
export function drawSeatKickerDuo(g: CanvasRenderingContext2D, w: number, h: number, kickT: number) {
  // Wide canvas (640 x 512): Right seat = victim bouncing forward in 12A; Left seat = kicker in 13A kicking!
  const vib = Math.sin(kickT * Math.PI * 2) * 10;
  const gy = h - 45;

  // --- Left Guy (Row 13A Kicker, grinning smugly while kicking seat!) ---
  const kx = w * 0.22;
  const ky = gy - 115;
  drawLimb(g, [[kx, ky], [kx - 14, ky - 115]], "#ef4444", 56, 7);
  // One leg resting, one leg KICKING right!
  drawLimb(g, [[kx + 12, ky], [kx + 18, gy - 12]], "#1e293b", 22);
  const footX = kx + 108 + kickT * 75;
  drawLimb(g, [[kx + 18, ky - 8], [kx + 72, ky - 18], [footX, ky - 8]], "#1e293b", 24);
  // Sneaker
  g.beginPath();
  g.ellipse(footX + 12, ky - 8, 22, 14, -0.2, 0, Math.PI * 2);
  g.fillStyle = "#facc15";
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();

  const khx = kx - 10;
  const khy = ky - 175;
  drawBeanHead(g, khx, khy, 46, 44);
  g.beginPath();
  g.arc(khx + 14, khy - 6, 8, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
  g.beginPath();
  g.arc(khx + 12, khy + 10, 18, 0.1, Math.PI - 0.1);
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();

  // --- Impact Starburst when shoe hits seat back! ---
  if (kickT > 0.55) {
    const sx = w * 0.49;
    const sy = ky - 8;
    g.fillStyle = "#fde047";
    g.strokeStyle = "#dc2626";
    g.lineWidth = 5;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 34 : 16;
      const a = (i * Math.PI) / 5;
      const px = sx + Math.cos(a) * r;
      const py = sy + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }

  // --- Right Guy (Row 12A Victim shaking wildly!) ---
  const vx = w * 0.72 + Math.abs(vib);
  const vy = gy - 115 - Math.abs(vib) * 0.4;
  drawLimb(g, [[vx + 10, vy], [vx + 18, gy - 12]], "#334155", 22);
  drawLimb(g, [[vx, vy], [vx + 8, vy - 115]], "#0ea5e9", 58, 7);
  drawLimb(g, [[vx + 6, vy - 95], [vx + 56, vy - 55]], SKIN, 16);

  const vhx = vx + 16;
  const vhy = vy - 175;
  drawBeanHead(g, vhx, vhy, 48, 46);
  // Stressed zigzag mouth & spiral/wide eyes
  for (const ex of [vhx + 4, vhx + 26]) {
    g.beginPath();
    g.arc(ex, vhy - 6, 10, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    g.beginPath();
    g.arc(ex, vhy - 6, 3.5, 0, Math.PI * 2);
    g.fillStyle = INK;
    g.fill();
  }
  g.beginPath();
  g.moveTo(vhx - 6, vhy + 16);
  g.lineTo(vhx + 4, vhy + 10);
  g.lineTo(vhx + 14, vhy + 18);
  g.lineTo(vhx + 26, vhy + 10);
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
  drawSweatDrop(g, vhx - 38, vhy - 26, 9, -0.5);
}
