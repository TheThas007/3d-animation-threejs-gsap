// 1080x1920 Remotion HTML+SVG HUD overlay for the 74.5s Tamil Iranaimadu Tank (Kilinochchi, 1902) Cutaway Short:
// - Top-left 5-item progressive checklist (? -> ✓)
// - 3D-to-2D projected SVG leader lines + bold Tamil/English engineering callouts
// - Right-side Live Reservoir Depth Gauge (36 FT Full Supply -> 41 FT FLOOD! / BREACH!)
// - Historic "1902 · IRANAIMADU TANK" Hook Badge, Sluice "110 -> 24 kPa ✓" Pressure Drop Badge
// - Signature Tamil Finale Payoff Banner + Subscribe & Share CTA
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  CALLOUTS,
  CheckStatus,
  F_CTA_SHOW,
  F_FINALE,
  F_WHEEL_TURN,
  TankState,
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
        <span style={{ color: "#ffffff", fontSize: 22, fontWeight: 800, fontFamily: FONT_TAMIL }}>{label}</span>
        <span style={{ color: done ? "#bbf7d0" : "#fde68a", fontSize: 17, fontWeight: 700, fontFamily: FONT_TAMIL }}>
          {tamil}
        </span>
      </div>
    </div>
  );
};

export const HudOverlay: React.FC<{ frame: number; st: TankState }> = ({ frame, st }) => {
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

  const depthPct = clamp(st.waterLevelFt / 44);
  const depthColor = st.waterGaugeDanger ? "#ef4444" : st.shotId === 4 ? "#22c55e" : "#38bdf8";
  const depthStatus =
    st.shotId === 3 && st.breachProgress > 0.05
      ? "BREACH! ✗"
      : st.waterLevelFt > 38.5
        ? "FLOOD! ⚠"
        : st.shotId === 4 && st.clayCoreBuild > 0.7
          ? "SEALED ✓"
          : st.shotId === 7 && st.radialGateOpen > 0.5
            ? "SAFE ✓"
            : "36 FT FULL";

  const histAlpha = st.showHistoricBadge ? ramp(frame, 16, 28) * (1 - ramp(frame, 336, 344)) : 0;
  const pressAlpha = st.showPressureDropBadge ? ramp(frame, F_WHEEL_TURN + 10, F_WHEEL_TURN + 22) : 0;
  const finaleAlpha = st.showFinaleBanner ? ramp(frame, F_FINALE + 14, F_FINALE + 34) : 0;
  const ctaAlpha = st.showSubscribeCta ? ramp(frame, F_CTA_SHOW, F_CTA_SHOW + 14) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 1. 3D-Projected SVG Callout Leader Lines */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {activeCallouts.map(({ c, alpha, ax, ay, lx, ly }) => {
          const accent = c.accent || "#ffd54f";
          const midY = ly + (ay > ly ? 48 : -48);
          return (
            <g key={c.id} opacity={alpha}>
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke="#0f172a" strokeWidth={7} strokeLinecap="round" />
              <polyline points={`${ax},${ay} ${lx},${midY}`} fill="none" stroke={accent} strokeWidth={3.5} strokeLinecap="round" />
              <circle cx={ax} cy={ay} r={14} fill="rgba(15,23,42,0.78)" stroke={accent} strokeWidth={3.5} />
              <circle cx={ax} cy={ay} r={6} fill="#ffffff" />
            </g>
          );
        })}
      </svg>

      {/* 2. Bold Tamil + English Engineering Callouts */}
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
              maxWidth: 920,
              padding: "12px 26px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.86)",
              border: `2.5px solid ${accent}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: c.tamil.length > 22 ? 29 : 35,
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
              <div style={{ fontFamily: FONT_TAMIL, fontSize: 21, fontWeight: 700, color: "#f8fafc", marginTop: 4 }}>
                {c.sub}
              </div>
            )}
          </div>
        );
      })}

      {/* 3. Top-Left 5-Item Progressive Engineering Checklist HUD */}
      {st.checklist.visible && (
        <div style={{ position: "absolute", top: 118, left: 34, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <CheckItem label="Clay Core Wall" tamil="களிமண் சுவர்" status={st.checklist.clay} />
          <CheckItem label="Rock Riprap Armor" tamil="கருங்கல் கவசம்" status={st.checklist.riprap} />
          <CheckItem label="Sluice Tower & Gate" tamil="மதகு & Sluice Gate" status={st.checklist.sluice} />
          <CheckItem label="Left & Right Canals" tamil="30km வாய்க்கால்கள்" status={st.checklist.canals} />
          <CheckItem label="14 Radial Spill Gates" tamil="14 வான் கதவுகள்" status={st.checklist.spillway} />
        </div>
      )}

      {/* 4. Hook Historic Heritage Pill (Shot 1 bottom-center) */}
      {histAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 245,
            transform: "translateX(-50%)",
            opacity: histAlpha,
            padding: "16px 34px",
            borderRadius: 18,
            background: "rgba(15, 23, 42, 0.90)",
            border: "3px solid #ffd54f",
            boxShadow: "0 12px 30px rgba(0,0,0,0.52)",
            textAlign: "center",
            maxWidth: 920,
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 32, fontWeight: 900, color: "#ffd54f", whiteSpace: "nowrap" }}>
            1902 · கிளிநொச்சி இரணைமடுக் குளம்
          </div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 21, fontWeight: 700, color: "#bae6fd", marginTop: 4, whiteSpace: "nowrap" }}>
            3 KM EARTHEN BUND · 36 FT DEPTH · 148 MCM
          </div>
        </div>
      )}

      {/* 5. Right-Side Live Reservoir Depth & Flood Gauge */}
      {st.showWaterGauge && (
        <div
          style={{
            position: "absolute",
            right: 34,
            top: 470,
            width: 158,
            padding: "16px 12px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.86)",
            border: `2.5px solid ${depthColor}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
          }}
        >
          <div style={{ color: "#e2e8f0", fontFamily: FONT_TAMIL, fontSize: 19, fontWeight: 800, whiteSpace: "nowrap" }}>
            நீர் மட்டம்
          </div>
          <div style={{ width: 24, height: 210, borderRadius: 12, background: "rgba(255,255,255,0.14)", position: "relative", overflow: "hidden" }}>
            {/* Flood Warning Line at 39 FT */}
            <div style={{ position: "absolute", bottom: "88%", left: 0, right: 0, height: 3, background: "#ef4444", zIndex: 2 }} />
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `${depthPct * 100}%`,
                background: depthColor,
                borderRadius: 12,
              }}
            />
          </div>
          <div style={{ color: depthColor, fontFamily: "monospace", fontSize: 26, fontWeight: 900, whiteSpace: "nowrap" }}>
            {st.waterLevelFt.toFixed(1)} FT
          </div>
          <div style={{ color: depthColor, fontFamily: FONT_TAMIL, fontSize: 17, fontWeight: 900, whiteSpace: "nowrap" }}>
            {depthStatus}
          </div>
        </div>
      )}

      {/* 6. Macro Bay A Sluice Pressure Reduction Annunciator (Shot 5, top-right clear of left checklist!) */}
      {pressAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 34,
            top: 140,
            opacity: pressAlpha,
            padding: "14px 20px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.90)",
            border: "3px solid #4ade80",
            boxShadow: "0 10px 28px rgba(0,0,0,0.52)",
            textAlign: "right",
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 19, fontWeight: 800, color: "#93c5fd", whiteSpace: "nowrap" }}>
            SLUICE PRESSURE
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 28, fontWeight: 900, color: "#4ade80", marginTop: 4, whiteSpace: "nowrap" }}>
            110 → {Math.round(st.outletPressureKpa)} kPa ✓
          </div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 17, fontWeight: 700, color: "#dcfce7", marginTop: 2, whiteSpace: "nowrap" }}>
            பாதுகாப்பான நீர் ஓட்டம்
          </div>
        </div>
      )}

      {/* 7. Signature Bottom-Center Tamil Finale Payoff Banner + Subscribe & Share CTA */}
      {finaleAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 52,
            right: 52,
            bottom: 220,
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
              transform: `translateY(${(1 - finaleAlpha) * 26}px)`,
              padding: "22px 28px",
              borderRadius: 22,
              background: "linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(20,83,45,0.92) 100%)",
              border: "3.5px solid #ffd54f",
              boxShadow: "0 14px 40px rgba(0,0,0,0.58)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: 36,
                fontWeight: 900,
                color: "#ffd54f",
                textShadow: "0 3px 8px rgba(0,0,0,0.95)",
                lineHeight: 1.3,
              }}
            >
              நீங்கள் Zero-ல இருந்து ஒரு இரணைமடுக் குளத்தை செஞ்சுட்டீங்க!
            </div>
          </div>

          {ctaAlpha > 0.01 && (
            <div
              style={{
                opacity: ctaAlpha,
                transform: `scale(${0.85 + ctaAlpha * 0.15})`,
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
