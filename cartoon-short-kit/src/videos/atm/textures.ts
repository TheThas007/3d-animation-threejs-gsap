// Procedural Canvas2D PBR textures for the 3D ATM Cash Dispenser Cutaway Short:
// - Stylized crisp Indian ₹500 banknote texture (olive stone-grey, unmistakable on mobile!)
// - Modern Indian Bank ATM Touchscreen UI, PIN Keypad, Card Reader, and Brushed Steel
// - Ribbed rubber roller tread & tiled bank ATM booth floor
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

/** Stylized crisp Indian ₹500 currency banknote (stone-olive-grey palette with bold ₹500 emblems) */
export function note500Tex(): THREE.CanvasTexture {
  return makeTex("atm_note_500", 512, 240, (g, w, h) => {
    // Classic stone-grey / soft olive-green Indian ₹500 palette
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#cfd4c0");
    bg.addColorStop(0.5, "#e2e6d5");
    bg.addColorStop(1, "#bcc4ad");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle guilloche security wave lines
    g.strokeStyle = "rgba(74, 93, 68, 0.22)";
    g.lineWidth = 2;
    for (let y = 24; y < h - 20; y += 16) {
      g.beginPath();
      for (let x = 16; x < w - 16; x += 8) {
        const wy = y + Math.sin(x * 0.045 + y * 0.1) * 5;
        if (x === 16) g.moveTo(x, wy);
        else g.lineTo(x, wy);
      }
      g.stroke();
    }

    // Metallic iridescent green security thread vertical band
    const thread = g.createLinearGradient(w * 0.56, 0, w * 0.58, h);
    thread.addColorStop(0, "#15803d");
    thread.addColorStop(0.5, "#4ade80");
    thread.addColorStop(1, "#166534");
    g.fillStyle = thread;
    g.fillRect(w * 0.56, 0, 10, h);

    // Ornate security border frame
    g.strokeStyle = "#3f4f38";
    g.lineWidth = 8;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.strokeStyle = "#6b7d60";
    g.lineWidth = 2;
    g.strokeRect(18, 18, w - 36, h - 36);

    // Center watermark medallion
    g.fillStyle = "rgba(255,255,255,0.45)";
    g.beginPath();
    g.arc(w * 0.34, h * 0.52, 62, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#4d5e45";
    g.lineWidth = 3;
    g.stroke();

    // Bold unmistakable ₹500 denomination typography
    g.fillStyle = "#1f2e1a";
    g.font = "900 72px 'Nirmala UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("₹500", w * 0.76, h * 0.54);

    // Corner denominations & stylized heritage emblem
    g.font = "900 32px 'Nirmala UI', sans-serif";
    g.textAlign = "left";
    g.fillText("₹500", 30, 46);
    g.textAlign = "right";
    g.fillText("500", w - 30, 46);

    g.fillStyle = "#36472f";
    g.font = "800 38px 'Nirmala UI', sans-serif";
    g.textAlign = "center";
    g.fillText("₹", w * 0.34, h * 0.52);

    // Side tactile bleed marks (signature ₹500 edge lines)
    g.fillStyle = "#263320";
    for (let i = 0; i < 5; i++) {
      g.fillRect(10, 82 + i * 16, 18, 6);
      g.fillRect(w - 28, 82 + i * 16, 18, 6);
    }
  });
}

/** Glowing Bank ATM Interactive Touchscreen UI */
export function atmScreenTex(): THREE.CanvasTexture {
  return makeTex("atm_screen", 512, 384, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0f2c59");
    bg.addColorStop(1, "#1e40af");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Header bar
    g.fillStyle = "#0b1e3d";
    g.fillRect(0, 0, w, 64);
    g.fillStyle = "#38bdf8";
    g.font = "900 30px 'Nirmala UI', sans-serif";
    g.textAlign = "left";
    g.fillText("SMART BANK ATM", 24, 42);
    g.fillStyle = "#4ade80";
    g.beginPath();
    g.arc(w - 34, 32, 10, 0, Math.PI * 2);
    g.fill();

    // Central withdrawal display
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.fillRect(42, 92, w - 84, 155);
    g.strokeStyle = "#60a5fa";
    g.lineWidth = 3;
    g.strokeRect(42, 92, w - 84, 155);

    g.fillStyle = "#e0f2fe";
    g.font = "700 26px 'Nirmala UI', sans-serif";
    g.textAlign = "center";
    g.fillText("CASH WITHDRAWAL", w / 2, 134);

    g.fillStyle = "#ffd54f";
    g.font = "900 68px 'Nirmala UI', sans-serif";
    g.fillText("₹1,000", w / 2, 206);

    // Footer status pill
    g.fillStyle = "#16a34a";
    g.fillRect(110, 278, w - 220, 56);
    g.fillStyle = "#ffffff";
    g.font = "800 24px 'Nirmala UI', sans-serif";
    g.fillText("DISPENSING ₹500 × 2", w / 2, 314);
  });
}

/** Stainless Steel ATM Keypad Grid */
export function atmKeypadTex(): THREE.CanvasTexture {
  return makeTex("atm_keypad", 256, 256, (g, w, h) => {
    g.fillStyle = "#334155";
    g.fillRect(0, 0, w, h);
    const keys = [
      ["1", "2", "3", "X"],
      ["4", "5", "6", "<"],
      ["7", "8", "9", "✓"],
      ["*", "0", "#", ""],
    ];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 14 + c * 58;
        const y = 14 + r * 58;
        const k = keys[r][c];
        g.fillStyle = k === "X" ? "#dc2626" : k === "<" ? "#d97706" : k === "✓" ? "#16a34a" : "#cbd5e1";
        g.fillRect(x, y, 48, 48);
        g.fillStyle = k === "X" || k === "✓" || k === "<" ? "#ffffff" : "#0f172a";
        g.font = "900 24px monospace";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(k, x + 24, y + 25);
      }
    }
  });
}

/** High-grip ribbed rubber roller texture (makes spinning clearly visible!) */
export function rubberRollerTex(baseColor: string, grooveColor: string): THREE.CanvasTexture {
  return makeTex(`atm_roller_${baseColor}`, 256, 128, (g, w, h) => {
    g.fillStyle = baseColor;
    g.fillRect(0, 0, w, h);
    g.fillStyle = grooveColor;
    for (let x = 0; x < w; x += 22) {
      g.fillRect(x, 0, 10, h);
    }
    // Fine circumferential tread rings
    g.fillStyle = "rgba(0,0,0,0.18)";
    for (let y = 16; y < h; y += 24) {
      g.fillRect(0, y, w, 4);
    }
  });
}

/** Brushed stainless steel & brushed aluminum machinery housing */
export function brushedMetalTex(): THREE.CanvasTexture {
  return makeTex("atm_metal", 256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#b8c4d0");
    grad.addColorStop(0.5, "#dce4ed");
    grad.addColorStop(1, "#9aa8b8");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.09)" : "rgba(15,23,42,0.06)";
      g.fillRect(0, y, w, 1);
    }
  }, 2, 2);
}

/** Clean modern Bank ATM booth ceramic tile floor */
export function bankFloorTex(): THREE.CanvasTexture {
  return makeTex("atm_floor", 512, 512, (g, w, h) => {
    g.fillStyle = "#d9dee6";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#b0bac7";
    g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(i * 128, 0);
      g.lineTo(i * 128, h);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i * 128);
      g.lineTo(w, i * 128);
      g.stroke();
    }
  }, 6, 6);
}
