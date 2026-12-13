// 2D bean-head stick characters in the "Reference 2" stickman-comedy style.
// All drawing is plain SVG so poses stay consistent across every shot.
import React, { useId } from "react";

export const INK = "#161514";
export const SKIN = "#D3D6BA";
export const MOUTH_DARK = "#4A2626";

export type Kind = "hero" | "amma" | "uncle" | "kid";
export type Mouth =
  | "smile"
  | "grin"
  | "talk"
  | "shout"
  | "o"
  | "smirk"
  | "frown"
  | "cry"
  | "line"
  | "chew";

export interface FaceProps {
  kind: Kind;
  lookX?: number; // -1 .. 1
  lookY?: number; // -1 .. 1
  pupil?: number; // pupil scale
  lid?: number; // 0 open .. 1 closed
  brow?: number; // -1 angry .. 1 raised
  browR?: number; // optional override for the right brow
  sad?: boolean;
  mouth?: Mouth;
  talk?: number; // 0..1 mouth open amount
  shine?: boolean;
  tears?: number; // 0..1 tear stream length
  sweat?: boolean;
  blush?: boolean;
  anger?: boolean;
}

const HEAD: Record<Kind, string> = {
  hero: "M -78 -10 C -86 -92, -20 -118, 22 -112 C 72 -104, 92 -60, 86 4 C 82 66, 52 98, 2 98 C -50 98, -76 64, -78 -10 Z",
  amma: "M -76 -8 C -82 -90, -20 -114, 20 -110 C 68 -102, 88 -60, 84 4 C 80 64, 50 96, 2 96 C -48 96, -74 62, -76 -8 Z",
  uncle: "M -74 -30 C -80 -110, -10 -128, 30 -120 C 76 -110, 86 -60, 84 10 C 82 80, 50 110, 0 110 C -52 110, -72 70, -74 -30 Z",
  kid: "M -84 0 C -88 -84, -30 -108, 10 -106 C 64 -102, 92 -58, 88 6 C 84 64, 50 90, 0 90 C -54 90, -82 56, -84 0 Z",
};

const Eye: React.FC<{
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  lx: number;
  ly: number;
  pr: number;
  lid: number;
  shine: boolean;
}> = ({ id, cx, cy, rx, ry, lx, ly, pr, lid, shine }) => {
  const px = cx + lx * rx * 0.45;
  const py = cy + ly * ry * 0.45;
  const lidY = cy - ry + lid * 2 * ry;
  const dy = (lidY - cy) / ry;
  const half = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
  return (
    <g>
      <clipPath id={id}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FBFAEF" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py} r={pr} fill={INK} />
        <circle cx={px - pr * 0.35} cy={py - pr * 0.4} r={pr * (shine ? 0.42 : 0.22)} fill="#FFFFFF" />
        {shine && <circle cx={px + pr * 0.4} cy={py + pr * 0.35} r={pr * 0.18} fill="#FFFFFF" />}
        {lid > 0.01 && (
          <rect x={cx - rx - 4} y={cy - ry - 4} width={rx * 2 + 8} height={lid * 2 * ry + 4} fill={SKIN} />
        )}
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={5} />
      {lid > 0.02 && lid < 0.99 && (
        <line x1={cx - half} x2={cx + half} y1={lidY} y2={lidY} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      )}
    </g>
  );
};

const mouthPath = (m: Mouth, my: number, t: number): React.ReactNode => {
  switch (m) {
    case "smile":
      return <path d={`M -30 ${my - 6} Q 0 ${my + 20} 30 ${my - 6}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "grin":
      return (
        <g>
          <path d={`M -38 ${my - 8} Q 0 ${my + 46} 38 ${my - 8} Z`} fill={MOUTH_DARK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M -33 ${my - 6} L 33 ${my - 6} L 28 ${my + 4} L -28 ${my + 4} Z`} fill="#FFFFFF" />
          <ellipse cx={0} cy={my + 22} rx={14} ry={6} fill="#D9777A" />
        </g>
      );
    case "talk": {
      const ry = 3 + 18 * t;
      return (
        <g>
          <ellipse cx={0} cy={my} rx={20} ry={ry} fill={MOUTH_DARK} stroke={INK} strokeWidth={5} />
          {ry > 9 && <ellipse cx={0} cy={my + ry * 0.55} rx={11} ry={ry * 0.3} fill="#D9777A" />}
        </g>
      );
    }
    case "shout": {
      const ry = 8 + 30 * t;
      return (
        <g>
          <path
            d={`M -34 ${my - ry * 0.5} Q 0 ${my - ry * 0.8} 34 ${my - ry * 0.5} Q 30 ${my + ry * 1.2} 0 ${my + ry * 1.2} Q -30 ${my + ry * 1.2} -34 ${my - ry * 0.5} Z`}
            fill={MOUTH_DARK}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path d={`M -28 ${my - ry * 0.52} L 28 ${my - ry * 0.52} L 24 ${my - ry * 0.2} L -24 ${my - ry * 0.2} Z`} fill="#FFFFFF" />
          <ellipse cx={0} cy={my + ry * 0.85} rx={16} ry={ry * 0.28} fill="#D9777A" />
        </g>
      );
    }
    case "o":
      return <ellipse cx={0} cy={my + 4} rx={9} ry={12} fill={MOUTH_DARK} stroke={INK} strokeWidth={5} />;
    case "smirk":
      return <path d={`M -24 ${my + 2} Q 8 ${my + 10} 32 ${my - 12}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "frown":
      return <path d={`M -26 ${my + 8} Q 0 ${my - 10} 26 ${my + 8}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "cry":
      return (
        <path
          d={`M -42 ${my + 18} Q 0 ${my - 22 - 14 * t} 42 ${my + 18} Q 0 ${my + 4 + 10 * t} -42 ${my + 18} Z`}
          fill={MOUTH_DARK}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      );
    case "chew":
      return <path d={`M -22 ${my} Q 0 ${my + 6 + 8 * t} 22 ${my}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "line":
    default:
      return <path d={`M -20 ${my} L 20 ${my}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  }
};

export const Face: React.FC<FaceProps> = ({
  kind,
  lookX = 0,
  lookY = 0,
  pupil = 1,
  lid = 0,
  brow = 0,
  browR,
  sad = false,
  mouth = "line",
  talk = 0,
  shine = false,
  tears = 0,
  sweat = false,
  blush = false,
  anger = false,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const big = kind === "kid";
  const rx = big ? 30 : 25;
  const ry = big ? 36 : 31;
  const eyeY = big ? -16 : -20;
  const eyes = [
    { cx: -27, side: -1, b: brow },
    { cx: 29, side: 1, b: browR ?? brow },
  ];
  const my = kind === "uncle" ? 56 : 48;
  const pr = (big ? 14 : 11) * pupil;

  return (
    <g>
      {kind === "amma" && <circle cx={-58} cy={-98} r={32} fill="#2B2626" stroke={INK} strokeWidth={5} />}
      {kind !== "amma" && (
        <path d="M 82 -6 C 104 -12, 106 28, 82 26" fill={SKIN} stroke={INK} strokeWidth={5} />
      )}
      <path d={HEAD[kind]} fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {kind === "amma" && (
        <>
          <path
            d="M -80 -6 C -90 -100, -10 -126, 30 -118 C 80 -106, 94 -60, 88 -6 C 72 -58, 24 -82, -18 -78 C -50 -72, -70 -42, -80 -6 Z"
            fill="#2B2626"
            stroke={INK}
            strokeWidth={5}
          />
          <circle cx={2} cy={-66} r={5} fill="#C8323A" />
        </>
      )}
      {kind === "uncle" && (
        <path d="M -20 -118 C -14 -138, 0 -138, 4 -122 M 12 -120 C 20 -140, 34 -136, 32 -116" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      )}
      {kind === "kid" && (
        <path d="M -6 -104 C -12 -132, 16 -138, 8 -112 M 8 -106 C 22 -130, 38 -120, 22 -104" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      )}
      {blush && (
        <>
          <ellipse cx={-52} cy={28} rx={16} ry={9} fill="#E79A9C" opacity={0.6} />
          <ellipse cx={58} cy={28} rx={16} ry={9} fill="#E79A9C" opacity={0.6} />
        </>
      )}
      {eyes.map((e, i) => (
        <Eye key={i} id={`eye${uid}${i}`} cx={e.cx} cy={eyeY} rx={rx} ry={ry} lx={lookX} ly={lookY} pr={pr} lid={lid} shine={shine} />
      ))}
      {eyes.map((e, i) => {
        const base = eyeY - ry - 12;
        const up = Math.max(e.b, 0) * 16;
        const angry = Math.max(-e.b, 0) * 16;
        const outerX = e.cx + e.side * 24;
        const innerX = e.cx - e.side * 16;
        const outerY = base - up + (sad ? 8 : 0);
        const innerY = base - up + angry - (sad ? 12 : 0);
        return (
          <path
            key={`b${i}`}
            d={`M ${outerX} ${outerY} Q ${(outerX + innerX) / 2} ${Math.min(outerY, innerY) - 6} ${innerX} ${innerY}`}
            fill="none"
            stroke={INK}
            strokeWidth={7}
            strokeLinecap="round"
          />
        );
      })}
      {kind === "uncle" ? (
        <path d="M 0 0 C 24 2, 26 28, 0 28" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      ) : (
        <path d="M 2 6 C 16 8, 18 26, 2 28" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      )}
      {kind === "uncle" && (
        <path
          d="M -38 40 C -22 24, -4 28, 0 34 C 4 28, 22 24, 38 40 C 22 36, 8 40, 0 42 C -8 40, -22 36, -38 40 Z"
          fill={INK}
        />
      )}
      {mouthPath(mouth, my, talk)}
      {tears > 0 &&
        eyes.map((e, i) => (
          <rect
            key={`t${i}`}
            x={e.cx - 8}
            y={eyeY + ry - 6}
            width={16}
            height={20 + 170 * tears}
            rx={8}
            fill="#A8DAEC"
            stroke="#5AA6C6"
            strokeWidth={3}
            opacity={0.92}
          />
        ))}
      {sweat && (
        <path d="M 74 -92 C 86 -74, 90 -62, 74 -54 C 58 -62, 62 -74, 74 -92 Z" fill="#AEDFF1" stroke={INK} strokeWidth={3} />
      )}
      {anger && (
        <g stroke="#D23B3B" strokeWidth={6} strokeLinecap="round" fill="none" transform="translate(66 -96)">
          <path d="M -16 -4 Q -6 -6 -4 -16" />
          <path d="M 4 -16 Q 6 -6 16 -4" />
          <path d="M 16 4 Q 6 6 4 16" />
          <path d="M -4 16 Q -6 6 -16 4" />
        </g>
      )}
    </g>
  );
};

export interface PersonProps extends FaceProps {
  x: number;
  y: number;
  s?: number;
  shirt?: string;
  armL?: number; // degrees, 0 = hanging down, 90 = sideways
  armR?: number;
  elbowL?: number;
  elbowR?: number;
  legs?: boolean;
  opacity?: number;
}

const TORSO: Record<Kind, string> = {
  hero: "M -40 -250 C -62 -240, -60 -120, -44 -104 C -20 -92, 20 -92, 44 -104 C 60 -120, 62 -240, 40 -250 C 20 -258, -20 -258, -40 -250 Z",
  amma: "M -42 -250 C -64 -236, -66 -120, -48 -100 C -22 -88, 22 -88, 48 -100 C 66 -120, 64 -236, 42 -250 C 20 -258, -20 -258, -42 -250 Z",
  uncle: "M -42 -255 C -70 -240, -88 -130, -56 -100 C -24 -86, 24 -86, 56 -100 C 88 -130, 70 -240, 42 -255 C 20 -262, -20 -262, -42 -255 Z",
  kid: "M -40 -248 C -60 -236, -58 -122, -42 -106 C -20 -94, 20 -94, 42 -106 C 58 -122, 60 -236, 40 -248 C 20 -256, -20 -256, -40 -248 Z",
};

const rad = (d: number) => (d * Math.PI) / 180;

const Arm: React.FC<{ side: -1 | 1; a: number; bend: number }> = ({ side, a, bend }) => {
  const sx = side * 40;
  const sy = -212;
  const ex = sx + side * Math.sin(rad(a)) * 62;
  const ey = sy + Math.cos(rad(a)) * 62;
  const hx = ex + side * Math.sin(rad(a + bend)) * 62;
  const hy = ey + Math.cos(rad(a + bend)) * 62;
  return (
    <g>
      <path d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx} cy={hy} r={13} fill={INK} />
    </g>
  );
};

export const Person: React.FC<PersonProps> = (p) => {
  const { x, y, s = 1, shirt = "#7FA06A", armL = 15, armR = 15, elbowL = 0, elbowR = 0, legs = true, opacity = 1, kind } = p;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      {legs && (
        <g>
          <path d="M -16 -104 L -20 -8" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M 16 -104 L 20 -8" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <ellipse cx={-34} cy={0} rx={26} ry={12} fill={SKIN} stroke={INK} strokeWidth={5} />
          <ellipse cx={34} cy={0} rx={26} ry={12} fill={SKIN} stroke={INK} strokeWidth={5} />
        </g>
      )}
      <path d={TORSO[kind]} fill={shirt} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {kind === "amma" && (
        <path d="M -40 -246 C -10 -220, 30 -150, 52 -104 L 30 -96 C 10 -150, -20 -200, -46 -226 Z" fill="#C9737A" opacity={0.9} />
      )}
      <Arm side={-1} a={armL} bend={elbowL} />
      <Arm side={1} a={armR} bend={elbowR} />
      <g transform="translate(0 -330)">
        <Face {...p} />
      </g>
    </g>
  );
};
