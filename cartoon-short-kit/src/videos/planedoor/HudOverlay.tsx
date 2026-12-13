// 1080x1920 Remotion HTML+SVG HUD overlay for the 79.5s English Airplane Plug-Door Short
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  CALLOUTS,
  CheckStatus,
  F_CTA_START,
  F_LOCK_ALT,
  F_SUV_START,
  PlaneDoorState,
  camAt,
  clamp,
  projectToScreen,
  ramp,
} from "./timeline";

const FONT_ENG = "'Segoe UI', 'Inter', sans-serif";

const CheckItem: React.FC<{ label: string; sub: string; status: CheckStatus }> = ({ label, sub, status }) => {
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
        background: done ? "rgba(20, 83, 45, 0.90)" : "rgba(24, 24, 27, 0.82)",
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
          fontFamily: FONT_ENG,
          flexShrink: 0,
        }}
      >
        {done ? "✓" : "?"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.12 }}>
        <span style={{ color: "#ffffff", fontSize: 22, fontWeight: 800, fontFamily: FONT_ENG }}>{label}</span>
        <span style={{ color: done ? "#bbf7d0" : "#fde68a", fontSize: 16, fontWeight: 700, fontFamily: FONT_ENG }}>
          {sub}
        </span>
      </div>
    </div>
  );
};

export const HudOverlay: React.FC<{ frame: number; st: PlaneDoorState }> = ({ frame, st }) => {
  const pose = camAt(frame);

  const activeCallouts = CALLOUTS.filter((c) => frame >= c.start && frame <= c.end).map((c) => {
    const fadeIn = ramp(frame, c.start, c.start + 8);
    const fadeOut = 1 - ramp(frame, c.end - 8, c.end);
    const alpha = clamp(fadeIn * fadeOut);
    const [ax, ay] = projectToScreen(c.anchor(st), pose);
    const lx = (c.labelPos[0] / 100) * 1080;
    const ly = (c.labelPos[1] / 100) * 1920;
    return { c, alpha, ax: clamp(ax, 60, 1020), ay: clamp(ay, 160, 1740), lx, ly };
  });

  const altPct = clamp(st.altitudeFt / 42000);
  const altColor = st.altitudeFt > 30000 ? "#38bdf8" : "#fbbf24";
  const tonAlpha = st.show12TonBadge ? ramp(frame, F_SUV_START + 15, F_SUV_START + 30) : 0;
  const lockAlpha = st.showPlugLockBadge ? ramp(frame, F_LOCK_ALT, F_LOCK_ALT + 14) : 0;
  const finaleAlpha = st.showFinaleBanner ? ramp(frame, F_CTA_START - 4, F_CTA_START + 12) : 0;
  const ctaAlpha = st.showSubscribeCta ? ramp(frame, F_CTA_START + 8, F_CTA_START + 22) : 0;
  const flashAlpha = frame >= 4 && frame <= 8 ? (1 - (frame - 4) / 5) * 0.42 : 0;

  const hookBannerAlpha = frame < 95 ? ramp(frame, 0, 8) * (1 - ramp(frame, 80, 94)) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {flashAlpha > 0.01 && <AbsoluteFill style={{ background: `rgba(255, 251, 235, ${flashAlpha})` }} />}

      {/* 0-3s High-Retention Viral Hook Banner for YT Shorts / IG Reels / FB Reels */}
      {hookBannerAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 130,
            transform: `translateX(-50%) scale(${0.92 + Math.min(1, frame / 10) * 0.08})`,
            opacity: hookBannerAlpha,
            padding: "14px 28px",
            borderRadius: 16,
            background: "linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)",
            border: "3px solid #fde047",
            boxShadow: "0 12px 32px rgba(0,0,0,0.55)",
            textAlign: "center",
            maxWidth: 940,
          }}
        >
          <div style={{ fontFamily: FONT_ENG, fontSize: 34, fontWeight: 900, color: "#ffffff", letterSpacing: 0.4, whiteSpace: "nowrap" }}>
            CAN YOU OPEN A PLANE DOOR MID-FLIGHT? 😱
          </div>
        </div>
      )}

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
              padding: "12px 26px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.88)",
              border: `2.5px solid ${accent}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_ENG,
                fontSize: 33,
                fontWeight: 900,
                color: accent,
                textShadow: "0 3px 6px rgba(0,0,0,0.95)",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {c.title}
            </div>
            {c.sub && (
              <div style={{ fontFamily: FONT_ENG, fontSize: 21, fontWeight: 700, color: "#f8fafc", marginTop: 4 }}>
                {c.sub}
              </div>
            )}
          </div>
        );
      })}

      {/* Top-Left 3-Step Progressive Checklist */}
      {st.checklist.visible && (
        <div style={{ position: "absolute", top: 118, left: 32, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <CheckItem label="Pressurized Cabin" sub="Flying Soda Can (12 Tons)" status={st.checklist.cabin} />
          <CheckItem label="Oversized Plug Door" sub="Wider Than Doorframe" status={st.checklist.plug} />
          <CheckItem label="Inward-First Seal" sub="Air Pressure Locks It Shut" status={st.checklist.seal} />
        </div>
      )}

      {/* Right-Side Altitude Gauge */}
      {st.showAltGauge && (
        <div
          style={{
            position: "absolute",
            right: 28,
            top: 410,
            width: 170,
            padding: "14px 10px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.86)",
            border: `2.5px solid ${altColor}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
          }}
        >
          <div style={{ color: "#e2e8f0", fontFamily: FONT_ENG, fontSize: 17, fontWeight: 800, whiteSpace: "nowrap" }}>
            ALTITUDE
          </div>
          <div style={{ width: 22, height: 170, borderRadius: 11, background: "rgba(255,255,255,0.14)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${altPct * 100}%`, background: altColor, borderRadius: 11 }} />
          </div>
          <div style={{ color: altColor, fontFamily: "monospace", fontSize: 23, fontWeight: 900, whiteSpace: "nowrap" }}>
            {st.altitudeFt.toLocaleString()} FT
          </div>
        </div>
      )}

      {/* 12 TONS Badge */}
      {tonAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 28,
            top: 135,
            opacity: tonAlpha,
            padding: "14px 20px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.90)",
            border: "3px solid #facc15",
            boxShadow: "0 10px 28px rgba(0,0,0,0.52)",
            textAlign: "right",
          }}
        >
          <div style={{ fontFamily: FONT_ENG, fontSize: 18, fontWeight: 800, color: "#93c5fd" }}>CABIN FORCE</div>
          <div style={{ fontFamily: "monospace", fontSize: 28, fontWeight: 900, color: "#facc15", marginTop: 4 }}>
            12 TONS = 6 SUVs
          </div>
        </div>
      )}

      {/* Air-Locked Shut Badge */}
      {lockAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 28,
            top: 255,
            opacity: lockAlpha,
            padding: "12px 18px",
            borderRadius: 14,
            background: "rgba(20, 83, 45, 0.92)",
            border: "3px solid #4ade80",
            textAlign: "right",
          }}
        >
          <div style={{ fontFamily: "monospace", fontSize: 24, fontWeight: 900, color: "#4ade80" }}>AIR-LOCKED 🔒✓</div>
        </div>
      )}

      {/* Finale Banner + Subscribe & Share */}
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
              background: "linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(30,58,138,0.92) 100%)",
              border: "3.5px solid #ffd54f",
              boxShadow: "0 14px 40px rgba(0,0,0,0.58)",
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: FONT_ENG, fontSize: 36, fontWeight: 900, color: "#ffd54f", lineHeight: 1.25 }}>
              12 Tons of Cabin Air = Unbreakable Plug Door! ✈️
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
              <span style={{ color: "#ffffff", fontSize: 30, fontWeight: 900, fontFamily: FONT_ENG, letterSpacing: 0.6 }}>
                ▶ SUBSCRIBE & SHARE
              </span>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
