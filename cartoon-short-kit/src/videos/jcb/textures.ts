// Procedural Canvas2D PBR textures for the 3D JCB Hydraulic Arm Cutaway Short:
// - Industrial JCB Yellow paint with black-yellow hazard stripes & "JCB" badge
// - Craggy 10-ton granite boulder texture
// - Sunlit Indian red-ochre construction site earth & brushed hydraulic chrome steel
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

/** Signature Industrial Yellow JCB Side Body Panel Texture with Bold Badge & Hazard Stripes */
export function jcbBodyTex(): THREE.CanvasTexture {
  return makeTex("jcb_body", 512, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#fbbf24");
    grad.addColorStop(0.55, "#f59e0b");
    grad.addColorStop(1, "#d97706");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // Industrial dark vent louver slats on left
    g.fillStyle = "#18181b";
    for (let i = 0; i < 6; i++) {
      g.fillRect(28, 36 + i * 24, 110, 12);
    }

    // Bold black-bordered yellow industrial badge ("JCB 3DX")
    g.fillStyle = "#111827";
    g.fillRect(175, 48, 220, 96);
    g.strokeStyle = "#fde047";
    g.lineWidth = 5;
    g.strokeRect(181, 54, 208, 84);
    g.fillStyle = "#facc15";
    g.font = "900 66px 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("JCB", 285, 98);

    // Bottom hazard warning stripe band
    g.fillStyle = "#18181b";
    g.fillRect(0, h - 38, w, 38);
    g.fillStyle = "#facc15";
    for (let x = -40; x < w + 40; x += 48) {
      g.beginPath();
      g.moveTo(x, h - 38);
      g.lineTo(x + 22, h - 38);
      g.lineTo(x + 6, h);
      g.lineTo(x - 16, h);
      g.closePath();
      g.fill();
    }
  });
}

/** Craggy Granite 10-Ton Rock Boulder Texture */
export function graniteRockTex(): THREE.CanvasTexture {
  return makeTex("jcb_rock", 512, 512, (g, w, h) => {
    g.fillStyle = "#6b7280";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      const x = hash(i * 2.7) * w;
      const y = hash(i * 6.3) * h;
      const r = 2 + hash(i * 1.9) * 9;
      g.fillStyle = i % 3 === 0 ? "rgba(229,231,235,0.22)" : i % 3 === 1 ? "rgba(31,41,55,0.28)" : "rgba(120,113,108,0.24)";
      g.fillRect(x, y, r, r * 0.8);
    }
    // Crisp dark geological crack lines
    g.strokeStyle = "rgba(17,24,39,0.55)";
    g.lineWidth = 3;
    for (let c = 0; c < 12; c++) {
      let cx = hash(c * 13) * w;
      let cy = hash(c * 29) * h;
      g.beginPath();
      g.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (hash(c * 7 + s * 3) - 0.5) * 95;
        cy += (hash(c * 11 + s * 5) - 0.5) * 95;
        g.lineTo(cx, cy);
      }
      g.stroke();
    }
  });
}

/** Sunlit Indian Red-Ochre Construction Site Earth */
export function constructionEarthTex(): THREE.CanvasTexture {
  return makeTex("jcb_earth", 512, 512, (g, w, h) => {
    g.fillStyle = "#925438";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const x = hash(i * 3.9) * w;
      const y = hash(i * 8.1) * h;
      const s = 2 + hash(i * 4.7) * 7;
      g.fillStyle = i % 3 === 0 ? "rgba(217,145,100,0.22)" : "rgba(67,32,16,0.22)";
      g.fillRect(x, y, s, s);
    }
    // Subtle caterpillar track marks across soil
    g.fillStyle = "rgba(45,22,12,0.26)";
    for (let x = 0; x < w; x += 28) {
      g.fillRect(x, 180, 12, 52);
      g.fillRect(x, 290, 12, 52);
    }
  }, 10, 10);
}

/** Brushed Machined Hydraulic Steel Texture */
export function brushedSteelTex(): THREE.CanvasTexture {
  return makeTex("jcb_steel", 256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#b4c0ce");
    grad.addColorStop(0.5, "#dce4ee");
    grad.addColorStop(1, "#94a3b8");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.07)";
      g.fillRect(0, y, w, 1);
    }
  }, 2, 2);
}

/** Heavy Steel Caterpillar Track Treads */
export function trackTreadTex(): THREE.CanvasTexture {
  return makeTex("jcb_tread", 256, 128, (g, w, h) => {
    g.fillStyle = "#1f2937";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#374151";
    for (let x = 0; x < w; x += 24) {
      g.fillRect(x, 0, 14, h);
    }
    g.fillStyle = "#111827";
    for (let x = 14; x < w; x += 24) {
      g.fillRect(x, 0, 10, h);
    }
  }, 4, 1);
}
