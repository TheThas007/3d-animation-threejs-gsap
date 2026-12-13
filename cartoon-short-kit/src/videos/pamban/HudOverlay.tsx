// 1080x1920 Remotion HTML+SVG HUD overlay for the 91.5s Tamil Pamban Sea Bridge Short:
// - Top-left 4-item progressive checklist (? -> ✓)
// - 3D-to-2D projected SVG leader lines + bold Tamil/English comedy & engineering callouts
// - Right-side Live Scherzer Span Angle Gauge (0° -> 81° SALAM!)
// - 1914 Heritage Badge, 300T -> 0T Counterweight Balance Badge, Iron Shear Lock Badge
// - Golden Tamil Finale Banner + Bouncing Subscribe & Share CTA
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  CALLOUTS,
  CheckStatus,
  F_CTA_START,
  F_CW_START,
  F_HAND_START,
  F_HERITAGE_SUN,
  F_LOCK_SHUT,
  PambanState,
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
        gap: 10,
        padding: "7px 14px",
        borderRadius: 11,
        background: done ? "rgba(20, 83, 45, 0.90)" : "rgba(24, 24, 27, 0.80)",
        border: `2px solid ${done ? "#4ade80" : "#f59e0b"}`,
        boxShadow: done ? "0 4px 16px rgba(34,197,94,0.3)" : "0 4px 12px rgba(0,0,0,0.4)",
        marginBottom: 7,
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: done ? "#22c55e" : "#d97706",
          color: "#052e16",
          fontWeight: 900,
          fontSize: 19,
          fontFamily: FONT_TAMIL,
          flexShrink: 0,
        }}
      >
        {done ? "✓" : "?"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.12 }}>
        <span style={{ color: "#ffffff", fontSize: 21, fontWeight: 800, fontFamily: FONT_TAMIL }}>{label}</span>
        <span style={{ color: done ? "#bbf7d0" : "#fde68a", fontSize: 17, fontWeight: 700, fontFamily: FONT_TAMIL }}>
          {tamil}
        </span>
      </div>
    </div>
  );
};

export const HudOverlay: React.FC<{ frame: number; st: PambanState }> = ({ frame, st }) => {
  const pose = camAt(frame);

  const activeCallouts = CALLOUTS.filter((c) => frame >= c.start && frame <= c.end).map((c) => {
    const fadeIn = ramp(frame, c.start, c.start + 8);
    const fadeOut = 1 - ramp(frame, c.end - 8, c.end);
    const alpha = clamp(fadeIn * fadeOut);
    const [ax, ay] = projectToScreen(c.anchor(st), pose);
    const lx = (c.labelPos[0] / 100) * 1080;
    const ly = (c.labelPos[1] / 100) * 1920;
    return { c, alpha, ax: clamp(ax, 60, 1020), ay: clamp(ay, 170, 1730), lx, ly };
  });

  const activeAngle = st.shotId === 7 ? st.macroAngleDeg : st.spanAngleDeg;
  const anglePct = clamp(activeAngle / 85);
  const angleColor = activeAngle > 65 ? "#4ade80" : activeAngle > 20 ? "#fbbf24" : "#38bdf8";

  const herAlpha = st.showHeritageBadge
    ? frame < 700
      ? ramp(frame, F_HAND_START + 8, F_HAND_START + 20)
      : ramp(frame, F_HERITAGE_SUN, F_HERITAGE_SUN + 16)
    : 0;
  const effortAlpha = st.showEffortBadge ? ramp(frame, F_CW_START + 25, F_CW_START + 40) : 0;
  const lockAlpha = st.showLockBadge ? ramp(frame, F_LOCK_SHUT, F_LOCK_SHUT + 12) : 0;
  const finaleAlpha = st.showFinaleBanner ? ramp(frame, F_CTA_START - 6, F_CTA_START + 12) : 0;
  const ctaAlpha = st.showSubscribeCta ? ramp(frame, F_CTA_START + 8, F_CTA_START + 22) : 0;
  const flashAlpha = frame >= 3 && frame <= 7 ? (1 - (frame - 3) / 5) * 0.42 : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 0. Instant 0.1s Hook Impact Flash on "படார்னு!" */}
      {flashAlpha > 0.01 && (
        <AbsoluteFill style={{ background: `rgba(255, 251, 235, ${flashAlpha})` }} />
      )}

      {/* 1. 3D-Projected SVG Callout Leader Lines */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {activeCallouts.map(({ c, alpha, ax, ay, lx, ly }) => {
          const accent = c.accent || "#ffd54f";
          const midY = ly + (ay > ly ? 46 : -46);
          return (
            <g key={c.id} opacity={alpha}>
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke="#0f172a" strokeWidth={7} strokeLinecap="round" />
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke={accent} strokeWidth={3.5} strokeLinecap="round" />
              <circle cx={ax} cy={ay} r={14} fill="rgba(15,23,42,0.8)" stroke={accent} strokeWidth={3.5} />
              <circle cx={ax} cy={ay} r={6} fill="#ffffff" />
            </g>
          );
        })}
      </svg>

      {/* 2. Bold Tamil + English Callouts */}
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
              maxWidth: 940,
              padding: "12px 24px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.88)",
              border: `2.5px solid ${accent}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: c.tamil.length > 28 ? 27 : 33,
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
              <div style={{ fontFamily: FONT_TAMIL, fontSize: 20, fontWeight: 700, color: "#f8fafc", marginTop: 4 }}>
                {c.sub}
              </div>
            )}
          </div>
        );
      })}

      {/* 3. Top-Left 4-Item Progressive Engineering Checklist HUD */}
      {st.checklist.visible && (
        <div style={{ position: "absolute", top: 118, left: 32, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <CheckItem label="Dual Split Span" tamil="ரெண்டு துண்டு பாலம்" status={st.checklist.split} />
          <CheckItem label="Rear Counterweight" tamil="பின்பக்க ராட்சத எடை" status={st.checklist.counterweight} />
          <CheckItem label="Rolling Gear Track" tamil="வளைவான பற்சக்கரம்" status={st.checklist.gear} />
          <CheckItem label="Center Shear Lock" tamil="இரும்புத் தாழ்ப்பாள்" status={st.checklist.lock} />
        </div>
      )}

      {/* 4. Right-Side Live Bridge Lift Angle Gauge */}
      {st.showAngleGauge && (
        <div
          style={{
            position: "absolute",
            right: 28,
            top: st.shotId === 7 ? 130 : 410,
            width: 172,
            padding: "14px 10px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.86)",
            border: `2.5px solid ${angleColor}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
          }}
        >
          <div style={{ color: "#e2e8f0", fontFamily: FONT_TAMIL, fontSize: 16, fontWeight: 800, whiteSpace: "nowrap" }}>
            பாலம் கோணம்
          </div>
          <div style={{ width: 22, height: 180, borderRadius: 11, background: "rgba(255,255,255,0.14)", position: "relative", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `${anglePct * 100}%`,
                background: angleColor,
                borderRadius: 11,
              }}
            />
          </div>
          <div style={{ color: angleColor, fontFamily: "monospace", fontSize: 28, fontWeight: 900, whiteSpace: "nowrap" }}>
            {Math.round(activeAngle)}°
          </div>
          <div style={{ color: angleColor, fontFamily: FONT_TAMIL, fontSize: 16, fontWeight: 900, whiteSpace: "nowrap" }}>
            {activeAngle > 65 ? "சலாம்! ✓" : activeAngle > 15 ? "LIFTING" : "LOCKED"}
          </div>
        </div>
      )}

      {/* 5. Top-Right 300T -> ~0T Counterweight Balance Annunciator */}
      {effortAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 32,
            top: 140,
            opacity: effortAlpha,
            padding: "14px 18px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.90)",
            border: "3px solid #facc15",
            boxShadow: "0 10px 28px rgba(0,0,0,0.52)",
            textAlign: "right",
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 18, fontWeight: 800, color: "#93c5fd", whiteSpace: "nowrap" }}>
            NET LIFT WEIGHT
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 26, fontWeight: 900, color: "#facc15", marginTop: 4, whiteSpace: "nowrap" }}>
            300T → {st.effortTon}T ✓
          </div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 17, fontWeight: 700, color: "#fef08a", marginTop: 2, whiteSpace: "nowrap" }}>
            பாரம் ஜீரோ ஆச்சு!
          </div>
        </div>
      )}

      {/* 6. Top-Right Center Shear Lock Badge */}
      {lockAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 32,
            top: 140,
            opacity: lockAlpha,
            padding: "14px 18px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.90)",
            border: "3px solid #4ade80",
            boxShadow: "0 10px 28px rgba(0,0,0,0.52)",
            textAlign: "right",
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 18, fontWeight: 800, color: "#86efac", whiteSpace: "nowrap" }}>
            SHEAR LOCK
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 25, fontWeight: 900, color: "#4ade80", marginTop: 4, whiteSpace: "nowrap" }}>
            LOCKED 🔒✓
          </div>
        </div>
      )}

      {/* 7. Bottom Heritage Badge */}
      {herAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 225,
            transform: "translateX(-50%)",
            opacity: herAlpha,
            padding: "14px 30px",
            borderRadius: 18,
            background: "rgba(15, 23, 42, 0.90)",
            border: "3px solid #ffd54f",
            boxShadow: "0 12px 30px rgba(0,0,0,0.52)",
            textAlign: "center",
            maxWidth: 940,
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 31, fontWeight: 900, color: "#ffd54f", whiteSpace: "nowrap" }}>
            1914 · பாம்பன் கடல் பாலம் (300 TONS)
          </div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 20, fontWeight: 700, color: "#bae6fd", marginTop: 4, whiteSpace: "nowrap" }}>
            ZERO ELECTRICITY · MANUAL HAND-CRANKED LIFT!
          </div>
        </div>
      )}

      {/* 8. Golden Finale Banner + Subscribe & Share Pill */}
      {finaleAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            bottom: 210,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              width: "100%",
              opacity: finaleAlpha,
              transform: `translateY(${(1 - finaleAlpha) * 24}px)`,
              padding: "20px 26px",
              borderRadius: 22,
              background: "linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(124,45,18,0.92) 100%)",
              border: "3.5px solid #ffd54f",
              boxShadow: "0 14px 40px rgba(0,0,0,0.58)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: 35,
                fontWeight: 900,
                color: "#ffd54f",
                textShadow: "0 3px 8px rgba(0,0,0,0.95)",
                lineHeight: 1.28,
              }}
            >
              1914 பாம்பன் பாலம் — கரண்ட் இல்லாம செம இன்ஜினியரிங்! 😄
            </div>
          </div>

          {ctaAlpha > 0.01 && (
            <div
              style={{
                opacity: ctaAlpha,
                transform: `scale(${0.86 + ctaAlpha * 0.14 + Math.sin(frame * 0.25) * 0.03})`,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "14px 34px",
                borderRadius: 999,
                background: "linear-gradient(90deg, #dc2626 0%, #ef4444 100%)",
                border: "3px solid #ffffff",
                boxShadow: "0 10px 30px rgba(220,38,38,0.55)",
              }}
            >
              <span style={{ color: "#ffffff", fontSize: 30, fontWeight: 900, fontFamily: FONT_TAMIL, letterSpacing: 0.6 }}>
                ▶ SUBSCRIBE & SHARE
              </span>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
