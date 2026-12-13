// Procedural Canvas2D PBR textures for the Pamban Sea Bridge 3D Comedy & Engineering Short:
// - Turquoise Palk Strait ocean surface ripples
// - 1914 Heritage Crimson riveted bridge truss steel
// - Coral-limestone weathered sea piers
// - Rusty corroded home iron gate
// - Ribbed concrete & cast-iron 300T counterweight block
// - Blue Indian Railways passenger coach livery
// - Warm Tamil home plaster wall, park lawn, and living room rug
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function makeTex(
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  repX = 1,
  repY = 1
): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Turquoise Palk Strait Ocean Surface Texture */
export function oceanWaterTex(): THREE.CanvasTexture {
  return makeTex("pamban_ocean", 512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#0284c7");
    gr.addColorStop(0.5, "#0891b2");
    gr.addColorStop(1, "#0369a1");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    for (let i = 0; i < 160; i++) {
      const x = hash(i * 3.1) * w;
      const y = hash(i * 7.7) * h;
      const rw = 26 + hash(i * 1.3) * 56;
      const rh = 5 + hash(i * 2.1) * 5;
      g.fillStyle = i % 3 === 0 ? "rgba(186,230,253,0.28)" : "rgba(14,116,144,0.32)";
      for (const ox of [-w, 0, w]) {
        g.beginPath();
        g.ellipse(x + ox, y, rw, rh, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }, 8, 8);
}

/** Heritage 1914 Crimson Painted Riveted Bridge Steel Texture */
export function crimsonTrussTex(): THREE.CanvasTexture {
  return makeTex("pamban_truss", 256, 256, (g, w, h) => {
    g.fillStyle = "#b91c1c";
    g.fillRect(0, 0, w, h);
    // Painted steel plate seams
    g.strokeStyle = "rgba(69,10,10,0.45)";
    g.lineWidth = 3;
    for (let y = 0; y < h; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    // Rivet rows
    for (let y = 12; y < h; y += 64) {
      for (let x = 14; x < w; x += 28) {
        g.fillStyle = "rgba(254,202,202,0.35)";
        g.beginPath();
        g.arc(x, y, 3, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "rgba(69,10,10,0.5)";
        g.beginPath();
        g.arc(x + 1, y + 1, 2.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Subtle sea salt weathering streaks
    for (let i = 0; i < 320; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(127,29,29,0.18)" : "rgba(248,113,113,0.12)";
      g.fillRect(hash(i * 5) * w, hash(i * 9) * h, 6, 12);
    }
  }, 2, 2);
}

/** Weathered Coral-Stone Pamban Sea Pier Masonry */
export function seaPierMasonryTex(): THREE.CanvasTexture {
  return makeTex("pamban_pier", 256, 256, (g, w, h) => {
    g.fillStyle = "#948979";
    g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) {
      const y = r * 32;
      const off = (r % 2) * 32;
      for (let c = -1; c < 5; c++) {
        const x = c * 64 + off;
        const v = 132 + Math.floor(hash(r * 13 + c * 29) * 36);
        g.fillStyle = `rgb(${v},${v - 8},${v - 20})`;
        g.fillRect(x + 2, y + 2, 60, 28);
        g.strokeStyle = "#4b433a";
        g.lineWidth = 2.5;
        g.strokeRect(x + 1, y + 1, 62, 30);
      }
    }
    // Barnacle/tide green tint near waterline
    const tide = g.createLinearGradient(0, h * 0.65, 0, h);
    tide.addColorStop(0, "rgba(21,128,61,0)");
    tide.addColorStop(1, "rgba(20,83,45,0.45)");
    g.fillStyle = tide;
    g.fillRect(0, h * 0.65, w, h * 0.35);
  }, 1, 2);
}

/** Rusty Corroded Iron Home Gate Texture */
export function rustyIronTex(): THREE.CanvasTexture {
  return makeTex("pamban_rust", 256, 256, (g, w, h) => {
    g.fillStyle = "#7c2d12";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const x = hash(i * 4.3) * w;
      const y = hash(i * 8.1) * h;
      const s = 3 + hash(i * 1.7) * 14;
      g.fillStyle = i % 3 === 0 ? "rgba(194,65,12,0.48)" : i % 3 === 1 ? "rgba(67,20,7,0.45)" : "rgba(234,88,12,0.32)";
      g.fillRect(x, y, s, s * 0.7);
    }
  }, 2, 2);
}

/** Heavy Concrete & Cast-Iron Counterweight Block Texture */
export function counterweightTex(): THREE.CanvasTexture {
  return makeTex("pamban_cw", 256, 256, (g, w, h) => {
    g.fillStyle = "#64748b";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#1e293b";
    g.lineWidth = 4;
    for (let y = 32; y < h; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    g.fillStyle = "#facc15";
    g.fillRect(28, 88, 200, 76);
    g.strokeStyle = "#0f172a";
    g.lineWidth = 4;
    g.strokeRect(28, 88, 200, 76);
    g.fillStyle = "#0f172a";
    g.font = "900 44px 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("300 TON", 128, 127);
  });
}

/** Indian Railways ICF Blue Sleeper Passenger Coach Side Texture */
export function indianCoachTex(): THREE.CanvasTexture {
  return makeTex("pamban_coach", 512, 128, (g, w, h) => {
    g.fillStyle = "#1d4ed8";
    g.fillRect(0, 0, w, h);
    // Iconic cream/yellow stripe
    g.fillStyle = "#fef08a";
    g.fillRect(0, 42, w, 14);
    g.fillRect(0, h - 18, w, 8);
    // Roof trim
    g.fillStyle = "#64748b";
    g.fillRect(0, 0, w, 14);
    // Passenger windows with bars
    for (let x = 28; x < w - 42; x += 48) {
      g.fillStyle = "#0f172a";
      g.fillRect(x, 28, 32, 34);
      g.fillStyle = "#7dd3fc";
      g.fillRect(x + 3, 31, 26, 28);
      g.fillStyle = "#e2e8f0";
      g.fillRect(x + 3, 42, 26, 3);
      g.fillRect(x + 3, 49, 26, 3);
    }
  });
}

/** Park Grass Lawn Texture */
export function parkGrassTex(): THREE.CanvasTexture {
  return makeTex("pamban_grass", 256, 256, (g, w, h) => {
    g.fillStyle = "#4ade80";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      g.fillStyle = i % 2 === 0 ? "#22c55e" : "#86efac";
      g.fillRect(hash(i * 3.7) * w, hash(i * 5.9) * h, 10, 10);
    }
  }, 8, 8);
}

/** Cozy Living Room Rug Texture */
export function livingRugTex(): THREE.CanvasTexture {
  return makeTex("pamban_rug", 256, 256, (g, w, h) => {
    g.fillStyle = "#fef3c7";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#d97706";
    g.lineWidth = 14;
    g.strokeRect(16, 16, w - 32, h - 32);
    g.strokeStyle = "#0f766e";
    g.lineWidth = 6;
    g.strokeRect(34, 34, w - 68, h - 68);
  });
}
