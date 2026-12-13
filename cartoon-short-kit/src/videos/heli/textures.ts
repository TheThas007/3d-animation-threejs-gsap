// Procedural Canvas2D PBR textures for the 3D Rescue Helicopter Cutaway Short:
// - Vibrant Red-and-White Rescue Helicopter livery ("RESCUE 01")
// - Concrete Helipad ("H") & lush sunlit valley grass
// - Brushed machined aerospace titanium/steel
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

/** Vibrant Rescue Red & Crisp White Helicopter Side Livery */
export function heliLiveryTex(): THREE.CanvasTexture {
  return makeTex("heli_livery", 512, 256, (g, w, h) => {
    g.fillStyle = "#dc2626";
    g.fillRect(0, 0, w, h);
    // Sleek white racing stripe + yellow emergency accent
    g.fillStyle = "#f8fafc";
    g.fillRect(0, h * 0.44, w, h * 0.28);
    g.fillStyle = "#facc15";
    g.fillRect(0, h * 0.72, w, h * 0.07);

    // Bold RESCUE badge
    g.fillStyle = "#b91c1c";
    g.font = "900 44px 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("RESCUE 01", w * 0.55, h * 0.58);
  });
}

/** Concrete Helipad Deck with Bold Yellow Circle & Crisp White "H" */
export function helipadTex(): THREE.CanvasTexture {
  return makeTex("heli_pad", 512, 512, (g, w, h) => {
    g.fillStyle = "#475569";
    g.fillRect(0, 0, w, h);
    // Yellow safety perimeter ring
    g.strokeStyle = "#facc15";
    g.lineWidth = 22;
    g.beginPath();
    g.arc(w / 2, h / 2, 200, 0, Math.PI * 2);
    g.stroke();

    // Bold White "H"
    g.fillStyle = "#f8fafc";
    g.fillRect(160, 130, 44, 252);
    g.fillRect(308, 130, 44, 252);
    g.fillRect(160, 234, 192, 44);
  });
}

/** Sunlit Green Valley Meadow Texture */
export function valleyGrassTex(): THREE.CanvasTexture {
  return makeTex("heli_grass", 512, 512, (g, w, h) => {
    g.fillStyle = "#5aa448";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      const x = ((Math.sin(i * 127.1) * 43758.5) % 1 + 1) % 1 * w;
      const y = ((Math.sin(i * 311.7) * 43758.5) % 1 + 1) % 1 * h;
      g.fillStyle = i % 2 ? "rgba(134,239,172,0.16)" : "rgba(22,101,52,0.18)";
      g.fillRect(x, y, 6, 6);
    }
  }, 12, 12);
}

/** Brushed Aerospace Machined Steel */
export function aeroSteelTex(): THREE.CanvasTexture {
  return makeTex("heli_steel", 256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#b8c4d2");
    grad.addColorStop(0.5, "#e2e8f0");
    grad.addColorStop(1, "#94a3b8");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.07)";
      g.fillRect(0, y, w, 1);
    }
  }, 2, 2);
}
