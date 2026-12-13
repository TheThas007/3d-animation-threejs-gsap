// 1080x1920 Remotion HTML+SVG HUD overlay matching the GMG Creations / 3D Cutaway Shorts style:
// - Top-left progressive build checklist (? -> ✓)
// - 3D-to-2D projected SVG leader lines + bold Tamil/English engineering callout labels
// - Vertical 20-story height ruler & live downward speed meter
// - Impact countdown badges (1, 2, 3) & signature bottom-center Tamil payoff banner
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  CALLOUTS,
  CAR_TOP_Y,
  CheckStatus,
  ElevatorState,
  F_FINALE,
  F_SNAP1,
  F_SNAP2,
  F_SNAP3,
  camAt,
  clamp,
  projectToScreen,
  ramp,
} from "./timeline";

const FONT_TAMIL = "'Nirmala UI', 'Segoe UI', sans-serif";

const CheckItem: React.FC<{ label: string; tamil: string; status: CheckStatus }> = ({ label, tamil, status }) => {
  if (status === "hidden") return null;
  const done = status === "done";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 18px",
        borderRadius: 12,
        background: done ? "rgba(20, 83, 45, 0.90)" : "rgba(24, 24, 27, 0.78)",
        border: `2.5px solid ${done ? "#4ade80" : "#f59e0b"}`,
        boxShadow: done ? "0 6px 20px rgba(34,197,94,0.32)" : "0 4px 14px rgba(0,0,0,0.45)",
        marginBottom: 10,
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: done ? "#22c55e" : "#d97706",
          color: "#052e16",
          fontWeight: 900,
          fontSize: 22,
          fontFamily: FONT_TAMIL,
          flexShrink: 0,
        }}
      >
        {done ? "✓" : "?"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
        <span style={{ color: "#ffffff", fontSize: 26, fontWeight: 800, fontFamily: FONT_TAMIL, letterSpacing: 0.2 }}>
          {label}
        </span>
        <span style={{ color: done ? "#bbf7d0" : "#fde68a", fontSize: 20, fontWeight: 700, fontFamily: FONT_TAMIL }}>
          {tamil}
        </span>
      </div>
    </div>
  );
};

export const HudOverlay: React.FC<{ frame: number; st: ElevatorState }> = ({ frame, st }) => {
  const pose = camAt(frame, st);

  // Active 3D-projected callouts for this frame
  const activeCallouts = CALLOUTS.filter((c) => frame >= c.start && frame <= c.end).map((c) => {
    const fadeIn = ramp(frame, c.start, c.start + 8);
    const fadeOut = 1 - ramp(frame, c.end - 8, c.end);
    const alpha = clamp(fadeIn * fadeOut);
    const [ax, ay] = projectToScreen(c.anchor(st), pose);
    const lx = (c.labelPos[0] / 100) * 1080;
    const ly = (c.labelPos[1] / 100) * 1920;
    return { c, alpha, ax: clamp(ax, 60, 1020), ay: clamp(ay, 160, 1760), lx, ly };
  });

  // Live floor number (1..20) & height in feet (0..200)
  const floorNum = Math.max(1, Math.min(20, Math.round((st.carY / CAR_TOP_Y) * 19) + 1));
  const feetNum = Math.round((st.carY / CAR_TOP_Y) * 200);
  const speedPct = clamp(st.speedMs / 16.0);
  const speedColor = st.speedMs > 5 ? "#ef4444" : st.speedMs > 0.2 ? "#f59e0b" : "#22c55e";

  // Countdown badge punch scale
  const cdOrigin = st.countdownNum === 3 ? F_SNAP3 : st.countdownNum === 2 ? F_SNAP2 : F_SNAP1;
  const cdAge = frame - cdOrigin;
  const cdScale = st.countdownNum ? 1.0 + Math.max(0, 1 - Math.abs(cdAge) / 8) * 0.28 : 1;

  // Finale banner animation
  const finaleAlpha = st.showFinaleBanner ? ramp(frame, F_FINALE + 12, F_FINALE + 32) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 1. 3D-Projected SVG Callout Leader Lines & Target Dots */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {activeCallouts.map(({ c, alpha, ax, ay, lx, ly }) => {
          const accent = c.accent || "#ffd54f";
          const midY = ly + (ay > ly ? 48 : -48);
          return (
            <g key={c.id} opacity={alpha}>
              {/* Outer dark stroke for legibility over bright sunlit sky & concrete */}
              <polyline
                points={`${ax},${ay} ${lx},${midY}`}
                fill="none"
                stroke="#0f172a"
                strokeWidth={7}
                strokeLinecap="round"
              />
              <polyline
                points={`${ax},${ay} ${lx},${midY}`}
                fill="none"
                stroke={accent}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              <circle cx={ax} cy={ay} r={14} fill="rgba(15,23,42,0.75)" stroke={accent} strokeWidth={3.5} />
              <circle cx={ax} cy={ay} r={6} fill="#ffffff" />
            </g>
          );
        })}
      </svg>

      {/* 2. Callout Labels (bold Tamil + English tag, matching reference GMG style) */}
      {activeCallouts.map(({ c, alpha, lx, ly }) => {
        const accent = c.accent || "#ffd54f";
        return (
          <div
            key={c.id}
            style={{
              position: "absolute",
              left: lx,
              top: ly,
              transform: "translate(-50%, -50%)",
              opacity: alpha,
              textAlign: "center",
              maxWidth: 880,
              padding: "12px 26px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.82)",
              border: `2.5px solid ${accent}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: c.tamil.length > 20 ? 32 : 38,
                fontWeight: 900,
                color: accent,
                textShadow: "0 3px 6px rgba(0,0,0,0.95)",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {c.tamil}
            </div>
            {c.sub && (
              <div
                style={{
                  fontFamily: FONT_TAMIL,
                  fontSize: 23,
                  fontWeight: 700,
                  color: "#f8fafc",
                  marginTop: 4,
                  letterSpacing: 0.4,
                }}
              >
                {c.sub}
              </div>
            )}
          </div>
        );
      })}

      {/* 3. Top-Left Progressive Engineering Build Checklist HUD */}
      {st.checklist.visible && (
        <div
          style={{
            position: "absolute",
            top: 130,
            left: 38,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          <CheckItem label="Overspeed Governor" tamil="அதிவேகக் கட்டுப்பாடு" status={st.checklist.governor} />
          <CheckItem label="Wedge Safety Brake" tamil="பிடிமான இயந்திரம்" status={st.checklist.wedge} />
          <CheckItem label="Hydraulic Buffer" tamil="ஹைட்ராலிக் தாங்கி" status={st.checklist.buffer} />
        </div>
      )}

      {/* 4. Vertical 20-Story Height Ruler (left edge during Hook/Question/Fall, matching ref_1!) */}
      {st.showHeightRuler && (
        <div
          style={{
            position: "absolute",
            left: 34,
            bottom: 360,
            height: 760,
            width: 112,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 8px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.72)",
            border: "2px solid rgba(255,255,255,0.22)",
          }}
        >
          <div style={{ color: "#ffd54f", fontFamily: FONT_TAMIL, fontSize: 22, fontWeight: 900, textAlign: "center" }}>
            200 அடி
          </div>
          <div style={{ position: "relative", width: 16, flex: 1, margin: "12px 0", borderRadius: 8, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `${clamp(st.carY / CAR_TOP_Y) * 100}%`,
                background: "linear-gradient(180deg, #38bdf8 0%, #0284c7 100%)",
                borderRadius: 8,
              }}
            />
          </div>
          <div style={{ color: "#ffffff", fontFamily: FONT_TAMIL, fontSize: 24, fontWeight: 900, textAlign: "center" }}>
            {floorNum}F
          </div>
          <div style={{ color: "#94a3b8", fontFamily: FONT_TAMIL, fontSize: 18, fontWeight: 700 }}>
            {feetNum} ft
          </div>
        </div>
      )}

      {/* 5. Live Vertical Speedometer Bar (right edge during Snap -> Brake -> Buffer) */}
      {st.showSpeedometer && (
        <div
          style={{
            position: "absolute",
            right: 36,
            top: 480,
            width: 126,
            padding: "16px 12px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.80)",
            border: `2.5px solid ${speedColor}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ color: "#e2e8f0", fontFamily: FONT_TAMIL, fontSize: 20, fontWeight: 800 }}>வேகம்</div>
          <div style={{ width: 22, height: 220, borderRadius: 11, background: "rgba(255,255,255,0.14)", position: "relative", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `${speedPct * 100}%`,
                background: speedColor,
                borderRadius: 11,
              }}
            />
          </div>
          <div style={{ color: speedColor, fontFamily: "monospace", fontSize: 26, fontWeight: 900 }}>
            {st.speedMs.toFixed(1)}
          </div>
          <div style={{ color: "#cbd5e1", fontSize: 18, fontWeight: 700 }}>
            {st.speedMs < 0.05 ? "SAFE ✓" : "m/s ↓"}
          </div>
        </div>
      )}

      {/* 6. Dramatic Impact Countdown Badges ("1", "2", "3") on Cable Snaps */}
      {st.countdownNum > 0 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            transform: `translate(-50%, -50%) scale(${cdScale})`,
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(239,68,68,0.92) 0%, rgba(153,27,27,0.88) 100%)",
            border: "6px solid #fde047",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            fontSize: 108,
            fontWeight: 900,
            fontFamily: FONT_TAMIL,
            boxShadow: "0 0 48px rgba(239,68,68,0.75)",
          }}
        >
          {st.countdownNum}
        </div>
      )}

      {/* 7. Green Safety Confirmation Flash ("உண்மையில் அது கீழே விழாது ✓") */}
      {st.heroCheckFlash > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "42%",
            transform: `translate(-50%, -50%) scale(${0.88 + st.heroCheckFlash * 0.14})`,
            opacity: st.heroCheckFlash,
            padding: "20px 38px",
            borderRadius: 24,
            background: "rgba(20, 83, 45, 0.92)",
            border: "4px solid #4ade80",
            boxShadow: "0 12px 40px rgba(34,197,94,0.45)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 64, color: "#4ade80", fontWeight: 900, lineHeight: 1 }}>✓</div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 44, fontWeight: 900, color: "#ffffff", marginTop: 8 }}>
            கீழே விழாது!
          </div>
        </div>
      )}

      {/* 8. Signature Bottom-Center Tamil Finale Payoff Banner (matching ref_1..ref_5!) */}
      {finaleAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 54,
            right: 54,
            bottom: 230,
            opacity: finaleAlpha,
            transform: `translateY(${(1 - finaleAlpha) * 28}px)`,
            padding: "24px 30px",
            borderRadius: 22,
            background: "linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(20,83,45,0.92) 100%)",
            border: "3.5px solid #ffd54f",
            boxShadow: "0 14px 40px rgba(0,0,0,0.6)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT_TAMIL,
              fontSize: 44,
              fontWeight: 900,
              color: "#ffd54f",
              textShadow: "0 3px 8px rgba(0,0,0,0.95)",
              lineHeight: 1.32,
            }}
          >
            நீங்கள் ஒரு பாதுகாப்பான லிஃப்டை உருவாக்கிவிட்டீர்கள்!
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
