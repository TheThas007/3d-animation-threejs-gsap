// Backgrounds, props and comic VFX for the "Last Chicken Piece" stickman short.
import React, { useId } from "react";
import { random } from "remotion";
import { INK } from "./Characters";

export const CREAM = "#FBF9E5";
export const WOOD = "#C9A985";
export const WOOD_DARK = "#A9875F";

export const Wall: React.FC<{ floorY?: number; window?: boolean }> = ({ floorY = 1300, window = true }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g>
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8F5E4" />
          <stop offset="1" stopColor="#ECE8D4" />
        </linearGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#DEDCD2" />
          <stop offset="1" stopColor="#CBC9BF" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={floorY + 200} fill={`url(#w${id})`} />
      {window && (
        <g>
          <rect x={690} y={330} width={270} height={330} rx={6} fill="#D9ECEC" stroke="#8C8A7C" strokeWidth={8} />
          <line x1={825} y1={330} x2={825} y2={660} stroke="#8C8A7C" strokeWidth={6} />
          <line x1={690} y1={495} x2={960} y2={495} stroke="#8C8A7C" strokeWidth={6} />
          <path d="M 710 640 Q 760 600 820 630 Q 880 590 940 640 L 940 650 L 710 650 Z" fill="#B9D3A3" opacity={0.8} />
          <rect x={130} y={420} width={170} height={210} rx={4} fill="#E9DFC7" stroke="#8C8A7C" strokeWidth={6} />
          <circle cx={215} cy={505} r={40} fill="#D3C3A2" />
        </g>
      )}
      <rect x={-200} y={floorY} width={1480} height={2200 - floorY} fill={`url(#f${id})`} />
      <line x1={-200} y1={floorY} x2={1280} y2={floorY} stroke="#B9B6A8" strokeWidth={4} />
    </g>
  );
};

export const Table: React.FC<{ cx: number; y: number; w: number; depth: number }> = ({ cx, y, w, depth }) => {
  const back = w * 0.82;
  return (
    <g>
      <rect x={cx - w / 2 + 40} y={y + depth + 30} width={26} height={260} fill={WOOD_DARK} stroke={INK} strokeWidth={5} />
      <rect x={cx + w / 2 - 66} y={y + depth + 30} width={26} height={260} fill={WOOD_DARK} stroke={INK} strokeWidth={5} />
      <path
        d={`M ${cx - back / 2} ${y} L ${cx + back / 2} ${y} L ${cx + w / 2} ${y + depth} L ${cx - w / 2} ${y + depth} Z`}
        fill={WOOD}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <rect x={cx - w / 2} y={y + depth} width={w} height={44} fill={WOOD_DARK} stroke={INK} strokeWidth={6} />
    </g>
  );
};

export const Plate: React.FC<{ x: number; y: number; rx: number; ry: number }> = ({ x, y, rx, ry }) => (
  <g>
    <ellipse cx={x} cy={y + ry * 0.18} rx={rx} ry={ry} fill="#00000022" />
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#9DBB8B" stroke={INK} strokeWidth={5} />
    <ellipse cx={x} cy={y - ry * 0.05} rx={rx * 0.72} ry={ry * 0.68} fill="#B7D2A6" />
  </g>
);

export const Drumstick: React.FC<{ x: number; y: number; s?: number; rot?: number; bite?: boolean }> = ({
  x,
  y,
  s = 1,
  rot = 0,
  bite = false,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs>
        <mask id={`m${id}`}>
          <rect x={-200} y={-200} width={400} height={400} fill="#fff" />
          {bite && (
            <>
              <circle cx={-68} cy={-22} r={20} fill="#000" />
              <circle cx={-74} cy={4} r={18} fill="#000" />
              <circle cx={-66} cy={28} r={16} fill="#000" />
            </>
          )}
        </mask>
      </defs>
      <g mask={`url(#m${id})`}>
        <rect x={24} y={-9} width={58} height={18} rx={6} fill="#F3EBD8" stroke={INK} strokeWidth={4} />
        <circle cx={86} cy={-10} r={11} fill="#F3EBD8" stroke={INK} strokeWidth={4} />
        <circle cx={86} cy={10} r={11} fill="#F3EBD8" stroke={INK} strokeWidth={4} />
        <path d="M -72 0 C -72 -50, -10 -54, 32 -16 L 32 16 C -10 54, -72 50, -72 0 Z" fill="#B8642E" stroke={INK} strokeWidth={5} />
        <path d="M -56 -14 C -48 -34, -18 -36, 2 -24" fill="none" stroke="#E29A55" strokeWidth={8} strokeLinecap="round" />
        <circle cx={-30} cy={14} r={4} fill="#8E4720" />
        <circle cx={-46} cy={-4} r={3} fill="#8E4720" />
        <circle cx={-12} cy={-6} r={3} fill="#8E4720" />
      </g>
      {bite && (
        <path d="M -60 -38 Q -50 -22 -58 -10 M -64 14 Q -54 24 -56 38" fill="none" stroke="#F1E3C8" strokeWidth={6} strokeLinecap="round" />
      )}
    </g>
  );
};

export const Sparkle: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => (
  <path
    transform={`translate(${x} ${y})`}
    d={`M 0 ${-r} Q 0 0 ${r} 0 Q 0 0 0 ${r} Q 0 0 ${-r} 0 Q 0 0 0 ${-r} Z`}
    fill="#FFF7C2"
    stroke="#E0B03A"
    strokeWidth={3}
    opacity={o}
  />
);

export const SpeedLines: React.FC<{ cx: number; cy: number; frame: number; r0?: number; color?: string; n?: number }> = ({
  cx,
  cy,
  frame,
  r0 = 420,
  color = "#BDB8A6",
  n = 46,
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + random(`sa${i}`) * 0.08 + frame * 0.004;
      const rin = r0 + random(`sr${i}${Math.floor(frame / 3)}`) * 160;
      const rout = 1500;
      const w = 2 + random(`sw${i}`) * 7;
      return (
        <line
          key={i}
          x1={cx + Math.cos(a) * rin}
          y1={cy + Math.sin(a) * rin}
          x2={cx + Math.cos(a) * rout}
          y2={cy + Math.sin(a) * rout}
          stroke={color}
          strokeWidth={w}
          strokeLinecap="round"
          opacity={0.75}
        />
      );
    })}
  </g>
);

export const Lightning: React.FC<{ x1: number; y1: number; x2: number; y2: number; frame: number; seed: string; amp?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  frame,
  seed,
  amp = 40,
}) => {
  const segs = 12;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const pts: string[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const off = i === 0 || i === segs ? 0 : (random(`${seed}${i}${frame}`) - 0.5) * 2 * amp;
    pts.push(`${x1 + dx * t + nx * off},${y1 + dy * t + ny * off}`);
  }
  const d = pts.join(" ");
  return (
    <g>
      <polyline points={d} fill="none" stroke="#7FE3FF" strokeWidth={22} strokeLinejoin="round" opacity={0.55} />
      <polyline points={d} fill="none" stroke="#C9F5FF" strokeWidth={10} strokeLinejoin="round" />
      <polyline points={d} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

export const ImpactStar: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => {
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.52;
    pts.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`);
  }
  return <polygon points={pts.join(" ")} fill="#FFF1A6" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};

// Black silhouette arm reaching from off-screen, like the reference close-up hands.
export const ReachArm: React.FC<{ sx: number; sy: number; hx: number; hy: number; sleeve?: string; width?: number; palmDown?: boolean }> = ({
  sx,
  sy,
  hx,
  hy,
  sleeve,
  width = 46,
  palmDown = false,
}) => {
  const a = Math.atan2(hy - sy, hx - sx);
  const fingers = palmDown ? [-0.5, -0.17, 0.17, 0.5] : [-0.6, -0.2, 0.2, 0.6];
  const mx = sx + (hx - sx) * 0.45;
  const my = sy + (hy - sy) * 0.45;
  return (
    <g>
      <line x1={sx} y1={sy} x2={hx} y2={hy} stroke={INK} strokeWidth={width} strokeLinecap="round" />
      {sleeve && <line x1={sx} y1={sy} x2={mx} y2={my} stroke={sleeve} strokeWidth={width * 2.1} strokeLinecap="round" />}
      {sleeve && <line x1={sx} y1={sy} x2={mx} y2={my} stroke={INK} strokeWidth={width * 2.1 + 10} strokeLinecap="round" opacity={0} />}
      <circle cx={hx} cy={hy} r={width * 1.05} fill={INK} />
      {fingers.map((f, i) => {
        const fa = a + f;
        const L = width * (i === 0 ? 1.3 : 1.7);
        return (
          <line
            key={i}
            x1={hx}
            y1={hy}
            x2={hx + Math.cos(fa) * L}
            y2={hy + Math.sin(fa) * L}
            stroke={INK}
            strokeWidth={width * 0.42}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

export const Dustbin: React.FC<{ x: number; y: number; lidAngle: number }> = ({ x, y, lidAngle }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={200} rx={190} ry={30} fill="#00000022" />
    <path d="M -150 -170 L 150 -170 L 120 200 L -120 200 Z" fill="#8FA3A8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-80, -27, 27, 80].map((v) => (
      <line key={v} x1={v} y1={-130} x2={v * 0.82} y2={170} stroke="#6E8388" strokeWidth={8} strokeLinecap="round" />
    ))}
    <g transform={`translate(-160 -176) rotate(${lidAngle})`}>
      <rect x={0} y={-26} width={320} height={30} rx={10} fill="#A9BCC0" stroke={INK} strokeWidth={7} />
      <rect x={130} y={-46} width={60} height={22} rx={8} fill="#A9BCC0" stroke={INK} strokeWidth={6} />
    </g>
  </g>
);

const CAPTION_FONT = "'Segoe Print', 'Nirmala UI', 'Segoe UI Emoji', cursive";

export const Caption: React.FC = () => (
  <g fontFamily={CAPTION_FONT} fill="#1A1A1A" textAnchor="middle">
    <text x={540} y={175} fontSize={56}>
      வீட்டுக்கு guest வந்தப்போ
    </text>
    <text x={540} y={255} fontSize={56}>
      last chicken piece 🍗
    </text>
  </g>
);

export const Subtitle: React.FC<{ text: string; o?: number; y?: number }> = ({ text, o = 1, y = 1640 }) => (
  <text
    x={540}
    y={y}
    fontFamily="'Nirmala UI', 'Segoe UI', sans-serif"
    fontWeight={700}
    fontSize={54}
    textAnchor="middle"
    fill="#1A1A1A"
    stroke={CREAM}
    strokeWidth={14}
    paintOrder="stroke"
    strokeLinejoin="round"
    opacity={o}
  >
    {text}
  </text>
);
