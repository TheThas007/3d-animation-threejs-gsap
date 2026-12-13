// Procedural CanvasTextures for Iranaimadu Tank (Kilinochchi, 1902):
// compacted earth soil, impermeable terracotta clay core, granite riprap stone, weathered concrete, paddy soil/grass
import * as THREE from "three";

function makeTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, rx = 1, ry = 1): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

export function earthSoilTex(): THREE.CanvasTexture {
  return makeTex(256, 256, (ctx) => {
    ctx.fillStyle = "#9c6b3f";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? "rgba(68,40,18,0.18)" : "rgba(196,154,108,0.14)";
      ctx.fillRect(0, y, 256, 6);
    }
    for (let i = 0; i < 650; i++) {
      const x = (i * 53) % 256;
      const y = (i * 97) % 256;
      ctx.fillStyle = i % 3 === 0 ? "rgba(62,38,19,0.35)" : "rgba(218,184,142,0.28)";
      ctx.fillRect(x, y, 4 + (i % 5), 3 + (i % 4));
    }
  }, 3, 2);
}

export function clayCoreTex(): THREE.CanvasTexture {
  return makeTex(256, 256, (ctx) => {
    ctx.fillStyle = "#8c3b28";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 12) {
      ctx.fillStyle = y % 24 === 0 ? "rgba(58,20,12,0.22)" : "rgba(194,95,68,0.18)";
      ctx.fillRect(0, y, 256, 5);
    }
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = "rgba(255,214,196,0.12)";
      ctx.fillRect((i * 71) % 256, (i * 43) % 256, 6, 3);
    }
  }, 2, 3);
}

export function graniteRiprapTex(): THREE.CanvasTexture {
  return makeTex(256, 256, (ctx) => {
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 8; col++) {
        const x = col * 32 + (r % 2) * 14;
        const y = r * 32;
        const shade = 95 + ((r * 17 + col * 31) % 65);
        ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
        ctx.beginPath();
        ctx.roundRect(x - 2, y + 2, 28, 26, 6);
        ctx.fill();
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
  }, 3, 2);
}

export function concreteDamTex(): THREE.CanvasTexture {
  return makeTex(256, 256, (ctx) => {
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(71,85,105,0.28)";
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    for (let i = 0; i < 480; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(100,116,139,0.18)" : "rgba(255,255,255,0.18)";
      ctx.fillRect((i * 47) % 256, (i * 83) % 256, 4, 4);
    }
  }, 2, 2);
}

export function paddyGrassTex(): THREE.CanvasTexture {
  return makeTex(256, 256, (ctx) => {
    ctx.fillStyle = "#5aa443";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 520; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#4c8f37" : "#6bb852";
      ctx.fillRect((i * 37) % 256, (i * 61) % 256, 12, 12);
    }
  }, 16, 16);
}
