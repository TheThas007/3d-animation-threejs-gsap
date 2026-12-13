// Procedural Canvas2D PBR textures for the Tamil Railway Track Ballast (Jallikkal) Realistic 3D Short:
// - Indian Railways Express Locomotive livery (Royal Blue / Crisp White / Saffron-Red warning stripes & louvers)
// - Speckled Crushed Granite Ballast stone texture & Pre-stressed Concrete Sleeper texture
// - Cracked Cement Road Slab texture & Indian City Asphalt Highway texture
// - Cement Sack ("CEMENT 50 KG") & Tamil Nadu Town Bus livery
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

/** Realistic Speckled Crushed Granite Stone Texture */
export function graniteTex(): THREE.CanvasTexture {
  return makeTex("rb_granite", 256, 256, (g, w, h) => {
    g.fillStyle = "#6b7280";
    g.fillRect(0, 0, w, h);
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const cols = ["#374151", "#4b5563", "#9ca3af", "#d1d5db", "#1f2937", "#78716c"];
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = cols[Math.floor(rnd() * cols.length)];
      const sz = 1 + rnd() * 4.5;
      g.fillRect(rnd() * w, rnd() * h, sz, sz);
    }
  }, 2, 2);
}

/** Pre-Stressed Concrete Railway Sleeper Texture */
export function sleeperTex(): THREE.CanvasTexture {
  return makeTex("rb_sleeper", 256, 128, (g, w, h) => {
    g.fillStyle = "#cbd5e1";
    g.fillRect(0, 0, w, h);
    let seed = 409;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 700; i++) {
      g.fillStyle = rnd() > 0.5 ? "rgba(100,116,139,0.22)" : "rgba(248,250,252,0.3)";
      g.fillRect(rnd() * w, rnd() * h, 3, 2);
    }
    g.strokeStyle = "rgba(71,85,105,0.35)";
    g.lineWidth = 3;
    g.strokeRect(6, 6, w - 12, h - 12);
  });
}

/** Indian Express Locomotive Side Livery (Blue / White / Red-Yellow Hazard Stripes & Louvers) */
export function locoSideTex(): THREE.CanvasTexture {
  return makeTex("rb_loco_side", 512, 256, (g, w, h) => {
    // Upper crisp white + royal blue lower body
    g.fillStyle = "#f8fafc";
    g.fillRect(0, 0, w, h * 0.48);
    g.fillStyle = "#1d4ed8";
    g.fillRect(0, h * 0.48, w, h * 0.52);

    // Bold crimson & saffron speed stripe
    g.fillStyle = "#dc2626";
    g.fillRect(0, h * 0.43, w, h * 0.08);
    g.fillStyle = "#facc15";
    g.fillRect(0, h * 0.51, w, h * 0.035);

    // Cooling louvers & side machinery grilles
    g.fillStyle = "#334155";
    for (let x = 95; x < 395; x += 62) {
      g.fillRect(x, 38, 46, 54);
      g.strokeStyle = "#94a3b8";
      g.lineWidth = 2;
      for (let y = 44; y < 88; y += 7) {
        g.beginPath();
        g.moveTo(x + 4, y);
        g.lineTo(x + 42, y);
        g.stroke();
      }
    }

    // Cab side windows left & right
    for (const wx of [22, 434]) {
      g.fillStyle = "#0f172a";
      g.fillRect(wx, 28, 52, 56);
      g.fillStyle = "#7dd3fc";
      g.fillRect(wx + 5, 33, 42, 46);
    }

    // INDIAN RAILWAYS badge plate
    g.fillStyle = "#fef08a";
    g.font = "900 24px 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.fillText("INDIAN EXPRESS · 4000T", w / 2, h * 0.76);
  });
}

/** Rigid Cement Slab Texture with Micro-Fracture Veins */
export function crackedCementTex(): THREE.CanvasTexture {
  return makeTex("rb_cement", 512, 512, (g, w, h) => {
    g.fillStyle = "#94a3b8";
    g.fillRect(0, 0, w, h);
    let seed = 88;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = rnd() > 0.5 ? "rgba(51,65,85,0.18)" : "rgba(226,232,240,0.22)";
      g.fillRect(rnd() * w, rnd() * h, 4, 4);
    }
    // Expansion joint grid
    g.strokeStyle = "rgba(30,41,59,0.35)";
    g.lineWidth = 3;
    for (let k = 128; k < 512; k += 128) {
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k, h);
      g.stroke();
    }
  });
}

/** City Asphalt Highway Texture with White & Yellow Lane Markings */
export function asphaltRoadTex(): THREE.CanvasTexture {
  return makeTex("rb_asphalt", 512, 512, (g, w, h) => {
    g.fillStyle = "#27272a";
    g.fillRect(0, 0, w, h);
    let seed = 912;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2000; i++) {
      g.fillStyle = rnd() > 0.5 ? "#3f3f46" : "#18181b";
      g.fillRect(rnd() * w, rnd() * h, 3, 3);
    }
    // Edge yellow lines
    g.fillStyle = "#facc15";
    g.fillRect(0, 22, w, 12);
    g.fillRect(0, h - 34, w, 12);
    // Dashed center white line
    g.fillStyle = "#f8fafc";
    for (let x = 20; x < w; x += 96) {
      g.fillRect(x, h / 2 - 7, 54, 14);
    }
  }, 2, 1);
}

/** 50 KG Cement Sack Texture */
export function cementBagTex(): THREE.CanvasTexture {
  return makeTex("rb_bag", 256, 256, (g, w, h) => {
    g.fillStyle = "#d6d3d1";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#dc2626";
    g.fillRect(16, 52, w - 32, 58);
    g.fillStyle = "#ffffff";
    g.font = "900 34px 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.fillText("CEMENT", w / 2, 92);
    g.fillStyle = "#292524";
    g.font = "800 24px 'Segoe UI', sans-serif";
    g.fillText("50 KG · ₹₹₹", w / 2, 165);
  });
}
