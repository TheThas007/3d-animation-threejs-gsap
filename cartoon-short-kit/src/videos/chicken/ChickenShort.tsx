// "Last Chicken Piece" - Reference 2 style 2D stickman comedy short (1080x1920 @ 24 fps, 21 s).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Person } from "./Characters";
import {
  CREAM,
  Caption,
  Drumstick,
  Dustbin,
  ImpactStar,
  Lightning,
  Plate,
  ReachArm,
  Sparkle,
  SpeedLines,
  Subtitle,
  Table,
  WOOD,
  Wall,
} from "./Scenery";

export const CHICKEN_FPS = 24;
export const CHICKEN_FRAMES = 504;

const GREEN = "#7FA06A";
const PINK = "#E7A3A8";
const WHITE = "#F2F0E6";
const YELLOW = "#E9CF7A";
const PINK_SLEEVE = "#E7A3A8";

const ease = Easing.bezier(0.33, 0, 0.2, 1);
const prog = (f: number, a: number, b: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// Limited animation: poses update on 2s, like the hand-drawn references.
const twos = (f: number) => Math.floor(f / 2) * 2;
const flap = (f: number, a: number, b: number, speed = 0.95) =>
  f < a || f > b ? 0 : 0.25 + 0.75 * Math.abs(Math.sin((f - a) * speed));
const shake = (f: number, start: number, dur: number, amp: number) => {
  if (f < start || f > start + dur) return { x: 0, y: 0 };
  const k = 1 - (f - start) / dur;
  return { x: (random(`sx${f}`) - 0.5) * 2 * amp * k, y: (random(`sy${f}`) - 0.5) * 2 * amp * k };
};

const Stage: React.FC<{ zoom?: number; cx?: number; cy?: number; sh?: { x: number; y: number }; bg?: string; children: React.ReactNode }> = ({
  zoom = 1,
  cx = 540,
  cy = 960,
  sh = { x: 0, y: 0 },
  bg = CREAM,
  children,
}) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform={`translate(${sh.x} ${sh.y}) translate(${cx} ${cy}) scale(${zoom}) translate(${-cx} ${-cy})`}>{children}</g>
    </svg>
  </AbsoluteFill>
);

// 1. Wide dining table with ONE shining chicken leg.
const Shot1: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 48], [1, 1.07]);
  const tw = 0.5 + 0.5 * Math.sin(f * 0.5);
  return (
    <Stage zoom={z} cx={540} cy={1120}>
      <Wall floorY={1290} />
      <Person kind="hero" x={250} y={1170} s={0.92} shirt={GREEN} armL={22} armR={32} lookX={0.75} lookY={0.6} mouth="smile" />
      <Person kind="amma" x={445} y={1170} s={0.95} shirt={PINK} armL={18} armR={18} lookX={0.5} lookY={0.3} mouth="smile" />
      <Person kind="uncle" x={662} y={1170} s={1.02} shirt={WHITE} armL={26} armR={18} lookX={-0.6} lookY={0.6} mouth="line" />
      <Person kind="kid" x={872} y={1170} s={0.74} shirt={YELLOW} lookX={-0.6} lookY={0.4} mouth="smile" />
      <Table cx={540} y={1060} w={960} depth={200} />
      <Plate x={250} y={1110} rx={70} ry={22} />
      <Plate x={830} y={1110} rx={60} ry={20} />
      <Plate x={540} y={1160} rx={150} ry={48} />
      <Drumstick x={530} y={1145} s={0.9} rot={-8} />
      <Sparkle x={590} y={1090} r={22 + 14 * tw} />
      <Sparkle x={470} y={1120} r={10 + 10 * (1 - tw)} />
    </Stage>
  );
};

// 2. Hero ECU: pupils shrink on the heartbeat.
const Shot2: React.FC = () => {
  const f = useCurrentFrame();
  const g = twos(f);
  const pulse = [2, 14, 26].reduce((acc, b) => acc + Math.exp(-(((f - b) / 2.5) ** 2)) * 0.035, 0);
  return (
    <Stage zoom={1 + pulse} cy={900}>
      <Wall floorY={2000} window={false} />
      <Person
        kind="hero"
        x={540}
        y={980 + 330 * 4.4}
        s={4.4}
        shirt={GREEN}
        legs={false}
        armL={5}
        armR={5}
        lookX={0.5}
        lookY={0.75}
        pupil={interpolate(g, [4, 12], [1, 0.42], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        brow={0.7}
        mouth="line"
        sweat={g > 14}
      />
    </Stage>
  );
};

// 3. Uncle ECU: eyes slide to the piece, one brow up, smirk.
const Shot3: React.FC = () => {
  const f = useCurrentFrame();
  const g = twos(f);
  return (
    <Stage zoom={interpolate(f, [0, 36], [1, 1.05])} cy={900}>
      <Wall floorY={2000} window={false} />
      <Person
        kind="uncle"
        x={540}
        y={960 + 330 * 4.1}
        s={4.1}
        shirt={WHITE}
        legs={false}
        armL={5}
        armR={5}
        lookX={interpolate(g, [2, 12], [0.8, -0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        lookY={0.6}
        brow={-0.2}
        browR={g > 16 ? 1 : -0.2}
        mouth={g > 18 ? "smirk" : "line"}
      />
    </Stage>
  );
};

// 4. Split-screen staredown with lightning between their eyes.
const Shot4: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shake(f, 0, 36, 6);
  return (
    <Stage sh={sh}>
      <defs>
        <clipPath id="topHalf">
          <rect x={-100} y={-100} width={1280} height={1055} />
        </clipPath>
        <clipPath id="bottomHalf">
          <rect x={-100} y={965} width={1280} height={1100} />
        </clipPath>
      </defs>
      <g clipPath="url(#topHalf)">
        <rect x={-100} y={-100} width={1280} height={1100} fill="#F6E7C1" />
        <Person kind="hero" x={540} y={560 + 330 * 3.2} s={3.2} shirt={GREEN} legs={false} lookY={1} brow={-1} mouth="frown" sweat />
      </g>
      <g clipPath="url(#bottomHalf)">
        <rect x={-100} y={960} width={1280} height={1100} fill="#E3E8EE" />
        <Person kind="uncle" x={540} y={1430 + 330 * 3.2} s={3.2} shirt={WHITE} legs={false} lookY={-1} brow={-1} mouth="smirk" />
      </g>
      <rect x={-100} y={955} width={1280} height={10} fill="#161514" />
      <Lightning x1={455} y1={560} x2={540} y2={960} frame={f} seed="a" />
      <Lightning x1={632} y1={560} x2={540} y2={960} frame={f} seed="b" />
      <Lightning x1={455} y1={1380} x2={540} y2={960} frame={f} seed="c" />
      <Lightning x1={632} y1={1380} x2={540} y2={960} frame={f} seed="d" />
      <ImpactStar x={540} y={960} r={70 + 20 * Math.sin(f * 1.3)} />
    </Stage>
  );
};

const TableTop: React.FC = () => (
  <g>
    <Wall floorY={2000} window />
    <rect x={-200} y={-200} width={1480} height={1100} fill="#EFEBD9" opacity={0.55} />
    <path d="M -200 880 L 1280 880 L 1280 2200 L -200 2200 Z" fill={WOOD} stroke="#161514" strokeWidth={8} />
    <line x1={-200} y1={1500} x2={1280} y2={1500} stroke="#B8966F" strokeWidth={5} opacity={0.6} />
    <line x1={-200} y1={1740} x2={1280} y2={1740} stroke="#B8966F" strokeWidth={5} opacity={0.6} />
    <Plate x={540} y={1260} rx={300} ry={110} />
  </g>
);

// 5. Anime slow-motion reach (hero from left, uncle from right).
const Shot5: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 84, Easing.out(Easing.quad));
  const tw = 0.5 + 0.5 * Math.sin(f * 0.3);
  return (
    <Stage zoom={interpolate(f, [0, 84], [1, 1.12])} cy={1240}>
      <TableTop />
      <SpeedLines cx={540} cy={1240} frame={f} r0={360} />
      <Drumstick x={530} y={1230} s={2.0} rot={-6} />
      <Sparkle x={680} y={1120} r={30 + 16 * tw} />
      <ReachArm sx={-420} sy={900} hx={lerp(-160, 330, p)} hy={lerp(1100, 1200, p)} />
      <ReachArm sx={1500} sy={900} hx={lerp(1240, 760, p)} hy={lerp(1100, 1200, p)} />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 200 + i * 170 + Math.sin(f * 0.05 + i) * 20;
        const y = 1000 - ((f * 1.4 + i * 60) % 260);
        return (
          <path
            key={i}
            transform={`translate(${x} ${y}) scale(1.4)`}
            d="M 0 -20 C 12 -2, 16 8, 0 14 C -16 8, -12 -2, 0 -20 Z"
            fill="#AEDFF1"
            stroke="#161514"
            strokeWidth={3}
          />
        );
      })}
    </Stage>
  );
};

// 6. Amma's hand slams down and knocks both hands away.
const Shot6: React.FC = () => {
  const f = useCurrentFrame();
  const slam = prog(f, 0, 3, Easing.in(Easing.quad));
  const back = prog(f, 4, 11, Easing.out(Easing.quad));
  const sh = shake(f, 3, 14, 40);
  return (
    <Stage zoom={1.12} cy={1240} sh={sh}>
      <TableTop />
      <Drumstick x={530} y={1230} s={2.0} rot={-6} />
      <ReachArm sx={-420} sy={900} hx={lerp(330, -500, back)} hy={lerp(1200, 1000, back)} />
      <ReachArm sx={1500} sy={900} hx={lerp(760, 1580, back)} hy={lerp(1200, 1000, back)} />
      {f >= 3 && f < 12 && <ImpactStar x={540} y={1180} r={260} o={1 - prog(f, 6, 12)} />}
      <ReachArm sx={540} sy={-300} hx={540} hy={lerp(-80, 1090, slam)} sleeve={PINK_SLEEVE} width={54} palmDown />
    </Stage>
  );
};

// 7. Amma shouts at the hero.
const Shot7: React.FC = () => {
  const f = useCurrentFrame();
  const g = twos(f);
  return (
    <Stage sh={shake(f, 0, 8, 14)}>
      <Wall floorY={1700} />
      <Person
        kind="amma"
        x={540}
        y={1000 + 330 * 2.3}
        s={2.3}
        shirt={PINK}
        legs={false}
        armL={35}
        elbowL={-95}
        armR={100}
        elbowR={-10}
        lookX={0.6}
        brow={-1}
        mouth="shout"
        talk={flap(g, 6, 54)}
        anger
      />
      <Subtitle text="டேய்! Guest முன்னாடி மானத்த வாங்காத!" o={prog(f, 4, 8)} />
    </Stage>
  );
};

// 8. Amma gives the piece to the guest's kid.
const Shot8: React.FC = () => {
  const f = useCurrentFrame();
  const g = twos(f);
  const inP = prog(f, 4, 22);
  const outP = prog(f, 26, 40, Easing.in(Easing.quad));
  const hx = f < 26 ? lerp(-150, 470, inP) : lerp(470, -400, outP);
  const hy = f < 26 ? lerp(900, 1480, inP) : lerp(1480, 800, outP);
  const placed = f >= 24;
  const tw = 0.5 + 0.5 * Math.sin(f * 0.6);
  return (
    <Stage zoom={interpolate(f, [0, 60], [1, 1.05])} cy={1000}>
      <Wall floorY={1500} />
      <Person
        kind="kid"
        x={560}
        y={860 + 330 * 2.5}
        s={2.5}
        shirt={YELLOW}
        legs={false}
        lookX={placed ? 0 : -0.3}
        lookY={0.7}
        pupil={1.25}
        shine
        blush
        mouth={placed ? "grin" : "o"}
      />
      <path d="M -200 1380 L 1280 1380 L 1280 2200 L -200 2200 Z" fill={WOOD} stroke="#161514" strokeWidth={8} />
      <Plate x={560} y={1560} rx={230} ry={80} />
      {placed && <Drumstick x={560} y={1540} s={1.5} rot={-10} />}
      {!placed && <Drumstick x={hx + 60} y={hy + 50} s={1.5} rot={-10} />}
      <ReachArm sx={-500} sy={500} hx={hx} hy={hy} sleeve={PINK_SLEEVE} width={40} palmDown />
      {placed && (
        <>
          <Sparkle x={300} y={700} r={26 + 14 * tw} />
          <Sparkle x={830} y={640} r={20 + 14 * (1 - tw)} />
          <Sparkle x={860} y={1000} r={16 + 10 * tw} />
        </>
      )}
      <Subtitle text="நீ சாப்பிடு கண்ணா 🥰" o={prog(f, 8, 12) * (1 - prog(f, 52, 58))} y={1820} />
    </Stage>
  );
};

// 9a. Kid takes one bite... "vayiru full".
const Shot9: React.FC = () => {
  const f = useCurrentFrame();
  const g = twos(f);
  const push = prog(f, 26, 34, Easing.in(Easing.quad));
  const mouth = g < 4 ? "o" : g < 12 ? "chew" : "talk";
  const talk = g < 12 ? flap(g, 4, 12, 1.4) : flap(g, 12, 32);
  return (
    <Stage cy={900}>
      <Wall floorY={2000} window={false} />
      <Person
        kind="kid"
        x={540}
        y={880 + 330 * 3.4}
        s={3.4}
        shirt={YELLOW}
        legs={false}
        armL={5}
        armR={5}
        lookX={-0.3}
        lookY={0.1}
        lid={g >= 12 ? 0.45 : 0}
        mouth={mouth}
        talk={talk}
      />
      <Drumstick x={lerp(760, 1400, push)} y={1150} s={2.2} rot={-30} bite={f >= 4} />
      <circle cx={lerp(760, 1400, push) + 150} cy={1060} r={40} fill="#161514" />
      <Subtitle text="எனக்கு வேணாம்… வயிறு full" o={prog(f, 12, 15)} y={1760} />
    </Stage>
  );
};

// 9b. The bitten piece drops into the dustbin.
const Shot9b: React.FC = () => {
  const f = useCurrentFrame();
  const fall = prog(f, 0, 8, Easing.in(Easing.quad));
  const lid = f < 9 ? -70 : interpolate(f, [9, 11], [-70, 0], { extrapolateRight: "clamp" });
  return (
    <Stage sh={shake(f, 9, 7, 18)}>
      <Wall floorY={1400} window={false} />
      {f < 9 && <Drumstick x={540} y={lerp(600, 1330, fall)} s={1.6} rot={f * 40} bite />}
      <Dustbin x={540} y={1500} lidAngle={lid} />
    </Stage>
  );
};

// 10. Hero cries, his soul leaves his body. Cut to blank at the end.
const Shot10: React.FC = () => {
  const f = useCurrentFrame();
  const g = twos(f);
  const s = interpolate(f, [0, 62], [3.6, 4.3]);
  const ghostP = prog(f, 14, 60, Easing.out(Easing.quad));
  if (f >= 62) return <AbsoluteFill style={{ background: CREAM }} />;
  return (
    <Stage>
      <Wall floorY={2000} window={false} />
      <Person
        kind="hero"
        x={540}
        y={950 + 330 * s}
        s={s}
        shirt={GREEN}
        legs={false}
        armL={5}
        armR={5}
        lookY={0.2}
        lid={0.25}
        sad
        brow={0.3}
        mouth="cry"
        talk={0.5 + 0.5 * Math.abs(Math.sin(g * 0.6))}
        tears={interpolate(f, [0, 30], [0.3, 1], { extrapolateRight: "clamp" })}
      />
      {f >= 14 && (
        <Person
          kind="hero"
          x={540 + Math.sin(f * 0.18) * 30}
          y={lerp(900, 480, ghostP) + 330 * 1.5}
          s={1.5}
          shirt="#F4F8FF"
          armL={60}
          armR={60}
          elbowL={40}
          elbowR={40}
          lid={0.5}
          mouth="o"
          opacity={0.5 * prog(f, 14, 22)}
        />
      )}
    </Stage>
  );
};

const SHOTS: { from: number; dur: number; C: React.FC }[] = [
  { from: 0, dur: 48, C: Shot1 },
  { from: 48, dur: 36, C: Shot2 },
  { from: 84, dur: 36, C: Shot3 },
  { from: 120, dur: 36, C: Shot4 },
  { from: 156, dur: 84, C: Shot5 },
  { from: 240, dur: 24, C: Shot6 },
  { from: 264, dur: 60, C: Shot7 },
  { from: 324, dur: 60, C: Shot8 },
  { from: 384, dur: 36, C: Shot9 },
  { from: 420, dur: 16, C: Shot9b },
  { from: 436, dur: 68, C: Shot10 },
];

export const ChickenShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      {SHOTS.map(({ from, dur, C }) => (
        <Sequence key={from} from={from} durationInFrames={dur}>
          <C />
        </Sequence>
      ))}
      {frame < 498 && (
        <AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <Caption />
          </svg>
        </AbsoluteFill>
      )}
      <Audio src={staticFile("chicken/mix.wav")} />
    </AbsoluteFill>
  );
};
