// Procedural Canvas2D PBR textures for the Airplane Plug-Door 3D Comedy & Engineering Short:
// - Aircraft white/navy fuselage skin with rivet seams & cabin windows
// - Red/silver emergency exit door & wooden bedroom door
// - Fizzy "SKY SODA" aluminum can label
// - Bathroom porcelain tile & cabin carpet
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

/** Airline White/Navy Fuselage Panel with Oval Windows & Rivets (oriented for horizontal CylinderGeometry rotated Z=PI/2) */
export function fuselageTex(): THREE.CanvasTexture {
  return makeTex("pd_fuse", 512, 512, (g, w, h) => {
    // Around circumference u (0..w): u=0.5 is camera-facing +Z side!
    g.fillStyle = "#f8fafc";
    g.fillRect(0, 0, w, h);

    // Blue belly stripe below centerline (camera-facing +Z sits around u=0.5; lower side is u=0.33..0.44 and u=0.56..0.67)
    g.fillStyle = "#1e3a8a";
    g.fillRect(w * 0.34, 0, w * 0.06, h);
    g.fillRect(w * 0.60, 0, w * 0.06, h);
    g.fillStyle = "#2563eb";
    g.fillRect(w * 0.30, 0, w * 0.04, h);
    g.fillRect(w * 0.66, 0, w * 0.04, h);

    // Subtle fuselage ring seams along length v (0..h)
    g.strokeStyle = "rgba(100,116,139,0.28)";
    g.lineWidth = 2;
    for (let y = 0; y < h; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }

    // Oval passenger windows running cleanly along fuselage length on BOTH sides!
    for (let y = 32; y < h; y += 44) {
      for (const cx of [w * 0.50, w * 0.0]) {
        g.fillStyle = "#0f172a";
        g.beginPath();
        g.ellipse(cx, y, 16, 11, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#7dd3fc";
        g.beginPath();
        g.ellipse(cx, y, 12, 8, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
}

/** Emergency Exit Door Markings */
export function exitDoorTex(): THREE.CanvasTexture {
  return makeTex("pd_exit", 256, 512, (g, w, h) => {
    g.fillStyle = "#f1f5f9";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#dc2626";
    g.lineWidth = 14;
    g.strokeRect(12, 12, w - 24, h - 24);

    // Top red EXIT banner
    g.fillStyle = "#dc2626";
    g.fillRect(36, 40, w - 72, 62);
    g.fillStyle = "#ffffff";
    g.font = "900 42px 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("EXIT", w / 2, 72);

    // Porthole window
    g.fillStyle = "#0f172a";
    g.beginPath();
    g.roundRect(78, 130, 100, 120, 28);
    g.fill();
    g.fillStyle = "#7dd3fc";
    g.beginPath();
    g.roundRect(88, 140, 80, 100, 22);
    g.fill();

    // Caution stripes bottom
    g.fillStyle = "#facc15";
    g.fillRect(28, h - 76, w - 56, 36);
    g.fillStyle = "#0f172a";
    g.font = "900 24px 'Segoe UI', sans-serif";
    g.fillText("PRESSURIZED", w / 2, h - 58);
  });
}

/** Fizzy "SKY SODA" Aluminum Can Texture (rotated for horizontal cylinder) */
export function sodaCanTex(): THREE.CanvasTexture {
  return makeTex("pd_soda", 512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#dc2626");
    gr.addColorStop(0.5, "#ef4444");
    gr.addColorStop(1, "#b91c1c");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // White swoosh band running vertically along v
    g.fillStyle = "#ffffff";
    g.fillRect(w * 0.42, 0, w * 0.16, h);

    // Bold "SKY SODA" text oriented horizontally when cylinder is rotated Z=PI/2 and facing +Z!
    g.save();
    g.translate(w * 0.5, h * 0.5);
    g.rotate(Math.PI / 2);
    g.fillStyle = "#0f172a";
    g.font = "900 72px 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SKY SODA", 0, 0);
    g.restore();

    // Fizzy bubbles
    g.fillStyle = "rgba(255,255,255,0.45)";
    for (let i = 0; i < 42; i++) {
      const bx = (i * 67) % w;
      const by = (i * 43) % h;
      g.beginPath();
      g.arc(bx, by, 4 + (i % 6), 0, Math.PI * 2);
      g.fill();
    }
  });
}

/** Bathroom Ceramic Tile Texture */
export function bathroomTileTex(): THREE.CanvasTexture {
  return makeTex("pd_tile", 256, 256, (g, w, h) => {
    g.fillStyle = "#e0f2fe";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#94a3b8";
    g.lineWidth = 3;
    for (let x = 0; x <= w; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let y = 0; y <= h; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
  }, 6, 6);
}

/** Wooden Bedroom Door Texture */
export function woodDoorTex(): THREE.CanvasTexture {
  return makeTex("pd_wood", 256, 512, (g, w, h) => {
    g.fillStyle = "#92400e";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#451a03";
    g.lineWidth = 8;
    g.strokeRect(26, 28, w - 52, 190);
    g.strokeRect(26, 250, w - 52, 226);
    g.fillStyle = "#fbbf24";
    g.beginPath();
    g.arc(w - 38, h * 0.52, 14, 0, Math.PI * 2);
    g.fill();
  });
}
