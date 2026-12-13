// 1080x1920 Remotion HTML+SVG HUD overlay for the 60s Tamil JCB Hydraulic Arm Cutaway Short:
// - Top-left 5-item progressive checklist (? -> ✓)
// - 3D-to-2D projected SVG leader lines + bold Tamil/English engineering callouts
// - Live Hydraulic Pressure Gauge (BAR) with overload red zone (>310 BAR)
// - Pascal 1x -> 10x Force Multiplier badge, Finale Tamil banner, and Subscribe & Share CTA
import React from "react";
import { AbsoluteFill } from "remotion";
import {
  CALLOUTS,
  CheckStatus,
  F_CTA_SHOW,
  F_FINALE,
  JcbState,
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

export const HudOverlay: React.FC<{ frame: number; st: JcbState }> = ({ frame, st }) => {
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

  const barPct = clamp(st.pressureBar / 400);
  const barColor = st.pressureBar > 310 ? "#ef4444" : st.pressureBar > 140 ? "#f59e0b" : "#38bdf8";
  const finaleAlpha = st.showFinaleBanner ? ramp(frame, F_FINALE + 12, F_FINALE + 30) : 0;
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
              background: "rgba(15, 23, 42, 0.85)",
              border: `2.5px solid ${accent}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: FONT_TAMIL,
                fontSize: c.tamil.length > 20 ? 31 : 36,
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
          <CheckItem label="Hydraulic Pump" tamil="ஹை-பிரஷர் பம்ப்" status={st.checklist.pump} />
          <CheckItem label="Pascal Piston" tamil="சக்தி பெருக்கி பிஸ்டன்" status={st.checklist.pascal} />
          <CheckItem label="Spool Valve" tamil="ஸ்பூல் கண்ட்ரோல் வால்வு" status={st.checklist.spool} />
          <CheckItem label="3-Stage Cylinders" tamil="3 ஹைட்ராலிக் சிலிண்டர்கள்" status={st.checklist.cylinders} />
          <CheckItem label="Relief Valve" tamil="பாதுகாப்பு ரிலீஃப் வால்வு" status={st.checklist.relief} />
        </div>
      )}

      {/* 4. Right-Side Live Hydraulic Pressure Gauge (BAR) */}
      {st.showPressureGauge && (
        <div
          style={{
            position: "absolute",
            right: 34,
            top: 470,
            width: 146,
            padding: "16px 12px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.85)",
            border: `2.5px solid ${barColor}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
          }}
        >
          <div style={{ color: "#e2e8f0", fontFamily: FONT_TAMIL, fontSize: 20, fontWeight: 800 }}>அழுத்தம்</div>
          <div style={{ width: 24, height: 210, borderRadius: 12, background: "rgba(255,255,255,0.14)", position: "relative", overflow: "hidden" }}>
            {/* Redline 310 BAR warning marker */}
            <div style={{ position: "absolute", bottom: "78%", left: 0, right: 0, height: 3, background: "#ef4444", zIndex: 2 }} />
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: `${barPct * 100}%`,
                background: barColor,
                borderRadius: 12,
              }}
            />
          </div>
          <div style={{ color: barColor, fontFamily: "monospace", fontSize: 26, fontWeight: 900, whiteSpace: "nowrap" }}>
            {Math.round(st.pressureBar)} BAR
          </div>
          <div style={{ color: barColor, fontFamily: FONT_TAMIL, fontSize: 17, fontWeight: 800 }}>
            {st.pressureBar > 310 ? "OVERLOAD!" : st.reliefOpen > 0.2 ? "BYPASS ✓" : "POWER"}
          </div>
        </div>
      )}

      {/* 5. Pascal 1x -> 10x Force Multiplier Pop Pill (Shot 5 — positioned cleanly below checklist) */}
      {st.showForceBadge && (
        <div
          style={{
            position: "absolute",
            left: 36,
            top: 300,
            padding: "12px 20px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.88)",
            border: "3px solid #ffd54f",
            boxShadow: "0 10px 28px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 22, color: "#93c5fd", fontWeight: 800 }}>PASCAL'S LAW</div>
          <div style={{ fontFamily: FONT_TAMIL, fontSize: 36, color: "#ffd54f", fontWeight: 900, whiteSpace: "nowrap" }}>
            1× → {(1 + st.pascalPush * 9).toFixed(0)}× சக்தி!
          </div>
        </div>
      )}

      {/* 6. Signature Bottom-Center Tamil Finale Payoff Banner + Subscribe & Share CTA */}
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
                fontSize: 38,
                fontWeight: 900,
                color: "#ffd54f",
                textShadow: "0 3px 8px rgba(0,0,0,0.95)",
                lineHeight: 1.3,
              }}
            >
              நீங்கள் Zero-ல இருந்து ஒரு JCB Hydraulic Arm-அ செஞ்சுட்டீங்க!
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
