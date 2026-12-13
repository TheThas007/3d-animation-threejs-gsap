// Procedural Canvas2D PBR textures for the 3D Elevator Safety Cutaway studio.
// All textures are deterministic and cached so frame rendering stays fast and consistent.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function makeTex(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
  srgb = true
): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Sunlit Indian apartment concrete + brick facade with architectural recessed windows */
export function buildingFacadeTex(): THREE.CanvasTexture {
  return makeTex("elev_facade", 512, 1024, (g, w, h) => {
    // Warm sunlit cream-sandstone stucco plaster
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#d8c3a5");
    grad.addColorStop(0.5, "#e7d7be");
    grad.addColorStop(1, "#cfb795");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // Subtle concrete plaster speckle
    for (let i = 0; i < 2400; i++) {
      const x = hash(i * 3.1) * w;
      const y = hash(i * 7.3) * h;
      g.fillStyle = i % 2 ? "rgba(95,72,50,0.06)" : "rgba(255,250,240,0.08)";
      g.fillRect(x, y, 3, 3);
    }

    // 4 stories per texture repeat
    const rows = 4;
    const rowH = h / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = r * rowH;
      // Floor slab cornice band (terracotta accent)
      g.fillStyle = "#b56947";
      g.fillRect(0, y0, w, 16);
      g.fillStyle = "#7a442c";
      g.fillRect(0, y0 + 16, w, 4);

      // 3 wide windows per floor
      for (let c = 0; c < 3; c++) {
        const wx = 34 + c * 158;
        const wy = y0 + 48;
        const ww = 118;
        const wh = 132;
        // Shadow recess
        g.fillStyle = "#483a30";
        g.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
        // Reflective sky-tinted window glass
        const wg = g.createLinearGradient(wx, wy, wx + ww, wy + wh);
        wg.addColorStop(0, "#2f4e6b");
        wg.addColorStop(0.45, "#4c7ba3");
        wg.addColorStop(1, "#1e3247");
        g.fillStyle = wg;
        g.fillRect(wx, wy, ww, wh);
        // Mullions
        g.fillStyle = "#e8dfd2";
        g.fillRect(wx + ww / 2 - 3, wy, 6, wh);
        g.fillRect(wx, wy + wh * 0.52, ww, 5);
        // Sunlit windowsill
        g.fillStyle = "#f2e7d5";
        g.fillRect(wx - 10, wy + wh + 2, ww + 20, 10);
      }
    }
  }, 1, 5);
}

/** Concrete elevator shaft interior wall with crisp floor numbers 1..20 & construction bands */
export function shaftBackWallTex(): THREE.CanvasTexture {
  return makeTex("elev_shaft_wall", 512, 2048, (g, w, h) => {
    g.fillStyle = "#5c6470";
    g.fillRect(0, 0, w, h);

    // Subtle concrete grain & vertical formwork seams
    for (let i = 0; i < 4000; i++) {
      const x = hash(i * 1.7) * w;
      const y = hash(i * 5.9) * h;
      g.fillStyle = i % 2 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
      g.fillRect(x, y, 4, 4);
    }
    g.strokeStyle = "rgba(30,36,44,0.35)";
    g.lineWidth = 3;
    for (let x = 64; x < w; x += 128) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }

    // Draw 20 clearly readable floor bands from bottom (1F) to top (20F)
    const floors = 20;
    const bandH = h / floors;
    for (let fl = 1; fl <= floors; fl++) {
      // Canvas y=0 is top (20F), y=h is bottom (1F)
      const yTop = h - fl * bandH;
      // Horizontal floor slab shadow & steel sill strip
      g.fillStyle = "#363d47";
      g.fillRect(0, yTop + bandH - 12, w, 12);
      g.fillStyle = "#8a94a3";
      g.fillRect(0, yTop + bandH - 14, w, 3);

      // Subtle painted floor badge on the concrete shaft wall
      g.fillStyle = "rgba(18, 24, 34, 0.55)";
      g.fillRect(w - 118, yTop + 18, 92, 46);
      g.strokeStyle = "#f59e0b";
      g.lineWidth = 2;
      g.strokeRect(w - 118, yTop + 18, 92, 46);

      g.fillStyle = "#fde68a";
      g.font = "bold 28px 'Nirmala UI', sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(`${fl}F`, w - 72, yTop + 42);
    }
  }, 1, 1);
}

/** Brushed stainless steel texture for cabin frame, cylinders, rails */
export function brushedSteelTex(): THREE.CanvasTexture {
  return makeTex("elev_steel", 256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#adb8c4");
    grad.addColorStop(0.5, "#cfd8e3");
    grad.addColorStop(1, "#9aa6b5");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const a = 0.04 + hash(y * 13.7) * 0.08;
      g.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(25,35,45,${a})`;
      g.fillRect(0, y, w, 1);
    }
  }, 2, 2);
}

/** Braided diagonal steel wire-rope texture */
export function wireRopeTex(): THREE.CanvasTexture {
  return makeTex("elev_rope", 128, 256, (g, w, h) => {
    g.fillStyle = "#48525e";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b8c4d1";
    g.lineWidth = 10;
    for (let y = -h; y < h * 2; y += 26) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y + 72);
      g.stroke();
    }
    g.strokeStyle = "#1f2730";
    g.lineWidth = 4;
    for (let y = -h; y < h * 2; y += 26) {
      g.beginPath();
      g.moveTo(0, y + 11);
      g.lineTo(w, y + 83);
      g.stroke();
    }
  }, 1, 24);
}

/** Yellow & black industrial safety hazard stripes for elevator pit */
export function hazardStripeTex(): THREE.CanvasTexture {
  return makeTex("elev_hazard", 256, 256, (g, w, h) => {
    g.fillStyle = "#f59e0b";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#18181b";
    for (let x = -h; x < w + h; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 30, 0);
      g.lineTo(x + 30 - h, h);
      g.lineTo(x - h, h);
      g.closePath();
      g.fill();
    }
  }, 4, 1);
}

/** Warm red-brown Indian soil / paved courtyard ground (matches reference videos) */
export function courtyardGroundTex(): THREE.CanvasTexture {
  return makeTex("elev_ground", 512, 512, (g, w, h) => {
    g.fillStyle = "#7c4734";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const x = hash(i * 4.3) * w;
      const y = hash(i * 9.1) * h;
      const s = 2 + hash(i * 2.1) * 5;
      g.fillStyle = i % 3 === 0 ? "rgba(180,115,82,0.22)" : "rgba(50,24,14,0.18)";
      g.fillRect(x, y, s, s);
    }
    // Paved approach road strips
    g.fillStyle = "rgba(45,48,54,0.35)";
    g.fillRect(0, 210, w, 120);
  }, 8, 8);
}

/** Crisp glowing digital floor indicator ("20") above elevator door */
export function floorDisplayTex(): THREE.CanvasTexture {
  return makeTex("elev_display", 256, 96, (g, w, h) => {
    g.fillStyle = "#0b111a";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#334155";
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = "#22c55e";
    g.font = "bold 54px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("20 ▲", w / 2, h / 2 + 2);
  });
}
